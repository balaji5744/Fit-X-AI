import prisma from '../database/prisma.js';
import { generateGroqWorkoutPlan, generateGroqMultiDayProgram, generateGroqRecommendations } from '../services/groqWorkout.service.js';
import { callGroqAi } from '../services/groqClient.service.js';
import { buildWeeklySchedulePrompt } from '../services/aiPromptTemplates.js';
import { generateIcalFeed } from '../services/calendarSync.service.js';

// In-Memory Workout & Session Store
const exerciseDatabase = [
  { id: 'ex_1', name: 'Barbell Incline Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', difficulty: 'Intermediate', instructions: 'Lower bar smoothly to upper chest and drive upwards.' },
  { id: 'ex_2', name: 'Dumbbell Incline Chest Flyes', muscleGroup: 'Chest', equipment: 'Dumbbell', difficulty: 'Intermediate', instructions: 'Maintain slight elbow bend and squeeze chest at apex.' },
  { id: 'ex_3', name: 'Overhead Barbell Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Barbell', difficulty: 'Advanced', instructions: 'Press vertically overhead while stabilizing core.' },
  { id: 'ex_4', name: 'Cable Lateral Deltoid Raises', muscleGroup: 'Shoulders', equipment: 'Cable', difficulty: 'Beginner', instructions: 'Control movement smoothly through full range.' },
  { id: 'ex_5', name: 'Weighted Tricep Dips', muscleGroup: 'Arms', equipment: 'Bodyweight', difficulty: 'Intermediate', instructions: 'Lower until elbows reach 90 degrees then press.' },
  { id: 'ex_6', name: 'Hanging Leg Elevate Raises', muscleGroup: 'Core', equipment: 'Bodyweight', difficulty: 'Intermediate', instructions: 'Flex hips without using momentum.' },
  { id: 'ex_7', name: 'Barbell Roman Deadlifts', muscleGroup: 'Legs', equipment: 'Barbell', difficulty: 'Intermediate', instructions: 'Hinge at hips, maintaining neutral spine.' },
  { id: 'ex_8', name: 'Lat Pulldown Wide Grip', muscleGroup: 'Back', equipment: 'Cable', difficulty: 'Beginner', instructions: 'Drive elbows down towards hips to engage lats.' }
];

export const inMemoryWorkouts = new Map();
export const inMemorySessions = [];
export const inMemoryScheduleMap = new Map();
export let activeMultiDayProgram = null;

// Seed initial default workout
if (inMemoryWorkouts.size === 0) {
  const defaultWorkout = {
    id: 'w_default_1',
    title: 'Hypertrophy Chest & Shoulders Power',
    description: 'Targeted strength and muscle building routine focusing on chest, shoulders, and core.',
    goal: 'Muscle Gain',
    difficulty: 'Intermediate',
    durationMinutes: 45,
    estimatedCalories: 420,
    isAiGenerated: true,
    isGroqAi: true,
    createdAt: new Date(),
    warmUp: ['5 min light cardio warmup', 'Arm circles & chest openers', 'Light dumbbell press warmup'],
    coolDown: ['Child pose hold for 60s', 'Doorway chest stretch', 'Deep recovery breathing'],
    exercises: [
      { exerciseId: 'ex_1', name: 'Barbell Incline Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', orderIndex: 1, targetSets: 4, targetReps: 10, targetWeight: 60, restSeconds: 60, instructions: 'Lower bar smoothly to upper chest level and drive upwards.' },
      { exerciseId: 'ex_2', name: 'Dumbbell Incline Chest Flyes', muscleGroup: 'Chest', equipment: 'Dumbbell', orderIndex: 2, targetSets: 3, targetReps: 12, targetWeight: 18, restSeconds: 45, instructions: 'Maintain slight elbow bend and squeeze chest at apex.' },
      { exerciseId: 'ex_3', name: 'Overhead Barbell Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Barbell', orderIndex: 3, targetSets: 4, targetReps: 8, targetWeight: 45, restSeconds: 60, instructions: 'Press vertically overhead while stabilizing core.' },
      { exerciseId: 'ex_4', name: 'Cable Lateral Deltoid Raises', muscleGroup: 'Shoulders', equipment: 'Cable', orderIndex: 4, targetSets: 3, targetReps: 15, targetWeight: 10, restSeconds: 45, instructions: 'Control movement smoothly through full range of motion.' }
    ]
  };
  inMemoryWorkouts.set(defaultWorkout.id, defaultWorkout);
}

