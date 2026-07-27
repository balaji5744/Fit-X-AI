import prisma from '../database/prisma.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.userId : 'guest';

    // Mock/DB metric calculation
    const summary = {
      userGreeting: 'Alex Rivers',
      streakDays: 14,
      fitnessScore: 84,
      metrics: {
        calories: { current: 640, target: 750, unit: 'kcal' },
        workoutMinutes: { current: 48, target: 60, unit: 'min' },
        weight: { current: 74.2, target: 72.0, unit: 'kg' },
        steps: { current: 8420, target: 10000, unit: 'steps' },
        water: { current: 2.2, target: 3.0, unit: 'L' },
        sleep: { current: 7.5, quality: '88%', unit: 'hrs' },
        heartRate: { resting: 68, max: 142, unit: 'bpm' }
      },
      goalProgress: 78,
      achievementsCount: 12
    };

    res.status(200).json({
      status: 'success',
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

export const getTodayWorkout = async (req, res, next) => {
  try {
    const todayWorkout = {
      id: 'w_today_01',
      title: 'Hypertrophy Upper Body & Core',
      subTitle: 'AI Personalized Routine',
      durationMinutes: 45,
      estimatedCalories: 420,
      exerciseCount: 6,
      difficulty: 'Intermediate',
      status: 'Ready'
    };

    res.status(200).json({
      status: 'success',
      data: todayWorkout
    });
  } catch (error) {
    next(error);
  }
};

export const getActivityFeed = async (req, res, next) => {
  try {
    const activities = [
      { id: 'act_1', title: 'Completed Leg & Glutes Hypertrophy', timeAgo: '2 hours ago', calories: 380, duration: '42 min', type: 'workout' },
      { id: 'act_2', title: 'Logged 750ml Water Intake', timeAgo: '4 hours ago', type: 'water' },
      { id: 'act_3', title: 'Achieved 14-Day Streak Milestone!', timeAgo: '1 day ago', type: 'achievement' },
      { id: 'act_4', title: 'Recovery Session: 15 min Mobility', timeAgo: '2 days ago', calories: 95, type: 'recovery' }
    ];

    res.status(200).json({
      status: 'success',
      data: activities
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = {
      weekly: [
        { day: 'Mon', calories: 520, workoutMin: 45 },
        { day: 'Tue', calories: 610, workoutMin: 55 },
        { day: 'Wed', calories: 480, workoutMin: 40 },
        { day: 'Thu', calories: 710, workoutMin: 60 },
        { day: 'Fri', calories: 590, workoutMin: 50 },
        { day: 'Sat', calories: 640, workoutMin: 48 },
        { day: 'Sun', calories: 350, workoutMin: 30 }
      ],
      monthly: [
        { week: 'W1', totalCalories: 3800, volumeKg: 14200 },
        { week: 'W2', totalCalories: 4200, volumeKg: 15800 },
        { week: 'W3', totalCalories: 4100, volumeKg: 16500 },
        { week: 'W4', totalCalories: 4600, volumeKg: 18100 }
      ]
    };

    res.status(200).json({
      status: 'success',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};
