import React, { useState, useEffect } from 'react';
import StartScreen from './components/StartScreen';
import QuizScreen from './components/QuizScreen';
import ResultScreen from './components/ResultScreen';
import { generateQuiz } from './utils/mathGenerator';
import { setSoundMuted } from './utils/sound';
import './App.css';

const SETTINGS_STORAGE_KEY = 'kids-math-quiz-settings-v1';

const DEFAULT_SETTINGS = {
  questionCount: 5,
  showMultiplication: true,
  showDivision: true,
  isMuted: false,
};

const loadSettings = () => {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      questionCount: parsed.questionCount === 10 ? 10 : 5,
      showMultiplication: typeof parsed.showMultiplication === 'boolean' ? parsed.showMultiplication : true,
      showDivision: typeof parsed.showDivision === 'boolean' ? parsed.showDivision : true,
      isMuted: typeof parsed.isMuted === 'boolean' ? parsed.isMuted : false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [gameState, setGameState] = useState('start'); // 'start' | 'quiz' | 'result'
  const [quizData, setQuizData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [gameMode, setGameMode] = useState('addition');
  const [answers, setAnswers] = useState([]);

  useEffect(() => {
    setSoundMuted(settings.isMuted);
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ストレージ利用不可環境では無視する
    }
  }, [settings]);

  const updateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const startGame = (mode, count = settings.questionCount) => {
    setGameMode(mode);
    const newQuiz = generateQuiz(count, mode);
    setQuizData(newQuiz);
    setCurrentIndex(0);
    setScore(0);
    setAnswers([]);
    setGameState('quiz');
  };

  const handleAnswer = (isCorrect, selectedAnswer) => {
    const currentProblem = quizData[currentIndex];
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
    setAnswers((prev) => [
      ...prev,
      { problem: currentProblem, selectedAnswer, isCorrect },
    ]);

    if (currentIndex < quizData.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setGameState('result');
    }
  };

  const replaySameMode = () => {
    startGame(gameMode, settings.questionCount);
  };

  const backToStart = () => {
    setGameState('start');
  };

  return (
    <div className="app-container">
      <button
        type="button"
        className={`sound-toggle-btn ${settings.isMuted ? 'muted' : ''}`}
        onClick={() => updateSettings({ isMuted: !settings.isMuted })}
        aria-pressed={!settings.isMuted}
        aria-label={settings.isMuted ? 'おとを オンにする' : 'おとを オフにする'}
      >
        {settings.isMuted ? '🔇 おとOFF' : '🔊 おとON'}
      </button>

      {gameState === 'start' && (
        <StartScreen
          settings={settings}
          onUpdateSettings={updateSettings}
          onStart={startGame}
        />
      )}

      {gameState === 'quiz' && quizData.length > 0 && (
        <QuizScreen
          key={currentIndex}
          problem={quizData[currentIndex]}
          currentNumber={currentIndex + 1}
          totalQuestions={quizData.length}
          onAnswer={handleAnswer}
          onQuit={backToStart}
        />
      )}

      {gameState === 'result' && (
        <ResultScreen
          score={score}
          total={quizData.length}
          mode={gameMode}
          answers={answers}
          onReplay={replaySameMode}
          onBackToStart={backToStart}
        />
      )}
    </div>
  );
}

export default App;
