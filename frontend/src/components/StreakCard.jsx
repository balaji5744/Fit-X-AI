import React from 'react';
import GlassCard from './ui/GlassCard';
import { Badge } from './ui/Badge';
import { Flame, Award, Calendar, CheckCircle2, XCircle, Star, Trophy } from 'lucide-react';

export const StreakCard = ({ streakData }) => {
  const {
    currentStreak = 12,
    longestStreak = 18,
    totalWorkouts = 28,
    weeklyCompletionPercent = 85,
    calendarGrid = [],
    weeklyProgress = [],
    milestones = []
  } = streakData || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 1. Main Streak Counter Header Card */}
      <GlassCard style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.16), rgba(16, 16, 16, 0.95))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #f5c400, #ff8c00)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontSize: '26px' }} className="animate-breathe">
              🔥
            </div>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                ACTIVE WORKOUT STREAK
              </span>
              <h2 style={{ fontSize: '32px', fontWeight: '900', color: '#fff', margin: '2px 0' }}>
                {currentStreak} <span style={{ fontSize: '20px', color: 'var(--primary)' }}>Days Streak</span>
              </h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Badge variant="primary">Longest: {longestStreak} Days</Badge>
                <Badge variant="success">Total Workouts: {totalWorkouts}</Badge>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '700' }}>Weekly Consistency</div>
            <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--success)' }}>{weeklyCompletionPercent}%</div>
          </div>
        </div>
      </GlassCard>

      {/* 2. Weekly Tracker & 30-Day Streak Calendar */}
      <GlassCard style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={18} color="var(--primary)" /> 30-Day Streak Calendar
          </h3>
          <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>🟩 Completed</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>⬜ Missed</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>⭐ Today</span>
          </div>
        </div>

        {/* 30-Day Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '8px', marginBottom: '24px' }}>
          {(calendarGrid.length > 0
            ? calendarGrid
            : Array.from({ length: 30 }, (_, i) => ({
                dayNumber: i + 1,
                status: i === 29 ? 'today' : i % 4 !== 0 ? 'completed' : 'missed'
              }))
          ).map((item, idx) => {
            const isCompleted = item.status === 'completed';
            const isToday = item.status === 'today';

            return (
              <div
                key={idx}
                title={`Day ${item.dayNumber || idx + 1}: ${item.status}`}
                style={{
                  height: '36px',
                  borderRadius: 'var(--radius-sm)',
                  background: isToday
                    ? 'linear-gradient(135deg, #f5c400, #ffaa00)'
                    : isCompleted
                    ? 'rgba(163, 230, 53, 0.25)'
                    : 'var(--bg-card-alt)',
                  border: isToday
                    ? '2px solid #fff'
                    : isCompleted
                    ? '1px solid rgba(163, 230, 53, 0.5)'
                    : '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: '800',
                  color: isToday ? '#000' : isCompleted ? 'var(--success)' : 'var(--text-dim)',
                  boxShadow: isToday ? 'var(--glow-primary)' : 'none'
                }}
              >
                {isToday ? '⭐' : isCompleted ? '🟩' : '⬜'}
              </div>
            );
          })}
        </div>

        {/* Weekly Progress Row */}
        <div style={{ background: 'var(--bg-card-alt)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-muted)', marginBottom: '8px' }}>
            THIS WEEK'S SCHEDULE
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center' }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
              const isDone = i !== 2 && i <= 4;
              return (
                <div key={day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>{day}</span>
                  {isDone ? (
                    <CheckCircle2 size={18} color="var(--success)" />
                  ) : i === 2 ? (
                    <XCircle size={18} color="var(--danger)" />
                  ) : (
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1px border var(--border-color)', background: 'var(--bg-card-alt)' }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </GlassCard>

      {/* 3. Streak Milestones & Badges */}
      <GlassCard style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Trophy size={18} color="var(--primary)" /> Streak Milestone Badges
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
          {(milestones.length > 0
            ? milestones
            : [
                { days: 3, title: '3-Day Warmup', badge: '🔥', unlocked: true },
                { days: 7, title: '7-Day Consistency King', badge: '⚡', unlocked: true },
                { days: 14, title: '14-Day Iron Will', badge: '🛡️', unlocked: false },
                { days: 30, title: '30-Day Fitness Legend', badge: '👑', unlocked: false },
                { days: 60, title: '60-Day Titan', badge: '🏆', unlocked: false },
                { days: 100, title: '100-Day Centurion', badge: '💎', unlocked: false }
              ]
          ).map((m) => (
            <div
              key={m.days}
              style={{
                background: m.unlocked ? 'rgba(245, 196, 0, 0.12)' : 'var(--bg-card-alt)',
                border: m.unlocked ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '12px',
                textAlign: 'center',
                opacity: m.unlocked ? 1 : 0.45
              }}
            >
              <div style={{ fontSize: '24px', marginBottom: '4px' }}>{m.badge}</div>
              <div style={{ fontSize: '12px', fontWeight: '800', color: m.unlocked ? '#fff' : 'var(--text-muted)' }}>{m.title}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>{m.days} Days Streak</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default StreakCard;
