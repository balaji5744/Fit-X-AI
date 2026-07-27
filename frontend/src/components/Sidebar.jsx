import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Dumbbell,
  Apple,
  TrendingUp,
  Heart,
  Bot,
  Settings,
  LogOut,
  ChevronRight,
  User as UserIcon
} from 'lucide-react';

export const Sidebar = ({ currentRoute, onNavigate }) => {
  const { user, logout } = useAuth();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
    { key: 'workouts', label: 'AI Workouts', shortLabel: 'Workouts', icon: Dumbbell },
    { key: 'nutrition', label: 'Nutrition', shortLabel: 'Nutrition', icon: Apple },
    { key: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: TrendingUp },
    { key: 'recovery', label: 'Recovery', shortLabel: 'Recovery', icon: Heart },
    { key: 'ai-coach', label: 'AI Coach', shortLabel: 'AI Coach', icon: Bot },
    { key: 'profile-settings', label: 'Settings', shortLabel: 'Settings', icon: Settings }
  ];

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'U';

  // Mobile Bottom Navigation Bar View
  if (isMobile) {
    return (
      <>
        {/* Mobile Top Header */}
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 99,
            background: 'rgba(13, 13, 13, 0.92)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border-color)',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div
            onClick={() => onNavigate('dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
          >
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#000',
                fontWeight: '900',
                fontSize: '14px'
              }}
            >
              F
            </div>
            <span style={{ fontSize: '16px', fontWeight: '900' }}>FitAI Pro</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              onClick={() => onNavigate('profile-settings')}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--pink-accent))',
                color: '#000',
                fontWeight: '800',
                fontSize: '11.5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              {initials}
            </div>

            <button
              onClick={logout}
              style={{
                background: 'var(--danger-bg)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: 'var(--danger)',
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            background: 'rgba(13, 13, 13, 0.95)',
            backdropFilter: 'blur(16px)',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justify: 'space-around',
            alignItems: 'center',
            padding: '6px 4px calc(6px + env(safe-area-inset-bottom, 0px))',
            boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.7)'
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onNavigate(item.key)}
                style={{
                  background: 'none',
                  border: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '3px',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  fontSize: '9.5px',
                  fontWeight: isActive ? '800' : '600',
                  padding: '4px 6px',
                  borderRadius: 'var(--radius-xs)',
                  cursor: 'pointer',
                  minWidth: '42px'
                }}
              >
                <div
                  style={{
                    padding: '4px',
                    borderRadius: 'var(--radius-sm)',
                    background: isActive ? 'rgba(245, 196, 0, 0.18)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Icon size={18} color={isActive ? 'var(--primary)' : 'currentColor'} />
                </div>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </>
    );
  }

  // Desktop Vertical Sidebar View
  return (
    <aside
      style={{
        width: '210px',
        minWidth: '210px',
        height: '100vh',
        position: 'sticky',
        top: 0,
        background: 'rgba(13, 13, 13, 0.95)',
        backdropFilter: 'blur(16px)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        justify: 'space-between',
        padding: '20px 12px',
        zIndex: 100
      }}
    >
      <div>
        <div
          onClick={() => onNavigate('dashboard')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            padding: '0 6px 18px',
            borderBottom: '1px solid var(--border-color)',
            marginBottom: '16px'
          }}
        >
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#000000',
              fontWeight: '900',
              fontSize: '16px',
              boxShadow: 'var(--glow-primary)'
            }}
          >
            F
          </div>
          <div>
            <span style={{ fontSize: '16px', fontWeight: '900', letterSpacing: '-0.5px', display: 'block' }}>FitAI Pro</span>
            <span style={{ fontSize: '9px', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px' }}>AI FITNESS</span>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onNavigate(item.key)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: isActive ? 'linear-gradient(90deg, rgba(245, 196, 0, 0.2), rgba(245, 196, 0, 0.05))' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  border: isActive ? '1px solid rgba(245, 196, 0, 0.3)' : '1px solid transparent',
                  fontWeight: isActive ? '800' : '600',
                  fontSize: '13.5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Icon size={17} color={isActive ? 'var(--primary)' : 'currentColor'} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight size={13} color="var(--primary)" />}
              </button>
            );
          })}
        </nav>
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
        <div
          onClick={() => onNavigate('profile-settings')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 10px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-card-alt)',
            border: '1px solid var(--border-color)',
            cursor: 'pointer',
            marginBottom: '8px'
          }}
        >
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--pink-accent))',
              color: '#000',
              fontWeight: '800',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {initials}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '12.5px', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name || 'Alex Rivers'}
            </div>
            <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.email || 'user@fitai.pro'}
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          style={{
            width: '100%',
            padding: '8px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--danger-bg)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: 'var(--danger)',
            fontSize: '12.5px',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
