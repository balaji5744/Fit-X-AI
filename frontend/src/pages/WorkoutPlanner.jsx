import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import SelectDropdown from '../components/ui/SelectDropdown';
import { Badge, Tag } from '../components/ui/Badge';
import { SkeletonLoader, EmptyState } from '../components/ui/Tooltip';
import ManualWorkoutModal from '../components/ManualWorkoutModal';
import StreakCard from '../components/StreakCard';
import WorkoutDetailsView from '../components/WorkoutDetailsView';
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
  Plus,
  Flame,
  Award,
  Layers,
  Trash2,
  Pencil
} from 'lucide-react';

export const WorkoutPlanner = () => {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('generator'); // 'generator' | 'workouts' | 'streak' | 'history'

  // Groq AI Generator Parameters
  const [goal, setGoal] = useState('Muscle Gain');
  const [fitnessLevel, setFitnessLevel] = useState('Intermediate');
  const [equipment, setEquipment] = useState('Dumbbell');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [targetMuscle, setTargetMuscle] = useState('Chest & Shoulders');
  const [injuries, setInjuries] = useState('');
  const [workoutStyle, setWorkoutStyle] = useState('Hypertrophy');

  // Generator Results & Workouts List
  const [workoutsList, setWorkoutsList] = useState([]);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [loadingWorkouts, setLoadingWorkouts] = useState(false);

  // Manual Modal state
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Streak & Recommendations state
  const [streakData, setStreakData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [history, setHistory] = useState([]);

  const fetchWorkouts = async () => {
    setLoadingWorkouts(true);
    try {
      const res = await apiService.fetchApi('/workouts');
      const list = res.data || [];
      setWorkoutsList(list);
      if (list.length > 0 && !selectedWorkout) {
        setSelectedWorkout(list[0]);
      }
    } catch (err) {
      addToast('Failed to load workouts', 'error');
    } finally {
      setLoadingWorkouts(false);
    }
  };

  const fetchStreakAndRecommendations = async () => {
    try {
      const [streakRes, recRes] = await Promise.all([
        apiService.fetchApi('/workouts/streak').catch(() => null),
        apiService.fetchApi('/workouts/recommendations').catch(() => null)
      ]);

      if (streakRes?.data) setStreakData(streakRes.data);
      if (recRes?.data) setRecommendations(recRes.data);
    } catch (err) {}
  };

  const fetchHistory = async () => {
    try {
      const res = await apiService.fetchApi('/workouts/history');
      setHistory(res.data || []);
    } catch (err) {}
  };

  useEffect(() => {
    fetchWorkouts();
    fetchStreakAndRecommendations();
  }, []);

  const handleGenerateGroqWorkout = async (e) => {
    if (e) e.preventDefault();
    setGenerating(true);
    try {
      const res = await apiService.fetchApi('/workouts/generate-groq', {
        method: 'POST',
        body: JSON.stringify({
          goal,
          fitnessLevel,
          equipment,
          durationMinutes,
          targetMuscle,
          injuries,
          workoutStyle
        })
      });

      const newWorkout = res.data;
      setWorkoutsList((prev) => [newWorkout, ...prev]);
      setSelectedWorkout(newWorkout);
      addToast('⚡ Groq AI Workout generated successfully!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to generate AI workout', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveManualWorkout = async (workoutData) => {
    try {
      const res = await apiService.fetchApi('/workouts/manual', {
        method: 'POST',
        body: JSON.stringify(workoutData)
      });

      const newWorkout = res.data;
      setWorkoutsList((prev) => [newWorkout, ...prev]);
      setSelectedWorkout(newWorkout);
      addToast('💪 Manual Workout created successfully!', 'success');
    } catch (err) {
      addToast('Failed to save manual workout', 'error');
    }
  };

  const handleDeleteWorkout = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this workout?')) return;

    try {
      await apiService.fetchApi(`/workouts/${id}`, { method: 'DELETE' });
      const updated = workoutsList.filter((w) => w.id !== id);
      setWorkoutsList(updated);
      if (selectedWorkout?.id === id) {
        setSelectedWorkout(updated[0] || null);
      }
      addToast('Workout deleted', 'info');
    } catch (err) {
      addToast('Failed to delete workout', 'error');
    }
  };

  const handleFinishWorkoutSession = async (sessionData) => {
    try {
      await apiService.fetchApi(`/workouts/${sessionData.workoutId}/finish`, {
        method: 'POST',
        body: JSON.stringify(sessionData)
      });

      addToast('🏆 Workout completed! Streak updated.', 'success');
      fetchStreakAndRecommendations();
      setSelectedWorkout(null);
      setActiveTab('streak');
    } catch (err) {
      addToast('Failed to save finished session', 'error');
    }
  };

  // Dedicated Detailed View Mode
  if (selectedWorkout && activeTab === 'details') {
    return (
      <div style={{ width: '100%', padding: '24px 24px 60px' }}>
        <WorkoutDetailsView
          workout={selectedWorkout}
          onBack={() => setActiveTab('generator')}
          onFinishWorkout={handleFinishWorkoutSession}
          onUpdateWorkout={(updated) => {
            setSelectedWorkout(updated);
            setWorkoutsList((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
          }}
        />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* Header Bar & Action Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <Sparkles size={14} /> GROQ AI WORKOUT ARCHITECT & TRACKER
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>AI Workout Planner & Player</h1>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button variant="secondary" icon={Plus} onClick={() => setIsManualModalOpen(true)}>
            Create Manually
          </Button>

          {/* Navigation View Segmented Switcher */}
          <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setActiveTab('generator')}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: activeTab === 'generator' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'generator' ? '#000' : 'var(--text-muted)',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Dumbbell size={14} /> AI Builder
            </button>

            <button
              onClick={() => setActiveTab('streak')}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: activeTab === 'streak' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'streak' ? '#000' : 'var(--text-muted)',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Flame size={14} color={activeTab === 'streak' ? '#000' : 'var(--primary)'} /> Streak ({streakData?.currentStreak || 12}d)
            </button>

            <button
              onClick={() => {
                setActiveTab('history');
                fetchHistory();
              }}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: activeTab === 'history' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'history' ? '#000' : 'var(--text-muted)',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <History size={14} /> History
            </button>
          </div>
        </div>
      </div>

      {/* Groq AI Recommendations Header Banner */}
      {recommendations.length > 0 && activeTab === 'generator' && (
        <GlassCard style={{ padding: '16px 20px', marginBottom: '24px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))', border: '1px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Sparkles size={16} color="var(--primary)" />
            <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>
              GROQ AI PERSONALIZED WORKOUT INSIGHTS
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {recommendations.map((rec) => (
              <div key={rec.id} style={{ background: 'var(--bg-card-alt)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#fff', marginBottom: '2px' }}>{rec.title}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{rec.description}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* VIEW 1: AI Generator & Workout Cards List */}
      {activeTab === 'generator' && (
        <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px' }}>
          {/* Form Column */}
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={18} color="var(--primary)" /> Groq AI Generator Parameters
            </h3>

            <form onSubmit={handleGenerateGroqWorkout}>
              <SelectDropdown
                label="Fitness Goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                options={[
                  { value: 'Muscle Gain', label: 'Muscle Gain (Hypertrophy)' },
                  { value: 'Weight Loss', label: 'Weight Loss & Calorie Burn' },
                  { value: 'Strength', label: 'Raw Strength (Powerlifting)' },
                  { value: 'Endurance', label: 'Endurance & Conditioning' },
                  { value: 'General Fitness', label: 'General Fitness & Tone' }
                ]}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <SelectDropdown
                  label="Fitness Level"
                  value={fitnessLevel}
                  onChange={(e) => setFitnessLevel(e.target.value)}
                  options={[
                    { value: 'Beginner', label: 'Beginner' },
                    { value: 'Intermediate', label: 'Intermediate' },
                    { value: 'Advanced', label: 'Advanced' }
                  ]}
                />

                <SelectDropdown
                  label="Workout Style"
                  value={workoutStyle}
                  onChange={(e) => setWorkoutStyle(e.target.value)}
                  options={[
                    { value: 'Hypertrophy', label: 'Hypertrophy' },
                    { value: 'HIIT & Core', label: 'HIIT & Core' },
                    { value: 'Calisthenics', label: 'Calisthenics' },
                    { value: 'Strength', label: 'Strength' }
                  ]}
                />
              </div>

              <SelectDropdown
                label="Target Muscle Group"
                value={targetMuscle}
                onChange={(e) => setTargetMuscle(e.target.value)}
                options={[
                  { value: 'Chest & Shoulders', label: 'Chest & Shoulders' },
                  { value: 'Back & Biceps', label: 'Back & Biceps' },
                  { value: 'Legs & Core', label: 'Legs & Core' },
                  { value: 'Full Body', label: 'Full Body' },
                  { value: 'Arms & Abs', label: 'Arms & Abs' }
                ]}
              />

              <SelectDropdown
                label="Available Equipment"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                options={[
                  { value: 'Dumbbell', label: 'Dumbbells' },
                  { value: 'Barbell', label: 'Barbell & Gym Rack' },
                  { value: 'Cable Machine', label: 'Cable Machines' },
                  { value: 'Bodyweight', label: 'Bodyweight Only' }
                ]}
              />

              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Target Duration: <strong>{durationMinutes} mins</strong>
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

              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Injuries / Limitations (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Right shoulder impingement"
                  value={injuries}
                  onChange={(e) => setInjuries(e.target.value)}
                  style={{ width: '100%', background: 'var(--bg-card-alt)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px', color: '#fff', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <Button type="submit" variant="primary" fullWidth loading={generating} icon={Sparkles}>
                Generate Routine with Groq AI
              </Button>
            </form>
          </GlassCard>

          {/* Workouts List Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Your Created Workouts ({workoutsList.length})</h3>
            </div>

            {loadingWorkouts ? (
              <SkeletonLoader height="160px" borderRadius="var(--radius-lg)" />
            ) : workoutsList.length === 0 ? (
              <EmptyState title="No Workouts Found" description="Generate a workout with Groq AI or create one manually!" />
            ) : (
              workoutsList.map((w) => (
                <GlassCard
                  key={w.id}
                  style={{ padding: '20px', cursor: 'pointer', border: selectedWorkout?.id === w.id ? '1px solid var(--primary)' : '1px solid var(--border-color)' }}
                  onClick={() => {
                    setSelectedWorkout(w);
                    setActiveTab('details');
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                        <Badge variant="primary">{w.difficulty || 'Intermediate'}</Badge>
                        {w.isGroqAi ? <Badge variant="accent"><Sparkles size={10} /> Groq AI</Badge> : <Badge variant="success">Manual</Badge>}
                      </div>
                      <h4 style={{ fontSize: '16px', fontWeight: '800' }}>{w.title}</h4>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        title="Delete Workout"
                        onClick={(e) => handleDeleteWorkout(w.id, e)}
                        style={{ background: 'rgba(239, 68, 68, 0.15)', border: 'none', color: 'var(--danger)', borderRadius: '4px', padding: '4px 6px', cursor: 'pointer' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '14px' }}>{w.description}</p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', gap: '14px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} color="var(--primary)" /> {w.durationMinutes} mins</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Flame size={14} color="var(--accent)" /> {w.estimatedCalories} kcal</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Dumbbell size={14} color="var(--success)" /> {w.exercises?.length || 4} exercises</span>
                    </div>

                    <Button size="sm" variant="primary" icon={Play}>
                      Open Details
                    </Button>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: Streak & Milestones Tab */}
      {activeTab === 'streak' && (
        <StreakCard streakData={streakData} />
      )}

      {/* VIEW 3: Workout History Log */}
      {activeTab === 'history' && (
        <GlassCard style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <History size={18} color="var(--primary)" /> Completed Session History
          </h3>

          {history.length === 0 ? (
            <EmptyState title="No History Logged Yet" description="Complete a workout session to log your completed workouts here." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {history.map((sess) => (
                <div key={sess.id} style={{ background: 'var(--bg-card-alt)', padding: '14px 18px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#fff' }}>Completed Session #{sess.id.substring(0, 8)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Completed on {new Date(sess.completedAt || Date.now()).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', textAlign: 'right' }}>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>DURATION</div>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)' }}>{Math.round(sess.durationSeconds / 60)} mins</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>CALORIES</div>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: 'var(--accent)' }}>{sess.caloriesBurned} kcal</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      )}

      {/* Manual Workout Builder Modal */}
      <ManualWorkoutModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSave={handleSaveManualWorkout}
      />
    </div>
  );
};

export default WorkoutPlanner;
