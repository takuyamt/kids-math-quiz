import React, { useEffect } from 'react';
import { playFanfare } from '../utils/sound';

const ResultScreen = ({ score, total, mode, answers = [], t, onReplay, onBackToStart }) => {
  const isPerfect = score === total && total > 0;
  const wrongAnswers = answers.filter((item) => !item.isCorrect);

  useEffect(() => {
    playFanfare();
  }, []);

  const getFeedbackMessage = () => {
    if (isPerfect) return t.resultPerfect;
    if (score >= Math.ceil(total / 2)) return t.resultGood;
    return t.resultEncourage;
  };

  return (
    <div className="screen result-screen">
      <h2>{t.resultHeading}</h2>
      {mode && t.modes[mode] && (
        <p className="result-mode-badge">{t.modes[mode]}</p>
      )}

      <div className="score">
        {t.scoreBefore(total)}
        <span className="highlight">{score}</span>
        {t.scoreAfter(total)}
      </div>

      <div className="feedback">{getFeedbackMessage()}</div>

      {wrongAnswers.length > 0 && (
        <div className="review-section">
          <h3>{t.reviewHeading}</h3>
          <ul className="review-list">
            {wrongAnswers.map((item, idx) => (
              <li key={idx} className="review-item">
                <span className="review-equation">
                  {item.problem.num1} {item.problem.operator} {item.problem.num2} ={' '}
                  <strong>{item.problem.answer}</strong>
                </span>
                <span className="review-yours">
                  {t.reviewYours(item.selectedAnswer)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="result-actions">
        <button type="button" className="btn restart-btn" onClick={onReplay}>
          {t.replaySameMode}
        </button>
        <button type="button" className="btn secondary-btn" onClick={onBackToStart}>
          {t.backToStart}
        </button>
      </div>
    </div>
  );
};

export default ResultScreen;
