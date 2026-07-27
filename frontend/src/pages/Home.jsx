import React from 'react';
import HealthCheck from '../components/HealthCheck';
import { Dumbbell, Sparkles } from 'lucide-react';

export const Home = () => {
  return (
    <div style={{
      padding: '40px 20px',
      maxWidth: '800px',
      margin: '0 auto',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justify: 'center'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 14px',
          borderRadius: 'var(--radius-full)',
          background: 'rgba(245, 196, 0, 0.12)',
          color: 'var(--primary)',
          fontSize: '12px',
          fontWeight: '700',
          letterSpacing: '1px',
          textTransform: 'uppercase',
          marginBottom: '16px'
        }}>
          <Sparkles size={14} /> Phase 1 — Project Foundation
        </div>
        <h1 style={{
          fontSize: '36px',
          fontWeight: '800',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, var(--text-main), var(--text-muted))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          FitAI Pro Framework
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px', maxWidth: '540px', margin: '0 auto', lineHeight: '1.6' }}>
          Production-Ready AI Fitness Web Application. Express Backend + PostgreSQL (Prisma) + React 18 & Vite Frontend.
        </p>
      </div>

      <HealthCheck />
    </div>
  );
};

export default Home;
