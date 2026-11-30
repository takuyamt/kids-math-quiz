import React, { useState, useEffect, useRef } from 'react';
import StartScreen from './components/StartScreen';
import QuizScreen from './components/QuizScreen';
import ResultScreen from './components/ResultScreen';
import { generateQuiz } from './utils/mathGenerator';
import { setSoundMuted } from './utils/sound';
import {
  SUPPORTED_LANGUAGES,
  LANGUAGE_TO_PATH,
  isSupportedLanguage,
  getLanguageFromPathname,
  getTranslations,
} from './utils/i18n';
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
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const urlLanguage = getLanguageFromPathname(pathname);

  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return {
        settings: { ...DEFAULT_SETTINGS, language: urlLanguage || 'ja' },
        hasExplicitLanguage: Boolean(urlLanguage),
      };
    }
    const parsed = JSON.parse(raw);
    const hasSavedLanguage = isSupportedLanguage(parsed.language);
    const resolvedLanguage = urlLanguage || (hasSavedLanguage ? parsed.language : 'ja');
    return {
      settings: {
        questionCount: parsed.questionCount === 10 ? 10 : 5,
        showMultiplication: typeof parsed.showMultiplication === 'boolean' ? parsed.showMultiplication : true,
        showDivision: typeof parsed.showDivision === 'boolean' ? parsed.showDivision : true,
        isMuted: typeof parsed.isMuted === 'boolean' ? parsed.isMuted : false,
        language: resolvedLanguage,
      },
      hasExplicitLanguage: Boolean(urlLanguage || hasSavedLanguage),
    };
  } catch {
    return {
      settings: { ...DEFAULT_SETTINGS, language: urlLanguage || 'ja' },
      hasExplicitLanguage: Boolean(urlLanguage),
    };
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
  const userSelectedLanguageRef = useRef(initialRef.current.hasExplicitLanguage);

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

  // 初回アクセス時（URL指定・保存済み言語がない場合）に Cloudflare Pages Function で国判定を行う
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

    const nextPath = LANGUAGE_TO_PATH[nextLang];
    if (nextPath && typeof window !== 'undefined' && window.history?.replaceState) {
      try {
        window.history.replaceState(null, '', nextPath);
      } catch {
        // history 操作不可環境では無視
      }
    }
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
    <div className="app-wrapper">
      <main className="app-container">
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
      </main>

      <footer className="site-footer">
        {gameState !== 'quiz' && (
          <section className="home-content" aria-label={t.parentsSummary}>
            <h2 className="home-content-title">{t.parentsSummary}</h2>
            <p className="home-content-desc">{t.parentsDescription}</p>
            <div className="home-guide-links">
              <a href="/guide/addition/" className="home-guide-card">
                <strong>{t.modes.addition} (+)</strong>
                <span>1〜10 / {t.guideLink}</span>
              </a>
              <a href="/guide/subtraction/" className="home-guide-card">
                <strong>{t.modes.subtraction} (-)</strong>
                <span>1〜10 / {t.guideLink}</span>
              </a>
              <a href="/guide/multiplication/" className="home-guide-card">
                <strong>{t.modes.multiplication} (×)</strong>
                <span>1×1〜9×9 / {t.guideLink}</span>
              </a>
              <a href="/guide/division/" className="home-guide-card">
                <strong>{t.modes.division} (÷)</strong>
                <span>1〜9 / {t.guideLink}</span>
              </a>
            </div>
            <p className="home-roadmap-link">
              <a href="/guide/roadmap/">{t.guideLink} &rarr;</a>
            </p>
          </section>
        )}

        <div className="footer-links">
          <nav className="footer-policy-links" aria-label="サイト情報">
            <a href="/guide/" className="footer-link-btn">{t.guideLink}</a>
            <span className="footer-sep" aria-hidden="true">|</span>
            <a href="/about/" className="footer-link-btn">{t.aboutLink}</a>
            <span className="footer-sep" aria-hidden="true">|</span>
            <a href="/privacy/" className="footer-link-btn">{t.privacyLink}</a>
            <span className="footer-sep" aria-hidden="true">|</span>
            <a href="/contact/" className="footer-link-btn">{t.contactLink}</a>
          </nav>
          <nav className="lang-links" aria-label={t.languageSelectAria}>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <a
                key={lang.code}
                href={lang.path}
                hrefLang={lang.code === 'zh-TW' ? 'zh-Hant' : lang.code}
                onClick={(e) => {
                  e.preventDefault();
                  handleLanguageChange({ target: { value: lang.code } });
                }}
              >
                {lang.label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default App;
