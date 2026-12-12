export interface Env {
  DB: D1Database;
  GALLERY_BUCKET: R2Bucket;
  TURNSTILE_SECRET_KEY?: string;
}

export function jsonResponse(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

export function getAdminCookie(request: Request): string | null {
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/admin_session=([^;]+)/);
  return match ? match[1] : null;
}

export function isAdminAuthenticated(request: Request): boolean {
  const token = getAdminCookie(request);
  return Boolean(token && token.startsWith('lumina_admin_'));
}
