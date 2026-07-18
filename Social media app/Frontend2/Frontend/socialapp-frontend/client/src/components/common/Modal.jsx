import { useEffect } from 'react';
import { RiCloseLine } from 'react-icons/ri';

const Modal = ({ isOpen, onClose, title, children, maxWidth = 560 }) => {
  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'var(--bg-overlay)',
          zIndex: 1300,
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
      />

      {/* Modal panel */}
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: `min(${maxWidth}px, calc(100vw - 32px))`,
          background: 'var(--bg-card)',
          borderRadius: 24,
          border: '1px solid var(--border-color)',
          zIndex: 1400,
          boxShadow: 'var(--shadow-lg)',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        {title && (
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '18px 24px',
            borderBottom: '1px solid var(--border-color)',
            flexShrink: 0,
          }}>
            <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>
              {title}
            </h2>
            <button className="btn-ghost" onClick={onClose} style={{ padding: 6 }}>
              <RiCloseLine size={20} />
            </button>
          </div>
        )}

        {/* Body */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {children}
        </div>
      </div>
    </>
  );
};

export default Modal;
