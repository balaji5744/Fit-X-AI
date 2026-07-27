import React from 'react';

export const Badge = ({ children, variant = 'primary', size = 'md', style = {} }) => {
  const getStyles = () => {
    switch (variant) {
      case 'success':
        return { background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid rgba(163, 230, 53, 0.3)' };
      case 'warning':
        return { background: 'var(--warning-bg)', color: 'var(--warning)', border: '1px solid rgba(245, 158, 11, 0.3)' };
      case 'danger':
        return { background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.3)' };
      case 'accent':
        return { background: 'rgba(255, 214, 10, 0.15)', color: 'var(--accent)', border: '1px solid rgba(255, 214, 10, 0.3)' };
      case 'primary':
      default:
        return { background: 'rgba(245, 196, 0, 0.15)', color: 'var(--primary)', border: '1px solid rgba(245, 196, 0, 0.3)' };
    }
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        fontSize: size === 'sm' ? '10px' : 'var(--font-size-xs)',
        fontWeight: '700',
        padding: size === 'sm' ? '2px 8px' : '4px 10px',
        borderRadius: 'var(--radius-full)',
        letterSpacing: '0.3px',
        ...getStyles(),
        ...style
      }}
    >
      {children}
    </span>
  );
};

export const Tag = ({ label, active = false, onClick, icon: Icon, style = {} }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        fontSize: 'var(--font-size-xs)',
        fontWeight: '600',
        padding: '8px 14px',
        borderRadius: 'var(--radius-full)',
        background: active ? 'linear-gradient(135deg, var(--primary), var(--accent))' : 'var(--bg-card-alt)',
        color: active ? '#000000' : 'var(--text-muted)',
        border: active ? 'none' : '1px solid var(--border-color)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)',
        ...style
      }}
    >
      {Icon && <Icon size={12} />}
      {label}
    </button>
  );
};
