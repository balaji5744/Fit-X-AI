import React, { useState } from 'react';
import GlassCard from './ui/GlassCard';
import Button from './ui/Button';
import { Badge } from './ui/Badge';
import { Calendar, ChevronLeft, ChevronRight, Clock, Flame, Dumbbell, CheckCircle2, XCircle, RefreshCw, Download } from 'lucide-react';

export const WorkoutCalendarView = ({ scheduleList = [], onSelectDate, onReschedule, onExportIcs }) => {
  const [viewMode, setViewMode] = useState('week'); // 'month' | 'week' | 'day'
  const [currentDateIndex, setCurrentDateIndex] = useState(0);

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getStatusStyle = (status, isToday) => {
    if (isToday) {
      return {
        bg: 'linear-gradient(135deg, rgba(245, 196, 0, 0.25), rgba(16, 16, 16, 0.95))',
        border: '2px solid var(--primary)',
        color: 'var(--primary)',
        badge: '🟧 Today',
        badgeVariant: 'primary'
      };
    }
    switch (status) {
      case 'Completed':
        return {
          bg: 'rgba(163, 230, 53, 0.15)',
          border: '1px solid rgba(163, 230, 53, 0.4)',
          color: 'var(--success)',
          badge: '🟩 Completed',
          badgeVariant: 'success'
        };
      case 'Scheduled':
        return {
          bg: 'rgba(59, 130, 246, 0.15)',
          border: '1px solid rgba(59, 130, 246, 0.4)',
          color: 'var(--blue-accent)',
          badge: '🟦 Scheduled',
          badgeVariant: 'accent'
        };
      case 'Missed':
        return {
          bg: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          color: 'var(--danger)',
          badge: '🟥 Missed',
          badgeVariant: 'danger'
        };
      case 'Rest':
      default:
        return {
          bg: 'var(--bg-card-alt)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-muted)',
          badge: '⬜ Rest Day',
          badgeVariant: 'secondary'
        };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Calendar Header Controls */}
      <GlassCard style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Calendar size={20} color="var(--primary)" />
          <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Interactive AI Workout Calendar</h3>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* iCal Export Download */}
          <Button size="sm" variant="secondary" icon={Download} onClick={onExportIcs}>
            Sync to Calendar (.ics)
          </Button>

          {/* Month / Week / Day Switcher */}
          <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '3px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            {['month', 'week', 'day'].map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: viewMode === v ? 'var(--primary)' : 'transparent',
                  color: viewMode === v ? '#000' : 'var(--text-muted)',
                  fontSize: '12px',
                  fontWeight: '800',
                  textTransform: 'capitalize',
                  cursor: 'pointer'
                }}
              >
                {v} View
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* VIEW 1: WEEK VIEW (Interactive Google Calendar Style 7-Day Grid) */}
      {viewMode === 'week' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }} className="responsive-grid-split">
          {scheduleList.map((item, idx) => {
            const styleInfo = getStatusStyle(item.status, item.isToday);
            return (
              <div
                key={item.id || idx}
                onClick={() => onSelectDate && onSelectDate(item)}
                style={{
                  background: styleInfo.bg,
                  border: styleInfo.border,
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  cursor: 'pointer',
                  minHeight: '180px',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  transition: 'all 0.2s ease',
                  boxShadow: item.isToday ? 'var(--glow-primary)' : 'none'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '900', color: '#fff' }}>{item.dayName}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.dayNumber}</span>
                  </div>

                  <div style={{ marginBottom: '8px' }}>
                    <Badge variant={styleInfo.badgeVariant}>{styleInfo.badge}</Badge>
                  </div>

                  <h5 style={{ fontSize: '13px', fontWeight: '800', color: '#fff', margin: '4px 0 2px', lineHeight: '1.3' }}>
                    {item.workoutTitle}
                  </h5>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.targetMuscle}</div>
                </div>

                <div style={{ marginTop: '12px', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{item.durationMinutes ? `${item.durationMinutes} min` : 'Rest'}</span>
                  {item.status === 'Missed' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onReschedule) onReschedule(item);
                      }}
                      style={{ background: 'rgba(239, 68, 68, 0.2)', border: 'none', color: 'var(--danger)', borderRadius: '4px', padding: '2px 6px', fontSize: '10px', fontWeight: '800', cursor: 'pointer' }}
                    >
                      Reschedule
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: MONTH VIEW (30-Day Grid) */}
      {viewMode === 'month' && (
        <GlassCard style={{ padding: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center', fontWeight: '800', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
            {daysOfWeek.map((d) => <div key={d}>{d}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
            {Array.from({ length: 31 }, (_, i) => {
              const dayNum = i + 1;
              const isToday = dayNum === new Date().getDate();
              const isCompleted = dayNum < new Date().getDate() && dayNum % 3 !== 0;
              const isMissed = dayNum < new Date().getDate() && dayNum % 3 === 0;

              return (
                <div
                  key={dayNum}
                  style={{
                    height: '52px',
                    borderRadius: 'var(--radius-sm)',
                    background: isToday ? 'rgba(245, 196, 0, 0.2)' : isCompleted ? 'rgba(163, 230, 53, 0.15)' : isMissed ? 'rgba(239, 68, 68, 0.15)' : 'var(--bg-card-alt)',
                    border: isToday ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                    padding: '6px',
                    fontSize: '11px',
                    fontWeight: '800',
                    color: isToday ? 'var(--primary)' : isCompleted ? 'var(--success)' : isMissed ? 'var(--danger)' : 'var(--text-muted)',
                    display: 'flex',
                    flexDirection: 'column',
                    justify: 'space-between'
                  }}
                >
                  <span>{dayNum}</span>
                  <span style={{ fontSize: '9px', textAlign: 'right' }}>
                    {isToday ? '⭐ Today' : isCompleted ? '🟩 Done' : isMissed ? '🟥 Missed' : '🟦 Plan'}
                  </span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {/* VIEW 3: DAY VIEW */}
      {viewMode === 'day' && (
        <GlassCard style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h4 style={{ fontSize: '18px', fontWeight: '800' }}>Day Agenda — {scheduleList[0]?.date || 'Today'}</h4>
            <Badge variant="primary">Target: {scheduleList[0]?.targetMuscle || 'Chest & Triceps'}</Badge>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Scheduled Routine: <strong>{scheduleList[0]?.workoutTitle || 'Hypertrophy Split'}</strong> • Duration: {scheduleList[0]?.durationMinutes || 45} mins.
          </p>
        </GlassCard>
      )}
    </div>
  );
};

export default WorkoutCalendarView;
