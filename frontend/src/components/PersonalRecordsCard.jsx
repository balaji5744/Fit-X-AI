import React from 'react';
import GlassCard from './ui/GlassCard';
import { Badge } from './ui/Badge';
import { Award, Trophy, Flame, Zap, Dumbbell, Star } from 'lucide-react';

export const PersonalRecordsCard = ({ records = [] }) => {
  const defaultRecords = records.length > 0 ? records : [
    { id: 'pr_1', title: 'Barbell Deadlift Max', value: '165 kg', badge: '🏆', date: 'Yesterday', category: 'Strength' },
    { id: 'pr_2', title: 'Barbell Bench Press 1RM', value: '105 kg', badge: '🔥', date: '3 days ago', category: 'Strength' },
    { id: 'pr_3', title: 'Highest Workout Calories', value: '710 kcal', badge: '⚡', date: '1 week ago', category: 'Endurance' },
    { id: 'pr_4', title: 'Longest Workout Streak', value: '18 Days', badge: '🛡️', date: 'Active', category: 'Consistency' },
    { id: 'pr_5', title: 'Max Pull-Ups Set', value: '18 Reps', badge: '💎', date: '2 weeks ago', category: 'Bodyweight' }
  ];

  return (
    <GlassCard style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
            <Trophy size={14} /> PERSONAL BESTS HALL OF FAME
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#fff' }}>Personal Records Dashboard</h3>
        </div>
        <Badge variant="primary">5 Unlocked Records</Badge>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        {defaultRecords.map((rec) => (
          <div
            key={rec.id}
            style={{
              background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.08), rgba(20, 20, 20, 0.9))',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              justify: 'space-between',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <span style={{ fontSize: '24px' }}>{rec.badge}</span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', background: 'var(--bg-card-alt)', padding: '2px 6px', borderRadius: '4px' }}>
                {rec.date}
              </span>
            </div>

            <div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '2px' }}>{rec.title}</div>
              <div style={{ fontSize: '20px', fontWeight: '900', color: 'var(--primary)' }}>{rec.value}</div>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

export default PersonalRecordsCard;
