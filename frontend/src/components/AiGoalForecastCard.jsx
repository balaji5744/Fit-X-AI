import React from 'react';
import GlassCard from './ui/GlassCard';
import { Badge } from './ui/Badge';
import { Sparkles, Calendar, TrendingUp, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';

export const AiGoalForecastCard = ({ forecastData }) => {
  const {
    performanceScore = 88,
    estimatedGoalCompletionDate = '2026-10-15',
    goalAchievementProbabilityPercent = 92,
    requiredWeeklyPace = '+0.4 kg lean mass / week',
    plateauRisk = 'Low',
    plateauWarning = 'Progressive overload velocity is optimal. No plateau detected in current 1RM trend.',
    strongestHabit = 'Hydration Target (94% adherence)',
    weakestHabit = 'Sleep Duration (82% adherence)',
    weeklyNarrative = 'Solid 30-day progression! Total volume lifted reached 18,450 kg with consistent 4-day training splits.',
    recommendedAdjustments = [
      'Increase Incline Bench Press working weight by +2.5 kg next session',
      'Add 250ml water post-workout on heavy leg training days'
    ]
  } = forecastData || {};

  return (
    <GlassCard style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))', border: '1px solid var(--primary)', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <Sparkles size={14} /> GROQ AI PREDICTIVE GOAL ENGINE
          </div>
          <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#fff', margin: '2px 0' }}>
            Estimated Goal Completion: <span style={{ color: 'var(--primary)' }}>{estimatedGoalCompletionDate}</span>
          </h3>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Required Pace: <strong>{requiredWeeklyPace}</strong> • Probability: <strong>{goalAchievementProbabilityPercent}%</strong>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ textAlign: 'center', background: 'var(--bg-card-alt)', padding: '10px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '800' }}>PERFORMANCE SCORE</div>
            <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--primary)' }}>{performanceScore}/100</div>
          </div>
        </div>
      </div>

      {/* Grid Status Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '18px' }}>
        <div style={{ background: 'var(--bg-card-alt)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} color="var(--success)" /> PLATEAU RISK STATUS
          </div>
          <div style={{ fontSize: '14px', fontWeight: '800', color: plateauRisk === 'Low' ? 'var(--success)' : 'var(--orange-accent)' }}>
            {plateauRisk} Risk • Velocity Optimal
          </div>
        </div>

        <div style={{ background: 'var(--bg-card-alt)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '4px' }}>STRONGEST HABIT</div>
          <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--primary)' }}>{strongestHabit}</div>
        </div>

        <div style={{ background: 'var(--bg-card-alt)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '4px' }}>WEAKEST HABIT</div>
          <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--orange-accent)' }}>{weakestHabit}</div>
        </div>
      </div>

      {/* Narrative & Recommendations */}
      <div style={{ fontSize: '13px', color: '#fff', lineHeight: '1.5', background: 'rgba(0,0,0,0.3)', padding: '14px', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--primary)' }}>
        <div style={{ fontWeight: '800', marginBottom: '4px', color: 'var(--primary)' }}>🤖 Groq AI Predictive Narrative:</div>
        <div>{weeklyNarrative}</div>

        {recommendedAdjustments.length > 0 && (
          <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
            <strong>Suggested Adjustments:</strong>
            <ul style={{ margin: '4px 0 0 16px', padding: 0 }}>
              {recommendedAdjustments.map((adj, i) => (
                <li key={i}>{adj}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default AiGoalForecastCard;
