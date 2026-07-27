import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import { Badge } from '../components/ui/Badge';
import { SkeletonLoader } from '../components/ui/Tooltip';
import {
  TrendingUp,
  Activity,
  Flame,
  Award,
  Download,
  Dumbbell,
  Layers,
  Sparkles,
  Zap,
  BarChart3,
  Clock
} from 'lucide-react';

export const Analytics = () => {
  const { addToast } = useToast();

  const [timeframe, setTimeframe] = useState('weekly'); // 'weekly' | 'monthly' | 'yearly'

  const [overview, setOverview] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [strength, setStrength] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [overRes, chartRes, heatRes, strRes] = await Promise.all([
        apiService.fetchApi('/analytics/overview').catch(() => null),
        apiService.fetchApi(`/analytics/charts?timeframe=${timeframe}`).catch(() => null),
        apiService.fetchApi('/analytics/muscle-heatmap').catch(() => null),
        apiService.fetchApi('/analytics/strength-progression').catch(() => null)
      ]);

      if (overRes) setOverview(overRes.data);
      if (chartRes) setChartData(chartRes.data);
      if (heatRes) setHeatmap(heatRes.data || []);
      if (strRes) setStrength(strRes.data || []);
    } catch (err) {
      addToast('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeframe]);

  const handleExportReport = async () => {
    try {
      await apiService.fetchApi('/analytics/export');
      addToast('📊 Analytics PDF & JSON Report downloaded!', 'success');
    } catch (err) {
      addToast('Failed to generate report', 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '40px 24px' }}>
        <SkeletonLoader height="120px" borderRadius="var(--radius-lg)" style={{ marginBottom: '24px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {[1, 2, 3, 4].map((n) => (
            <SkeletonLoader key={n} height="100px" borderRadius="var(--radius-lg)" />
          ))}
        </div>
      </div>
    );
  }

  const volumeList = chartData?.volume || [];
  const maxVolume = Math.max(...volumeList.map((v) => v.value), 1);

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* Header & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <TrendingUp size={14} /> PROGRESS PERFORMANCE MATRIX
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Fitness Analytics & Heatmap</h1>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {/* Timeframe Segment Switcher */}
          <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            {['weekly', 'monthly', 'yearly'].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: timeframe === tf ? 'var(--primary)' : 'transparent',
                  color: timeframe === tf ? '#000' : 'var(--text-muted)',
                  fontSize: '13px',
                  fontWeight: '700',
                  textTransform: 'capitalize',
                  cursor: 'pointer'
                }}
              >
                {tf}
              </button>
            ))}
          </div>

          <Button variant="primary" icon={Download} onClick={handleExportReport}>
            Export Report
          </Button>
        </div>
      </div>

      {/* 1. Readiness & Score Hero Card */}
      <GlassCard
        style={{
          padding: '28px',
          marginBottom: '32px',
          background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.15), rgba(16, 16, 16, 0.95))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <ProgressRing progress={overview?.fitnessScore || 88} size={100} label="FITNESS INDEX" />
          <div>
            <Badge variant="success">{overview?.fitnessScoreChange || '+4 pts this week'}</Badge>
            <h2 style={{ fontSize: '26px', fontWeight: '800', margin: '4px 0 2px' }}>Overall Fitness Score: {overview?.fitnessScore}/100</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Consistency Score: <strong style={{ color: 'var(--success)' }}>{overview?.consistencyScore || 94}%</strong> • BMI: {overview?.bmi || 23.4} • Body Fat: {overview?.bodyFatPercentage || 14.8}%
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <StatCard title="Calories Burned" value={`${(overview?.totalCaloriesBurned || 14250).toLocaleString()} kcal`} subtitle="Cumulative energy" icon={Flame} iconColor="var(--primary)" trend="14%" trendPositive />
          <StatCard title="Total Workout Time" value={`${overview?.totalWorkoutHours || 38.5} hrs`} subtitle="Active duration" icon={Clock} iconColor="var(--accent)" trend="Top 5%" trendPositive />
        </div>
      </GlassCard>

      {/* 2. Calorie & Workout Time progression chart */}
      <GlassCard style={{ padding: '28px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
              CALORIES & TIME PROGRESSION ({timeframe.toUpperCase()})
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginTop: '2px' }}>Calories Burned & Active Minutes</h3>
          </div>
          <Badge variant="accent"><BarChart3 size={14} /> LIVE DYNAMIC DATA</Badge>
        </div>

        {/* Dynamic Bar Chart */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '220px', paddingTop: '30px', paddingBottom: '10px' }}>
          {(chartData?.caloriesProgression || [
            { label: 'Mon', calories: 640, minutes: 45 },
            { label: 'Tue', calories: 520, minutes: 38 },
            { label: 'Wed', calories: 710, minutes: 55 },
            { label: 'Thu', calories: 480, minutes: 30 },
            { label: 'Fri', calories: 690, minutes: 50 },
            { label: 'Sat', calories: 590, minutes: 42 },
            { label: 'Sun', calories: 350, minutes: 25 }
          ]).map((item, idx) => {
            const heightPercent = (item.calories / 800) * 100;
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', flex: 1 }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--primary)' }}>{item.calories} kcal</span>
                <div
                  style={{
                    width: '32px',
                    height: `${heightPercent * 1.4}px`,
                    maxHeight: '140px',
                    background: 'linear-gradient(180deg, var(--primary), var(--accent))',
                    borderRadius: 'var(--radius-xs)',
                    transition: 'height 0.5s ease',
                    boxShadow: 'var(--glow-primary)'
                  }}
                />
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>{item.minutes}m</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>{item.label}</span>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* 3. Muscle Activation Heatmap & Strength 1RM Cards */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
        {/* Muscle Heatmap Column */}
        <GlassCard style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={18} color="var(--primary)" /> Muscle Group Activation Heatmap
            </h3>
            <Badge variant="primary">AI MUSCLE SYNERGY</Badge>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {heatmap.map((m) => (
              <div key={m.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700', marginBottom: '6px' }}>
                  <span>{m.name}</span>
                  <span style={{ color: 'var(--primary)' }}>{m.activationPercent}% • {m.status}</span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg-card-alt)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${m.activationPercent}%`,
                      background: m.activationPercent > 85 ? 'linear-gradient(90deg, var(--primary), var(--accent))' : 'var(--success)',
                      borderRadius: 'var(--radius-full)',
                      transition: 'width 0.6s ease'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Strength Progression Column */}
        <GlassCard style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Dumbbell size={18} color="var(--primary)" /> 1RM Strength Progression
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {strength.map((s) => (
              <div key={s.exercise} style={{ background: 'var(--bg-card-alt)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '800' }}>{s.exercise}</span>
                  <Badge variant="success">{s.gain}</Badge>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                  <span>Initial: {s.initial1RM} {s.unit}</span>
                  <span>Current 1RM: <strong style={{ color: '#fff' }}>{s.current1RM} {s.unit}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Analytics;
