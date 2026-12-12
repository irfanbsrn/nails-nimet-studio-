import { Env, isAdminAuthenticated, jsonResponse } from './_utils';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare(
    'SELECT * FROM services WHERE is_active = 1 ORDER BY is_popular DESC, id ASC'
  ).all();
  return jsonResponse({ services: results });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdminAuthenticated(request)) {
    return jsonResponse({ error: 'Yetkisiz erişim' }, 401);
  }
  const body = await request.json<{
    category: string;
    name: string;
    description?: string;
    price: number;
    duration_minutes: number;
    is_popular?: boolean;
  }>();

  const res = await env.DB.prepare(
    'INSERT INTO services (category, name, description, price, duration_minutes, is_popular) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(
      body.category,
      body.name,
      body.description || '',
      body.price,
      body.duration_minutes,
      body.is_popular ? 1 : 0
    )
    .run();

  return jsonResponse({ id: res.meta.last_row_id, success: true }, 201);
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdminAuthenticated(request)) {
    return jsonResponse({ error: 'Yetkisiz erişim' }, 401);
  }
  const body = await request.json<{
    id: number;
    category: string;
    name: string;
    description?: string;
    price: number;
    duration_minutes: number;
    is_popular?: boolean;
  }>();

  await env.DB.prepare(
    'UPDATE services SET category = ?, name = ?, description = ?, price = ?, duration_minutes = ?, is_popular = ? WHERE id = ?'
  )
    .bind(
      body.category,
      body.name,
      body.description || '',
      body.price,
      body.duration_minutes,
      body.is_popular ? 1 : 0,
      body.id
    )
    .run();

  return jsonResponse({ success: true });
};
