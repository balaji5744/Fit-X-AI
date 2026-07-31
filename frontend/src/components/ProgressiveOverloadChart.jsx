import React, { useState } from 'react';
import GlassCard from './ui/GlassCard';
import { Badge } from './ui/Badge';
import { TrendingUp, Dumbbell, Zap } from 'lucide-react';

export const ProgressiveOverloadChart = ({ series = [] }) => {
  const [selectedExercise, setSelectedExercise] = useState('benchPress1RM');

  const defaultSeries = series.length > 0 ? series : [
    { label: 'W1', benchPress1RM: 95, squat1RM: 125, deadlift1RM: 150, overheadPress1RM: 60 },
    { label: 'W2', benchPress1RM: 97.5, squat1RM: 127.5, deadlift1RM: 155, overheadPress1RM: 62.5 },
    { label: 'W3', benchPress1RM: 100, squat1RM: 132.5, deadlift1RM: 160, overheadPress1RM: 65 },
    { label: 'W4', benchPress1RM: 105, squat1RM: 140, deadlift1RM: 165, overheadPress1RM: 67.5 }
  ];

  const exerciseOptions = [
    { key: 'benchPress1RM', name: 'Barbell Bench Press', color: 'var(--primary)' },
    { key: 'squat1RM', name: 'Barbell Back Squat', color: 'var(--blue-accent)' },
    { key: 'deadlift1RM', name: 'Conventional Deadlift', color: 'var(--orange-accent)' },
    { key: 'overheadPress1RM', name: 'Overhead Press', color: 'var(--success)' }
  ];

  const currentOption = exerciseOptions.find((o) => o.key === selectedExercise) || exerciseOptions[0];

  const values = defaultSeries.map((s) => s[selectedExercise] || 100);
  const minVal = Math.min(...values) - 5;
  const maxVal = Math.max(...values) + 5;
  const range = maxVal - minVal || 1;

  const points = defaultSeries.map((s, idx) => {
    const x = (idx / (defaultSeries.length - 1)) * 360 + 20;
    const y = 140 - ((s[selectedExercise] - minVal) / range) * 110;
    return { x, y, val: s[selectedExercise], label: s.label };
  });

  const polylineStr = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <GlassCard style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
            <TrendingUp size={14} /> PROGRESSIVE OVERLOAD 1RM CURVE
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#fff' }}>Strength Progression Analytics</h3>
        </div>

        {/* Exercise Selector Pills */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {exerciseOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setSelectedExercise(opt.key)}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: selectedExercise === opt.key ? opt.color : 'var(--bg-card-alt)',
                color: selectedExercise === opt.key ? '#000' : 'var(--text-muted)',
                fontSize: '11.5px',
                fontWeight: '800',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {opt.name.replace('Barbell ', '')}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Line Graph */}
      <div style={{ position: 'relative', width: '100%', height: '170px', marginTop: '10px' }}>
        <svg width="100%" height="160" viewBox="0 0 400 160" style={{ overflow: 'visible' }}>
          {/* Background Grid Lines */}
          <line x1="20" y1="30" x2="380" y2="30" stroke="rgba(255,255,255,0.06)" strokeDasharray="4" />
          <line x1="20" y1="85" x2="380" y2="85" stroke="rgba(255,255,255,0.06)" strokeDasharray="4" />
          <line x1="20" y1="140" x2="380" y2="140" stroke="rgba(255,255,255,0.06)" strokeDasharray="4" />

          {/* Connected Polyline */}
          <polyline
            fill="none"
            stroke={currentOption.color}
            strokeWidth="3"
            points={polylineStr}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="5" fill={currentOption.color} stroke="#000" strokeWidth="2" />
              <text x={p.x} y={p.y - 12} fill="#fff" fontSize="11" fontWeight="800" textAnchor="middle">
                {p.val} kg
              </text>
              <text x={p.x} y="156" fill="var(--text-muted)" fontSize="10" fontWeight="700" textAnchor="middle">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </GlassCard>
  );
};

export default ProgressiveOverloadChart;
