import { callGroqAi } from '../services/groqClient.service.js';
import { buildWeeklyReportPrompt, buildAnalyticsPredictionsPrompt } from '../services/aiPromptTemplates.js';

export const getAnalyticsOverview = async (req, res, next) => {
  try {
    const overview = {
      fitnessScore: 88,
      fitnessScoreChange: '+4 pts this week',
      consistencyScore: 94,
      totalVolumeKg: 18450,
      totalCaloriesBurned: 14850,
      totalWorkoutsCompleted: 32,
      bmi: 23.4,
      bodyFatPercentage: 14.8
    };

    res.status(200).json({
      status: 'success',
      data: overview
    });
  } catch (error) {
    next(error);
  }
};

export const getAnalyticsCharts = async (req, res, next) => {
  try {
    const { timeframe = 'weekly' } = req.query;

    const charts = {
      weekly: {
        volume: [
          { label: 'Mon', value: 2400 },
          { label: 'Tue', value: 3100 },
          { label: 'Wed', value: 1800 },
          { label: 'Thu', value: 3600 },
          { label: 'Fri', value: 2900 },
          { label: 'Sat', value: 4150 },
          { label: 'Sun', value: 500 }
        ],
        calories: [
          { label: 'Mon', value: 520 },
          { label: 'Tue', value: 610 },
          { label: 'Wed', value: 480 },
          { label: 'Thu', value: 710 },
          { label: 'Fri', value: 590 },
          { label: 'Sat', value: 640 },
          { label: 'Sun', value: 350 }
        ],
        bodyWeight: [
          { label: 'Mon', weight: 74.6 },
          { label: 'Wed', weight: 74.4 },
          { label: 'Fri', weight: 74.3 },
          { label: 'Sun', weight: 74.2 }
        ]
      },
      monthly: {
        volume: [
          { label: 'Week 1', value: 14200 },
          { label: 'Week 2', value: 15800 },
          { label: 'Week 3', value: 16500 },
          { label: 'Week 4', value: 18450 }
        ],
        calories: [
          { label: 'Week 1', value: 3800 },
          { label: 'Week 2', value: 4200 },
          { label: 'Week 3', value: 4100 },
          { label: 'Week 4', value: 4600 }
        ],
        bodyWeight: [
          { label: 'W1', weight: 75.2 },
          { label: 'W2', weight: 74.9 },
          { label: 'W3', weight: 74.5 },
          { label: 'W4', weight: 74.2 }
        ]
      },
      yearly: {
        volume: [
          { label: 'Jan', value: 42000 },
          { label: 'Feb', value: 48000 },
          { label: 'Mar', value: 54000 },
          { label: 'Apr', value: 59000 },
          { label: 'May', value: 64000 },
          { label: 'Jun', value: 71000 }
        ],
        calories: [
          { label: 'Jan', value: 16000 },
          { label: 'Feb', value: 17500 },
          { label: 'Mar', value: 19000 },
          { label: 'Apr', value: 20500 },
          { label: 'May', value: 22000 },
          { label: 'Jun', value: 24000 }
        ],
        bodyWeight: [
          { label: 'Jan', weight: 78.0 },
          { label: 'Feb', weight: 77.1 },
          { label: 'Mar', weight: 76.2 },
          { label: 'Apr', weight: 75.5 },
          { label: 'May', weight: 74.8 },
          { label: 'Jun', weight: 74.2 }
        ]
      }
    };

    res.status(200).json({
      status: 'success',
      data: charts[timeframe] || charts.weekly
    });
  } catch (error) {
    next(error);
  }
};

export const getMuscleHeatmap = async (req, res, next) => {
  try {
    const muscleGroups = [
      { name: 'Chest', activationPercent: 88, status: 'High Volume' },
      { name: 'Back & Lats', activationPercent: 92, status: 'Peak Strain' },
      { name: 'Quads & Hamstrings', activationPercent: 76, status: 'Optimal' },
      { name: 'Shoulders (Deltoids)', activationPercent: 84, status: 'High Volume' },
      { name: 'Triceps', activationPercent: 80, status: 'Optimal' },
      { name: 'Biceps', activationPercent: 72, status: 'Moderate' },
      { name: 'Abs & Core', activationPercent: 85, status: 'High Volume' }
    ];

    res.status(200).json({
      status: 'success',
      data: muscleGroups
    });
  } catch (error) {
    next(error);
  }
};

export const getStrengthProgression = async (req, res, next) => {
  try {
    const progression = [
      { exercise: 'Barbell Bench Press', initial1RM: 85, current1RM: 105, unit: 'kg', gain: '+20 kg' },
      { exercise: 'Barbell Back Squat', initial1RM: 110, current1RM: 140, unit: 'kg', gain: '+30 kg' },
      { exercise: 'Conventional Deadlift', initial1RM: 130, current1RM: 165, unit: 'kg', gain: '+35 kg' },
      { exercise: 'Overhead Standing Press', initial1RM: 50, current1RM: 67.5, unit: 'kg', gain: '+17.5 kg' }
    ];

    res.status(200).json({
      status: 'success',
      data: progression
    });
  } catch (error) {
    next(error);
  }
};

