import { describe, it, expect } from 'vitest';
import { generateProblem, generateQuiz, shuffleArray } from './mathGenerator';

describe('shuffleArray', () => {
  it('元の配列を変更せず同じ要素を含む配列を返す', () => {
    const original = [1, 2, 3, 4, 5];
    const shuffled = shuffleArray(original);

    expect(original).toEqual([1, 2, 3, 4, 5]);
    expect(shuffled).toHaveLength(original.length);
    expect([...shuffled].sort((a, b) => a - b)).toEqual(original);
  });
});

describe('generateProblem', () => {
  const assertValidOptions = (problem) => {
    expect(problem.options).toHaveLength(3);
    expect(new Set(problem.options).size).toBe(3);
    expect(problem.options).toContain(problem.answer);
  };

  it('たしざん: 合計が1〜10で選択肢が妥当である', () => {
    for (let i = 0; i < 50; i++) {
      const p = generateProblem('addition');
      expect(p.operator).toBe('+');
      expect(p.num1 + p.num2).toBe(p.answer);
      expect(p.answer).toBeGreaterThanOrEqual(1);
      expect(p.answer).toBeLessThanOrEqual(10);
      assertValidOptions(p);
    }
  });

  it('ひきざん: 答えが0以上かつ0を引かない', () => {
    for (let i = 0; i < 50; i++) {
      const p = generateProblem('subtraction');
      expect(p.operator).toBe('-');
      expect(p.num1).toBeGreaterThanOrEqual(1);
      expect(p.num1).toBeLessThanOrEqual(10);
      expect(p.num2).toBeGreaterThanOrEqual(1);
      expect(p.num2).toBeLessThanOrEqual(p.num1);
      expect(p.num1 - p.num2).toBe(p.answer);
      assertValidOptions(p);
    }
  });

  it('かけざん: 九九（1〜9 × 1〜9）の範囲である', () => {
    for (let i = 0; i < 50; i++) {
      const p = generateProblem('multiplication');
      expect(p.operator).toBe('×');
      expect(p.num1).toBeGreaterThanOrEqual(1);
      expect(p.num1).toBeLessThanOrEqual(9);
      expect(p.num2).toBeGreaterThanOrEqual(1);
      expect(p.num2).toBeLessThanOrEqual(9);
      expect(p.num1 * p.num2).toBe(p.answer);
      assertValidOptions(p);
    }
  });

  it('わりざん: 0割りなし・余りなしで商が1〜9である', () => {
    for (let i = 0; i < 50; i++) {
      const p = generateProblem('division');
      expect(p.operator).toBe('÷');
      expect(p.num2).toBeGreaterThanOrEqual(1);
      expect(p.num2).toBeLessThanOrEqual(9);
      expect(p.answer).toBeGreaterThanOrEqual(1);
      expect(p.answer).toBeLessThanOrEqual(9);
      expect(p.num1 % p.num2).toBe(0);
      expect(p.num1 / p.num2).toBe(p.answer);
      assertValidOptions(p);
    }
  });
});

describe('generateQuiz', () => {
  it.each(['addition', 'subtraction', 'multiplication', 'division'])(
    '%s モードで指定問数生成され、重複した問題が含まれない',
    (mode) => {
      const quiz = generateQuiz(10, mode);
      expect(quiz).toHaveLength(10);
      const keys = quiz.map((p) => `${p.num1}${p.operator}${p.num2}`);
      expect(new Set(keys).size).toBe(10);
    }
  );

  it('たしざんで1問目に0を使わず、0の出現回数が規定以下である', () => {
    for (let trial = 0; trial < 30; trial++) {
      const quiz5 = generateQuiz(5, 'addition');
      expect(quiz5[0].num1).not.toBe(0);
      expect(quiz5[0].num2).not.toBe(0);
      const zeroCount5 = quiz5.filter((p) => p.num1 === 0 || p.num2 === 0).length;
      expect(zeroCount5).toBeLessThanOrEqual(1);

      const quiz10 = generateQuiz(10, 'addition');
      expect(quiz10[0].num1).not.toBe(0);
      expect(quiz10[0].num2).not.toBe(0);
      const zeroCount10 = quiz10.filter((p) => p.num1 === 0 || p.num2 === 0).length;
      expect(zeroCount10).toBeLessThanOrEqual(2);
    }
  });
});
