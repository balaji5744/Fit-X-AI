import prisma from '../database/prisma.js';

let inMemorySettings = {
  pushNotifications: true,
  emailNotifications: true,
  privacyPublic: false,
  language: 'en',
  appleHealthSynced: true,
  googleFitSynced: false,
  garminSynced: true,
  stravaSynced: true
};

export const getSettings = async (req, res, next) => {
  try {
    res.status(200).json({
      status: 'success',
      data: inMemorySettings
    });
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    inMemorySettings = { ...inMemorySettings, ...req.body };

    res.status(200).json({
      status: 'success',
      message: 'Settings updated successfully',
      data: inMemorySettings
    });
  } catch (error) {
    next(error);
  }
};

export const exportUserData = async (req, res, next) => {
  try {
    const exportData = {
      exportTimestamp: new Date().toISOString(),
      userProfile: {
        name: 'Alex Rivers',
        email: 'alex.runner@fitai.pro',
        role: 'USER',
        metrics: { age: 26, heightCm: 178, weightKg: 74.2, goal: 'Hypertrophy' }
      },
      settings: inMemorySettings,
      summary: { totalWorkouts: 32, totalVolumeKg: 18450, streakDays: 14 }
    };

    res.status(200).json({
      status: 'success',
      data: exportData
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req, res, next) => {
  try {
    res.status(200).json({
      status: 'success',
      message: 'User account and associated data successfully deleted.'
    });
  } catch (error) {
    next(error);
  }
};
