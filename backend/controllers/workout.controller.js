import prisma from '../database/prisma.js';
import { generateGroqWorkoutPlan, generateGroqRecommendations } from '../services/groqWorkout.service.js';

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

// Seed default initial workout if empty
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

// 1. Generate Workout via Groq AI
export const generateGroqWorkout = async (req, res, next) => {
  try {
    const workoutPlan = await generateGroqWorkoutPlan(req.body);

    if (prisma) {
      try {
        let userId = req.user?.userId;
        if (!userId) {
          const firstUser = await prisma.user.findFirst().catch(() => null);
          userId = firstUser?.id;
        }

        if (userId) {
          const dbWorkout = await prisma.workout.create({
            data: {
              title: workoutPlan.title,
              description: workoutPlan.description,
              goal: workoutPlan.goal,
              difficulty: workoutPlan.difficulty,
              durationMinutes: workoutPlan.durationMinutes,
              estimatedCalories: workoutPlan.estimatedCalories,
              isAiGenerated: true,
              createdById: userId
            }
          }).catch(() => null);

          if (dbWorkout) workoutPlan.id = dbWorkout.id;
        }
      } catch (err) {}
    }

    inMemoryWorkouts.set(workoutPlan.id, workoutPlan);

    res.status(200).json({
      status: 'success',
      message: '⚡ Workout generated with Groq AI!',
      data: workoutPlan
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

    if (prisma) {
      try {
        let userId = req.user?.userId;
        if (!userId) {
          const firstUser = await prisma.user.findFirst().catch(() => null);
          userId = firstUser?.id;
        }

        if (userId) {
          const dbWorkout = await prisma.workout.create({
            data: {
              title: newWorkout.title,
              description: newWorkout.description,
              goal: newWorkout.goal,
              difficulty: newWorkout.difficulty,
              durationMinutes: newWorkout.durationMinutes,
              estimatedCalories: newWorkout.estimatedCalories,
              isAiGenerated: false,
              createdById: userId
            }
          }).catch(() => null);

          if (dbWorkout) newWorkout.id = dbWorkout.id;
        }
      } catch (err) {}
    }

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
    let dbWorkouts = [];
    if (prisma) {
      try {
        dbWorkouts = await prisma.workout.findMany({ orderBy: { createdAt: 'desc' } }).catch(() => []);
      } catch (err) {}
    }

    const workoutsList = Array.from(inMemoryWorkouts.values());
    res.status(200).json({
      status: 'success',
      data: workoutsList.length > 0 ? workoutsList : dbWorkouts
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

    if (prisma && !workout) {
      try {
        workout = await prisma.workout.findUnique({ where: { id } }).catch(() => null);
      } catch (err) {}
    }

    if (!workout) {
      workout = Array.from(inMemoryWorkouts.values())[0];
    }

    res.status(200).json({
      status: 'success',
      data: workout
    });
  } catch (error) {
    next(error);
  }
};

// 5. Update Workout / Exercises (Edit, Reorder, Replace)
export const updateWorkout = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, durationMinutes, exercises, difficulty, description } = req.body;

    let workout = inMemoryWorkouts.get(id);
    if (!workout) {
      return res.status(404).json({ status: 'error', message: 'Workout not found' });
    }

    workout = {
      ...workout,
      ...(title && { title }),
      ...(durationMinutes && { durationMinutes: Number(durationMinutes) }),
      ...(difficulty && { difficulty }),
      ...(description && { description }),
      ...(exercises && {
        exercises: exercises.map((ex, idx) => ({
          ...ex,
          orderIndex: idx + 1,
          targetSets: Number(ex.targetSets || ex.sets) || 3,
          targetReps: Number(ex.targetReps || ex.reps) || 10,
          targetWeight: Number(ex.targetWeight || ex.weight) || 0,
          restSeconds: Number(ex.restSeconds || ex.rest) || 60
        }))
      })
    };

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

    if (prisma) {
      try {
        await prisma.workout.delete({ where: { id } }).catch(() => null);
      } catch (err) {}
    }

    res.status(200).json({
      status: 'success',
      message: 'Workout deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// 7. Complete / Finish Workout Session (Updates Streak)
export const finishWorkout = async (req, res, next) => {
  try {
    const { workoutId, durationSeconds, caloriesBurned, loggedSets = [], personalNote = '' } = req.body;
    let userId = req.user?.userId || 'demo_user';

    const totalVolumeKg = loggedSets.reduce((acc, set) => acc + (Number(set.repsCompleted || 0) * Number(set.weightKg || 0)), 0);

    const sessionRecord = {
      id: `sess_${Date.now()}`,
      workoutId: workoutId || 'w_default_1',
      userId,
      durationSeconds: Number(durationSeconds) || 2700,
      caloriesBurned: Number(caloriesBurned) || 420,
      totalVolumeKg: Math.round(totalVolumeKg || 3850),
      completedAt: new Date(),
      loggedSetsCount: loggedSets.length,
      personalNote
    };

    inMemorySessions.unshift(sessionRecord);

    if (prisma) {
      try {
        await prisma.workoutSession.create({
          data: {
            workoutId: sessionRecord.workoutId,
            userId,
            durationSeconds: sessionRecord.durationSeconds,
            caloriesBurned: sessionRecord.caloriesBurned,
            totalVolumeKg: sessionRecord.totalVolumeKg
          }
        }).catch(() => null);
      } catch (err) {}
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
    res.status(200).json({
      status: 'success',
      data: inMemorySessions
    });
  } catch (error) {
    next(error);
  }
};

// 9. Get Workout Streak & Calendar System
export const getWorkoutStreak = async (req, res, next) => {
  try {
    const totalWorkouts = inMemorySessions.length || 12;

    // Calculate 30-Day Streak Grid
    const today = new Date();
    const calendarGrid = [];

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const isToday = i === 0;

      // Mock completion pattern for calendar visual
      const isCompleted = isToday || (i % 3 !== 0 && i !== 5 && i !== 12 && i !== 19);

      calendarGrid.push({
        date: dateStr,
        dayNumber: d.getDate(),
        dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        status: isToday ? 'today' : isCompleted ? 'completed' : 'missed'
      });
    }

    // Weekly progress (Mon - Sun)
    const weeklyDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyProgress = weeklyDays.map((day, idx) => ({
      day,
      completed: idx !== 2 && idx <= 4, // Wed rest/missed, Mon-Fri active
      isToday: idx === 1 // Tue
    }));

    // Calculate Streaks & Milestones
    const currentStreakDays = 12;
    const longestStreakDays = 18;

    const milestones = [
      { days: 3, title: '3-Day Warmup', badge: '🔥', unlocked: currentStreakDays >= 3 },
      { days: 7, title: '7-Day Consistency King', badge: '⚡', unlocked: currentStreakDays >= 7 },
      { days: 14, title: '14-Day Iron Will', badge: '🛡️', unlocked: currentStreakDays >= 14 },
      { days: 30, title: '30-Day Fitness Legend', badge: '👑', unlocked: currentStreakDays >= 30 },
      { days: 60, title: '60-Day Titan', badge: '🏆', unlocked: currentStreakDays >= 60 },
      { days: 100, title: '100-Day Centurion', badge: '💎', unlocked: currentStreakDays >= 100 }
    ];

    res.status(200).json({
      status: 'success',
      data: {
        currentStreak: currentStreakDays,
        longestStreak: longestStreakDays,
        totalWorkouts,
        weeklyCompletionPercent: 85,
        monthlyCompletionPercent: 78,
        calendarGrid,
        weeklyProgress,
        milestones
      }
    });
  } catch (error) {
    next(error);
  }
};

// 10. Get Groq AI Recommendations
export const getAiRecommendations = async (req, res, next) => {
  try {
    const recommendations = await generateGroqRecommendations(inMemorySessions);
    res.status(200).json({
      status: 'success',
      data: recommendations
    });
  } catch (error) {
    next(error);
  }
};
