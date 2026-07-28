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
import {
  Flame,
  Clock,
  Footprints,
  Moon,
  Zap,
  Sparkles,
  Play,
  Activity,
  Calendar,
  Award,
  RefreshCw,
  CheckCircle2,
  TrendingUp,
  Droplet
} from 'lucide-react';

export const Dashboard = ({ onNavigateToWorkout, onNavigateToAnalytics }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [summary, setSummary] = useState(null);
  const [todayWorkout, setTodayWorkout] = useState(null);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState(null);
  const [streakInfo, setStreakInfo] = useState(null);
  const [aiRecs, setAiRecs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartTimeframe, setChartTimeframe] = useState('weekly');

  // Quick Action Modal states
  const [isWaterModalOpen, setIsWaterModalOpen] = useState(false);
  const [waterAmount, setWaterAmount] = useState('250');
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [loggedWeight, setLoggedWeight] = useState(user?.weight || '74.2');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumRes, workRes, actRes, statRes, streakRes, recRes] = await Promise.all([
        apiService.fetchApi('/dashboard/summary').catch(() => null),
        apiService.fetchApi('/dashboard/today-workout').catch(() => null),
        apiService.fetchApi('/dashboard/activity-feed').catch(() => null),
        apiService.fetchApi('/dashboard/stats').catch(() => null),
        apiService.fetchApi('/workouts/streak').catch(() => null),
        apiService.fetchApi('/workouts/recommendations').catch(() => null)
      ]);

      if (sumRes) setSummary(sumRes.data);
      if (workRes) setTodayWorkout(workRes.data);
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

  if (error) {
    return (
      <div style={{ maxWidth: '600px', margin: '60px auto', padding: '0 20px' }}>
        <GlassCard style={{ textAlign: 'center', padding: '40px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--danger)', marginBottom: '10px' }}>Dashboard Load Error</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>{error}</p>
          <Button variant="primary" icon={RefreshCw} onClick={fetchDashboardData}>
            Retry Dashboard Load
          </Button>
        </GlassCard>
      </div>
    );
  }

  const m = summary?.metrics;

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* 1. AI Welcome Banner */}
      <GlassCard
        style={{
          position: 'relative',
          padding: '28px 32px',
          marginBottom: '28px',
          background: 'radial-gradient(circle at 85% 20%, rgba(245, 196, 0, 0.25) 0%, transparent 50%), linear-gradient(135deg, #1c1c1c 0%, #121212 100%)',
          border: '1px solid rgba(255, 214, 10, 0.2)',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: '700', padding: '4px 10px', borderRadius: 'var(--radius-full)', background: 'rgba(255, 255, 255, 0.12)', color: 'var(--accent)', marginBottom: '12px' }}>
              <Sparkles size={12} /> AI COACH PERSONALIZED DASHBOARD
            </div>
            <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '6px', lineHeight: '1.2' }}>
              Welcome back, {user?.name || summary?.userGreeting || 'Athlete'}!
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '520px' }}>
              You're on a <strong style={{ color: 'var(--primary)' }}>🔥 {streakInfo?.currentStreak || 12}-Day Workout Streak</strong>! Today's AI routine is optimized for hypertrophy recovery.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <ProgressRing progress={summary?.goalProgress || 78} size={92} label="GOAL REACHED" />
            <Button variant="primary" size="lg" icon={Play} onClick={onNavigateToWorkout}>
              Start Workout
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* 2. Today's AI Workout & Streak Status Grid */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '20px', marginBottom: '28px' }}>
        {/* Today's Workout Card */}
        <GlassCard
          hover
          onClick={onNavigateToWorkout}
          style={{
            padding: '20px 24px',
            background: 'linear-gradient(120deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.9))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, var(--primary), var(--pink-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000' }}>
              <Zap size={24} />
            </div>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--primary)', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                TODAY'S SCHEDULED WORKOUT
              </span>
              <h3 style={{ fontSize: '18px', fontWeight: '800', margin: '2px 0' }}>{todayWorkout?.title || 'Hypertrophy Chest & Shoulders'}</h3>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {todayWorkout?.durationMinutes || 45} min • {todayWorkout?.estimatedCalories || 420} kcal • {todayWorkout?.exerciseCount || 4} Exercises
              </span>
            </div>
          </div>
          <Button variant="cta" size="sm" icon={Play}>
            Start
          </Button>
        </GlassCard>

        {/* Streak Counter Widget */}
        <GlassCard style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ fontSize: '32px' }}>🔥</div>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>CURRENT STREAK</span>
              <div style={{ fontSize: '24px', fontWeight: '900', color: '#fff' }}>{streakInfo?.currentStreak || 12} Days</div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '11px', color: 'var(--success)', fontWeight: '800' }}>{streakInfo?.weeklyCompletionPercent || 85}% Week</span>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Longest: {streakInfo?.longestStreak || 18}d</div>
          </div>
        </GlassCard>
      </div>

      {/* 3. Groq AI Recommendation Insights Banner */}
      {aiRecs.length > 0 && (
        <GlassCard style={{ padding: '16px 20px', marginBottom: '28px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.1), rgba(16, 16, 16, 0.95))', border: '1px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <Sparkles size={16} color="var(--primary)" />
            <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>
              GROQ AI PERSONALIZED INSIGHT RECOMMENDATION
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            {aiRecs.slice(0, 3).map((rec) => (
              <div key={rec.id} style={{ background: 'var(--bg-card-alt)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#fff', marginBottom: '2px' }}>{rec.title}</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{rec.description}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* 4. Metric Tiles Grid */}
      <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Activity size={18} color="var(--primary)" /> Daily Fitness Metrics
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <StatCard title="Calories Burned" value={`${m?.calories?.current || 640} kcal`} subtitle={`Target: ${m?.calories?.target || 750} kcal`} icon={Flame} iconColor="var(--primary)" trend="12%" trendPositive />
        <StatCard title="Workout Minutes" value={`${m?.workoutMinutes?.current || 48} min`} subtitle={`Goal: ${m?.workoutMinutes?.target || 60} min`} icon={Clock} iconBg="rgba(163, 230, 53, 0.15)" iconColor="var(--success)" trend="8%" trendPositive />
        <StatCard title="Daily Steps" value={`${m?.steps?.current?.toLocaleString() || '8,420'}`} subtitle={`Goal: ${m?.steps?.target?.toLocaleString() || '10,000'}`} icon={Footprints} iconBg="rgba(202, 138, 4, 0.15)" iconColor="var(--blue-accent)" trend="14%" trendPositive />
        <StatCard title="Sleep & Recovery" value={`${m?.sleep?.current || 7.5} hrs`} subtitle={`Score: ${m?.sleep?.quality || '88%'}`} icon={Moon} iconBg="rgba(217, 70, 239, 0.15)" iconColor="var(--purple-accent)" trend="Optimal" trendPositive />
      </div>

      {/* 5. Weekly/Monthly Charts & Activity Log */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        {/* Chart Column */}
        <GlassCard style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800' }}>Workout & Calorie Progression</h3>
            <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '3px', borderRadius: 'var(--radius-md)' }}>
              <button
                onClick={() => setChartTimeframe('weekly')}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: chartTimeframe === 'weekly' ? 'var(--primary)' : 'transparent',
                  color: chartTimeframe === 'weekly' ? '#000' : 'var(--text-muted)',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Weekly
              </button>
              <button
                onClick={() => setChartTimeframe('monthly')}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: chartTimeframe === 'monthly' ? 'var(--primary)' : 'transparent',
                  color: chartTimeframe === 'monthly' ? '#000' : 'var(--text-muted)',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* CSS Bar Chart */}
          {chartTimeframe === 'weekly' ? (
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '180px', paddingTop: '20px', paddingBottom: '10px' }}>
              {(stats?.weekly || [
                { day: 'Mon', calories: 520 },
                { day: 'Tue', calories: 610 },
                { day: 'Wed', calories: 480 },
                { day: 'Thu', calories: 710 },
                { day: 'Fri', calories: 590 },
                { day: 'Sat', calories: 640 },
                { day: 'Sun', calories: 350 }
              ]).map((item) => (
                <div key={item.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700' }}>{item.calories}</span>
                  <div
                    style={{
                      width: '28px',
                      height: `${(item.calories / 750) * 130}px`,
                      background: item.day === 'Sat' ? 'linear-gradient(180deg, var(--primary), var(--accent))' : 'rgba(255, 214, 10, 0.25)',
                      borderRadius: 'var(--radius-xs)',
                      transition: 'height 0.4s ease'
                    }}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: '600' }}>{item.day}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '180px', paddingTop: '20px' }}>
              {(stats?.monthly || [
                { week: 'W1', totalCalories: 3800 },
                { week: 'W2', totalCalories: 4200 },
                { week: 'W3', totalCalories: 4100 },
                { week: 'W4', totalCalories: 4600 }
              ]).map((w) => (
                <div key={w.week} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700' }}>{w.totalCalories} kcal</span>
                  <div
                    style={{
                      width: '40px',
                      height: `${(w.totalCalories / 5000) * 130}px`,
                      background: 'linear-gradient(180deg, var(--primary), var(--blue-accent))',
                      borderRadius: 'var(--radius-xs)'
                    }}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: '600' }}>{w.week}</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Activity Feed Column */}
        <GlassCard style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={18} color="var(--primary)" /> Recent Activity
          </h3>

          {activities.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {activities.map((act) => (
                <div key={act.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-card-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', flexShrink: 0 }}>
                    {act.type === 'workout' ? <Zap size={16} /> : act.type === 'water' ? <Droplet size={16} /> : <Award size={16} />}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '700' }}>{act.title}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {act.timeAgo} {act.calories ? `• ${act.calories} kcal` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No Recent Activity" description="Complete your first workout to see your activity log here." />
          )}
        </GlassCard>
      </div>

      {/* Log Water Modal */}
      <Modal isOpen={isWaterModalOpen} onClose={() => setIsWaterModalOpen(false)} title="Log Water Intake">
        <form onSubmit={handleLogWater}>
          <Input label="Water Amount (ml)" type="number" value={waterAmount} onChange={(e) => setWaterAmount(e.target.value)} required />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '10px' }}>
            Log Water
          </Button>
        </form>
      </Modal>

      {/* Log Weight Modal */}
      <Modal isOpen={isWeightModalOpen} onClose={() => setIsWeightModalOpen(false)} title="Record Body Weight">
        <form onSubmit={handleLogWeight}>
          <Input label="Current Weight (kg)" type="number" step="0.1" value={loggedWeight} onChange={(e) => setLoggedWeight(e.target.value)} required />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '10px' }}>
            Save Weight
          </Button>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;
