import { Env, isAdminAuthenticated, jsonResponse } from './_utils';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare(
    'SELECT * FROM campaigns WHERE is_active = 1 ORDER BY id DESC'
  ).all();
  return jsonResponse({ campaigns: results });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdminAuthenticated(request)) {
    return jsonResponse({ error: 'Yetkisiz erişim' }, 401);
  }
  const body = await request.json<{
    title: string;
    description: string;
    discountText: string;
    validUntil?: string;
  }>();

  const res = await env.DB.prepare(
    'INSERT INTO campaigns (title, description, discount_text, valid_until) VALUES (?, ?, ?, ?)'
  )
    .bind(body.title, body.description, body.discountText, body.validUntil || null)
    .run();

  return jsonResponse({ id: res.meta.last_row_id, success: true }, 201);
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdminAuthenticated(request)) {
    return jsonResponse({ error: 'Yetkisiz erişim' }, 401);
  }
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return jsonResponse({ error: 'ID gerekli' }, 400);

  await env.DB.prepare('DELETE FROM campaigns WHERE id = ?').bind(id).run();
  return jsonResponse({ success: true });
};
