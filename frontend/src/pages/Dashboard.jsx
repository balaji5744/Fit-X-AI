import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import { SkeletonLoader, EmptyState } from '../components/ui/Tooltip';
import Modal from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import TodaysWorkoutWidget from '../components/TodaysWorkoutWidget';
import TomorrowPreviewWidget from '../components/TomorrowPreviewWidget';
import {
  Flame,
  Clock,
  Footprints,
  Moon,
  Sparkles,
  Play,
  Activity,
  Calendar,
  Award,
  RefreshCw,
  Droplet,
  UserCheck
} from 'lucide-react';

export const Dashboard = ({ onNavigateToWorkout, onNavigateToAnalytics, onOpenOnboarding }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [summary, setSummary] = useState(null);
  const [todayWorkout, setTodayWorkout] = useState(null);
  const [tomorrowPreview, setTomorrowPreview] = useState(null);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState(null);
  const [streakInfo, setStreakInfo] = useState(null);
  const [aiRecs, setAiRecs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quick Action Modal states
  const [isWaterModalOpen, setIsWaterModalOpen] = useState(false);
  const [waterAmount, setWaterAmount] = useState('250');
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [loggedWeight, setLoggedWeight] = useState(user?.weight || '74.2');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumRes, workRes, tomRes, actRes, statRes, streakRes, recRes] = await Promise.all([
        apiService.fetchApi('/dashboard/summary').catch(() => null),
        apiService.fetchApi('/dashboard/today-workout').catch(() => null),
        apiService.fetchApi('/workouts/calendar/tomorrow').catch(() => null),
        apiService.fetchApi('/dashboard/activity-feed').catch(() => null),
        apiService.fetchApi('/dashboard/stats').catch(() => null),
        apiService.fetchApi('/workouts/streak').catch(() => null),
        apiService.fetchApi('/workouts/recommendations').catch(() => null)
      ]);

      if (sumRes) setSummary(sumRes.data);
      if (workRes) setTodayWorkout(workRes.data);
      if (tomRes) setTomorrowPreview(tomRes.data);
      if (actRes) setActivities(actRes.data);
      if (statRes) setStats(statRes.data);
      if (streakRes?.data) setStreakInfo(streakRes.data);
      if (recRes?.data) setAiRecs(recRes.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogWater = (e) => {
    e.preventDefault();
    addToast(`Logged ${waterAmount}ml of water!`, 'success');
    setIsWaterModalOpen(false);
  };

  const handleLogWeight = (e) => {
    e.preventDefault();
    addToast(`Recorded weight: ${loggedWeight} kg`, 'success');
    setIsWeightModalOpen(false);
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '40px 24px' }}>
        <SkeletonLoader height="140px" borderRadius="var(--radius-lg)" style={{ marginBottom: '24px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {[1, 2, 3, 4].map((n) => (
            <SkeletonLoader key={n} height="110px" borderRadius="var(--radius-lg)" />
          ))}
        </div>
      </div>
    );
  }

  const profileScore = user?.hasCompletedOnboarding ? 80 : 40;

  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '32px 24px 80px' }} className="page-fade-enter">
      {/* 1. Personalized Greeting Banner */}
      <GlassCard style={{ padding: '28px 32px', marginBottom: '28px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.15), rgba(20, 20, 20, 0.95))', border: '1px solid var(--primary)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
                <Sparkles size={14} /> FITAI PRO CENTRAL DASHBOARD
              </div>
              <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#fff', margin: '4px 0 10px' }}>
                Welcome back, {user?.name || summary?.userGreeting || 'Alex Rivers'}! 👋
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', maxWidth: '620px', lineHeight: '1.5' }}>
                {summary?.aiInsight || "You recover better with evening workouts. Today's Push Routine is optimized for your target!"}
              </p>
            </div>

            {/* Quick Action Triggers */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Button size="sm" variant="secondary" icon={Droplet} onClick={() => setIsWaterModalOpen(true)}>
                + Water Log
              </Button>
              <Button size="sm" variant="secondary" icon={Activity} onClick={() => setIsWeightModalOpen(true)}>
                + Weight Log
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 2. Today's Workout Widget & Tomorrow Preview Grid */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '20px', marginBottom: '28px' }}>
        <TodaysWorkoutWidget
          workout={todayWorkout}
          onStart={onNavigateToWorkout}
          onSkip={() => addToast('Today session skipped', 'info')}
          onReschedule={onNavigateToWorkout}
          onReplaceWithAi={onNavigateToWorkout}
          onMarkComplete={() => addToast('Workout marked as complete!', 'success')}
        />
        <TomorrowPreviewWidget previewData={tomorrowPreview} />
      </div>

      {/* 3. Primary Key Metric StatCards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <StatCard title="Active Calories" value={summary?.metrics?.calories?.current || 640} unit="kcal" icon={Flame} iconColor="var(--primary)" change="+12% vs avg" isPositive={true} />
        <StatCard title="Daily Water Intake" value={summary?.metrics?.water?.current || 2.2} unit="L" icon={Droplet} iconColor="var(--blue-accent)" change="Target: 3.0 L" isPositive={true} />
        <StatCard title="Active Workout" value={summary?.metrics?.workoutMinutes?.current || 48} unit="mins" icon={Clock} iconColor="var(--success)" change="Target: 60 mins" isPositive={true} />
        <StatCard title="Workout Streak" value={`${streakInfo?.currentStreak || 12} Days`} unit="" icon={Award} iconColor="var(--orange-accent)" change="Best: 18 Days" isPositive={true} />
      </div>

      {/* 4. Activity Feed & Progressive Recommendations */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
        <GlassCard style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={18} color="var(--primary)" /> Activity & Logging Feed
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {activities.map((act) => (
              <div key={act.id} style={{ background: 'var(--bg-card-alt)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#fff' }}>{act.title}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{act.timeAgo}</div>
                </div>
                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)' }}>Logged</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="var(--primary)" /> Groq AI Insights
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {aiRecs.map((rec, i) => (
              <div key={i} style={{ background: 'var(--bg-card-alt)', padding: '12px', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--primary)' }}>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#fff' }}>{rec.title}</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>{rec.description}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Water Modal */}
      <Modal isOpen={isWaterModalOpen} onClose={() => setIsWaterModalOpen(false)} title="Log Water Intake">
        <form onSubmit={handleLogWater}>
          <Input label="Amount (ml)" type="number" value={waterAmount} onChange={(e) => setWaterAmount(e.target.value)} required />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '16px' }}>Log Water</Button>
        </form>
      </Modal>

      {/* Weight Modal */}
      <Modal isOpen={isWeightModalOpen} onClose={() => setIsWeightModalOpen(false)} title="Record Body Weight">
        <form onSubmit={handleLogWeight}>
          <Input label="Weight (kg)" type="number" step="0.1" value={loggedWeight} onChange={(e) => setLoggedWeight(e.target.value)} required />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '16px' }}>Save Weight</Button>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;
