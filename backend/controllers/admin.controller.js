import prisma from '../database/prisma.js';

// In-Memory Admin Stores for dev
let systemUsers = [
  { id: 'usr_1', name: 'Alex Rivers', email: 'alex.runner@fitai.pro', role: 'USER', age: 26, height: 178, weight: 74.2, joinedAt: '2026-01-15' },
  { id: 'usr_2', name: 'Coach Marcus', email: 'marcus.trainer@fitai.pro', role: 'TRAINER', age: 34, height: 185, weight: 88.0, joinedAt: '2026-02-01' },
  { id: 'usr_3', name: 'Sarah Connor', email: 'sarah.admin@fitai.pro', role: 'ADMIN', age: 29, height: 168, weight: 62.5, joinedAt: '2026-01-01' },
  { id: 'usr_4', name: 'David Goggins', email: 'david.stayhard@fitai.pro', role: 'USER', age: 48, height: 180, weight: 82.0, joinedAt: '2026-03-10' },
  { id: 'usr_5', name: 'Elena Rostova', email: 'elena.athlete@fitai.pro', role: 'TRAINER', age: 27, height: 172, weight: 65.0, joinedAt: '2026-04-05' }
];

let exerciseLibrary = [
  { id: 'ex_1', name: 'Barbell Incline Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', difficulty: 'Intermediate' },
  { id: 'ex_2', name: 'Dumbbell Incline Chest Flyes', muscleGroup: 'Chest', equipment: 'Dumbbell', difficulty: 'Intermediate' },
  { id: 'ex_3', name: 'Overhead Barbell Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Barbell', difficulty: 'Advanced' },
  { id: 'ex_4', name: 'Cable Lateral Deltoid Raises', muscleGroup: 'Shoulders', equipment: 'Cable', difficulty: 'Beginner' },
  { id: 'ex_5', name: 'Weighted Tricep Dips', muscleGroup: 'Arms', equipment: 'Bodyweight', difficulty: 'Intermediate' },
  { id: 'ex_6', name: 'Hanging Leg Elevate Raises', muscleGroup: 'Core', equipment: 'Bodyweight', difficulty: 'Intermediate' }
];

let announcements = [
  { id: 'anc_1', title: 'FitAI Pro v2.4 Engine Deployed', content: 'Enhanced HRV recovery calculation model and LLM AI Coach prompt responsiveness.', date: '2026-07-24', author: 'System Admin' }
];

export const getAdminStats = async (req, res, next) => {
  try {
    const stats = {
      totalUsers: systemUsers.length + 1415,
      activeSessionsToday: 248,
      totalWorkoutsCompleted: 18420,
      systemUptime: '99.98%',
      databaseSizeMb: '42.8 MB',
      roleCounts: {
        USER: systemUsers.filter((u) => u.role === 'USER').length + 1380,
        TRAINER: systemUsers.filter((u) => u.role === 'TRAINER').length + 30,
        ADMIN: systemUsers.filter((u) => u.role === 'ADMIN').length + 5
      }
    };

    res.status(200).json({
      status: 'success',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const { query = '', role = 'ALL' } = req.query;

    let filtered = [...systemUsers];

    if (query) {
      const q = query.toLowerCase();
      filtered = filtered.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }

    if (role !== 'ALL') {
      filtered = filtered.filter((u) => u.role === role);
    }

    res.status(200).json({
      status: 'success',
      data: {
        users: filtered,
        totalCount: filtered.length
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = systemUsers.find((u) => u.id === id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    user.role = role;

    res.status(200).json({
      status: 'success',
      message: `User role updated to ${role}`,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    systemUsers = systemUsers.filter((u) => u.id !== id);

    res.status(200).json({
      status: 'success',
      message: 'User account removed from system'
    });
  } catch (error) {
    next(error);
  }
};

export const getExercises = async (req, res, next) => {
  try {
    res.status(200).json({
      status: 'success',
      data: exerciseLibrary
    });
  } catch (error) {
    next(error);
  }
};

export const createExercise = async (req, res, next) => {
  try {
    const { name, muscleGroup, equipment, difficulty } = req.body;
    const newEx = {
      id: `ex_${Date.now()}`,
      name,
      muscleGroup: muscleGroup || 'Full Body',
      equipment: equipment || 'Dumbbell',
      difficulty: difficulty || 'Intermediate'
    };

    exerciseLibrary.unshift(newEx);

    res.status(201).json({
      status: 'success',
      message: 'Exercise added to system library',
      data: newEx
    });
  } catch (error) {
    next(error);
  }
};

export const deleteExercise = async (req, res, next) => {
  try {
    const { id } = req.params;
    exerciseLibrary = exerciseLibrary.filter((ex) => ex.id !== id);

    res.status(200).json({
      status: 'success',
      message: 'Exercise deleted from library'
    });
  } catch (error) {
    next(error);
  }
};

export const getAnnouncements = async (req, res, next) => {
  try {
    res.status(200).json({
      status: 'success',
      data: announcements
    });
  } catch (error) {
    next(error);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const newAnc = {
      id: `anc_${Date.now()}`,
      title,
      content,
      date: new Date().toISOString().split('T')[0],
      author: 'System Admin'
    };

    announcements.unshift(newAnc);

    res.status(201).json({
      status: 'success',
      message: 'Announcement broadcasted',
      data: newAnc
    });
  } catch (error) {
    next(error);
  }
};
