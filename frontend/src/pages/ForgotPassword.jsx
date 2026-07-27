import React, { useState } from 'react';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/ToastNotification';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const ForgotPassword = ({ onBackToLogin, onGoToReset }) => {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    addToast('Password reset link sent to your email!', 'success');
  };

  return (
    <div style={{ maxWidth: '420px', margin: '40px auto', padding: '0 16px' }} className="page-fade-enter">
      <GlassCard style={{ padding: '32px 24px' }}>
        <button
          type="button"
          onClick={onBackToLogin}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', marginBottom: '20px' }}
        >
          <ArrowLeft size={16} /> Back to Login
        </button>

        {!submitted ? (
          <>
            <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '6px' }}>Reset Password</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Enter your email address and we'll send you a password reset link.
            </p>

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

              <Button type="submit" variant="primary" fullWidth style={{ marginTop: '10px' }}>
                Send Reset Link
              </Button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <CheckCircle2 size={48} color="var(--success)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '8px' }}>Check Your Email</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              We sent password reset instructions to <strong>{email}</strong>.
            </p>
            <Button variant="outline" fullWidth onClick={onGoToReset}>
              Simulate Reset Token Verification
            </Button>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export const ResetPassword = ({ onBackToLogin }) => {
  const { addToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }
    addToast('Password successfully reset! Please login.', 'success');
    onBackToLogin();
  };

  return (
    <div style={{ maxWidth: '420px', margin: '40px auto', padding: '0 16px' }} className="page-fade-enter">
      <GlassCard style={{ padding: '32px 24px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '6px' }}>Create New Password</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
          Choose a secure new password for your FitAI Pro account.
        </p>

        <form onSubmit={handleSubmit}>
          <Input
            label="New Password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '10px' }}>
            Save New Password
          </Button>
        </form>
      </GlassCard>
    </div>
  );
};
