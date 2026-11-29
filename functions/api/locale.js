/**
 * Cloudflare Pages Function: GET /api/locale
 * リクエスト元の国コード (request.cf.country) から初回推奨言語を返す。
 * 日本 ('JP') は 'ja'、それ以外は 'en'。
 */
export function onRequestGet(context) {
  const country = context.request?.cf?.country || null;
  const language = !country || country === 'JP' ? 'ja' : 'en';

  return new Response(
    JSON.stringify({ country, language }),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}
