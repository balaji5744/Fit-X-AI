import React, { useState } from 'react';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastNotification';
import {
  Sparkles,
  Dumbbell,
  Apple,
  TrendingUp,
  Heart,
  Bot,
  ShieldCheck,
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  Zap,
  CheckCircle2,
  Activity
} from 'lucide-react';

export const LandingPage = ({ onLoginSuccess }) => {
  const { login, register } = useAuth();
  const { addToast } = useToast();

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (authMode === 'login') {
        await login(email, password);
        addToast('Welcome back to FitAI Pro!', 'success');
      } else {
        await register({ name, email, password });
        addToast('FitAI Pro Account created successfully!', 'success');
      }
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Authentication failed');
      addToast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-fade-enter" style={{ maxWidth: '1120px', margin: '0 auto', padding: '40px 24px 100px' }}>
      {/* Hero Section Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '40px', alignItems: 'center', marginBottom: '60px' }}>
        {/* Hero Left Column */}
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(245, 196, 0, 0.12)',
              border: '1px solid rgba(245, 196, 0, 0.3)',
              color: 'var(--primary)',
              fontSize: '12px',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '20px'
            }}
          >
            <Sparkles size={15} /> NEXT-GEN AI FITNESS ENGINE
          </div>

          <h1 style={{ fontSize: '44px', fontWeight: '900', lineHeight: '1.15', letterSpacing: '-1px', marginBottom: '20px' }}>
            Transform Your Body with <span style={{ color: 'var(--primary)' }}>Precision AI</span> Workout & Recovery
          </h1>

          <p style={{ fontSize: '16px', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '32px' }}>
            FitAI Pro uses real-time HRV readiness, volume tracking, and personalized macro plans to optimize every set, rep, and recovery routine.
          </p>

          {/* Quick Feature Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {[
              'AI Workout Routine Generator',
              'Macro & Water Intake Tracker',
              'HRV & Sleep Recovery Index',
              'ChatGPT-Style AI Coach'
            ].map((ft) => (
              <div key={ft} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13.5px', fontWeight: '700' }}>
                <CheckCircle2 size={18} color="var(--success)" /> {ft}
              </div>
            ))}
          </div>
        </div>

        {/* Hero Right Column — Auth Card */}
        <GlassCard style={{ padding: '32px 28px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.08), rgba(13, 13, 13, 0.95))', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '4px', borderRadius: 'var(--radius-md)', marginBottom: '24px' }}>
            <button
              onClick={() => setAuthMode('login')}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: authMode === 'login' ? 'var(--primary)' : 'transparent',
                color: authMode === 'login' ? '#000' : 'var(--text-muted)',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthMode('register')}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: authMode === 'register' ? 'var(--primary)' : 'transparent',
                color: authMode === 'register' ? '#000' : 'var(--text-muted)',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {authMode === 'register' && (
              <Input label="Full Name" placeholder="Alex Rivers" icon={UserIcon} value={name} onChange={(e) => setName(e.target.value)} required />
            )}
            <Input label="Email Address" type="email" placeholder="alex@fitai.pro" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input label="Password" type="password" placeholder="At least 6 characters" icon={Lock} value={password} onChange={(e) => setPassword(e.target.value)} required />

            {error && (
              <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '12px', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth loading={loading} icon={ArrowRight} size="lg" style={{ marginTop: '8px' }}>
              {authMode === 'login' ? 'Sign In & Access Dashboard' : 'Create FitAI Pro Account'}
            </Button>
          </form>

          <p style={{ fontSize: '11.5px', color: 'var(--text-dim)', textAlign: 'center', marginTop: '16px' }}>
            Instant Access • Encrypted Sessions • Zero Credit Card Required
          </p>
        </GlassCard>
      </div>

      {/* Feature Showcase Grid */}
      <div style={{ marginTop: '60px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>Everything You Need for Peak Performance</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Log in to unlock full suite of fitness analytics, AI generator, and recovery tools</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          {[
            { title: 'AI Workout Planner', desc: 'Custom multi-set workouts with live stopwatch player and set logger.', icon: Dumbbell, color: 'var(--primary)' },
            { title: 'Macro Nutrition', desc: 'Daily calorie, protein, fat, and hydration tracking with grocery lists.', icon: Apple, color: 'var(--success)' },
            { title: 'Progress Matrix', desc: 'Muscle activation heatmaps, weight volume trends, and 1RM strength curves.', icon: TrendingUp, color: 'var(--accent)' },
            { title: 'Autonomic Recovery', desc: 'HRV readiness scoring, sleep stages breakdown, and 4-7-8 guided breathwork.', icon: Heart, color: '#0ea5e9' }
          ].map((f) => (
            <GlassCard key={f.title} style={{ padding: '24px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-md)', background: 'var(--bg-card-alt)', color: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <f.icon size={22} />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '6px' }}>{f.title}</h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{f.desc}</p>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
