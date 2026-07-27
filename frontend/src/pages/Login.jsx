import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Checkbox } from '../components/ui/Checkbox';
import { Mail, Lock, Sparkles, ArrowRight } from 'lucide-react';

export const Login = ({ onSwitchToRegister, onSwitchToForgot, onSuccess }) => {
  const { login } = useAuth();
  const { addToast } = useToast();

  const [email, setEmail] = useState('alex.runner@fitai.pro');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password, rememberMe);
      addToast('Welcome back to FitAI Pro!', 'success');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
      addToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '40px auto', padding: '0 16px' }} className="page-fade-enter">
      <GlassCard style={{ padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#000',
              fontWeight: '800',
              fontSize: '22px',
              margin: '0 auto 12px'
            }}
          >
            F
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '6px' }}>Welcome Back</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Sign in to continue your AI workout journey</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            label="Email Address"
            type="email"
            placeholder="alex@example.com"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <Checkbox label="Remember me" checked={rememberMe} onChange={setRememberMe} />
            <button
              type="button"
              onClick={onSwitchToForgot}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
            >
              Forgot Password?
            </button>
          </div>

          {error && (
            <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '12px', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth loading={loading} icon={ArrowRight}>
            Sign In
          </Button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '700', cursor: 'pointer' }}
          >
            Register
          </button>
        </div>
      </GlassCard>
    </div>
  );
};

export default Login;
