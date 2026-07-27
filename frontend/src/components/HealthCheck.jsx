import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api.service';
import { Activity, Database, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const HealthCheck = () => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getHealth();
      setHealth(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to backend server');
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="glass-card" style={{ padding: '24px', maxWidth: '520px', width: '100%', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity color="var(--primary)" size={24} />
          <h2 style={{ fontSize: '18px', fontWeight: '800' }}>System Health Status</h2>
        </div>
        <button
          onClick={checkHealth}
          disabled={loading}
          style={{
            background: 'var(--bg-card-alt)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-muted)',
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: '600'
          }}
        >
          <RefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
          Checking backend connection...
        </div>
      ) : error ? (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: 'var(--danger)'
        }}>
          <AlertCircle size={20} />
          <div style={{ fontSize: '13.5px' }}>
            <strong>Backend Connection Failed:</strong> {error}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            padding: '12px 16px',
            background: 'var(--bg-card-alt)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)'
          }}>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={16} color="var(--primary)" /> API Status
            </span>
            <span style={{
              fontSize: '12px',
              fontWeight: '700',
              color: health?.status === 'ok' ? 'var(--success)' : 'var(--danger)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <CheckCircle2 size={16} /> {health?.status?.toUpperCase()}
            </span>
          </div>

          <div style={{
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            padding: '12px 16px',
            background: 'var(--bg-card-alt)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)'
          }}>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={16} color="var(--accent)" /> PostgreSQL (Prisma)
            </span>
            <span style={{
              fontSize: '12px',
              fontWeight: '700',
              color: health?.database === 'connected' ? 'var(--success)' : 'var(--warning)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {health?.database === 'connected' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {health?.database?.toUpperCase()}
            </span>
          </div>

          <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'right', marginTop: '4px' }}>
            Service: {health?.service} | Ping: {new Date(health?.timestamp).toLocaleTimeString()}
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthCheck;
