import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Badge } from './ui/Badge';
import { User, LogOut, ShieldCheck, Dumbbell, ChevronDown } from 'lucide-react';

export const ProfileDropdown = ({ onOpenProfileModal }) => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'U';

  const getRoleVariant = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'danger';
      case 'TRAINER':
        return 'warning';
      case 'USER':
      default:
        return 'primary';
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'var(--bg-card-alt)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-full)',
          padding: '4px 12px 4px 6px',
          cursor: 'pointer',
          color: 'var(--text-main)'
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--pink-accent))',
            color: '#000',
            fontWeight: '800',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {initials}
        </div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: '12.5px', fontWeight: '700', lineHeight: '1.2' }}>{user.name}</div>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{user.role}</div>
        </div>
        <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 150
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card page-fade-enter"
            style={{
              position: 'absolute',
              right: 0,
              top: '50px',
              width: '240px',
              padding: '14px',
              zIndex: 200,
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ paddingBottom: '12px', borderBottom: '1px solid var(--border-color)', marginBottom: '10px' }}>
              <div style={{ fontSize: '14px', fontWeight: '800' }}>{user.name}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>{user.email}</div>
              <Badge variant={getRoleVariant(user.role)}>
                <ShieldCheck size={12} /> {user.role} ACCOUNT
              </Badge>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <button
                onClick={() => {
                  setIsOpen(false);
                  if (onOpenProfileModal) onOpenProfileModal();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-main)',
                  fontSize: '13px',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <User size={15} color="var(--primary)" /> Profile & Metrics
              </button>

              <button
                onClick={() => {
                  setIsOpen(false);
                  logout();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: 'none',
                  color: 'var(--danger)',
                  fontSize: '13px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  marginTop: '4px'
                }}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
