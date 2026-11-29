import React, { useState, useEffect, useRef } from 'react';
import { playCorrect, playWrong } from '../utils/sound';

const QuizScreen = ({ problem, currentNumber, totalQuestions, t, onAnswer, onQuit }) => {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [confirmingQuit, setConfirmingQuit] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOptionClick = (option) => {
    if (showFeedback || confirmingQuit) return;

    const correct = option === problem.answer;
    setSelectedAnswer(option);
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      playCorrect();
    } else {
      playWrong();
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      onAnswer(correct, option);
    }, 1500);
  };

  const handleConfirmQuit = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onQuit();
  };

  const progressPercent = Math.round((currentNumber / totalQuestions) * 100);

  return (
    <div className={`screen quiz-screen ${showFeedback ? (isCorrect ? 'correct' : 'incorrect') : ''}`}>
      <button
        type="button"
        className="quit-btn"
        onClick={() => setConfirmingQuit(true)}
      >
        {t.quit}
      </button>

      {confirmingQuit && (
        <div className="quit-confirm" role="alertdialog" aria-label={t.quitConfirmAria}>
          <span>{t.quitConfirmText}</span>
          <div className="quit-confirm-actions">
            <button type="button" className="quit-confirm-yes" onClick={handleConfirmQuit}>
              {t.quitConfirmYes}
            </button>
            <button type="button" className="quit-confirm-no" onClick={() => setConfirmingQuit(false)}>
              {t.quitConfirmNo}
            </button>
          </div>
        </div>
      )}

      <div className="quiz-progress">
        <div className="progress-text">
          {t.progressText(currentNumber, totalQuestions)}
        </div>
        <div
          className="progress-bar"
          role="progressbar"
          aria-valuenow={currentNumber}
          aria-valuemin={1}
          aria-valuemax={totalQuestions}
          aria-label={t.progressAria}
        >
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      <div className="problem-display" aria-label={t.problemAria(problem.num1, problem.operator, problem.num2)}>
        <span className="number">{problem.num1}</span>
        <span className="operator">{problem.operator}</span>
        <span className="number">{problem.num2}</span>
        <span className="operator">=</span>
        <span className={`answer-placeholder ${showFeedback ? 'revealed' : ''}`}>
          {showFeedback ? problem.answer : '?'}
        </span>
      </div>

      <div className="options-grid">
        {problem.options.map((option) => (
          <button
            key={option}
            type="button"
            className={`option-btn ${showFeedback && option === problem.answer ? 'correct-answer' : ''} ${showFeedback && option === selectedAnswer && !isCorrect ? 'wrong-answer' : ''}`}
            onClick={() => handleOptionClick(option)}
            disabled={showFeedback || confirmingQuit}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="sr-only" aria-live="polite">
        {showFeedback && (isCorrect ? t.feedbackCorrect : t.feedbackWrong(problem.answer))}
      </div>

      {showFeedback && (
        <div className="feedback-overlay" aria-hidden="true">
          <div className="feedback-icon">{isCorrect ? '⭕' : '❌'}</div>
        </div>
      )}
    </div>
  );
};

export default QuizScreen;
