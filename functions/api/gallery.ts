import { Env, isAdminAuthenticated, jsonResponse } from './_utils';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare(
    'SELECT * FROM gallery ORDER BY created_at DESC'
  ).all();
  return jsonResponse({ items: results });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdminAuthenticated(request)) {
    return jsonResponse({ error: 'Yetkisiz erişim' }, 401);
  }
  const body = await request.json<{
    title: string;
    category: string;
    imageUrl: string;
  }>();

  const res = await env.DB.prepare(
    'INSERT INTO gallery (title, category, image_url) VALUES (?, ?, ?)'
  )
    .bind(body.title, body.category, body.imageUrl)
    .run();

  return jsonResponse({ id: res.meta.last_row_id, success: true }, 201);
};
