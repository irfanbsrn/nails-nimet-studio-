import { Env, jsonResponse } from './_utils';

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
  const date = url.searchParams.get('date');
  const durationParam = Number(url.searchParams.get('duration') || '60');

  if (!date) {
    return jsonResponse({ error: 'Tarih parametresi gerekli' }, 400);
  }

  // 1. Kapalı gün kontrolü
  const blocked = await env.DB.prepare(
    'SELECT reason FROM blocked_dates WHERE blocked_date = ?'
  )
    .bind(date)
    .first<{ reason: string }>();

  if (blocked) {
    return jsonResponse({ slots: [], closed: true, reason: blocked.reason || 'Stüdyo bu tarihte kapalı' });
  }

  // 2. Çalışma saatleri kontrolü
  const dayOfWeek = new Date(`${date}T12:00:00`).getDay();
  const hours = await env.DB.prepare(
    'SELECT is_open, open_time, close_time FROM working_hours WHERE day_of_week = ?'
  )
    .bind(dayOfWeek)
    .first<{ is_open: number; open_time: string; close_time: string }>();

  if (!hours || !hours.is_open) {
    return jsonResponse({ slots: [], closed: true, reason: 'Bu gün çalışma saatleri dışında' });
  }

  // 3. Rezerve edilmiş 30 dakikalık blokları çek
  const { results: bookedRows } = await env.DB.prepare(
    'SELECT slot_time FROM appointment_slots WHERE slot_date = ?'
  )
    .bind(date)
    .all<{ slot_time: string }>();

  const bookedSet = new Set(bookedRows.map((r) => r.slot_time));
  const openMins = timeToMinutes(hours.open_time);
  const closeMins = timeToMinutes(hours.close_time);
  const blocksNeeded = Math.ceil(durationParam / 30);

  const availableSlots: string[] = [];
  for (let m = openMins; m + durationParam <= closeMins; m += 30) {
    let fits = true;
    for (let b = 0; b < blocksNeeded; b++) {
      if (bookedSet.has(minutesToTime(m + b * 30))) {
        fits = false;
        break;
      }
    }
    if (fits) {
      availableSlots.push(minutesToTime(m));
    }
  }

  return jsonResponse({ slots: availableSlots, closed: false });
};
