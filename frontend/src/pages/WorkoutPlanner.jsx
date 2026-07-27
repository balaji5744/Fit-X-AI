import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import SelectDropdown from '../components/ui/SelectDropdown';
import { Badge, Tag } from '../components/ui/Badge';
import { SkeletonLoader, EmptyState } from '../components/ui/Tooltip';
import WorkoutPlayerModal from '../components/WorkoutPlayerModal';
import {
  Sparkles,
  Dumbbell,
  Clock,
  Zap,
  Play,
  History,
  Filter,
  CheckCircle2,
  ChevronRight,
  Layers
} from 'lucide-react';

export const WorkoutPlanner = () => {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('generator'); // 'generator' | 'history'

  // Generator Filters
  const [goal, setGoal] = useState('hypertrophy');
  const [equipment, setEquipment] = useState('Dumbbell');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [targetMuscle, setTargetMuscle] = useState('Chest & Shoulders');
  const [workoutDaysPerWeek, setWorkoutDaysPerWeek] = useState(5);

  // Generator Results
  const [generatedWorkout, setGeneratedWorkout] = useState(null);
  const [generating, setGenerating] = useState(false);

  // Player Modal state
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  // History state
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const handleGenerateWorkout = async (e) => {
    if (e) e.preventDefault();
    setGenerating(true);
    try {
      const res = await apiService.fetchApi('/workouts/generate', {
        method: 'POST',
        body: JSON.stringify({
          goal,
          equipment,
          durationMinutes,
          difficulty,
          targetMuscle,
          workoutDaysPerWeek
        })
      });

      setGeneratedWorkout(res.data);
      addToast('AI Routine generated successfully!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to generate AI workout', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await apiService.fetchApi('/workouts/history');
      setHistory(res.data || []);
    } catch (err) {
      addToast('Failed to load workout history', 'error');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    handleGenerateWorkout();
  }, []);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab]);

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* Header & Tabs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <Sparkles size={14} /> AI WORKOUT ARCHITECT
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Workout Planner & Session Logger</h1>
        </div>

        <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setActiveTab('generator')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'generator' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'generator' ? '#000' : 'var(--text-muted)',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Dumbbell size={15} /> Generator
          </button>
          <button
            onClick={() => setActiveTab('history')}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'history' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'history' ? '#000' : 'var(--text-muted)',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <History size={15} /> History Log
          </button>
        </div>
      </div>

      {activeTab === 'generator' ? (
        <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '24px' }}>
          {/* Controls Column */}
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={18} color="var(--primary)" /> AI Generator Parameters
            </h3>

            <form onSubmit={handleGenerateWorkout}>
              <SelectDropdown
                label="Primary Goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                options={[
                  { value: 'hypertrophy', label: 'Hypertrophy (Muscle Building)' },
                  { value: 'fatloss', label: 'Fat Loss & Conditioning' },
                  { value: 'strength', label: 'Raw Power & Strength' },
                  { value: 'endurance', label: 'Endurance & Stamina' }
                ]}
              />

              <SelectDropdown
                label="Target Muscle Group"
                value={targetMuscle}
                onChange={(e) => setTargetMuscle(e.target.value)}
                options={[
                  { value: 'Chest & Shoulders', label: 'Chest & Shoulders' },
                  { value: 'Back & Arms', label: 'Back & Biceps/Triceps' },
                  { value: 'Legs & Core', label: 'Quads, Hamstrings & Core' },
                  { value: 'Full Body', label: 'Full Body Compound' }
                ]}
              />

              <SelectDropdown
                label="Equipment Available"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                options={[
                  { value: 'Dumbbell', label: 'Dumbbells & Bench' },
                  { value: 'Barbell', label: 'Barbell & Rack' },
                  { value: 'Bodyweight', label: 'Calisthenics / Bodyweight' },
                  { value: 'Cable', label: 'Cable Station & Machines' }
                ]}
              />

              <SelectDropdown
                label="Difficulty Level"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                options={[
                  { value: 'Beginner', label: 'Beginner (Form Focus)' },
                  { value: 'Intermediate', label: 'Intermediate (Hypertrophy)' },
                  { value: 'Advanced', label: 'Advanced (Peak Intensity)' }
                ]}
              />

              <SelectDropdown
                label="Workout Days per Week"
                value={workoutDaysPerWeek}
                onChange={(e) => setWorkoutDaysPerWeek(Number(e.target.value))}
                options={[
                  { value: 3, label: '3 Days / Week (Mon, Wed, Fri)' },
                  { value: 4, label: '4 Days / Week (Mon, Tue, Thu, Fri)' },
                  { value: 5, label: '5 Days / Week (Mon-Wed, Fri-Sat)' },
                  { value: 6, label: '6 Days / Week (Mon-Sat Split)' },
                  { value: 7, label: '7 Days / Week (Full Daily Schedule)' }
                ]}
              />

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                  Target Duration: <strong>{durationMinutes} minutes</strong>
                </label>
                <input
                  type="range"
                  min="15"
                  max="90"
                  step="5"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>

              <Button type="submit" variant="primary" fullWidth loading={generating} icon={Sparkles}>
                Generate Personalized Routine
              </Button>
            </form>
          </GlassCard>

          {/* Result Column */}
          <div>
            {generating ? (
              <GlassCard style={{ padding: '40px', textAlign: 'center' }}>
                <SkeletonLoader height="30px" width="70%" style={{ margin: '0 auto 16px' }} />
                <SkeletonLoader height="16px" width="90%" style={{ margin: '0 auto 24px' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[1, 2, 3].map((n) => (
                    <SkeletonLoader key={n} height="60px" borderRadius="var(--radius-md)" />
                  ))}
                </div>
              </GlassCard>
            ) : generatedWorkout ? (
              <GlassCard style={{ padding: '28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                  <div>
                    <Badge variant="primary">AI OPTIMIZED</Badge>
                    <h2 style={{ fontSize: '22px', fontWeight: '800', marginTop: '6px' }}>{generatedWorkout.title}</h2>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>{generatedWorkout.description}</p>
                  </div>
                  <Button variant="cta" size="lg" icon={Play} onClick={() => setIsPlayerOpen(true)}>
                    Start Session
                  </Button>
                </div>

                <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
                  <span>⏱️ <strong>{generatedWorkout.durationMinutes} min</strong></span>
                  <span>🔥 <strong>~{generatedWorkout.estimatedCalories} kcal</strong></span>
                  <span>💪 <strong>{generatedWorkout.exercises?.length || 0} Exercises</strong></span>
                </div>

                {/* Weekly 7-Day Schedule */}
                <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} /> 7-DAY WEEKLY WORKOUT SCHEDULE
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(generatedWorkout.weeklySchedule || [
                    { dayName: 'Monday', date: 'Jul 27', focus: 'Push (Chest & Shoulders)', type: 'Workout', durationMinutes: 45, estimatedCalories: 380 },
                    { dayName: 'Tuesday', date: 'Jul 28', focus: 'Pull (Back & Biceps)', type: 'Workout', durationMinutes: 45, estimatedCalories: 380 },
                    { dayName: 'Wednesday', date: 'Jul 29', focus: 'Legs & Quads Power', type: 'Workout', durationMinutes: 45, estimatedCalories: 380 },
                    { dayName: 'Thursday', date: 'Jul 30', focus: 'Active Recovery & Mobility', type: 'Recovery', durationMinutes: 30, estimatedCalories: 160 },
                    { dayName: 'Friday', date: 'Jul 31', focus: 'Upper Body Hypertrophy', type: 'Workout', durationMinutes: 45, estimatedCalories: 380 },
                    { dayName: 'Saturday', date: 'Aug 01', focus: 'Full Body Core & HIIT', type: 'Workout', durationMinutes: 45, estimatedCalories: 380 },
                    { dayName: 'Sunday', date: 'Aug 02', focus: 'Rest & Deep Regeneration', type: 'Rest', durationMinutes: 0, estimatedCalories: 0 }
                  ]).map((day, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: day.type === 'Rest' ? 'rgba(255, 255, 255, 0.03)' : day.type === 'Recovery' ? 'rgba(14, 165, 233, 0.08)' : 'var(--bg-card-alt)',
                        border: day.type === 'Workout' ? '1px solid var(--border-color)' : '1px solid rgba(255, 255, 255, 0.06)',
                        borderRadius: 'var(--radius-md)',
                        padding: '14px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '10px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div
                          style={{
                            padding: '6px 10px',
                            borderRadius: 'var(--radius-sm)',
                            background: day.type === 'Workout' ? 'var(--primary)' : day.type === 'Recovery' ? '#0ea5e9' : 'var(--bg-card)',
                            color: day.type === 'Rest' ? 'var(--text-muted)' : '#000',
                            fontWeight: '900',
                            fontSize: '12px',
                            textAlign: 'center',
                            minWidth: '70px'
                          }}
                        >
                          <div>{day.dayName}</div>
                          <div style={{ fontSize: '10px', opacity: 0.85 }}>{day.date}</div>
                        </div>

                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '800' }}>{day.focus}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {day.type === 'Workout' ? `${day.durationMinutes} min • ~${day.estimatedCalories} kcal` : day.type === 'Recovery' ? '30 min Guided Stretching' : 'Full Rest & Muscle Repair'}
                          </div>
                        </div>
                      </div>

                      <Badge variant={day.type === 'Workout' ? 'primary' : day.type === 'Recovery' ? 'accent' : 'secondary'}>
                        {day.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </GlassCard>
            ) : (
              <EmptyState title="No Workout Generated" description="Adjust parameters and click Generate to create an AI workout." />
            )}
          </div>
        </div>
      ) : (
        /* History Log Tab */
        <div>
          {loadingHistory ? (
            <SkeletonLoader height="200px" borderRadius="var(--radius-lg)" />
          ) : history.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {history.map((sess) => (
                <GlassCard key={sess.id} style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <div style={{ fontSize: '16px', fontWeight: '800' }}>Completed Session</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Finished on {new Date(sess.completedAt).toLocaleDateString()} at {new Date(sess.completedAt).toLocaleTimeString()}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '20px', fontSize: '13.5px' }}>
                      <div>⏱️ <strong>{Math.ceil(sess.durationSeconds / 60)} min</strong></div>
                      <div>🔥 <strong>{sess.caloriesBurned} kcal</strong></div>
                      <div>🏋️ <strong>{sess.totalVolumeKg} kg</strong></div>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <EmptyState title="No Past Workout History" description="Start a workout session and finish it to record history logs." />
          )}
        </div>
      )}

      {/* Active Workout Player Fullscreen Modal */}
      <WorkoutPlayerModal
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
        workout={generatedWorkout}
      />
    </div>
  );
};

export default WorkoutPlanner;
