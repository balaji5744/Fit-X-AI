import React from 'react';
import { Check } from 'lucide-react';

export const Checkbox = ({ label, checked = false, onChange, disabled = false, style = {} }) => {
  return (
    <label
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        userSelect: 'none',
        fontSize: 'var(--font-size-base)',
        color: 'var(--text-main)',
        ...style
      }}
    >
      <div
        onClick={() => !disabled && onChange && onChange(!checked)}
        style={{
          width: '20px',
          height: '20px',
          borderRadius: 'var(--radius-xs)',
          border: checked ? 'none' : '1.5px solid var(--border-highlight)',
          background: checked ? 'linear-gradient(135deg, var(--primary), var(--accent))' : 'var(--bg-card-alt)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#000000',
          transition: 'all var(--transition-fast)'
        }}
      >
        {checked && <Check size={14} strokeWidth={3} />}
      </div>
      {label && <span>{label}</span>}
    </label>
  );
};

export const RadioButton = ({ label, checked = false, onChange, disabled = false, style = {} }) => {
  return (
    <label
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        userSelect: 'none',
        fontSize: 'var(--font-size-base)',
        color: 'var(--text-main)',
        ...style
      }}
    >
      <div
        onClick={() => !disabled && onChange && onChange()}
        style={{
          width: '20px',
          height: '20px',
          borderRadius: 'var(--radius-full)',
          border: checked ? '2px solid var(--primary)' : '1.5px solid var(--border-highlight)',
          background: 'var(--bg-card-alt)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all var(--transition-fast)'
        }}
      >
        {checked && (
          <div
            style={{
              width: '10px',
              height: '10px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--primary)'
            }}
          />
        )}
      </div>
      {label && <span>{label}</span>}
    </label>
  );
};

export const SwitchToggle = ({ checked = false, onChange, label, disabled = false }) => {
  return (
    <label
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: label ? '100%' : 'auto',
        gap: '12px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1
      }}
    >
      {label && <span style={{ fontSize: 'var(--font-size-base)', fontWeight: '600' }}>{label}</span>}
      <div
        onClick={() => !disabled && onChange && onChange(!checked)}
        style={{
          width: '42px',
          height: '24px',
          borderRadius: 'var(--radius-full)',
          background: checked ? 'linear-gradient(135deg, var(--primary), var(--accent))' : 'var(--bg-card-alt)',
          border: checked ? 'none' : '1px solid var(--border-color)',
          position: 'relative',
          transition: 'background var(--transition-fast)',
          flexShrink: 0
        }}
      >
        <div
          style={{
            width: '18px',
            height: '18px',
            borderRadius: 'var(--radius-full)',
            background: '#FFFFFF',
            position: 'absolute',
            top: '3px',
            left: checked ? '21px' : '3px',
            transition: 'left var(--transition-fast)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.4)'
          }}
        />
      </div>
    </label>
  );
};
