import { Env, isAdminAuthenticated, jsonResponse } from './_utils';

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60).toString().padStart(2, '0');
  const m = (mins % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const phone = url.searchParams.get('phone');

  if (isAdminAuthenticated(request)) {
    const { results } = await env.DB.prepare(`
      SELECT a.*, c.full_name, c.phone, c.loyalty_points, s.name as service_name, s.category as service_category
      FROM appointments a
      JOIN customers c ON a.customer_id = c.id
      JOIN services s ON a.service_id = s.id
      ORDER BY a.appointment_date DESC, a.start_time DESC
    `).all();
    return jsonResponse({ appointments: results });
  }

  if (!phone) {
    return jsonResponse({ error: 'Telefon numarası gerekli' }, 400);
  }

  const { results } = await env.DB.prepare(`
    SELECT a.*, s.name as service_name, s.category as service_category, c.loyalty_points
    FROM appointments a
    JOIN customers c ON a.customer_id = c.id
    JOIN services s ON a.service_id = s.id
    WHERE c.phone = ?
    ORDER BY a.appointment_date DESC, a.start_time DESC
  `)
    .bind(phone.trim())
    .all();

  return jsonResponse({ appointments: results });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await request.json<{
    fullName: string;
    phone: string;
    serviceId: number;
    date: string;
    startTime: string;
    notes?: string;
    kvkkConsent?: boolean;
  }>();

  if (!body.fullName || !body.phone || !body.serviceId || !body.date || !body.startTime) {
    return jsonResponse({ error: 'Eksik randevu bilgisi' }, 400);
  }

  const service = await env.DB.prepare(
    'SELECT id, price, duration_minutes FROM services WHERE id = ?'
  )
    .bind(body.serviceId)
    .first<{ id: number; price: number; duration_minutes: number }>();

  if (!service) {
    return jsonResponse({ error: 'Hizmet bulunamadı' }, 404);
  }

  const startMins = timeToMinutes(body.startTime);
  const endTime = minutesToTime(startMins + service.duration_minutes);
  const blocksNeeded = Math.ceil(service.duration_minutes / 30);

  // Müşteriyi bul veya oluştur
  let customer = await env.DB.prepare('SELECT id FROM customers WHERE phone = ?')
    .bind(body.phone.trim())
    .first<{ id: number }>();

  if (!customer) {
    const custRes = await env.DB.prepare(
      'INSERT INTO customers (full_name, phone, kvkk_consent) VALUES (?, ?, ?)'
    )
      .bind(body.fullName.trim(), body.phone.trim(), body.kvkkConsent === false ? 0 : 1)
      .run();
    customer = { id: Number(custRes.meta.last_row_id) };
  }

  const pointsEarned = Math.floor(service.price / 20); // Her 20 TL = 1 Puan

  // Randevu kaydı oluştur
  const apptRes = await env.DB.prepare(`
    INSERT INTO appointments (customer_id, service_id, appointment_date, start_time, end_time, status, total_price, points_earned, notes)
    VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)
  `)
    .bind(
      customer.id,
      service.id,
      body.date,
      body.startTime,
      endTime,
      service.price,
      pointsEarned,
      body.notes || ''
    )
    .run();

  const appointmentId = Number(apptRes.meta.last_row_id);

  // Atomik slot rezervasyonu (UNIQUE constraint çakışmayı engeller)
  try {
    const slotStatements = [];
    for (let b = 0; b < blocksNeeded; b++) {
      const slotTime = minutesToTime(startMins + b * 30);
      slotStatements.push(
        env.DB.prepare(
          'INSERT INTO appointment_slots (appointment_id, slot_date, slot_time) VALUES (?, ?, ?)'
        ).bind(appointmentId, body.date, slotTime)
      );
    }
    await env.DB.batch(slotStatements);
  } catch {
    // Çakışma olursa randevuyu geri al
    await env.DB.prepare('DELETE FROM appointments WHERE id = ?').bind(appointmentId).run();
    return jsonResponse({ error: 'Seçilen saat dilimi az önce doldu. Lütfen başka bir saat seçin.' }, 409);
  }

  return jsonResponse({ id: appointmentId, status: 'pending', pointsEarned }, 201);
};

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  const body = await request.json<{ id: number; status: string }>();
  const allowed = ['confirmed', 'completed', 'cancelled', 'rejected'];
  if (!allowed.includes(body.status)) {
    return jsonResponse({ error: 'Geçersiz durum' }, 400);
  }

  if (body.status !== 'cancelled' && !isAdminAuthenticated(request)) {
    return jsonResponse({ error: 'Yetkisiz işlem' }, 401);
  }

  await env.DB.prepare('UPDATE appointments SET status = ? WHERE id = ?')
    .bind(body.status, body.id)
    .run();

  // İptal veya red durumunda slotları boşa çıkar
  if (body.status === 'cancelled' || body.status === 'rejected') {
    await env.DB.prepare('DELETE FROM appointment_slots WHERE appointment_id = ?')
      .bind(body.id)
      .run();
  }

  // Tamamlandığında sadakat puanı ekle
  if (body.status === 'completed') {
    const appt = await env.DB.prepare(
      'SELECT customer_id, points_earned FROM appointments WHERE id = ?'
    )
      .bind(body.id)
      .first<{ customer_id: number; points_earned: number }>();
    if (appt) {
      await env.DB.prepare(
        'UPDATE customers SET loyalty_points = loyalty_points + ? WHERE id = ?'
      )
        .bind(appt.points_earned, appt.customer_id)
        .run();
    }
  }

  return jsonResponse({ success: true });
};
