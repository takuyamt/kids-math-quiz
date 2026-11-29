/* global HTMLRewriter */

const SITE_ORIGIN = 'https://kids-math-quiz.pages.dev';

const ROUTE_META = {
  ja: {
    langAttr: 'ja',
    path: '/ja/',
    title: 'さんすうクイズ | 子ども向け無料計算ゲーム',
    description:
      '子ども向けのたしざん・ひきざん・かけざん・わりざんを3択で楽しく学べる無料算数クイズアプリです。',
  },
  en: {
    langAttr: 'en',
    path: '/en/',
    title: 'Kids Math Quiz | Free Fun Math Practice Game',
    description:
      'A fun, free multiple-choice math quiz for kids covering addition, subtraction, multiplication, and division.',
  },
  es: {
    langAttr: 'es',
    path: '/es/',
    title: 'Quiz de Matemáticas | Juego Gratis para Niños',
    description:
      'Un divertido juego gratuito de matemáticas para niños con sumas, restas, multiplicaciones y divisiones.',
  },
  de: {
    langAttr: 'de',
    path: '/de/',
    title: 'Mathe-Quiz für Kinder | Kostenlos Rechnen Üben',
    description:
      'Ein kostenloses Mathe-Quiz für Kinder zum spielerischen Üben von Addition, Subtraktion, Multiplikation und Division.',
  },
  fr: {
    langAttr: 'fr',
    path: '/fr/',
    title: 'Quiz de Maths | Jeu Gratuit pour Enfants',
    description:
      'Un quiz de mathématiques gratuit et amusant pour les enfants : addition, soustraction, multiplication et division.',
  },
  ko: {
    langAttr: 'ko',
    path: '/ko/',
    title: '어린이 수학 퀴즈 | 무료 연산 연습 게임',
    description:
      '덧셈, 뺄셈, 곱셈, 나눗셈을 재미있게 연습할 수 있는 무료 어린이 수학 퀴즈 앱입니다.',
  },
  'zh-tw': {
    langAttr: 'zh-TW',
    path: '/zh-tw/',
    title: '兒童數學測驗 | 免費加減乘除練習遊戲',
    description:
      '免費又好玩的兒童數學三選一測驗，輕鬆練習加法、減法、乘法與除法。',
  },
};

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const pathname = url.pathname;

  // API や静的アセットはそのまま通す
  if (pathname.startsWith('/api/') || /\.[a-zA-Z0-9]+$/.test(pathname)) {
    return context.next();
  }

  const normalized = pathname.toLowerCase().replace(/\/+$/, '');
  const segment = normalized.replace(/^\//, '');
  const meta = ROUTE_META[segment];
  const isPrivacyRoute = normalized === '/privacy';
  const isContactRoute = normalized === '/contact';

  // 言語パスでも /privacy・/contact でもない通常ルート（/ など）はそのまま処理
  if (!meta && !isPrivacyRoute && !isContactRoute) {
    return context.next();
  }

  // SPA の index.html を ASSETS から取得して 200 で返す
  const indexUrl = new URL('/', url.origin);
  const assetResponse = context.env?.ASSETS
    ? await context.env.ASSETS.fetch(new Request(indexUrl, context.request))
    : await context.next();

  if (!meta || typeof HTMLRewriter === 'undefined') {
    return assetResponse;
  }

  const canonicalUrl = `${SITE_ORIGIN}${meta.path}`;

  return new HTMLRewriter()
    .on('html', {
      element(el) {
        el.setAttribute('lang', meta.langAttr);
      },
    })
    .on('title', {
      element(el) {
        el.setInnerContent(meta.title);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', meta.description);
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', canonicalUrl);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', meta.title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', meta.description);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', canonicalUrl);
      },
    })
    .transform(assetResponse);
}
