import React, { Component } from 'react';
import GlassCard from './ui/GlassCard';
import Button from './ui/Button';
import { AlertCircle, RefreshCw, Home as HomeIcon } from 'lucide-react';

export const NotFoundPage = ({ onGoHome }) => {
  return (
    <div style={{ maxWidth: '520px', margin: '80px auto', padding: '0 20px', textAlign: 'center' }} className="page-fade-enter">
      <GlassCard style={{ padding: '40px 24px' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--danger-bg)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <AlertCircle size={36} />
        </div>
        <h1 style={{ fontSize: '48px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px' }}>404</h1>
        <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '8px' }}>Page Not Found</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
          The routine or page you are looking for does not exist or has been moved.
        </p>
        <Button variant="primary" icon={HomeIcon} onClick={onGoHome} fullWidth>
          Return to Dashboard
        </Button>
      </GlassCard>
    </div>
  );
};

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ maxWidth: '520px', margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
          <GlassCard style={{ padding: '40px 24px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--danger-bg)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <AlertCircle size={36} />
            </div>
            <h1 style={{ fontSize: '36px', fontWeight: '800', color: 'var(--danger)', marginBottom: '8px' }}>500</h1>
            <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '8px' }}>Application Error</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
              An unexpected error occurred in rendering. Try refreshing the session.
            </p>
            <Button variant="primary" icon={RefreshCw} onClick={() => window.location.reload()} fullWidth>
              Reload FitAI Pro
            </Button>
          </GlassCard>
        </div>
      );
    }

    return this.props.children;
  }
}
