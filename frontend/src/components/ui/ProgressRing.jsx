import React from 'react';

export const ProgressRing = ({
  progress = 75,
  size = 88,
  strokeWidth = 8,
  color = 'var(--primary)',
  trackColor = 'var(--bg-card-alt)',
  label,
  valueText
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <span style={{ fontSize: size > 80 ? '20px' : '14px', fontWeight: '800', color: 'var(--text-main)' }}>
          {valueText || `${progress}%`}
        </span>
        {label && <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{label}</span>}
      </div>
    </div>
  );
};

export default ProgressRing;
