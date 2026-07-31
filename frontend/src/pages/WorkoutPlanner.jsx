import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import SelectDropdown from '../components/ui/SelectDropdown';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { SkeletonLoader, EmptyState } from '../components/ui/Tooltip';
import ManualWorkoutModal from '../components/ManualWorkoutModal';
import StreakCard from '../components/StreakCard';
import WorkoutDetailsView from '../components/WorkoutDetailsView';
import WorkoutCalendarView from '../components/WorkoutCalendarView';
import TodaysWorkoutWidget from '../components/TodaysWorkoutWidget';
import TomorrowPreviewWidget from '../components/TomorrowPreviewWidget';
import SmartRescheduleModal from '../components/SmartRescheduleModal';
import {
  Sparkles,
  Dumbbell,
  Clock,
  Zap,
  Play,
  History,
  Filter,
  Plus,
  Flame,
  Calendar,
  Download,
  Trash2,
  CalendarDays,
  Activity
} from 'lucide-react';

export const WorkoutPlanner = () => {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('generator'); // 'generator' | 'calendar' | 'streak' | 'history'

  // Groq AI Generator Parameters
  const [goal, setGoal] = useState('Muscle Gain');
  const [fitnessLevel, setFitnessLevel] = useState('Intermediate');
  const [equipment, setEquipment] = useState('Dumbbell');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [planDurationDays, setPlanDurationDays] = useState('14'); // 3, 5, 7, 10, 14, 21, 30, custom
  const [customDays, setCustomDays] = useState('12');
  const [targetMuscle, setTargetMuscle] = useState('Chest & Shoulders');
  const [injuries, setInjuries] = useState('');
  const [workoutStyle, setWorkoutStyle] = useState('Hypertrophy');

  // Generator Results & Workouts List
  const [workoutsList, setWorkoutsList] = useState([]);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [activeMultiDayProgram, setActiveMultiDayProgram] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [loadingWorkouts, setLoadingWorkouts] = useState(false);

  // Calendar & Reschedule States
  const [scheduleList, setScheduleList] = useState([]);
  const [tomorrowPreview, setTomorrowPreview] = useState(null);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [missedItemToReschedule, setMissedItemToReschedule] = useState(null);

  // Manual Modal state
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Streak & Recommendations state
  const [streakData, setStreakData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [history, setHistory] = useState([]);

  // Live Pre-Generation Estimates Calculation
  const actualDays = planDurationDays === 'custom' ? Number(customDays) || 7 : Number(planDurationDays);
  const estimatedWorkoutsCount = Math.round(actualDays * 0.72);
  const estimatedRestCount = actualDays - estimatedWorkoutsCount;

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

  const fetchCalendarSchedule = async () => {
    try {
      const [calRes, tomRes] = await Promise.all([
        apiService.fetchApi('/workouts/calendar').catch(() => null),
        apiService.fetchApi('/workouts/calendar/tomorrow').catch(() => null)
      ]);

      if (calRes?.data) setScheduleList(calRes.data);
      if (calRes?.activeProgram) setActiveMultiDayProgram(calRes.activeProgram);
      if (tomRes?.data) setTomorrowPreview(tomRes.data);
    } catch (err) {}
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
    fetchCalendarSchedule();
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
          planDurationDays: actualDays,
          targetMuscle,
          injuries,
          workoutStyle
        })
      });

      const responseData = res.data;
      const newWorkout = responseData.workoutPlan || responseData;
      const multiDayProg = responseData.multiDayProgram;

      setWorkoutsList((prev) => [newWorkout, ...prev]);
      setSelectedWorkout(newWorkout);
      if (multiDayProg) setActiveMultiDayProgram(multiDayProg);

      fetchCalendarSchedule();
      addToast(`⚡ Groq AI ${actualDays}-Day Program generated & populated in calendar!`, 'success');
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

  const handleRescheduleAction = async (action) => {
    try {
      await apiService.fetchApi('/workouts/calendar/reschedule', {
        method: 'POST',
        body: JSON.stringify({ action, targetDate: missedItemToReschedule?.date })
      });
      addToast(`Workout schedule updated (${action})!`, 'success');
      fetchCalendarSchedule();
      setIsRescheduleModalOpen(false);
    } catch (err) {
      addToast('Failed to reschedule workout', 'error');
    }
  };

  const handleExportIcs = () => {
    window.open(`${apiService.getBaseUrl ? apiService.getBaseUrl() : 'http://localhost:5000/api/v1'}/workouts/calendar/export-ics`, '_blank');
    addToast('📥 iCal calendar file exported!', 'success');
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
      fetchCalendarSchedule();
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <Sparkles size={14} /> MULTI-DAY AI PROGRAM BUILDER & CALENDAR
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>AI Workout Planner & Program Scheduler</h1>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button variant="secondary" icon={Plus} onClick={() => setIsManualModalOpen(true)}>
            Create Manually
          </Button>

          {/* View Switcher */}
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
              <Dumbbell size={14} /> Program Builder
            </button>

            <button
              onClick={() => {
                setActiveTab('calendar');
                fetchCalendarSchedule();
              }}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: activeTab === 'calendar' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'calendar' ? '#000' : 'var(--text-muted)',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Calendar size={14} /> Calendar ({actualDays}d)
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

      {/* Feature 3 & 4: Today's Workout Widget & Tomorrow Preview Grid */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '20px', marginBottom: '28px' }}>
        <TodaysWorkoutWidget
          workout={selectedWorkout}
          onStart={() => setActiveTab('details')}
          onSkip={() => handleRescheduleAction('skip')}
          onReschedule={() => { setMissedItemToReschedule(scheduleList[0]); setIsRescheduleModalOpen(true); }}
          onReplaceWithAi={handleGenerateGroqWorkout}
          onMarkComplete={() => handleRescheduleAction('complete')}
        />
        <TomorrowPreviewWidget previewData={tomorrowPreview} />
      </div>

      {/* VIEW 1: Multi-Day Program AI Generator & Workouts List */}
      {activeTab === 'generator' && (
        <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.4fr', gap: '24px' }}>
          {/* Form Column */}
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={18} color="var(--primary)" /> Groq AI Program Generator Parameters
            </h3>

            <form onSubmit={handleGenerateGroqWorkout}>
              {/* NEW PARAMETER: Workout Plan Duration (Days) */}
              <div style={{ background: 'rgba(245, 196, 0, 0.1)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)', marginBottom: '16px' }}>
                <SelectDropdown
                  label="Workout Plan Duration (Days)"
                  value={planDurationDays}
                  onChange={(e) => setPlanDurationDays(e.target.value)}
                  options={[
                    { value: '3', label: '3 Days Quick Program' },
                    { value: '5', label: '5 Days Weekly Program' },
                    { value: '7', label: '7 Days Complete Week' },
                    { value: '10', label: '10 Days Intensive Program' },
                    { value: '14', label: '14 Days Bi-Weekly Program (Recommended)' },
                    { value: '21', label: '21 Days Habit Building Program' },
                    { value: '30', label: '30 Days Full Monthly Program (Includes Deload)' },
                    { value: 'custom', label: 'Custom Duration Days...' }
                  ]}
                />

                {planDurationDays === 'custom' && (
                  <Input
                    label="Enter Custom Duration (Days)"
                    type="number"
                    min="1"
                    max="60"
                    value={customDays}
                    onChange={(e) => setCustomDays(e.target.value)}
                    required
                  />
                )}

                {/* Pre-Generation Breakdown Live Estimates */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '12px', fontWeight: '800', color: '#fff' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    🏋️ <strong>{estimatedWorkoutsCount}</strong> Workout Sessions
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                    🌙 <strong>{estimatedRestCount}</strong> Rest & Recovery Days
                  </span>
                </div>
              </div>

              <SelectDropdown
                label="Fitness Goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                options={[
                  { value: 'Muscle Gain', label: 'Muscle Gain (Hypertrophy)' },
                  { value: 'Lose Fat', label: 'Fat Loss & Weight Management' },
                  { value: 'Build Strength', label: 'Raw Strength' },
                  { value: 'Endurance', label: 'Endurance & Conditioning' }
                ]}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <SelectDropdown label="Experience Level" value={fitnessLevel} onChange={(e) => setFitnessLevel(e.target.value)} options={[{ value: 'Beginner', label: 'Beginner' }, { value: 'Intermediate', label: 'Intermediate' }, { value: 'Advanced', label: 'Advanced' }]} />
                <SelectDropdown label="Session Duration" value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} options={[{ value: 30, label: '30 Minutes' }, { value: 45, label: '45 Minutes' }, { value: 60, label: '60 Minutes' }, { value: 90, label: '90 Minutes' }]} />
              </div>

              <SelectDropdown label="Target Muscle Priority" value={targetMuscle} onChange={(e) => setTargetMuscle(e.target.value)} options={[{ value: 'Chest & Shoulders', label: 'Chest & Shoulders' }, { value: 'Back & Biceps', label: 'Back & Biceps' }, { value: 'Legs & Core', label: 'Legs & Core' }, { value: 'Full Body', label: 'Full Body' }]} />
              <SelectDropdown label="Available Equipment" value={equipment} onChange={(e) => setEquipment(e.target.value)} options={[{ value: 'Dumbbell', label: 'Dumbbells' }, { value: 'Barbell', label: 'Barbell' }, { value: 'Cable Machine', label: 'Cables & Gym' }, { value: 'Bodyweight', label: 'Bodyweight Only' }]} />

              <Button type="submit" variant="primary" fullWidth loading={generating} icon={Sparkles} style={{ marginTop: '14px' }}>
                Generate {actualDays}-Day AI Program & Schedule
              </Button>
            </form>
          </GlassCard>

          {/* Workouts List & Active Program Overview Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeMultiDayProgram && (
              <GlassCard style={{ padding: '20px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))', border: '1px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Badge variant="primary">ACTIVE {activeMultiDayProgram.totalDays || actualDays}-DAY PROGRAM</Badge>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Groq AI Generated</span>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#fff', margin: '4px 0 8px' }}>
                  {activeMultiDayProgram.planTitle || `${actualDays}-Day ${goal} AI Program`}
                </h3>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  Focus: {Array.isArray(activeMultiDayProgram.weeklyFocus) ? activeMultiDayProgram.weeklyFocus.join(' • ') : 'Hypertrophy & Recovery'}
                </div>
                <Button size="sm" variant="secondary" icon={CalendarDays} onClick={() => setActiveTab('calendar')}>
                  Open Calendar Program View
                </Button>
              </GlassCard>
            )}

            <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Your Program Routines ({workoutsList.length})</h3>

            {loadingWorkouts ? (
              <SkeletonLoader height="160px" borderRadius="var(--radius-lg)" />
            ) : workoutsList.length === 0 ? (
              <EmptyState title="No Workouts Found" description="Generate a multi-day program with Groq AI or create one manually!" />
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

                    <button title="Delete Workout" onClick={(e) => handleDeleteWorkout(w.id, e)} style={{ background: 'rgba(239, 68, 68, 0.15)', border: 'none', color: 'var(--danger)', borderRadius: '4px', padding: '4px 6px', cursor: 'pointer' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px' }}>
                    <span>{w.durationMinutes} mins • {w.estimatedCalories} kcal • {w.exercises?.length || 4} exercises</span>
                    <Button size="sm" variant="primary" icon={Play}>Open Details</Button>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: INTERACTIVE CALENDAR VIEW */}
      {activeTab === 'calendar' && (
        <WorkoutCalendarView
          scheduleList={scheduleList}
          onSelectDate={(item) => addToast(`Selected ${item.dayName} (${item.workoutTitle})`, 'info')}
          onReschedule={(item) => { setMissedItemToReschedule(item); setIsRescheduleModalOpen(true); }}
          onExportIcs={handleExportIcs}
        />
      )}

      {/* VIEW 3: STREAK TAB */}
      {activeTab === 'streak' && <StreakCard streakData={streakData} />}

      {/* VIEW 4: HISTORY TAB */}
      {activeTab === 'history' && (
        <GlassCard style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px' }}>Completed Session History</h3>
          {history.length === 0 ? (
            <EmptyState title="No History Logged Yet" description="Complete a workout session to log your completed workouts here." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {history.map((sess) => (
                <div key={sess.id} style={{ background: 'var(--bg-card-alt)', padding: '14px 18px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#fff' }}>Completed Session #{sess.id.substring(0, 8)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Completed on {new Date(sess.completedAt || Date.now()).toLocaleDateString()}</div>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)' }}>{Math.round(sess.durationSeconds / 60)} mins</div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      )}

      {/* Manual Workout Builder Modal */}
      <ManualWorkoutModal isOpen={isManualModalOpen} onClose={() => setIsManualModalOpen(false)} onSave={handleSaveManualWorkout} />

      {/* Missed Workout Assistant Modal */}
      <SmartRescheduleModal
        isOpen={isRescheduleModalOpen}
        onClose={() => setIsRescheduleModalOpen(false)}
        missedItem={missedItemToReschedule}
        onExecuteAction={handleRescheduleAction}
      />
    </div>
  );
};

export default WorkoutPlanner;
