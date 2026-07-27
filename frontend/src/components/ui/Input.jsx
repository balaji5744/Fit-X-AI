import React from 'react';

export const Input = ({
  label,
  error,
  helperText,
  icon: Icon,
  fullWidth = true,
  className = '',
  style = {},
  ...props
}) => {
  return (
    <div style={{ width: fullWidth ? '100%' : 'auto', marginBottom: '16px' }} className={className}>
      {label && (
        <label
          style={{
            display: 'block',
            fontSize: 'var(--font-size-xs)',
            fontWeight: '700',
            color: 'var(--text-muted)',
            marginBottom: '6px',
            letterSpacing: '0.5px'
          }}
        >
          {label}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {Icon && (
          <div
            style={{
              position: 'absolute',
              left: '14px',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Icon size={16} />
          </div>
        )}
        <input
          style={{
            width: '100%',
            padding: Icon ? '12px 14px 12px 40px' : '12px 14px',
            background: 'var(--bg-card-alt)',
            border: error ? '1.5px solid var(--danger)' : '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-main)',
            fontSize: 'var(--font-size-base)',
            outline: 'none',
            transition: 'border-color var(--transition-fast)',
            ...style
          }}
          {...props}
        />
      </div>
      {error ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--danger)', marginTop: '4px', display: 'block' }}>
          {error}
        </span>
      ) : helperText ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
};

export const Textarea = ({ label, error, helperText, fullWidth = true, rows = 4, style = {}, ...props }) => {
  return (
    <div style={{ width: fullWidth ? '100%' : 'auto', marginBottom: '16px' }}>
      {label && (
        <label
          style={{
            display: 'block',
            fontSize: 'var(--font-size-xs)',
            fontWeight: '700',
            color: 'var(--text-muted)',
            marginBottom: '6px',
            letterSpacing: '0.5px'
          }}
        >
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        style={{
          width: '100%',
          padding: '12px 14px',
          background: 'var(--bg-card-alt)',
          border: error ? '1.5px solid var(--danger)' : '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-main)',
          fontSize: 'var(--font-size-base)',
          outline: 'none',
          resize: 'vertical',
          fontFamily: 'inherit',
          ...style
        }}
        {...props}
      />
      {error ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--danger)', marginTop: '4px', display: 'block' }}>
          {error}
        </span>
      ) : helperText ? (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
};
