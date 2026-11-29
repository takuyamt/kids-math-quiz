/**
 * Cloudflare Pages Function: GET /api/locale
 * リクエスト元の国コード (request.cf.country) から初回推奨言語を返す。
 */
const COUNTRY_TO_LANGUAGE = {
  JP: 'ja',
  // スペイン語圏
  ES: 'es',
  MX: 'es',
  AR: 'es',
  CO: 'es',
  CL: 'es',
  PE: 'es',
  VE: 'es',
  EC: 'es',
  GT: 'es',
  CU: 'es',
  BO: 'es',
  DO: 'es',
  HN: 'es',
  PY: 'es',
  SV: 'es',
  NI: 'es',
  CR: 'es',
  PA: 'es',
  UY: 'es',
  PR: 'es',
  // ドイツ語圏
  DE: 'de',
  AT: 'de',
  CH: 'de',
  LI: 'de',
  // フランス語圏
  FR: 'fr',
  BE: 'fr',
  MC: 'fr',
  LU: 'fr',
  // 韓国
  KR: 'ko',
  // 繁体字中国語圏
  TW: 'zh-TW',
  HK: 'zh-TW',
  MO: 'zh-TW',
};

export function onRequestGet(context) {
  const country = context.request?.cf?.country || null;
  const language = !country ? 'ja' : COUNTRY_TO_LANGUAGE[country] || 'en';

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
