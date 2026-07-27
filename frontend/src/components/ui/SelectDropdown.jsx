import React from 'react';
import { ChevronDown } from 'lucide-react';

export const SelectDropdown = ({
  label,
  options = [],
  value,
  onChange,
  error,
  placeholder = 'Select an option',
  fullWidth = true,
  style = {},
  ...props
}) => {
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
      <div style={{ position: 'relative' }}>
        <select
          value={value}
          onChange={onChange}
          style={{
            width: '100%',
            padding: '12px 36px 12px 14px',
            background: 'var(--bg-card-alt)',
            border: error ? '1.5px solid var(--danger)' : '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            color: value ? 'var(--text-main)' : 'var(--text-dim)',
            fontSize: 'var(--font-size-base)',
            outline: 'none',
            appearance: 'none',
            cursor: 'pointer',
            ...style
          }}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} style={{ background: '#161616', color: '#fff' }}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          style={{
            position: 'absolute',
            right: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            color: 'var(--text-muted)'
          }}
        />
      </div>
      {error && (
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--danger)', marginTop: '4px', display: 'block' }}>
          {error}
        </span>
      )}
    </div>
  );
};

export default SelectDropdown;
