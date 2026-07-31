import React from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { Clock, RotateCcw, SkipForward, Sparkles, ArrowRight } from 'lucide-react';

export const SmartRescheduleModal = ({ isOpen, onClose, missedItem, onExecuteAction }) => {
  if (!isOpen) return null;

  const workoutTitle = missedItem?.workoutTitle || 'Chest & Triceps Hypertrophy';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="⚠️ Missed Workout Assistant">
      <div style={{ padding: '4px 0' }}>
        <div style={{ fontSize: '13.5px', color: '#fff', marginBottom: '16px', lineHeight: '1.4' }}>
          You missed yesterday's scheduled workout: <strong style={{ color: 'var(--primary)' }}>{workoutTitle}</strong>.
          <br />
          How would you like to update your training calendar?
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
          <Button variant="primary" icon={ArrowRight} fullWidth onClick={() => onExecuteAction('move_today')}>
            Move Workout to Today
          </Button>

          <Button variant="secondary" icon={Clock} fullWidth onClick={() => onExecuteAction('move_tomorrow')}>
            Move Workout to Tomorrow
          </Button>

          <Button variant="ghost" icon={Sparkles} fullWidth onClick={() => onExecuteAction('ai_rebalance')}>
            Groq AI Rebalance Remaining Week
          </Button>

          <Button variant="danger" icon={SkipForward} fullWidth onClick={() => onExecuteAction('skip')}>
            Skip This Session
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SmartRescheduleModal;
