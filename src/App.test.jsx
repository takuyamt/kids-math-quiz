import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import App from './App';
import * as mathGenerator from './utils/mathGenerator';

const MOCK_QUIZ = [
  { num1: 2, num2: 3, answer: 5, operator: '+', options: [4, 5, 6] },
  { num1: 4, num2: 1, answer: 5, operator: '+', options: [3, 5, 7] },
];

describe('App Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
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
});
