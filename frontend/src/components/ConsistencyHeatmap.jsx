import React, { useState } from 'react';
import GlassCard from './ui/GlassCard';
import { Badge } from './ui/Badge';
import { Calendar, CheckCircle2, XCircle, Flame } from 'lucide-react';

export const ConsistencyHeatmap = ({ gridData = [] }) => {
  const [timeframe, setTimeframe] = useState('30d'); // '30d' | '365d'

  const countDays = timeframe === '30d' ? 30 : 60;
  const today = new Date();

  const days = Array.from({ length: countDays }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (countDays - 1 - i));
    const dateStr = d.toISOString().split('T')[0];
    const isToday = i === countDays - 1;
    const isCompleted = i % 4 !== 0 && !isToday;
    const isMissed = i % 7 === 0;

    return {
      date: dateStr,
      dayNum: d.getDate(),
      status: isToday ? 'today' : isMissed ? 'missed' : isCompleted ? 'completed' : 'rest'
    };
  });

  const getSquareColor = (status) => {
    switch (status) {
      case 'today':
        return 'rgba(245, 196, 0, 0.9)';
      case 'completed':
        return 'rgba(163, 230, 53, 0.85)';
      case 'missed':
        return 'rgba(239, 68, 68, 0.85)';
      case 'rest':
      default:
        return 'rgba(255, 255, 255, 0.1)';
    }
  };

  return (
    <GlassCard style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
            <Calendar size={14} /> GITHUB-STYLE WORKOUT HEATMAP
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#fff' }}>Training Consistency Matrix</h3>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '12px', fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(163, 230, 53, 0.85)' }} /> Done</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(239, 68, 68, 0.85)' }} /> Missed</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(255, 255, 255, 0.1)' }} /> Rest</span>
          </div>

          <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '2px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <button onClick={() => setTimeframe('30d')} style={{ padding: '4px 8px', border: 'none', background: timeframe === '30d' ? 'var(--primary)' : 'transparent', color: timeframe === '30d' ? '#000' : 'var(--text-muted)', fontSize: '11px', fontWeight: '800', borderRadius: '4px', cursor: 'pointer' }}>30 Days</button>
            <button onClick={() => setTimeframe('365d')} style={{ padding: '4px 8px', border: 'none', background: timeframe === '365d' ? 'var(--primary)' : 'transparent', color: timeframe === '365d' ? '#000' : 'var(--text-muted)', fontSize: '11px', fontWeight: '800', borderRadius: '4px', cursor: 'pointer' }}>Year View</button>
          </div>
        </div>
      </div>

      {/* Grid Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${timeframe === '30d' ? 10 : 15}, 1fr)`, gap: '6px', padding: '8px 0' }}>
        {days.map((d, idx) => (
          <div
            key={idx}
            title={`${d.date}: ${d.status}`}
            style={{
              height: '32px',
              borderRadius: 'var(--radius-xs)',
              background: getStatusSquareColor(d.status),
              display: 'flex',
              alignItems: 'center',
              justify: 'center',
              fontSize: '10px',
              fontWeight: '800',
              color: d.status === 'today' ? '#000' : '#fff',
              border: d.status === 'today' ? '2px solid var(--primary)' : 'none'
            }}
          >
            {d.dayNum}
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

const getStatusSquareColor = (status) => {
  switch (status) {
    case 'today':
      return 'var(--primary)';
    case 'completed':
      return 'rgba(163, 230, 53, 0.85)';
    case 'missed':
      return 'rgba(239, 68, 68, 0.85)';
    case 'rest':
    default:
      return 'rgba(255, 255, 255, 0.08)';
  }
};

export default ConsistencyHeatmap;
