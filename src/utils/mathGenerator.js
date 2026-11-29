/**
 * Fisher-Yates シャッフルで配列のコピーをランダムに並び替える
 */
export const shuffleArray = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/**
 * モードごとの全有効問題候補を生成する（出題分布の偏りを防ぐため全ペアを均等に扱う）
 */
const getAllProblemCandidates = (mode) => {
  const candidates = [];

  if (mode === 'multiplication') {
    for (let num1 = 1; num1 <= 9; num1++) {
      for (let num2 = 1; num2 <= 9; num2++) {
        candidates.push({ num1, num2, answer: num1 * num2, operator: '×' });
      }
    }
  } else if (mode === 'division') {
    for (let num2 = 1; num2 <= 9; num2++) {
      for (let answer = 1; answer <= 9; answer++) {
        candidates.push({ num1: num2 * answer, num2, answer, operator: '÷' });
      }
    }
  } else if (mode === 'subtraction') {
    for (let num1 = 1; num1 <= 10; num1++) {
      for (let num2 = 1; num2 <= num1; num2++) {
        candidates.push({ num1, num2, answer: num1 - num2, operator: '-' });
      }
    }
  } else {
    // addition (default): 合計 1〜10（0 + 0 は除外）
    for (let num1 = 0; num1 <= 10; num1++) {
      for (let num2 = 0; num2 <= 10 - num1; num2++) {
        if (num1 + num2 >= 1) {
          candidates.push({ num1, num2, answer: num1 + num2, operator: '+' });
        }
      }
    }
  }

  return candidates;
};

/**
 * 正解を含む3つの重複しない選択肢を生成する
 */
const buildOptions = (answer, mode) => {
  const options = new Set([answer]);
  let guard = 0;

  while (options.size < 3 && guard < 100) {
    guard++;
    let distractor;

    if (mode === 'multiplication') {
      const offset = Math.floor(Math.random() * 11) - 5; // -5 to +5
      distractor = answer + offset;
      if (distractor <= 0 || distractor === answer) {
        distractor = Math.floor(Math.random() * 81) + 1;
      }
    } else if (mode === 'division') {
      const offset = Math.floor(Math.random() * 7) - 3; // -3 to +3
      distractor = answer + offset;
      if (distractor <= 0 || distractor > 9 || distractor === answer) {
        distractor = Math.floor(Math.random() * 9) + 1;
      }
    } else {
      distractor = Math.floor(Math.random() * 11); // 0 to 10
    }

    if (distractor !== answer) {
      options.add(distractor);
    }
  }

  // 万が一3択に満たない場合のフォールバック
  let fallback = 1;
  while (options.size < 3) {
    options.add(fallback++);
  }

  return shuffleArray(Array.from(options));
};

/**
 * 指定されたモードの算数問題を1問生成する。
 * Mode: 'addition' | 'subtraction' | 'multiplication' | 'division'
 * Returns: { num1, num2, answer, options, operator }
 */
export const generateProblem = (mode = 'addition') => {
  const candidates = getAllProblemCandidates(mode);
  const picked = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    ...picked,
    options: buildOptions(picked.answer, mode),
  };
};

/**
 * 指定された問題数・モードのクイズセットを生成する。
 * - 同じ問題の重複を避ける
 * - 足し算では1問目に0を使わず、5問あたり1回以下に制限する
 */
export const generateQuiz = (count = 10, mode = 'addition') => {
  const shuffledCandidates = shuffleArray(getAllProblemCandidates(mode));
  const problems = [];
  const maxZeroAllowed = Math.floor(count / 5);
  let zeroUsage = 0;

  const isZeroAddition = (candidate) =>
    mode === 'addition' && (candidate.num1 === 0 || candidate.num2 === 0);

  // 1問目に0が来ないよう、必要に応じて先頭の非0候補を前に持ってくる
  const remaining = [];
  for (const candidate of shuffledCandidates) {
    if (problems.length >= count) break;

    if (isZeroAddition(candidate)) {
      if (problems.length === 0) {
        remaining.push(candidate);
        continue;
      }
      if (zeroUsage >= maxZeroAllowed) {
        continue;
      }
      zeroUsage++;
    }

    problems.push({
      ...candidate,
      options: buildOptions(candidate.answer, mode),
    });
  }

  // もし1問目でスキップした0候補があり、まだ枠が残っていれば補填
  for (const candidate of remaining) {
    if (problems.length >= count) break;
    if (zeroUsage < maxZeroAllowed) {
      zeroUsage++;
      problems.push({
        ...candidate,
        options: buildOptions(candidate.answer, mode),
      });
    }
  }

  // 万が一候補数を超える count が指定された場合のフォールバック
  while (problems.length < count) {
    problems.push(generateProblem(mode));
  }

  return problems;
};
