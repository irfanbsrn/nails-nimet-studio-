import { Env, isAdminAuthenticated, jsonResponse } from '../_utils';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdminAuthenticated(request)) {
    return jsonResponse({ error: 'Yetkisiz erişim' }, 401);
  }

  const today = new Date().toISOString().slice(0, 10);
  const monthPrefix = today.slice(0, 7);

  const daily = await env.DB.prepare(
    "SELECT COALESCE(SUM(total_price), 0) as total FROM appointments WHERE appointment_date = ? AND status IN ('confirmed', 'completed')"
  )
    .bind(today)
    .first<{ total: number }>();

  const monthly = await env.DB.prepare(
    "SELECT COALESCE(SUM(total_price), 0) as total FROM appointments WHERE appointment_date LIKE ? AND status IN ('confirmed', 'completed')"
  )
    .bind(`${monthPrefix}%`)
    .first<{ total: number }>();

  const { results: customers } = await env.DB.prepare(
    'SELECT * FROM customers ORDER BY created_at DESC'
  ).all();

  const { results: workingHours } = await env.DB.prepare(
    'SELECT * FROM working_hours ORDER BY day_of_week ASC'
  ).all();

  const { results: blockedDates } = await env.DB.prepare(
    'SELECT * FROM blocked_dates ORDER BY blocked_date ASC'
  ).all();

  return jsonResponse({
    dailyRevenue: daily?.total || 0,
    monthlyRevenue: monthly?.total || 0,
    customers,
    workingHours,
    blockedDates,
  });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdminAuthenticated(request)) {
    return jsonResponse({ error: 'Yetkisiz erişim' }, 401);
  }

  const body = await request.json<{
    type: 'working_hours' | 'block_date' | 'unblock_date';
    dayOfWeek?: number;
    isOpen?: boolean;
    openTime?: string;
    closeTime?: string;
    blockedDate?: string;
    reason?: string;
  }>();

  if (body.type === 'working_hours' && body.dayOfWeek !== undefined) {
    await env.DB.prepare(
      'UPDATE working_hours SET is_open = ?, open_time = ?, close_time = ? WHERE day_of_week = ?'
    )
      .bind(body.isOpen ? 1 : 0, body.openTime || '09:30', body.closeTime || '19:30', body.dayOfWeek)
      .run();
  } else if (body.type === 'block_date' && body.blockedDate) {
    await env.DB.prepare(
      'INSERT OR IGNORE INTO blocked_dates (blocked_date, reason) VALUES (?, ?)'
    )
      .bind(body.blockedDate, body.reason || 'Kapalı')
      .run();
  } else if (body.type === 'unblock_date' && body.blockedDate) {
    await env.DB.prepare('DELETE FROM blocked_dates WHERE blocked_date = ?')
      .bind(body.blockedDate)
      .run();
  }

  return jsonResponse({ success: true });
};
