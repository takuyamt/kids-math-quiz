import React, { useEffect } from 'react';

const PrivacyModal = ({ t, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 id="privacy-modal-title" className="modal-title">
          {t.privacyTitle}
        </h2>
        <div className="privacy-body">
          {t.privacySections.map((sec) => (
            <section key={sec.heading} className="privacy-section">
              <h3>{sec.heading}</h3>
              <p>{sec.body}</p>
            </section>
          ))}
          <p className="privacy-contact-link">
            <a
              href="https://github.com/takuyamt/kids-math-quiz/issues"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub Issues (takuyamt/kids-math-quiz)
            </a>
          </p>
        </div>
        <button type="button" className="btn modal-close-btn" onClick={onClose}>
          {t.privacyClose}
        </button>
      </div>
    </div>
  );
};

export default PrivacyModal;
