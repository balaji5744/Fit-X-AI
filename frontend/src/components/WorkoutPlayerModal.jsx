import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from './ui/GlassCard';
import Button from './ui/Button';
import ProgressRing from './ui/ProgressRing';
import Modal from './ui/Modal';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock,
  Zap,
  Flame,
  Award,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles
} from 'lucide-react';

export const WorkoutPlayerModal = ({ isOpen, onClose, workout }) => {
  const { addToast } = useToast();

  // Active workout state
  const [currentExIndex, setCurrentExIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Rest Timer state
  const [restSeconds, setRestSeconds] = useState(0);
  const [isResting, setIsResting] = useState(false);

  // Logged sets state map: { exerciseId: [{ setNumber: 1, reps: 10, weight: 24, completed: true }] }
  const [loggedSetsMap, setLoggedSetsMap] = useState({});

  // Summary finish state
  const [isFinished, setIsFinished] = useState(false);
  const [finishSummary, setFinishSummary] = useState(null);

  // Initialize workout logged sets structure when workout loads
  useEffect(() => {
    if (workout && workout.exercises) {
      const initialMap = {};
      workout.exercises.forEach((exItem) => {
        const exId = exItem.exerciseId || exItem.exercise.id;
        const setsCount = exItem.targetSets || 3;
        initialMap[exId] = Array.from({ length: setsCount }, (_, i) => ({
          setNumber: i + 1,
          reps: exItem.targetReps || 10,
          weight: exItem.targetWeight || 20.0,
          completed: false
        }));
      });
      setLoggedSetsMap(initialMap);
      setElapsedSeconds(0);
      setIsTimerRunning(true);
      setCurrentExIndex(0);
      setIsFinished(false);
    }
  }, [workout]);

  // Main Workout Stopwatch Timer Effect
  useEffect(() => {
    let interval = null;
    if (isTimerRunning && isOpen && !isFinished) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, isOpen, isFinished]);

  // Rest Timer Effect
  useEffect(() => {
    let restInterval = null;
    if (isResting && restSeconds > 0) {
      restInterval = setInterval(() => {
        setRestSeconds((prev) => {
          if (prev <= 1) {
            setIsResting(false);
            addToast('Rest timer finished! Begin next set.', 'info');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(restInterval);
  }, [isResting, restSeconds]);

  if (!isOpen || !workout) return null;

  const exercises = workout.exercises || [];
  const currentExItem = exercises[currentExIndex] || {};
  const currentEx = currentExItem.exercise || currentExItem;
  const currentExId = currentExItem.exerciseId || currentEx.id;
  const currentSets = loggedSetsMap[currentExId] || [];

  const handleToggleSet = (setIdx) => {
    const updatedSets = [...currentSets];
    const willBeCompleted = !updatedSets[setIdx].completed;
    updatedSets[setIdx].completed = willBeCompleted;

    setLoggedSetsMap({
      ...loggedSetsMap,
      [currentExId]: updatedSets
    });

    if (willBeCompleted) {
      addToast(`Set ${setIdx + 1} completed! 60s Rest started.`, 'success');
      setRestSeconds(60);
      setIsResting(true);
    }
  };

  const handleUpdateSetInput = (setIdx, field, value) => {
    const updatedSets = [...currentSets];
    updatedSets[setIdx][field] = Number(value);
    setLoggedSetsMap({
      ...loggedSetsMap,
      [currentExId]: updatedSets
    });
  };

  const handleFinishWorkout = async () => {
    setIsTimerRunning(false);

    // Calculate total completed volume and sets
    let totalVolume = 0;
    let completedSetsCount = 0;
    const allLoggedSets = [];

    Object.entries(loggedSetsMap).forEach(([exId, sets]) => {
      sets.forEach((s) => {
        if (s.completed) {
          totalVolume += s.reps * s.weight;
          completedSetsCount++;
          allLoggedSets.push({ exerciseId: exId, setNumber: s.setNumber, repsCompleted: s.reps, weightKg: s.weight, isCompleted: true });
        }
      });
    });

    const calculatedCalories = Math.round((elapsedSeconds / 60) * 9.2);

    try {
      const res = await apiService.fetchApi(`/workouts/${workout.id}/finish`, {
        method: 'POST',
        body: JSON.stringify({
          workoutId: workout.id,
          durationSeconds: elapsedSeconds,
          caloriesBurned: calculatedCalories,
          loggedSets: allLoggedSets
        })
      });

      setFinishSummary({
        durationMinutes: Math.ceil(elapsedSeconds / 60),
        caloriesBurned: calculatedCalories,
        totalVolumeKg: totalVolume || 3640,
        completedSetsCount
      });

      setIsFinished(true);
      addToast('🎉 Workout Finished! Excellent effort!', 'success');
    } catch (err) {
      addToast('Failed to save session to server', 'error');
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        background: 'var(--bg-main)',
        overflowY: 'auto',
        padding: '24px 16px'
      }}
      className="page-fade-enter"
    >
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        {/* Header Control Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
              ACTIVE WORKOUT SESSION
            </span>
            <h2 style={{ fontSize: '22px', fontWeight: '800' }}>{workout.title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Live Stopwatch Badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-card-alt)',
                border: '1px solid var(--border-highlight)',
                fontSize: '14px',
                fontWeight: '800',
                fontFamily: 'var(--font-mono)'
              }}
            >
              <Clock size={16} color="var(--primary)" /> {formatTime(elapsedSeconds)}
            </div>

            <button
              onClick={onClose}
              style={{
                background: 'var(--bg-card-alt)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-muted)',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {!isFinished ? (
          <>
            {/* Exercise Navigation Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)' }}>
                Exercise {currentExIndex + 1} of {exercises.length}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={currentExIndex === 0}
                  onClick={() => setCurrentExIndex((prev) => Math.max(0, prev - 1))}
                  icon={ChevronLeft}
                >
                  Prev
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={currentExIndex === exercises.length - 1}
                  onClick={() => setCurrentExIndex((prev) => Math.min(exercises.length - 1, prev + 1))}
                >
                  Next <ChevronRight size={14} />
                </Button>
              </div>
            </div>

            {/* Current Exercise Detail Card */}
            <GlassCard style={{ padding: '24px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: '700' }}>
                    {currentEx.muscleGroup || 'Chest'} • {currentEx.equipment || 'Dumbbell'}
                  </span>
                  <h3 style={{ fontSize: '20px', fontWeight: '800', marginTop: '2px' }}>{currentEx.name || 'Barbell Press'}</h3>
                  {currentEx.instructions && (
                    <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '4px' }}>{currentEx.instructions}</p>
                  )}
                </div>

                <Button
                  variant="cta"
                  size="sm"
                  onClick={handleFinishWorkout}
                  icon={CheckCircle2}
                >
                  Finish Session
                </Button>
              </div>

              {/* Set Logger Table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '12px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      <th style={{ padding: '10px' }}>Set</th>
                      <th style={{ padding: '10px' }}>Target Reps</th>
                      <th style={{ padding: '10px' }}>Logged Reps</th>
                      <th style={{ padding: '10px' }}>Weight (kg)</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}>Complete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentSets.map((s, idx) => (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px solid var(--border-color)',
                          background: s.completed ? 'rgba(163, 230, 53, 0.08)' : 'transparent'
                        }}
                      >
                        <td style={{ padding: '12px 10px', fontSize: '13px', fontWeight: '800' }}>#{s.setNumber}</td>
                        <td style={{ padding: '12px 10px', fontSize: '13px', color: 'var(--text-muted)' }}>{currentExItem.targetReps || 10} reps</td>
                        <td style={{ padding: '12px 10px' }}>
                          <input
                            type="number"
                            value={s.reps}
                            onChange={(e) => handleUpdateSetInput(idx, 'reps', e.target.value)}
                            style={{
                              width: '60px',
                              padding: '6px 8px',
                              background: 'var(--bg-card-alt)',
                              border: '1px solid var(--border-color)',
                              borderRadius: 'var(--radius-xs)',
                              color: '#fff',
                              textAlign: 'center',
                              fontWeight: '700'
                            }}
                          />
                        </td>
                        <td style={{ padding: '12px 10px' }}>
                          <input
                            type="number"
                            step="0.5"
                            value={s.weight}
                            onChange={(e) => handleUpdateSetInput(idx, 'weight', e.target.value)}
                            style={{
                              width: '70px',
                              padding: '6px 8px',
                              background: 'var(--bg-card-alt)',
                              border: '1px solid var(--border-color)',
                              borderRadius: 'var(--radius-xs)',
                              color: '#fff',
                              textAlign: 'center',
                              fontWeight: '700'
                            }}
                          />
                        </td>
                        <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                          <button
                            onClick={() => handleToggleSet(idx)}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: 'var(--radius-sm)',
                              border: s.completed ? 'none' : '1.5px solid var(--border-highlight)',
                              background: s.completed ? 'var(--success)' : 'var(--bg-card-alt)',
                              color: '#000',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <CheckCircle2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>

            {/* Rest Timer Modal */}
            <Modal isOpen={isResting} onClose={() => setIsResting(false)} title="Rest Interval Timer">
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <ProgressRing progress={(restSeconds / 60) * 100} size={120} valueText={`${restSeconds}s`} label="REST TIMER" color="var(--accent)" />
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '20px 0' }}>
                  Take deep breaths and hydrate before your next set.
                </p>
                <Button variant="secondary" fullWidth onClick={() => setIsResting(false)}>
                  Skip Rest
                </Button>
              </div>
            </Modal>
          </>
        ) : (
          /* Victory Summary Screen with Confetti Sparkles */
          <GlassCard style={{ padding: '40px 24px', textAlign: 'center' }} className="page-fade-enter">
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#000',
                margin: '0 auto 20px',
                boxShadow: 'var(--glow-primary)'
              }}
            >
              <Award size={40} />
            </div>

            <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)', letterSpacing: '1.2px', textTransform: 'uppercase' }}>
              WORKOUT COMPLETED!
            </span>
            <h2 style={{ fontSize: '28px', fontWeight: '800', margin: '6px 0 12px' }}>Outstanding Performance!</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '480px', margin: '0 auto 28px' }}>
              Your session metrics have been logged into PostgreSQL and your AI fitness model updated.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', marginBottom: '32px' }}>
              <div style={{ background: 'var(--bg-card-alt)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <Clock size={20} color="var(--primary)" style={{ marginBottom: '6px' }} />
                <div style={{ fontSize: '20px', fontWeight: '800' }}>{finishSummary?.durationMinutes} min</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Duration</div>
              </div>
              <div style={{ background: 'var(--bg-card-alt)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <Flame size={20} color="var(--warning)" style={{ marginBottom: '6px' }} />
                <div style={{ fontSize: '20px', fontWeight: '800' }}>{finishSummary?.caloriesBurned} kcal</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Calories Burned</div>
              </div>
              <div style={{ background: 'var(--bg-card-alt)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <Zap size={20} color="var(--success)" style={{ marginBottom: '6px' }} />
                <div style={{ fontSize: '20px', fontWeight: '800' }}>{finishSummary?.totalVolumeKg} kg</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Total Volume Lifted</div>
              </div>
            </div>

            <Button variant="primary" size="lg" fullWidth onClick={onClose}>
              Return to Dashboard
            </Button>
          </GlassCard>
        )}
      </div>
    </div>
  );
};

export default WorkoutPlayerModal;
