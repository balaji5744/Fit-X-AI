import React, { useState } from 'react';
import GlassCard from './ui/GlassCard';
import Button from './ui/Button';
import { Badge } from './ui/Badge';
import { Play, SkipForward, Clock, Flame, Dumbbell, Sparkles, CheckCircle2, RotateCcw, Check, ArrowRight } from 'lucide-react';

export const TodaysWorkoutWidget = ({ workout, onStart, onSkip, onReschedule, onReplaceWithAi, onMarkComplete }) => {
  const [activeStep, setActiveStep] = useState(workout?.status === 'Completed' ? 3 : 1); // 1: Scheduled, 2: Started, 3: Completed, 4: Recovery, 5: Next

  const timelineSteps = [
    { label: 'Scheduled', step: 1, icon: Clock },
    { label: 'Started', step: 2, icon: Play },
    { label: 'Completed', step: 3, icon: CheckCircle2 },
    { label: 'Recovery', step: 4, icon: Flame },
    { label: 'Next Workout', step: 5, icon: ArrowRight }
  ];

  const currentStepNum = activeStep;
  const progressPercent = Math.round((currentStepNum / 5) * 100);

  const title = workout?.title || 'Hypertrophy Chest & Shoulders Power';
  const duration = workout?.durationMinutes || 45;
  const calories = workout?.estimatedCalories || 420;
  const difficulty = workout?.difficulty || 'Intermediate';
  const exercisesCount = workout?.exercises?.length || 4;

  return (
    <GlassCard style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))', border: '1px solid var(--primary)', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Badge variant="primary">🟧 TODAY'S SCHEDULED WORKOUT</Badge>
            <Badge variant="accent">{difficulty}</Badge>
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#fff', margin: '4px 0' }}>{title}</h2>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            {duration} mins • {calories} kcal • {exercisesCount} Exercises
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button size="sm" variant="primary" icon={Play} onClick={() => { setActiveStep(2); if (onStart) onStart(); }}>
            Start Workout
          </Button>
          <Button size="sm" variant="secondary" icon={Check} onClick={() => { setActiveStep(3); if (onMarkComplete) onMarkComplete(); }}>
            Mark Complete
          </Button>
          <Button size="sm" variant="ghost" icon={SkipForward} onClick={onSkip}>
            Skip
          </Button>
          <Button size="sm" variant="ghost" icon={RotateCcw} onClick={onReschedule}>
            Reschedule
          </Button>
          <Button size="sm" variant="ghost" icon={Sparkles} onClick={onReplaceWithAi}>
            Replace AI
          </Button>
        </div>
      </div>

      {/* Feature 7 — Workout Progress Timeline */}
      <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '800', marginBottom: '10px' }}>
          <span style={{ color: 'var(--text-muted)' }}>WORKOUT PROGRESS TIMELINE</span>
          <span style={{ color: 'var(--primary)' }}>{progressPercent}% • Step {currentStepNum} of 5</span>
        </div>

        {/* Timeline Node Steps */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', textAlign: 'center', position: 'relative' }}>
          {timelineSteps.map((s) => {
            const IconComponent = s.icon;
            const isDone = s.step <= currentStepNum;
            const isCurrent = s.step === currentStepNum;

            return (
              <div
                key={s.step}
                onClick={() => setActiveStep(s.step)}
                style={{
                  cursor: 'pointer',
                  background: isCurrent ? 'rgba(245, 196, 0, 0.25)' : isDone ? 'rgba(163, 230, 53, 0.15)' : 'var(--bg-card-alt)',
                  border: isCurrent ? '2px solid var(--primary)' : isDone ? '1px solid var(--success)' : '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '8px 4px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'all 0.2s ease'
                }}
              >
                <IconComponent size={16} color={isCurrent ? 'var(--primary)' : isDone ? 'var(--success)' : 'var(--text-muted)'} />
                <span style={{ fontSize: '11px', fontWeight: '800', color: isCurrent ? '#fff' : isDone ? 'var(--success)' : 'var(--text-muted)' }}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </GlassCard>
  );
};

export default TodaysWorkoutWidget;
