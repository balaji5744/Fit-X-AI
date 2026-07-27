import React, { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { useToast } from './ui/ToastNotification';
import { Wind, Play, Pause, CheckCircle2 } from 'lucide-react';

export const GuidedBreathingModal = ({ isOpen, onClose, routine }) => {
  const { addToast } = useToast();

  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('Inhale'); // 'Inhale' | 'Hold' | 'Exhale'
  const [phaseSeconds, setPhaseSeconds] = useState(4);
  const [totalSeconds, setTotalSeconds] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setIsActive(true);
      setPhase('Inhale');
      setPhaseSeconds(4);
      setTotalSeconds(0);
    }
  }, [isOpen]);

  useEffect(() => {
    let interval = null;
    if (isActive && isOpen) {
      interval = setInterval(() => {
        setTotalSeconds((prev) => prev + 1);

        setPhaseSeconds((prev) => {
          if (prev <= 1) {
            // Cycle phases: Inhale (4s) -> Hold (4s) -> Exhale (4s) -> Hold (4s)
            setPhase((currPhase) => {
              if (currPhase === 'Inhale') return 'Hold';
              if (currPhase === 'Hold') return 'Exhale';
              return 'Inhale';
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, isOpen]);

  if (!isOpen) return null;

  const getPhaseColor = () => {
    switch (phase) {
      case 'Inhale':
        return 'var(--primary)';
      case 'Hold':
        return 'var(--accent)';
      case 'Exhale':
      default:
        return 'var(--success)';
    }
  };

  const handleFinish = () => {
    setIsActive(false);
    addToast('🧘 Guided Breathing Session Completed! Nervous system reset.', 'success');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={routine?.title || 'Guided Breathwork Session'}>
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        {/* Animated Breathing Circle Specimen */}
        <div style={{ position: 'relative', width: '180px', height: '180px', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: getPhaseColor(),
              opacity: 0.25,
              transform: phase === 'Inhale' ? 'scale(1.2)' : phase === 'Exhale' ? 'scale(0.85)' : 'scale(1)',
              transition: 'transform 4s ease-in-out, background 0.5s ease',
              filter: 'blur(10px)'
            }}
          />
          <div
            style={{
              width: '140px',
              height: '140px',
              borderRadius: '50%',
              border: `3px solid ${getPhaseColor()}`,
              background: 'var(--bg-card-alt)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
              transform: phase === 'Inhale' ? 'scale(1.1)' : phase === 'Exhale' ? 'scale(0.9)' : 'scale(1)',
              transition: 'transform 4s ease-in-out, border-color 0.5s ease'
            }}
          >
            <span style={{ fontSize: '18px', fontWeight: '800', color: getPhaseColor() }}>{phase}</span>
            <span style={{ fontSize: '24px', fontWeight: '800', marginTop: '2px' }}>{phaseSeconds}s</span>
          </div>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
          Duration: <strong>{Math.floor(totalSeconds / 60)}m {totalSeconds % 60}s</strong> • Follow the cadence to lower cortisol.
        </p>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="secondary" fullWidth icon={isActive ? Pause : Play} onClick={() => setIsActive(!isActive)}>
            {isActive ? 'Pause' : 'Resume'}
          </Button>
          <Button variant="primary" fullWidth icon={CheckCircle2} onClick={handleFinish}>
            Finish Session
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default GuidedBreathingModal;
