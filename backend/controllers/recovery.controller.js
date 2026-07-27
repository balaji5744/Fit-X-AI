import prisma from '../database/prisma.js';

export const getRecoverySummary = async (req, res, next) => {
  try {
    const recoverySummary = {
      recoveryScore: 92,
      status: 'Prime Readiness',
      bodyBattery: 85,
      hrvMs: 68,
      hrvStatus: 'Optimal (above baseline +6 ms)',
      sleep: {
        totalHours: 7.5,
        efficiencyPercent: 88,
        score: 86
      },
      stress: {
        score: 22,
        level: 'Low Restful'
      },
      fatigue: 'Low'
    };

    res.status(200).json({
      status: 'success',
      data: recoverySummary
    });
  } catch (error) {
    next(error);
  }
};

export const getSleepTimeline = async (req, res, next) => {
  try {
    const sleepTimeline = {
      totalTimeMinutes: 450, // 7.5 hours
      stages: [
        { name: 'Deep Sleep', minutes: 105, percent: 23, color: '#3b82f6' },
        { name: 'REM Sleep', minutes: 120, percent: 27, color: '#a855f7' },
        { name: 'Light Sleep', minutes: 195, percent: 43, color: '#0ea5e9' },
        { name: 'Awake', minutes: 30, percent: 7, color: '#ef4444' }
      ]
    };

    res.status(200).json({
      status: 'success',
      data: sleepTimeline
    });
  } catch (error) {
    next(error);
  }
};

export const getRecoveryRoutines = async (req, res, next) => {
  try {
    const routines = [
      { id: 'rec_1', title: 'Box Breathing Cadence', durationMinutes: 5, category: 'Breathwork', icon: 'Wind', description: 'Inhale 4s, Hold 4s, Exhale 4s, Hold 4s for rapid parasympathetic activation.' },
      { id: 'rec_2', title: 'Full Body Foam Rolling & Mobility', durationMinutes: 12, category: 'Stretching', icon: 'Activity', description: 'Target quads, thoracic spine, and hip flexors.' },
      { id: 'rec_3', title: 'Deep Parasympathetic Guided Reset', durationMinutes: 8, category: 'Meditation', icon: 'Moon', description: 'Lower heart rate and reduce cortisol spikes after heavy compound lifts.' }
    ];

    res.status(200).json({
      status: 'success',
      data: routines
    });
  } catch (error) {
    next(error);
  }
};

export const logRecovery = async (req, res, next) => {
  try {
    const { recoveryScore = 92, bodyBattery = 85, hrvMs = 68, sleepHours = 7.5 } = req.body;

    res.status(200).json({
      status: 'success',
      message: 'Recovery metrics updated!',
      data: { recoveryScore, bodyBattery, hrvMs, sleepHours }
    });
  } catch (error) {
    next(error);
  }
};
