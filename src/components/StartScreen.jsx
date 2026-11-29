import React from 'react';

const QUESTION_COUNTS = [5, 10];

const MODES = [
  { id: 'addition', label: 'たしざん (+)', alwaysVisible: true },
  { id: 'subtraction', label: 'ひきざん (-)', alwaysVisible: true },
  { id: 'multiplication', label: 'かけざん (×)', settingKey: 'showMultiplication' },
  { id: 'division', label: 'わりざん (÷)', settingKey: 'showDivision' },
];

const StartScreen = ({ settings, onUpdateSettings, onStart }) => {
  const { questionCount, showMultiplication, showDivision } = settings;

  const getTitle = () => {
    const parts = ['たしざん', 'ひきざん'];
    if (showMultiplication) parts.push('かけざん');
    if (showDivision) parts.push('わりざん');
    return parts.join('・');
  };

  const visibleModes = MODES.filter(
    (mode) => mode.alwaysVisible || settings[mode.settingKey]
  );

  return (
    <div className="screen start-screen">
      <h1>{getTitle()}</h1>

      <div className="settings">
        <fieldset className="settings-group">
          <legend className="settings-legend">もんだいすう</legend>
          <div className="count-selector">
            {QUESTION_COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                className={`count-btn ${questionCount === count ? 'active' : ''}`}
                aria-pressed={questionCount === count}
                onClick={() => onUpdateSettings({ questionCount: count })}
              >
                {count}もん
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="settings-group mode-toggles">
          <legend className="settings-legend">ひょうじするモード</legend>
          <div className="toggle-list">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showMultiplication}
                onChange={(e) => onUpdateSettings({ showMultiplication: e.target.checked })}
              />
              かけざん
            </label>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showDivision}
                onChange={(e) => onUpdateSettings({ showDivision: e.target.checked })}
              />
              わりざん
            </label>
          </div>
        </fieldset>
      </div>

      <p className="mode-prompt">モードをえらんでね！</p>
      <div className="mode-selection">
        {visibleModes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className="btn start-btn"
            onClick={() => onStart(mode.id, questionCount)}
          >
            {mode.label}
          </button>
        ))}
      </div>
      <div className="decorations" aria-hidden="true">
        <span>🍎</span>
        <span>🤖</span>
        <span>⭐</span>
      </div>
    </div>
  );
};

export default StartScreen;
