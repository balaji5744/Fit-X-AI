import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  onClick,
  style = {},
  type = 'button',
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          background: 'linear-gradient(135deg, var(--primary), var(--pink-accent))',
          color: '#000000',
          boxShadow: 'var(--glow-primary)',
          border: 'none',
          fontWeight: '800'
        };
      case 'secondary':
        return {
          background: 'rgba(255, 255, 255, 0.07)',
          color: 'var(--text-main)',
          border: '1px solid var(--border-highlight)'
        };
      case 'cta':
        return {
          background: 'linear-gradient(135deg, var(--primary), var(--blue-accent))',
          color: '#000000',
          boxShadow: '0 8px 25px -6px rgba(245, 196, 0, 0.5)',
          border: 'none',
          fontWeight: '800'
        };
      case 'danger':
        return {
          background: 'var(--danger-bg)',
          color: 'var(--danger)',
          border: '1px solid rgba(239, 68, 68, 0.3)'
        };
      case 'ghost':
        return {
          background: 'transparent',
          color: 'var(--text-muted)',
          border: 'none'
        };
      case 'outline':
        return {
          background: 'transparent',
          color: 'var(--primary)',
          border: '1.5px solid var(--primary)'
        };
      default:
        return {};
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { padding: '8px 14px', fontSize: 'var(--font-size-xs)', borderRadius: 'var(--radius-sm)' };
      case 'lg':
        return { padding: '16px 28px', fontSize: 'var(--font-size-lg)', borderRadius: 'var(--radius-lg)' };
      case 'md':
      default:
        return { padding: '12px 22px', fontSize: 'var(--font-size-sm)', borderRadius: 'var(--radius-md)' };
    }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`ripple-button ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        fontWeight: '700',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        width: fullWidth ? '100%' : 'auto',
        transition: 'transform var(--transition-fast), filter var(--transition-fast)',
        ...getVariantStyles(),
        ...getSizeStyles(),
        ...style
      }}
      {...props}
    >
      {loading ? (
        <Loader2 className="animate-spin" size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
      ) : Icon ? (
        <Icon size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
      ) : null}
      {children}
    </button>
  );
};

export default Button;
