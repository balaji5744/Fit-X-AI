import React from 'react';

export const GlassCard = ({ children, className = '', hover = false, style = {}, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`glass-card ${hover ? 'glass-card-hover' : ''} ${className}`}
      style={{
        padding: '20px',
        transition: 'all var(--transition-normal)',
        cursor: onClick ? 'pointer' : 'default',
        ...style
      }}
    >
      {children}
    </div>
  );
};

export default GlassCard;
