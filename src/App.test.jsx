import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import App from './App';
import * as mathGenerator from './utils/mathGenerator';
import { onRequestGet } from '../functions/api/locale';

const MOCK_QUIZ = [
  { num1: 2, num2: 3, answer: 5, operator: '+', options: [4, 5, 6] },
  { num1: 4, num2: 1, answer: 5, operator: '+', options: [3, 5, 7] },
];

describe('App Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('スタート画面が正しく表示され、モード表示を切り替えられる', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'たしざん・ひきざん・かけざん・わりざん' })).toBeDefined();

    const mulCheckbox = screen.getByLabelText('かけざん');
    fireEvent.click(mulCheckbox);
    expect(screen.getByRole('heading', { name: 'たしざん・ひきざん・わりざん' })).toBeDefined();
    expect(screen.queryByRole('button', { name: 'かけざん (×)' })).toBeNull();
  });

  it('設定（問題数・音量）が localStorage に保存され再マウント時に復元される', () => {
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '10もん' }));
    fireEvent.click(screen.getByRole('button', { name: 'おとを オフにする' }));

    expect(screen.getByRole('button', { name: '10もん' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'おとを オンにする' })).toBeDefined();

    unmount();
    render(<App />);

    expect(screen.getByRole('button', { name: '10もん' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'おとを オンにする' })).toBeDefined();
  });

  it('クイズに回答して結果画面へ進み、間違えた問題の振り返りと再挑戦ができる', () => {
    vi.useFakeTimers();
    vi.spyOn(mathGenerator, 'generateQuiz').mockReturnValue(MOCK_QUIZ);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'たしざん (+)' }));

    // 1問目: 正解を選ぶ
    expect(screen.getByText('1 / 2 もんめ')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: '5' }));

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    // 2問目: 不正解を選ぶ
    expect(screen.getByText('2 / 2 もんめ')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: '7' }));

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    // 結果画面と振り返り
    expect(screen.getByRole('heading', { name: 'けっか はっぴょう！' })).toBeDefined();
    expect(screen.getByText('ふりかえり（まちがえた もんだい）')).toBeDefined();
    expect(screen.getByText('（えらんだ こたえ: 7）')).toBeDefined();

    // 同じモードでもう一度
    fireEvent.click(screen.getByRole('button', { name: 'おなじ モードで もういちど' }));
    expect(screen.getByText('1 / 2 もんめ')).toBeDefined();
  });

  it('回答直後に「やめる」で確認終了するとタイマーがキャンセルされ結果画面に遷移しない', () => {
    vi.useFakeTimers();
    vi.spyOn(mathGenerator, 'generateQuiz').mockReturnValue([MOCK_QUIZ[0]]);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'たしざん (+)' }));

    // 最終問題に回答した直後に「やめる」→「はい、やめる」
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: 'やめる' }));
    fireEvent.click(screen.getByRole('button', { name: 'はい、やめる' }));

    expect(screen.getByText('モードをえらんでね！')).toBeDefined();

    // 1.5秒経過してもスタート画面のまま（結果画面に勝手に遷移しない）
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText('モードをえらんでね！')).toBeDefined();
    expect(screen.queryByRole('heading', { name: 'けっか はっぴょう！' })).toBeNull();
  });

  it('言語セレクターで英語や他言語に切り替えられ、設定も保持される', () => {
    vi.useFakeTimers();
    vi.spyOn(mathGenerator, 'generateQuiz').mockReturnValue([MOCK_QUIZ[0]]);

    const { unmount } = render(<App />);
    const langSelect = screen.getByRole('combobox', { name: 'げんごを えらぶ' });
    fireEvent.change(langSelect, { target: { value: 'en' } });

    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Kids Math Quiz | Free Fun Math Practice Game');
    expect(
      screen.getByRole('heading', { name: 'Addition · Subtraction · Multiplication · Division' })
    ).toBeDefined();
    expect(screen.getByText('Choose a mode!')).toBeDefined();

    // クイズ画面も英語表示
    fireEvent.click(screen.getByRole('button', { name: 'Addition (+)' }));
    expect(screen.getByText('Question 1 / 1')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Quit' })).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: '5' }));
    act(() => {
      vi.advanceTimersByTime(1500);
    });

    // 結果画面も英語表示
    expect(screen.getByRole('heading', { name: 'Results!' })).toBeDefined();
    expect(screen.getByText('Awesome! Perfect score! 💮')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Play Same Mode Again' })).toBeDefined();

    // スペイン語に切替
    fireEvent.change(screen.getByRole('combobox', { name: 'Select language' }), {
      target: { value: 'es' },
    });
    expect(document.documentElement.lang).toBe('es');
    expect(screen.getByRole('heading', { name: '¡Resultados!' })).toBeDefined();

    // 再マウントしても選択言語（スペイン語）が保持される
    unmount();
    render(<App />);
    expect(screen.getByText('¡Elige un modo!')).toBeDefined();
  });

  it('初回アクセスで日本以外からのアクセス時は自動で該当言語表示になる', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ country: 'KR', language: 'ko' }),
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('모드를 골라 보세요!')).toBeDefined();
    });
    expect(document.documentElement.lang).toBe('ko');
  });

  it('保存済み言語がある場合は /api/locale で上書きしない', async () => {
    window.localStorage.setItem(
      'kids-math-quiz-settings-v1',
      JSON.stringify({ questionCount: 5, showMultiplication: true, showDivision: true, isMuted: false, language: 'ja' })
    );
    const fetchSpy = vi.spyOn(window, 'fetch');

    render(<App />);

    expect(screen.getByText('モードをえらんでね！')).toBeDefined();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('言語別URL（/fr/）で開くとフランス語が初期選択され /api/locale を呼ばない', () => {
    window.history.replaceState(null, '', '/fr/');
    const fetchSpy = vi.spyOn(window, 'fetch');

    render(<App />);

    expect(screen.getByText('Choisis un mode !')).toBeDefined();
    expect(document.documentElement.lang).toBe('fr');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('保護者向け説明とプライバシーポリシー・お問い合わせモーダルを開閉できる', () => {
    render(<App />);

    expect(screen.getByText('保護者・先生の方へ（このアプリについて）')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'プライバシーポリシー' }));
    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByText('プライバシーポリシー・子ども向け配慮について')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'とじる' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'お問い合わせ' }));
    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByRole('heading', { name: 'お問い合わせ' })).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'とじる' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Cloudflare Pages Function: /api/locale', () => {
  it.each([
    ['JP', 'ja'],
    ['US', 'en'],
    ['GB', 'en'],
    ['ES', 'es'],
    ['MX', 'es'],
    ['DE', 'de'],
    ['AT', 'de'],
    ['FR', 'fr'],
    ['KR', 'ko'],
    ['TW', 'zh-TW'],
    ['HK', 'zh-TW'],
  ])('国コード %s に対して言語 %s を返す', async (country, expectedLanguage) => {
    const res = await onRequestGet({ request: { cf: { country } } });
    expect(await res.json()).toEqual({ country, language: expectedLanguage });
  });

  it('国コードが取得できない場合は ja を返す', async () => {
    const unknownRes = await onRequestGet({ request: {} });
    expect(await unknownRes.json()).toEqual({ country: null, language: 'ja' });
  });
});
