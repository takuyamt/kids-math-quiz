import React, { useEffect } from 'react';
import { playFanfare } from '../utils/sound';

const MODE_LABELS = {
  addition: 'たしざん',
  subtraction: 'ひきざん',
  multiplication: 'かけざん',
  division: 'わりざん',
};

const ResultScreen = ({ score, total, mode, answers = [], onReplay, onBackToStart }) => {
  const isPerfect = score === total && total > 0;
  const wrongAnswers = answers.filter((item) => !item.isCorrect);

  useEffect(() => {
    playFanfare();
  }, []);

  const getFeedbackMessage = () => {
    if (isPerfect) return 'すごい！ぜんもんせいかい！💮';
    if (score >= Math.ceil(total / 2)) return 'よくがんばったね！👍';
    return 'つぎは もっと できるよ！ファイト！✨';
  };

  return (
    <div className="screen result-screen">
      <h2>けっか はっぴょう！</h2>
      {mode && MODE_LABELS[mode] && (
        <p className="result-mode-badge">{MODE_LABELS[mode]}</p>
      )}

      <div className="score">
        {total}もんちゅう <span className="highlight">{score}</span>もん せいかい！
      </div>

      <div className="feedback">{getFeedbackMessage()}</div>

      {wrongAnswers.length > 0 && (
        <div className="review-section">
          <h3>ふりかえり（まちがえた もんだい）</h3>
          <ul className="review-list">
            {wrongAnswers.map((item, idx) => (
              <li key={idx} className="review-item">
                <span className="review-equation">
                  {item.problem.num1} {item.problem.operator} {item.problem.num2} ={' '}
                  <strong>{item.problem.answer}</strong>
                </span>
                <span className="review-yours">
                  （えらんだ こたえ: {item.selectedAnswer}）
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="result-actions">
        <button type="button" className="btn restart-btn" onClick={onReplay}>
          おなじ モードで もういちど
        </button>
        <button type="button" className="btn secondary-btn" onClick={onBackToStart}>
          モードえらびに もどる
        </button>
      </div>
    </div>
  );
};

export default ResultScreen;
