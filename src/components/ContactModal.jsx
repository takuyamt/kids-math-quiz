import React, { useEffect } from 'react';

const CONTACT_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSeTlByBHrb-ENhMqZc5Mwlg4a0ERA7Celp2XUpbg412Uy_Liw/viewform';
const CONTACT_FORM_EMBED_URL = `${CONTACT_FORM_URL}?embedded=true`;

const ContactModal = ({ t, onClose }) => {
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
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <div className="modal-content contact-modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 id="contact-modal-title" className="modal-title">
          {t.contactTitle}
        </h2>
        <div className="contact-iframe-wrapper">
          <iframe
            src={CONTACT_FORM_EMBED_URL}
            title={t.contactTitle}
            className="contact-iframe"
            loading="lazy"
          >
            Loading…
          </iframe>
        </div>
        <p className="contact-external-link">
          <a href={CONTACT_FORM_URL} target="_blank" rel="noopener noreferrer">
            {t.contactOpenExternal}
          </a>
        </p>
        <button type="button" className="btn modal-close-btn" onClick={onClose}>
          {t.privacyClose}
        </button>
      </div>
    </div>
  );
};

export default ContactModal;
