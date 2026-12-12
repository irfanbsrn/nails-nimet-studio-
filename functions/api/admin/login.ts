import { Env, isAdminAuthenticated, jsonResponse } from '../_utils';

export const onRequestGet: PagesFunction<Env> = async ({ request }) => {
  return jsonResponse({ authenticated: isAdminAuthenticated(request) });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await request.json<{ username: string; password: string }>();

  const admin = await env.DB.prepare(
    'SELECT id, username, password_hash, full_name FROM admins WHERE username = ?'
  )
    .bind(body.username)
    .first<{ id: number; username: string; password_hash: string; full_name: string }>();

  if (!admin || admin.password_hash !== body.password) {
    return jsonResponse({ error: 'Kullanıcı adı veya şifre hatalı' }, 401);
  }

  const token = `lumina_admin_${admin.id}_${Date.now()}`;
  return jsonResponse(
    { authenticated: true, fullName: admin.full_name },
    200,
    {
      'Set-Cookie': `admin_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
    }
  );
};

export const onRequestDelete: PagesFunction<Env> = async () => {
  return jsonResponse(
    { authenticated: false },
    200,
    {
      'Set-Cookie': 'admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
    }
  );
};
