import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import { Badge } from '../components/ui/Badge';
import { SkeletonLoader } from '../components/ui/Tooltip';
import ProgressiveOverloadChart from '../components/ProgressiveOverloadChart';
import ConsistencyHeatmap from '../components/ConsistencyHeatmap';
import PersonalRecordsCard from '../components/PersonalRecordsCard';
import AiGoalForecastCard from '../components/AiGoalForecastCard';
import {
  TrendingUp,
  Activity,
  Flame,
  Award,
  Download,
  Dumbbell,
  Sparkles,
  Zap,
  BarChart3,
  Clock,
  Target,
  ShieldCheck,
  Calendar
} from 'lucide-react';

export const Analytics = () => {
  const { addToast } = useToast();

  const [timeframe, setTimeframe] = useState('30d'); // '7d' | '30d' | '90d' | '6m' | '1y'
  const [selectedGoal, setSelectedGoal] = useState('Muscle Gain'); // 'Muscle Gain' | 'Fat Loss' | 'Strength' | 'Endurance'

  const [overview, setOverview] = useState(null);
  const [advancedData, setAdvancedData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [prRecords, setPrRecords] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const [overRes, advRes, foreRes, prRes, heatRes] = await Promise.all([
        apiService.fetchApi('/analytics/overview').catch(() => null),
        apiService.fetchApi(`/analytics/advanced?timeframe=${timeframe}&goal=${encodeURIComponent(selectedGoal)}`).catch(() => null),
        apiService.fetchApi(`/analytics/forecast?goal=${encodeURIComponent(selectedGoal)}`).catch(() => null),
        apiService.fetchApi('/analytics/pr-board').catch(() => null),
        apiService.fetchApi('/analytics/muscle-heatmap').catch(() => null)
      ]);

      if (overRes) setOverview(overRes.data);
      if (advRes) setAdvancedData(advRes.data);
      if (foreRes) setForecastData(foreRes.data);
      if (prRes) setPrRecords(prRes.data || []);
      if (heatRes) setHeatmap(heatRes.data || []);
    } catch (err) {
      addToast('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeframe, selectedGoal]);

  const handleExportReport = async () => {
    try {
      await apiService.fetchApi('/analytics/export');
      addToast('📊 Analytics PDF & Groq AI Executive Narrative Report generated!', 'success');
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

  const measurements = advancedData?.bodyMeasurements || {
    weight: { current: 74.2, change: '-0.8 kg', unit: 'kg' },
    chest: { current: 104, change: '+1.5 cm', unit: 'cm' },
    waist: { current: 81, change: '-2.0 cm', unit: 'cm' },
    arms: { current: 38.5, change: '+0.8 cm', unit: 'cm' }
  };

  const habits = advancedData?.habitScorecard || {
    workoutCompletionPercent: 92,
    nutritionAdherencePercent: 88,
    waterGoalPercent: 94,
    sleepGoalPercent: 82,
    overallHabitScore: 89
  };

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* Header & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <TrendingUp size={14} /> FITAI PRO ADVANCED FITNESS INTELLIGENCE
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>AI Performance Analytics Dashboard</h1>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Goal-Adaptive Selector */}
          <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '3px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            {['Muscle Gain', 'Fat Loss', 'Strength', 'Endurance'].map((g) => (
              <button
                key={g}
                onClick={() => setSelectedGoal(g)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: selectedGoal === g ? 'var(--primary)' : 'transparent',
                  color: selectedGoal === g ? '#000' : 'var(--text-muted)',
                  fontSize: '12px',
                  fontWeight: '800',
                  cursor: 'pointer'
                }}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Timeframe Filter */}
          <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '3px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            {['7d', '30d', '90d', '6m', '1y'].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: timeframe === tf ? 'var(--primary)' : 'transparent',
                  color: timeframe === tf ? '#000' : 'var(--text-muted)',
                  fontSize: '12px',
                  fontWeight: '800',
                  textTransform: 'uppercase',
                  cursor: 'pointer'
                }}
              >
                {tf}
              </button>
            ))}
          </div>

          <Button variant="primary" icon={Download} onClick={handleExportReport}>
            Export Groq AI Report
          </Button>
        </div>
      </div>

      {/* 1. Groq AI Predictive Goal Forecast Hero Widget */}
      <div style={{ marginBottom: '24px' }}>
        <AiGoalForecastCard forecastData={forecastData} />
      </div>

      {/* 2. Goal-Adaptive Key StatCards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard title="Overall Fitness Index" value={`${forecastData?.performanceScore || 88}/100`} subtitle="Composite score" icon={Award} iconColor="var(--primary)" trend="Top 5%" trendPositive />
        <StatCard title="Total Volume Lifted" value={`${(overview?.totalVolumeKg || 18450).toLocaleString()} kg`} subtitle="Cumulative load" icon={Dumbbell} iconColor="var(--accent)" trend="+14%" trendPositive />
        <StatCard title="Habit Consistency Score" value={`${habits.overallHabitScore}%`} subtitle="Habit adherence" icon={ShieldCheck} iconColor="var(--success)" trend="+6%" trendPositive />
        <StatCard title="Active Workout Streak" value={`${overview?.consistencyScore || 94}%`} subtitle="Workout completion" icon={Flame} iconColor="var(--orange-accent)" trend="Active 12d" trendPositive />
      </div>

      {/* 3. Progressive Overload 1RM Chart & Consistency Heatmap Grid */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <ProgressiveOverloadChart series={advancedData?.progressiveOverloadSeries} />
        <ConsistencyHeatmap gridData={heatmap} />
      </div>

      {/* 4. Personal Records Hall of Fame & Body Measurements Grid */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <PersonalRecordsCard records={prRecords} />

        {/* Body Measurements & Habit Scorecard Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={16} color="var(--primary)" /> Body Measurements ({selectedGoal})
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {Object.entries(measurements).map(([key, val]) => (
                <div key={key} style={{ background: 'var(--bg-card-alt)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize', fontWeight: '700' }}>{key}</div>
                  <div style={{ fontSize: '16px', fontWeight: '900', color: '#fff' }}>
                    {val.current} {val.unit} <span style={{ fontSize: '11px', color: 'var(--success)' }}>({val.change})</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Habit Analytics Scorecard */}
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} color="var(--primary)" /> Habit Scorecard
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '800', marginBottom: '4px' }}>
                  <span>Workout Completion</span>
                  <span style={{ color: 'var(--primary)' }}>{habits.workoutCompletionPercent}%</span>
                </div>
                <div style={{ height: '6px', background: 'var(--bg-card-alt)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${habits.workoutCompletionPercent}%`, background: 'var(--primary)' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '800', marginBottom: '4px' }}>
                  <span>Nutrition Adherence</span>
                  <span style={{ color: 'var(--accent)' }}>{habits.nutritionAdherencePercent}%</span>
                </div>
                <div style={{ height: '6px', background: 'var(--bg-card-alt)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${habits.nutritionAdherencePercent}%`, background: 'var(--accent)' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '800', marginBottom: '4px' }}>
                  <span>Hydration Target</span>
                  <span style={{ color: 'var(--blue-accent)' }}>{habits.waterGoalPercent}%</span>
                </div>
                <div style={{ height: '6px', background: 'var(--bg-card-alt)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${habits.waterGoalPercent}%`, background: 'var(--blue-accent)' }} />
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
