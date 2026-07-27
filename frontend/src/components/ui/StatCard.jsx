import React from 'react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg = 'var(--bg-card-alt)',
  iconColor = 'var(--primary)',
  trend,
  trendPositive = true,
  onClick
}) => {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '12px 14px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform var(--transition-fast)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--text-muted)' }}>
          {title}
        </span>
        {Icon && (
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-sm)',
              background: iconBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: iconColor
            }}
          >
            <Icon size={16} />
          </div>
        )}
      </div>

      <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', marginBottom: '4px' }}>
        {value}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {subtitle && (
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-dim)' }}>
            {subtitle}
          </span>
        )}
        {trend && (
          <span
            style={{
              fontSize: '11px',
              fontWeight: '700',
              color: trendPositive ? 'var(--success)' : 'var(--danger)'
            }}
          >
            {trendPositive ? '↑' : '↓'} {trend}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
