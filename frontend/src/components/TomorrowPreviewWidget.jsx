import React from 'react';
import GlassCard from './ui/GlassCard';
import { Badge } from './ui/Badge';
import { Clock, Moon, Flame, Sparkles, ArrowRight, Apple } from 'lucide-react';

export const TomorrowPreviewWidget = ({ previewData }) => {
  const {
    workoutTitle = 'Back & Biceps Power Split',
    targetMuscle = 'Back & Biceps',
    durationMinutes = 45,
    estimatedCalories = 410,
    recoveryAdvice = 'Prioritize 8 hours sleep tonight & hydrate 3.0L for lat engagement.',
    sleepRecommendation = 'In Bed by 23:00 for optimal GH secretion',
    nutritionReminder = 'Pre-workout carb intake 45 mins prior to session.'
  } = previewData || {};

  return (
    <GlassCard style={{ padding: '20px', background: 'var(--bg-card-alt)', border: '1px solid var(--border-color)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={16} color="var(--primary)" />
          <span style={{ fontSize: '11.5px', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>
            TOMORROW PREVIEW
          </span>
        </div>
        <Badge variant="secondary"><Clock size={12} /> {durationMinutes} mins</Badge>
      </div>

      <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#fff', marginBottom: '4px' }}>
        {workoutTitle}
      </h4>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
        Target: <strong>{targetMuscle}</strong> • {estimatedCalories} kcal
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11.5px' }}>
        <div style={{ background: 'rgba(59, 130, 246, 0.12)', padding: '8px 12px', borderRadius: 'var(--radius-xs)', borderLeft: '3px solid var(--blue-accent)', color: '#fff' }}>
          🌙 <strong>Sleep Advice:</strong> {sleepRecommendation}
        </div>
        <div style={{ background: 'rgba(163, 230, 53, 0.12)', padding: '8px 12px', borderRadius: 'var(--radius-xs)', borderLeft: '3px solid var(--success)', color: '#fff' }}>
          🍳 <strong>Nutrition Cue:</strong> {nutritionReminder}
        </div>
      </div>
    </GlassCard>
  );
};

export default TomorrowPreviewWidget;
