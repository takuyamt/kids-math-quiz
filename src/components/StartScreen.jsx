import React from 'react';

const QUESTION_COUNTS = [5, 10];

const MODES = [
  { id: 'addition', symbol: '+', alwaysVisible: true },
  { id: 'subtraction', symbol: '-', alwaysVisible: true },
  { id: 'multiplication', symbol: '×', settingKey: 'showMultiplication' },
  { id: 'division', symbol: '÷', settingKey: 'showDivision' },
];

const StartScreen = ({ settings, t, onUpdateSettings, onStart }) => {
  const { questionCount, showMultiplication, showDivision } = settings;

  const getTitle = () => {
    const parts = [t.modes.addition, t.modes.subtraction];
    if (showMultiplication) parts.push(t.modes.multiplication);
    if (showDivision) parts.push(t.modes.division);
    return parts.join(t.titleSeparator);
  };

  const visibleModes = MODES.filter(
    (mode) => mode.alwaysVisible || settings[mode.settingKey]
  );

  return (
    <div className="screen start-screen">
      <h1>{getTitle()}</h1>

      <div className="settings">
        <fieldset className="settings-group">
          <legend className="settings-legend">{t.questionCountLegend}</legend>
          <div className="count-selector">
            {QUESTION_COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                className={`count-btn ${questionCount === count ? 'active' : ''}`}
                aria-pressed={questionCount === count}
                onClick={() => onUpdateSettings({ questionCount: count })}
              >
                {t.questionCountOption(count)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="settings-group mode-toggles">
          <legend className="settings-legend">{t.showModesLegend}</legend>
          <div className="toggle-list">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showMultiplication}
                onChange={(e) => onUpdateSettings({ showMultiplication: e.target.checked })}
              />
              {t.modes.multiplication}
            </label>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showDivision}
                onChange={(e) => onUpdateSettings({ showDivision: e.target.checked })}
              />
              {t.modes.division}
            </label>
          </div>
        </fieldset>
      </div>

      <p className="mode-prompt">{t.modePrompt}</p>
      <div className="mode-selection">
        {visibleModes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className="btn start-btn"
            onClick={() => onStart(mode.id, questionCount)}
          >
            {`${t.modes[mode.id]} (${mode.symbol})`}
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
