import React, { useState, useEffect, useRef } from 'react';
import StartScreen from './components/StartScreen';
import QuizScreen from './components/QuizScreen';
import ResultScreen from './components/ResultScreen';
import { generateQuiz } from './utils/mathGenerator';
import { setSoundMuted } from './utils/sound';
import { SUPPORTED_LANGUAGES, isSupportedLanguage, getTranslations } from './utils/i18n';
import './App.css';

const SETTINGS_STORAGE_KEY = 'kids-math-quiz-settings-v1';

const DEFAULT_SETTINGS = {
  questionCount: 5,
  showMultiplication: true,
  showDivision: true,
  isMuted: false,
  language: 'ja',
};

const loadInitialState = () => {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { settings: DEFAULT_SETTINGS, hasSavedLanguage: false };
    }
    const parsed = JSON.parse(raw);
    const hasSavedLanguage = isSupportedLanguage(parsed.language);
    return {
      settings: {
        questionCount: parsed.questionCount === 10 ? 10 : 5,
        showMultiplication: typeof parsed.showMultiplication === 'boolean' ? parsed.showMultiplication : true,
        showDivision: typeof parsed.showDivision === 'boolean' ? parsed.showDivision : true,
        isMuted: typeof parsed.isMuted === 'boolean' ? parsed.isMuted : false,
        language: hasSavedLanguage ? parsed.language : 'ja',
      },
      hasSavedLanguage,
    };
  } catch {
    return { settings: DEFAULT_SETTINGS, hasSavedLanguage: false };
  }
};

function App() {
  const initialRef = useRef(null);
  if (initialRef.current === null) {
    initialRef.current = loadInitialState();
  }

  const [settings, setSettings] = useState(initialRef.current.settings);
  const [gameState, setGameState] = useState('start'); // 'start' | 'quiz' | 'result'
  const [quizData, setQuizData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [gameMode, setGameMode] = useState('addition');
  const [answers, setAnswers] = useState([]);
  const userSelectedLanguageRef = useRef(initialRef.current.hasSavedLanguage);

  const t = getTranslations(settings.language);

  useEffect(() => {
    setSoundMuted(settings.isMuted);
    document.documentElement.lang = settings.language;
    document.title = t.appTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t.metaDescription);
    }
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ストレージ利用不可環境では無視する
    }
  }, [settings, t.appTitle, t.metaDescription]);

  // 初回アクセス時（保存済み言語がない場合）に Cloudflare Pages Function で国判定を行う
  useEffect(() => {
    if (userSelectedLanguageRef.current) return;
    if (typeof window === 'undefined' || typeof window.fetch !== 'function') return;

    const controller = new AbortController();
    window
      .fetch('/api/locale', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || userSelectedLanguageRef.current) return;
        if (isSupportedLanguage(data.language)) {
          setSettings((prev) =>
            prev.language === data.language ? prev : { ...prev, language: data.language }
          );
        }
      })
      .catch(() => {
        // ローカル開発やオフライン環境ではデフォルト言語のまま継続
      });

    return () => controller.abort();
  }, []);

  const updateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleLanguageChange = (e) => {
    const nextLang = e.target.value;
    if (!isSupportedLanguage(nextLang)) return;
    userSelectedLanguageRef.current = true;
    updateSettings({ language: nextLang });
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
      <div className="top-controls">
        <select
          className="lang-select"
          value={settings.language}
          onChange={handleLanguageChange}
          aria-label={t.languageSelectAria}
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              🌐 {lang.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={`sound-toggle-btn ${settings.isMuted ? 'muted' : ''}`}
          onClick={() => updateSettings({ isMuted: !settings.isMuted })}
          aria-pressed={!settings.isMuted}
          aria-label={settings.isMuted ? t.soundTurnOnAria : t.soundTurnOffAria}
        >
          {settings.isMuted ? t.soundOff : t.soundOn}
        </button>
      </div>

      {gameState === 'start' && (
        <StartScreen
          settings={settings}
          t={t}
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
          t={t}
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
          t={t}
          onReplay={replaySameMode}
          onBackToStart={backToStart}
        />
      )}
    </div>
  );
}

export default App;
