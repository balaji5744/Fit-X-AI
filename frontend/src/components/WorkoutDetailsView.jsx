import React, { useState, useEffect, useRef } from 'react';
import GlassCard from './ui/GlassCard';
import Button from './ui/Button';
import { Badge } from './ui/Badge';
import { useToast } from './ui/ToastNotification';
import {
  Play,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Dumbbell,
  Pause,
  RotateCcw,
  SkipForward,
  Pencil,
  Trash2,
  Plus,
  Sparkles,
  Award,
  Check
} from 'lucide-react';

// Web Audio API Chime Generator for Rest Timer completion
const playCompletionChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (err) {}
};

export const WorkoutDetailsView = ({ workout, onBack, onFinishWorkout, onUpdateWorkout }) => {
  const { addToast } = useToast();

  const [activeWorkout, setActiveWorkout] = useState(workout);
  const [isActivePlayer, setIsActivePlayer] = useState(false);
  const [personalNote, setPersonalNote] = useState('');

  // Set-Level Tracking state: { 'exIndex_setIndex': boolean }
  const [completedSets, setCompletedSets] = useState({});

  // Active Rest Timer state
  const [restTimerSeconds, setRestTimerSeconds] = useState(0);
  const [isRestTimerRunning, setIsRestTimerRunning] = useState(false);
  const timerRef = useRef(null);

  // Elapsed Workout Timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const workoutTimerRef = useRef(null);

  // Summary state
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  useEffect(() => {
    setActiveWorkout(workout);
  }, [workout]);

  // Elapsed Active Workout Timer
  useEffect(() => {
    if (isActivePlayer && !isSummaryOpen) {
      workoutTimerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(workoutTimerRef.current);
    }
    return () => clearInterval(workoutTimerRef.current);
  }, [isActivePlayer, isSummaryOpen]);

  // Rest Timer Countdown
  useEffect(() => {
    if (isRestTimerRunning && restTimerSeconds > 0) {
      timerRef.current = setInterval(() => {
        setRestTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRestTimerRunning(false);
            playCompletionChime();
            if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
            addToast('🔔 Rest time complete! Get ready for your next set.', 'success');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRestTimerRunning, restTimerSeconds]);

  const exercises = activeWorkout?.exercises || [];
  let totalTargetSetsCount = 0;
  exercises.forEach((ex) => {
    totalTargetSetsCount += Number(ex.targetSets || 3);
  });

  const completedSetsCount = Object.values(completedSets).filter(Boolean).length;
  const progressPercent = totalTargetSetsCount > 0 ? Math.round((completedSetsCount / totalTargetSetsCount) * 100) : 0;

  const handleToggleSet = (exIdx, setIdx, restSeconds = 60) => {
    const key = `${exIdx}_${setIdx}`;
    const nextState = !completedSets[key];

    setCompletedSets((prev) => ({
      ...prev,
      [key]: nextState
    }));

    // Start rest timer automatically when set is completed
    if (nextState) {
      setRestTimerSeconds(restSeconds || 60);
      setIsRestTimerRunning(true);
      addToast(`Set ${setIdx + 1} completed! Rest timer started (${restSeconds}s)`, 'info');
    }

    // Check if workout is 100% completed
    const newCount = nextState ? completedSetsCount + 1 : completedSetsCount - 1;
    if (newCount >= totalTargetSetsCount && totalTargetSetsCount > 0) {
      setTimeout(() => {
        setIsSummaryOpen(true);
        addToast('🎉 Outstanding! All sets completed!', 'success');
      }, 500);
    }
  };

  const handlePauseRestTimer = () => setIsRestTimerRunning(false);
  const handleResumeRestTimer = () => {
    if (restTimerSeconds > 0) setIsRestTimerRunning(true);
  };
  const handleSkipRestTimer = () => {
    setIsRestTimerRunning(false);
    setRestTimerSeconds(0);
  };
  const handleAdd10s = () => {
    setRestTimerSeconds((prev) => prev + 10);
    setIsRestTimerRunning(true);
  };

  const handleDeleteExercise = (exIdx) => {
    if (exercises.length <= 1) {
      return addToast('Workout must have at least 1 exercise', 'warning');
    }
    const updatedExercises = exercises.filter((_, idx) => idx !== exIdx);
    const updatedWorkout = { ...activeWorkout, exercises: updatedExercises };
    setActiveWorkout(updatedWorkout);
    if (onUpdateWorkout) onUpdateWorkout(updatedWorkout);
    addToast('Exercise removed', 'info');
  };

  const handleFinishWorkoutSubmit = () => {
    const caloriesBurned = Math.round((elapsedSeconds / 60) * 9.5) || activeWorkout.estimatedCalories;
    onFinishWorkout({
      workoutId: activeWorkout.id,
      durationSeconds: elapsedSeconds,
      caloriesBurned,
      completedSetsCount,
      personalNote
    });
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ width: '100%' }} className="page-fade-enter">
      {/* Top Controls Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onBack}>
          Back to Workouts
        </Button>

        {!isActivePlayer ? (
          <Button variant="primary" icon={Play} onClick={() => setIsActivePlayer(true)}>
            Start Active Workout
          </Button>
        ) : (
          <Button variant="danger" icon={CheckCircle2} onClick={() => setIsSummaryOpen(true)}>
            Finish & Save Workout
          </Button>
        )}
      </div>

      {/* Workout Header Card */}
      <GlassCard style={{ padding: '24px', marginBottom: '24px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Badge variant="primary">{activeWorkout.difficulty || 'Intermediate'}</Badge>
              {activeWorkout.isGroqAi && <Badge variant="accent"><Sparkles size={12} /> Groq AI Generated</Badge>}
            </div>
            <h1 style={{ fontSize: '26px', fontWeight: '800', margin: '4px 0' }}>{activeWorkout.title}</h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{activeWorkout.description}</p>
          </div>

          <div style={{ display: 'flex', gap: '16px', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>DURATION</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--primary)' }}>
                {isActivePlayer ? formatTime(elapsedSeconds) : `${activeWorkout.durationMinutes} min`}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>CALORIES</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent)' }}>
                {activeWorkout.estimatedCalories} kcal
              </div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>EXERCISES</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--success)' }}>
                {exercises.length}
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Set Completion Progress Bar */}
        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: '800', marginBottom: '6px' }}>
            <span>Workout Progress</span>
            <span style={{ color: 'var(--primary)' }}>{progressPercent}% • ({completedSetsCount} of {totalTargetSetsCount} sets completed)</span>
          </div>
          <div style={{ height: '8px', background: 'var(--bg-card-alt)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${progressPercent}%`,
                background: 'linear-gradient(90deg, var(--primary), var(--accent))',
                borderRadius: 'var(--radius-full)',
                transition: 'width 0.4s ease'
              }}
            />
          </div>
        </div>
      </GlassCard>

      {/* Floating Active Rest Timer Overlay */}
      {restTimerSeconds > 0 && (
        <GlassCard
          style={{
            position: 'sticky',
            top: '16px',
            zIndex: 90,
            padding: '14px 20px',
            marginBottom: '24px',
            background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.25), rgba(0, 0, 0, 0.95))',
            border: '1px solid var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: 'var(--glow-primary)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Clock size={22} className="animate-spin" color="var(--primary)" />
            <div>
              <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>REST TIMER</div>
              <div style={{ fontSize: '22px', fontWeight: '900', color: '#fff' }}>{formatTime(restTimerSeconds)}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {isRestTimerRunning ? (
              <Button size="sm" variant="ghost" icon={Pause} onClick={handlePauseRestTimer}>
                Pause
              </Button>
            ) : (
              <Button size="sm" variant="secondary" icon={Play} onClick={handleResumeRestTimer}>
                Resume
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={handleAdd10s}>
              +10s
            </Button>
            <Button size="sm" variant="primary" icon={SkipForward} onClick={handleSkipRestTimer}>
              Skip
            </Button>
          </div>
        </GlassCard>
      )}

      {/* Exercises List */}
      <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Dumbbell size={20} color="var(--primary)" /> Exercise Routine & Set Log
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
        {exercises.map((ex, exIdx) => {
          const targetSetsNum = Number(ex.targetSets || 3);
          const setsArray = Array.from({ length: targetSetsNum }, (_, i) => i);

          return (
            <GlassCard key={ex.exerciseId || exIdx} style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  {/* Visual Muscle Group Icon Badge */}
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(245, 196, 0, 0.12)',
                      border: '1px solid rgba(245, 196, 0, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary)'
                    }}
                  >
                    <Dumbbell size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '16px', fontWeight: '800' }}>{ex.name}</h4>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Target: <strong style={{ color: '#fff' }}>{ex.targetSets} sets × {ex.targetReps} reps</strong> • {ex.targetWeight ? `${ex.targetWeight} kg` : 'Bodyweight'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    title="Delete Exercise"
                    onClick={() => handleDeleteExercise(exIdx)}
                    style={{ background: 'rgba(239, 68, 68, 0.15)', border: 'none', color: 'var(--danger)', borderRadius: 'var(--radius-xs)', padding: '6px 8px', cursor: 'pointer' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {ex.instructions && (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', background: 'var(--bg-card-alt)', padding: '8px 12px', borderRadius: 'var(--radius-xs)', marginBottom: '14px' }}>
                  💡 <strong>Form:</strong> {ex.instructions}
                </p>
              )}

              {/* Set-Level Completion Checkboxes */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {setsArray.map((sIdx) => {
                  const isChecked = Boolean(completedSets[`${exIdx}_${sIdx}`]);
                  return (
                    <button
                      key={sIdx}
                      onClick={() => handleToggleSet(exIdx, sIdx, ex.restSeconds)}
                      style={{
                        padding: '10px 16px',
                        borderRadius: 'var(--radius-md)',
                        border: isChecked ? '1px solid var(--success)' : '1px solid var(--border-color)',
                        background: isChecked ? 'rgba(163, 230, 53, 0.2)' : 'var(--bg-card-alt)',
                        color: isChecked ? 'var(--success)' : 'var(--text-muted)',
                        fontWeight: '800',
                        fontSize: '13px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {isChecked ? <CheckCircle2 size={16} color="var(--success)" /> : <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '2px solid var(--text-muted)' }} />}
                      Set {sIdx + 1} {isChecked ? '☑' : '☐'}
                    </button>
                  );
                })}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Workout Summary Overlay / Modal */}
      {isSummaryOpen && (
        <GlassCard
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            background: 'rgba(10, 10, 10, 0.95)',
            backdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px'
          }}
        >
          <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center', padding: '32px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--primary)', boxShadow: 'var(--glow-primary)' }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🏆</div>
            <h2 style={{ fontSize: '26px', fontWeight: '900', color: '#fff' }}>Workout Completed!</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Awesome performance! Your workout session has been logged and your streak updated.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px', textAlign: 'left' }}>
              <div style={{ background: 'var(--bg-card-alt)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>TIME ELAPSED</span>
                <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--primary)' }}>{formatTime(elapsedSeconds)}</div>
              </div>
              <div style={{ background: 'var(--bg-card-alt)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ESTIMATED CALORIES</span>
                <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent)' }}>
                  {Math.round((elapsedSeconds / 60) * 9.5) || activeWorkout.estimatedCalories} kcal
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '20px', textAlign: 'left' }}>
              <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Personal Notes / Post Workout Reflection
              </label>
              <textarea
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="e.g. Felt strong on bench press! Increased weight on set 3."
                style={{ width: '100%', height: '70px', background: 'var(--bg-card-alt)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px', color: '#fff', fontSize: '13px', outline: 'none' }}
              />
            </div>

            <Button variant="primary" fullWidth size="lg" icon={Check} onClick={handleFinishWorkoutSubmit}>
              Save Session & Update Streak
            </Button>
          </div>
        </GlassCard>
      )}
    </div>
  );
};

export default WorkoutDetailsView;
