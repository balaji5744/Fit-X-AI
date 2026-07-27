import React from 'react';
import { X } from 'lucide-react';

export const Drawer = ({ isOpen, onClose, title, children, position = 'bottom' }) => {
  if (!isOpen) return null;

  const isBottom = position === 'bottom';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: isBottom ? 'flex-end' : 'stretch',
        justifyContent: isBottom ? 'center' : position === 'right' ? 'flex-end' : 'flex-start'
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-card)',
          borderTop: isBottom ? '1px solid var(--glass-border)' : 'none',
          borderLeft: position === 'right' ? '1px solid var(--glass-border)' : 'none',
          borderRadius: isBottom ? 'var(--radius-lg) var(--radius-lg) 0 0' : 0,
          width: isBottom ? '100%' : '380px',
          maxWidth: isBottom ? '480px' : '100%',
          maxHeight: isBottom ? '80vh' : '100vh',
          padding: '24px',
          overflowY: 'auto'
        }}
        className="page-fade-enter"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          {title && <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '800' }}>{title}</h3>}
          <button
            onClick={onClose}
            style={{
              background: 'var(--bg-card-alt)',
              border: 'none',
              color: 'var(--text-muted)',
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-full)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Drawer;