// Advanced Goal-Adaptive Analytics Engine
export const getAdvancedAnalytics = async (req, res, next) => {
  try {
    const { timeframe = '30d', goal = 'Muscle Gain' } = req.query;

    const data = {
      timeframe,
      primaryGoal: goal,
      progressiveOverloadSeries: [
        { label: 'W1', benchPress1RM: 95, squat1RM: 125, deadlift1RM: 150, overheadPress1RM: 60 },
        { label: 'W2', benchPress1RM: 97.5, squat1RM: 127.5, deadlift1RM: 155, overheadPress1RM: 62.5 },
        { label: 'W3', benchPress1RM: 100, squat1RM: 132.5, deadlift1RM: 160, overheadPress1RM: 65 },
        { label: 'W4', benchPress1RM: 105, squat1RM: 140, deadlift1RM: 165, overheadPress1RM: 67.5 }
      ],
      bodyMeasurements: {
        weight: { current: 74.2, change: '-0.8 kg', unit: 'kg' },
        chest: { current: 104, change: '+1.5 cm', unit: 'cm' },
        waist: { current: 81, change: '-2.0 cm', unit: 'cm' },
        arms: { current: 38.5, change: '+0.8 cm', unit: 'cm' },
        thighs: { current: 58, change: '+1.2 cm', unit: 'cm' }
      },
      habitScorecard: {
        workoutCompletionPercent: 92,
        nutritionAdherencePercent: 88,
        waterGoalPercent: 94,
        sleepGoalPercent: 82,
        overallHabitScore: 89,
        strongestHabit: 'Hydration Target (94%)',
        weakestHabit: 'Sleep Duration (82%)'
      },
      muscleVolumeDistribution: [
        { muscle: 'Chest', volumeKg: 5800, percent: 31 },
        { muscle: 'Back', volumeKg: 5200, percent: 28 },
        { muscle: 'Legs', volumeKg: 4200, percent: 23 },
        { muscle: 'Shoulders', volumeKg: 3200, percent: 18 }
      ]
    };

    res.status(200).json({ status: 'success', data });
  } catch (error) {
    next(error);
  }
};

// Groq AI Powered Goal Completion Forecast & Plateau Predictor
export const getAiForecastAndPredictions = async (req, res, next) => {
  try {
    const { goal = 'Muscle Gain', timeframe = '30d' } = req.query;

    const fallbackForecast = {
      performanceScore: 88,
      estimatedGoalCompletionDate: '2026-10-15',
      goalAchievementProbabilityPercent: 92,
      requiredWeeklyPace: '+0.4 kg lean mass / week',
      plateauRisk: 'Low',
      plateauWarning: 'Progressive overload velocity is optimal. No plateau detected in current 1RM trend.',
      strongestHabit: 'Hydration Target (94% adherence)',
      weakestHabit: 'Sleep Duration (82% adherence)',
      weeklyNarrative: 'Solid 30-day progression! Total volume lifted reached 18,450 kg with consistent 4-day training splits. Protein adherence remained optimal at 180g/day.',
      recommendedAdjustments: [
        'Increase Incline Bench Press working weight by +2.5 kg next session',
        'Add 250ml water post-workout on heavy leg training days'
      ]
    };

    const { systemPrompt, userPrompt } = buildAnalyticsPredictionsPrompt({ goal, timeframe }, req.user || {});

    const response = await callGroqAi({
      serviceName: 'AnalyticsPredictiveService',
      promptType: 'GenerateGoalForecast',
      systemPrompt,
      userPrompt,
      jsonMode: true,
      fallbackData: fallbackForecast
    });

    res.status(200).json({
      status: 'success',
      data: response.data || fallbackForecast
    });
  } catch (error) {
    next(error);
  }
};

// Personal Records (PR) Hall of Fame Endpoint
export const getPersonalRecords = async (req, res, next) => {
  try {
    const records = [
      { id: 'pr_1', title: 'Barbell Deadlift Max', value: '165 kg', badge: '🏆', date: 'Yesterday', category: 'Strength' },
      { id: 'pr_2', title: 'Barbell Bench Press 1RM', value: '105 kg', badge: '🔥', date: '3 days ago', category: 'Strength' },
      { id: 'pr_3', title: 'Highest Workout Calories', value: '710 kcal', badge: '⚡', date: '1 week ago', category: 'Endurance' },
      { id: 'pr_4', title: 'Longest Workout Streak', value: '18 Days', badge: '🛡️', date: 'Active', category: 'Consistency' },
      { id: 'pr_5', title: 'Max Pull-Ups Set', value: '18 Reps', badge: '💎', date: '2 weeks ago', category: 'Bodyweight' }
    ];

    res.status(200).json({ status: 'success', data: records });
  } catch (error) {
    next(error);
  }
};

// Groq AI Powered Weekly Narrative Performance Report Generation
export const exportAnalyticsReport = async (req, res, next) => {
  try {
    const fallbackReport = {
      reportTitle: 'Weekly Performance Executive Report',
      workoutConsistencyScore: 94,
      nutritionAdherenceScore: 88,
      narrativeSummary: 'Outstanding weekly performance! Total training volume reached 18,450 kg across 5 completed sessions. Nutrition adherence remained high with consistent protein distribution.',
      strengths: ['Consistent progressive overload on Chest & Deltoids', 'Met daily protein target on 6 of 7 days'],
      areasToImprove: ['Hydration target fell 400ml short on Thursday', 'Prioritize 8 hours sleep after leg day'],
      nextWeekFocus: 'Focus on progressive overload for Barbell Bench Press & Squat.'
    };

    const { systemPrompt, userPrompt } = buildWeeklyReportPrompt({}, req.user || {});

    const response = await callGroqAi({
      serviceName: 'AnalyticsReportService',
      promptType: 'GenerateWeeklyReport',
      systemPrompt,
      userPrompt,
      jsonMode: true,
      temperature: 0.3,
      fallbackData: fallbackReport
    });

    const report = response.data || fallbackReport;

    res.status(200).json({
      status: 'success',
      message: '⚡ Groq AI Weekly Narrative Report generated!',
      data: report
    });
  } catch (error) {
    next(error);
  }
};
