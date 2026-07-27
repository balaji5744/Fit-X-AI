import React, { useState } from 'react';

export const Tooltip = ({ text, children, position = 'top' }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          style={{
            position: 'absolute',
            bottom: position === 'top' ? '100%' : 'auto',
            top: position === 'bottom' ? '100%' : 'auto',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: position === 'top' ? '8px' : '0',
            marginTop: position === 'bottom' ? '8px' : '0',
            background: 'var(--bg-card-alt)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-xs)',
            padding: '6px 10px',
            fontSize: '11px',
            fontWeight: '600',
            whiteSpace: 'nowrap',
            zIndex: 500,
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
};

export const SkeletonLoader = ({ width = '100%', height = '20px', borderRadius = 'var(--radius-sm)', style = {} }) => {
  return (
    <div
      className="skeleton-box"
      style={{
        width,
        height,
        borderRadius,
        ...style
      }}
    />
  );
};

export const LoadingSpinner = ({ size = 24, color = 'var(--primary)' }) => {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        className="animate-spin"
        style={{
          width: size,
          height: size,
          border: `2.5px solid rgba(255, 214, 10, 0.2)`,
          borderTopColor: color,
          borderRadius: '50%'
        }}
      />
    </div>
  );
};

export const EmptyState = ({ icon: Icon, title = 'No Data Found', description, actionLabel, onAction }) => {
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
      {Icon && (
        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--bg-card-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--primary)' }}>
          <Icon size={28} />
        </div>
      )}
      <h4 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '800', marginBottom: '6px' }}>{title}</h4>
      {description && <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', maxWidth: '360px', margin: '0 auto 16px' }}>{description}</p>}
      {actionLabel && (
        <button
          onClick={onAction}
          style={{
            padding: '10px 18px',
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            color: '#000',
            fontWeight: '700',
            fontSize: 'var(--font-size-sm)',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
