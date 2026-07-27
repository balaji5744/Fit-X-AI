import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import { Badge } from '../components/ui/Badge';
import { SkeletonLoader } from '../components/ui/Tooltip';
import GuidedBreathingModal from '../components/GuidedBreathingModal';
import {
  Heart,
  Moon,
  Zap,
  Activity,
  Wind,
  Sparkles,
  Play,
  ShieldCheck,
  BatteryCharging
} from 'lucide-react';

export const Recovery = () => {
  const { addToast } = useToast();

  const [summary, setSummary] = useState(null);
  const [sleepTimeline, setSleepTimeline] = useState(null);
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);

  // Breathing Modal state
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const [selectedRoutine, setSelectedRoutine] = useState(null);

  const fetchRecoveryData = async () => {
    setLoading(true);
    try {
      const [sumRes, sleepRes, routRes] = await Promise.all([
        apiService.fetchApi('/recovery/summary').catch(() => null),
        apiService.fetchApi('/recovery/sleep-timeline').catch(() => null),
        apiService.fetchApi('/recovery/routines').catch(() => null)
      ]);

      if (sumRes) setSummary(sumRes.data);
      if (sleepRes) setSleepTimeline(sleepRes.data);
      if (routRes) setRoutines(routRes.data || []);
    } catch (err) {
      addToast('Failed to load recovery data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecoveryData();
  }, []);

  const handleStartRoutine = (rout) => {
    setSelectedRoutine(rout);
    setIsBreathingOpen(true);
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

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
          <Heart size={14} /> AUTONOMIC RECOVERY MATRIX
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Recovery Readiness & Health</h1>
      </div>

      {/* 1. Readiness Hero Card */}
      <GlassCard
        style={{
          padding: '28px',
          marginBottom: '32px',
          background: 'linear-gradient(135deg, rgba(163, 230, 53, 0.12), rgba(16, 16, 16, 0.95))',
          border: '1px solid rgba(163, 230, 53, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <ProgressRing progress={summary?.recoveryScore || 92} size={104} label="READINESS" color="var(--success)" />
          <div>
            <Badge variant="success"><ShieldCheck size={12} /> {summary?.status || 'Prime Readiness'}</Badge>
            <h2 style={{ fontSize: '26px', fontWeight: '800', margin: '6px 0 4px' }}>Ready for High-Intensity Strain</h2>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', maxWidth: '480px' }}>
              Your HRV baseline ({summary?.hrvMs || 68} ms) and deep sleep indicate full CNS recovery.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          icon={Wind}
          onClick={() => handleStartRoutine({ title: 'Guided Parasympathetic Breathing' })}
        >
          Start Guided Breathwork
        </Button>
      </GlassCard>

      {/* 2. Recovery Stat Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <StatCard title="Body Battery" value={`${summary?.bodyBattery || 85}%`} subtitle="Fully Charged" icon={BatteryCharging} iconBg="rgba(163, 230, 53, 0.15)" iconColor="var(--success)" trend="High" trendPositive />
        <StatCard title="Heart Rate Variability" value={`${summary?.hrvMs || 68} ms`} subtitle={summary?.hrvStatus} icon={Heart} iconBg="var(--danger-bg)" iconColor="var(--danger)" trend="+6 ms" trendPositive />
        <StatCard title="Sleep Score" value={`${summary?.sleep?.score || 86}/100`} subtitle={`${summary?.sleep?.totalHours || 7.5} hrs (${summary?.sleep?.efficiencyPercent}% efficient)`} icon={Moon} iconBg="rgba(14, 165, 233, 0.15)" iconColor="#0ea5e9" trend="88% Restful" trendPositive />
        <StatCard title="Stress Index" value={`${summary?.stress?.score || 22}/100`} subtitle={summary?.stress?.level} icon={Activity} iconColor="var(--primary)" trend="Restful" trendPositive />
      </div>

      {/* 3. Sleep Timeline & Recovery Routines */}
      <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '24px' }}>
        {/* Sleep Timeline Column */}
        <GlassCard style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Moon size={18} color="#0ea5e9" /> Sleep Stages Breakdown
          </h3>

          <div style={{ display: 'flex', height: '24px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: '20px' }}>
            {(sleepTimeline?.stages || []).map((stg) => (
              <div key={stg.name} style={{ width: `${stg.percent}%`, background: stg.color }} title={`${stg.name}: ${stg.minutes} min`} />
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {(sleepTimeline?.stages || []).map((stg) => (
              <div key={stg.name} style={{ background: 'var(--bg-card-alt)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: stg.color }} />
                  <span style={{ fontSize: '13px', fontWeight: '700' }}>{stg.name}</span>
                </div>
                <div style={{ fontSize: '16px', fontWeight: '800' }}>{stg.minutes} min <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>({stg.percent}%)</span></div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Mobility & Breathwork Routines */}
        <GlassCard style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Wind size={18} color="var(--primary)" /> Recovery & Mobility Sessions
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {routines.map((rout) => (
              <div
                key={rout.id}
                style={{
                  background: 'var(--bg-card-alt)',
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}
              >
                <div>
                  <Badge variant="accent">{rout.category}</Badge>
                  <h4 style={{ fontSize: '14px', fontWeight: '800', margin: '4px 0 2px' }}>{rout.title}</h4>
                  <p style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{rout.description}</p>
                </div>
                <Button size="sm" variant="primary" icon={Play} onClick={() => handleStartRoutine(rout)}>
                  Start
                </Button>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Guided Breathing Overlay Modal */}
      <GuidedBreathingModal
        isOpen={isBreathingOpen}
        onClose={() => setIsBreathingOpen(false)}
        routine={selectedRoutine}
      />
    </div>
  );
};

export default Recovery;