// 1. Generate Workout / Multi-Day Program via Groq AI
export const generateGroqWorkout = async (req, res, next) => {
  try {
    const { planDurationDays = 14 } = req.body;

    // Generate Multi-Day Program if planDurationDays specified
    const programData = await generateGroqMultiDayProgram(req.body, req.user);
    activeMultiDayProgram = {
      ...programData,
      planDuration: Number(planDurationDays),
      totalPlannedDays: Number(planDurationDays),
      scheduleStartDate: new Date().toISOString().split('T')[0],
      scheduleEndDate: new Date(Date.now() + planDurationDays * 86400000).toISOString().split('T')[0]
    };

    // Populate schedule map from multi-day program
    if (Array.isArray(programData.schedule)) {
      programData.schedule.forEach((s) => {
        const dateStr = s.date || new Date(Date.now() + (s.day - 1) * 86400000).toISOString().split('T')[0];
        const status = s.type === 'Rest' || s.type === 'Deload' ? 'Rest' : (s.day === 1 ? 'Today' : 'Scheduled');

        // Preserve completed status if already done
        const existing = inMemoryScheduleMap.get(dateStr);
        const finalStatus = existing?.status === 'Completed' ? 'Completed' : status;

        inMemoryScheduleMap.set(dateStr, {
          id: `sch_${dateStr}`,
          date: dateStr,
          dayName: new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' }),
          dayNumber: new Date(dateStr).getDate(),
          status: finalStatus,
          workoutTitle: s.title,
          targetMuscle: Array.isArray(s.muscleGroups) ? s.muscleGroups.join(' & ') : (s.muscleGroups || 'Full Body'),
          durationMinutes: s.duration || 45,
          estimatedCalories: s.estimatedCalories || 400,
          isToday: s.day === 1,
          exercises: s.exercises || []
        });
      });
    }

    // Also generate single workout for immediate workout player
    const workoutPlan = await generateGroqWorkoutPlan(req.body, req.user);
    inMemoryWorkouts.set(workoutPlan.id, workoutPlan);

    res.status(200).json({
      status: 'success',
      message: `⚡ ${planDurationDays}-Day Multi-Day Program generated with Groq AI!`,
      data: {
        workoutPlan,
        multiDayProgram: activeMultiDayProgram
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2. Create Workout Manually
export const createManualWorkout = async (req, res, next) => {
  try {
    const {
      title = 'Custom Workout',
      description = 'User created workout routine',
      durationMinutes = 45,
      muscleGroup = 'Full Body',
      difficulty = 'Intermediate',
      exercises = []
    } = req.body;

    const formattedExercises = exercises.map((ex, idx) => ({
      exerciseId: ex.id || `ex_m_${idx}_${Date.now()}`,
      name: ex.name || 'Custom Exercise',
      muscleGroup: ex.muscleGroup || muscleGroup,
      equipment: ex.equipment || 'Dumbbell',
      orderIndex: idx + 1,
      targetSets: Number(ex.targetSets || ex.sets) || 3,
      targetReps: Number(ex.targetReps || ex.reps) || 10,
      targetWeight: Number(ex.targetWeight || ex.weight) || 0,
      restSeconds: Number(ex.restSeconds || ex.rest) || 60,
      instructions: ex.instructions || 'Perform with controlled form.',
      notes: ex.notes || ''
    }));

    const newWorkout = {
      id: `w_man_${Date.now()}`,
      title,
      description,
      goal: 'General Fitness',
      difficulty,
      durationMinutes: Number(durationMinutes),
      estimatedCalories: Math.round(Number(durationMinutes) * 8),
      isAiGenerated: false,
      isGroqAi: false,
      warmUp: ['5 min cardio warmup', 'Dynamic joint stretching'],
      coolDown: ['Static stretching & cooldown'],
      exercises: formattedExercises,
      createdAt: new Date()
    };

    inMemoryWorkouts.set(newWorkout.id, newWorkout);

    res.status(201).json({
      status: 'success',
      message: '💪 Manual Workout created successfully!',
      data: newWorkout
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get All Workouts
export const getWorkouts = async (req, res, next) => {
  try {
    const workoutsList = Array.from(inMemoryWorkouts.values());
    res.status(200).json({
      status: 'success',
      data: workoutsList
    });
  } catch (error) {
    next(error);
  }
};

// 4. Get Workout By ID
export const getWorkoutById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let workout = inMemoryWorkouts.get(id);
    if (!workout) workout = Array.from(inMemoryWorkouts.values())[0];

    res.status(200).json({
      status: 'success',
      data: workout
    });
  } catch (error) {
    next(error);
  }
};

// 5. Update Workout
export const updateWorkout = async (req, res, next) => {
  try {
    const { id } = req.params;
    let workout = inMemoryWorkouts.get(id);
    if (!workout) return res.status(404).json({ status: 'error', message: 'Workout not found' });

    workout = { ...workout, ...req.body };
    inMemoryWorkouts.set(id, workout);

    res.status(200).json({
      status: 'success',
      message: 'Workout updated successfully',
      data: workout
    });
  } catch (error) {
    next(error);
  }
};

// 6. Delete Workout
export const deleteWorkout = async (req, res, next) => {
  try {
    const { id } = req.params;
    inMemoryWorkouts.delete(id);
    res.status(200).json({ status: 'success', message: 'Workout deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// 7. Finish Workout Session
export const finishWorkout = async (req, res, next) => {
  try {
    const { workoutId, durationSeconds, caloriesBurned, loggedSets = [], personalNote = '' } = req.body;
    const sessionRecord = {
      id: `sess_${Date.now()}`,
      workoutId: workoutId || 'w_default_1',
      userId: req.user?.userId || 'demo_user',
      durationSeconds: Number(durationSeconds) || 2700,
      caloriesBurned: Number(caloriesBurned) || 420,
      totalVolumeKg: Math.round(loggedSets.length * 350 || 3850),
      completedAt: new Date(),
      loggedSetsCount: loggedSets.length,
      personalNote
    };

    inMemorySessions.unshift(sessionRecord);

    // Update today's schedule status to Completed
    const todayStr = new Date().toISOString().split('T')[0];
    if (inMemoryScheduleMap.has(todayStr)) {
      const item = inMemoryScheduleMap.get(todayStr);
      item.status = 'Completed';
      inMemoryScheduleMap.set(todayStr, item);
    }

    res.status(201).json({
      status: 'success',
      message: '🎉 Workout Session completed & saved to history!',
      data: sessionRecord
    });
  } catch (error) {
    next(error);
  }
};

// 8. Get Workout History
export const getWorkoutHistory = async (req, res, next) => {
  try {
    res.status(200).json({ status: 'success', data: inMemorySessions });
  } catch (error) {
    next(error);
  }
};

// 9. Get Workout Streak & Calendar Overview
export const getWorkoutStreak = async (req, res, next) => {
  try {
    const totalWorkouts = inMemorySessions.length || 12;
    const today = new Date();
    const calendarGrid = [];

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const isToday = i === 0;

      calendarGrid.push({
        date: dateStr,
        dayNumber: d.getDate(),
        dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        status: isToday ? 'today' : i % 4 !== 0 ? 'completed' : 'missed'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        currentStreak: 12,
        longestStreak: 18,
        totalWorkouts,
        weeklyCompletionPercent: 85,
        calendarGrid
      }
    });
  } catch (error) {
    next(error);
  }
};

// 10. AI Calendar Schedule System (Month/Week/Day Interactive Calendar)
export const getWeeklySchedule = async (req, res, next) => {
  try {
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const now = new Date();
    const currentDayIndex = (now.getDay() + 6) % 7; // Mon = 0
    const monday = new Date(now);
    monday.setDate(now.getDate() - currentDayIndex);

    const scheduleList = daysOfWeek.map((dayName, index) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + index);
      const dateStr = d.toISOString().split('T')[0];
      const isToday = index === currentDayIndex;
      const isPast = index < currentDayIndex;

      let status = isToday ? 'Today' : isPast ? (index === 2 ? 'Missed' : 'Completed') : index === 5 || index === 6 ? 'Rest' : 'Scheduled';

      if (inMemoryScheduleMap.has(dateStr)) {
        const item = inMemoryScheduleMap.get(dateStr);
        status = item.status;
      }

      const workoutTitles = [
        'Chest & Triceps Hypertrophy',
        'Back & Biceps Power Split',
        'Active Recovery & Mobility',
        'Legs & Core Conditioning',
        'Shoulders & Arms Focus',
        'Cardio & Core Burn',
        'Rest & Regeneration'
      ];

      const item = {
        id: `sch_${dateStr}`,
        date: dateStr,
        dayName,
        dayNumber: d.getDate(),
        status,
        workoutTitle: inMemoryScheduleMap.get(dateStr)?.workoutTitle || workoutTitles[index % workoutTitles.length],
        targetMuscle: inMemoryScheduleMap.get(dateStr)?.targetMuscle || (index === 0 ? 'Chest & Triceps' : index === 1 ? 'Back & Biceps' : index === 3 ? 'Legs & Core' : index === 4 ? 'Shoulders' : 'Full Body'),
        durationMinutes: status === 'Rest' ? 0 : (inMemoryScheduleMap.get(dateStr)?.durationMinutes || 45),
        estimatedCalories: status === 'Rest' ? 0 : 420,
        isToday
      };

      inMemoryScheduleMap.set(dateStr, item);
      return item;
    });

    res.status(200).json({
      status: 'success',
      data: scheduleList,
      activeProgram: activeMultiDayProgram
    });
  } catch (error) {
    next(error);
  }
};

// 11. Generate Groq AI Multi-Day Schedule Split
export const generateAiWeeklySchedule = async (req, res, next) => {
  try {
    const { planDurationDays = 14 } = req.body;
    const programData = await generateGroqMultiDayProgram(req.body, req.user);

    activeMultiDayProgram = {
      ...programData,
      planDuration: Number(planDurationDays),
      totalPlannedDays: Number(planDurationDays)
    };

    res.status(200).json({
      status: 'success',
      message: `⚡ Groq AI ${planDurationDays}-Day Program generated successfully!`,
      data: activeMultiDayProgram
    });
  } catch (error) {
    next(error);
  }
};

// 12. Smart Reschedule Handler (Missed Workout Assistant)
export const rescheduleWorkout = async (req, res, next) => {
  try {
    const { targetDate, action = 'move_today' } = req.body;
    const dateStr = targetDate || new Date().toISOString().split('T')[0];

    let item = inMemoryScheduleMap.get(dateStr) || { date: dateStr, status: 'Scheduled' };

    if (action === 'move_today') {
      const todayStr = new Date().toISOString().split('T')[0];
      item.date = todayStr;
      item.status = 'Scheduled';
      item.isToday = true;
      inMemoryScheduleMap.set(todayStr, item);
    } else if (action === 'skip') {
      item.status = 'Skipped';
      inMemoryScheduleMap.set(dateStr, item);
    } else if (action === 'complete') {
      item.status = 'Completed';
      inMemoryScheduleMap.set(dateStr, item);
    }

    res.status(200).json({
      status: 'success',
      message: `Workout schedule updated (${action})!`,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// 13. Tomorrow Preview Endpoint
export const getTomorrowPreview = async (req, res, next) => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];

    const preview = {
      date: dateStr,
      workoutTitle: 'Back & Biceps Power Split',
      targetMuscle: 'Back & Biceps',
      durationMinutes: 45,
      estimatedCalories: 410,
      recoveryAdvice: 'Prioritize 8 hours sleep tonight & hydrate 3.0L for lat engagement.',
      sleepRecommendation: 'In Bed by 23:00 for optimal GH secretion',
      nutritionReminder: 'Pre-workout carb intake 45 mins prior to session.'
    };

    res.status(200).json({
      status: 'success',
      data: preview
    });
  } catch (error) {
    next(error);
  }
};

// 14. Export Calendar (.ics) Feed Endpoint
export const exportCalendarIcs = async (req, res, next) => {
  try {
    const scheduleList = Array.from(inMemoryScheduleMap.values());
    const icsContent = generateIcalFeed(scheduleList, req.user || {});

    res.setHeader('Content-Type', 'text/calendar');
    res.setHeader('Content-Disposition', 'attachment; filename="fitai_workout_schedule.ics"');
    res.send(icsContent);
  } catch (error) {
    next(error);
  }
};

// 15. Get Groq AI Recommendations
export const getAiRecommendations = async (req, res, next) => {
  try {
    const recommendations = await generateGroqRecommendations(inMemorySessions, req.user?.fitnessGoal, req.user);
    res.status(200).json({
      status: 'success',
      data: recommendations
    });
  } catch (error) {
    next(error);
  }
};
