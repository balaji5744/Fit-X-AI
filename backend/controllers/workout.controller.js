import prisma from '../database/prisma.js';

// In-Memory Workout & Session Store for dev fallback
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

const inMemoryWorkouts = new Map();
const inMemorySessions = [];

export const generateWorkout = async (req, res, next) => {
  try {
    const {
      goal = 'hypertrophy',
      equipment = 'Dumbbell',
      durationMinutes = 45,
      difficulty = 'Intermediate',
      targetMuscle = 'Chest & Shoulders',
      workoutDaysPerWeek = 5
    } = req.body;

    const daysCount = Math.min(Math.max(Number(workoutDaysPerWeek) || 5, 1), 7);

    const filteredExercises = exerciseDatabase.filter((e) => {
      if (targetMuscle !== 'Full Body' && !targetMuscle.includes(e.muscleGroup) && !e.muscleGroup.includes(targetMuscle)) {
        return false;
      }
      return true;
    });

    const selectedExercises = (filteredExercises.length > 0 ? filteredExercises : exerciseDatabase).slice(0, 5);

    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const now = new Date();
    const currentDayIndex = (now.getDay() + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - currentDayIndex);

    // Determine workout vs rest days based on daysCount
    let workoutIndices = [];
    if (daysCount === 3) workoutIndices = [0, 2, 4]; // Mon, Wed, Fri
    else if (daysCount === 4) workoutIndices = [0, 1, 3, 4]; // Mon, Tue, Thu, Fri
    else if (daysCount === 5) workoutIndices = [0, 1, 2, 4, 5]; // Mon, Tue, Wed, Fri, Sat
    else if (daysCount === 6) workoutIndices = [0, 1, 2, 3, 4, 5]; // Mon-Sat
    else workoutIndices = [0, 1, 2, 3, 4, 5, 6]; // 7 Days

    const focusOptions = [
      `Push (${targetMuscle})`,
      'Pull (Back & Biceps)',
      'Legs & Quads Power',
      'Upper Body Hypertrophy',
      'Full Body Core & HIIT',
      'Shoulders & Arms Focus',
      'Total Body Conditioning'
    ];

    let focusCounter = 0;

    const weeklySchedule = daysOfWeek.map((dayName, index) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + index);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      const isWorkoutDay = workoutIndices.includes(index);
      const dayType = isWorkoutDay ? 'Workout' : index === 3 ? 'Recovery' : 'Rest';
      const focusText = isWorkoutDay
        ? focusOptions[focusCounter++ % focusOptions.length]
        : dayType === 'Recovery'
        ? 'Active Recovery & Stretching'
        : 'Rest & Deep Regeneration';

      return {
        dayName,
        date: dateStr,
        fullDate: d.toISOString().split('T')[0],
        focus: focusText,
        type: dayType,
        workoutTitle: `${dayName} — ${focusText}`,
        durationMinutes: isWorkoutDay ? Number(durationMinutes) : dayType === 'Recovery' ? 30 : 0,
        estimatedCalories: isWorkoutDay ? Math.round(Number(durationMinutes) * 8.5) : dayType === 'Recovery' ? 160 : 0,
        exercises: isWorkoutDay ? selectedExercises.slice(0, 4) : []
      };
    });

    const workoutId = `w_ai_${Date.now()}`;
    const generatedWorkout = {
      id: workoutId,
      title: `${daysCount}-Day ${difficulty} ${targetMuscle} Plan`,
      description: `Flexible ${daysCount}-day per week routine for ${difficulty} level targeting ${targetMuscle} using ${equipment}.`,
      goal,
      difficulty,
      workoutDaysPerWeek: daysCount,
      durationMinutes: Number(durationMinutes),
      estimatedCalories: Math.round(Number(durationMinutes) * 8.5 * daysCount),
      isAiGenerated: true,
      createdAt: new Date(),
      weeklySchedule,
      exercises: selectedExercises.map((ex, idx) => ({
        exerciseId: ex.id,
        exercise: ex,
        orderIndex: idx + 1,
        targetSets: 3,
        targetReps: goal === 'hypertrophy' ? 10 : goal === 'strength' ? 5 : 12,
        targetWeight: 24.0
      }))
    };

    if (prisma) {
      try {
        let userId = req.user?.userId;
        if (!userId) {
          const firstUser = await prisma.user.findFirst();
          userId = firstUser?.id;
        }

        if (userId) {
          const dbWorkout = await prisma.workout.create({
            data: {
              title: generatedWorkout.title,
              description: generatedWorkout.description,
              goal: generatedWorkout.goal,
              difficulty: generatedWorkout.difficulty,
              durationMinutes: generatedWorkout.durationMinutes,
              estimatedCalories: generatedWorkout.estimatedCalories,
              isAiGenerated: true,
              createdById: userId
            }
          });
          generatedWorkout.id = dbWorkout.id;
          console.log(`✅ Saved generated workout to PostgreSQL DB fitai_pro [workouts]:`, dbWorkout.id);
        }
      } catch (err) {
        console.warn('⚠️ Error saving workout to Prisma DB, using in-memory store:', err.message);
      }
    }

    inMemoryWorkouts.set(generatedWorkout.id, generatedWorkout);

    res.status(200).json({
      status: 'success',
      message: 'AI Workout generated successfully',
      data: generatedWorkout
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkouts = async (req, res, next) => {
  try {
    let dbWorkouts = [];
    if (prisma) {
      try {
        dbWorkouts = await prisma.workout.findMany({ orderBy: { createdAt: 'desc' } });
      } catch (err) {}
    }

    const workoutsList = dbWorkouts.length > 0 ? dbWorkouts : Array.from(inMemoryWorkouts.values());
    res.status(200).json({
      status: 'success',
      data: workoutsList
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkoutById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let workout = inMemoryWorkouts.get(id);

    if (prisma && !workout) {
      try {
        workout = await prisma.workout.findUnique({ where: { id } });
      } catch (err) {}
    }

    if (!workout) {
      workout = {
        id,
        title: 'Hypertrophy Upper Body & Core',
        description: 'Targeted hypertrophy session focusing on chest, shoulders, and triceps.',
        goal: 'hypertrophy',
        difficulty: 'Intermediate',
        durationMinutes: 45,
        estimatedCalories: 420,
        isAiGenerated: true,
        exercises: exerciseDatabase.slice(0, 5).map((ex, idx) => ({
          exerciseId: ex.id,
          exercise: ex,
          orderIndex: idx + 1,
          targetSets: 3,
          targetReps: 10,
          targetWeight: 22.5
        }))
      };
    }

    res.status(200).json({
      status: 'success',
      data: workout
    });
  } catch (error) {
    next(error);
  }
};

export const finishWorkout = async (req, res, next) => {
  try {
    const { workoutId, durationSeconds, caloriesBurned, loggedSets = [] } = req.body;
    let userId = req.user?.userId;

    const totalVolumeKg = loggedSets.reduce((acc, set) => acc + (set.repsCompleted * set.weightKg), 0);

    let dbSession = null;

    if (prisma) {
      try {
        if (!userId) {
          const firstUser = await prisma.user.findFirst();
          userId = firstUser?.id;
        }

        if (userId && workoutId) {
          dbSession = await prisma.workoutSession.create({
            data: {
              workoutId,
              userId,
              durationSeconds: Number(durationSeconds) || 2700,
              caloriesBurned: Number(caloriesBurned) || 420,
              totalVolumeKg: Math.round(totalVolumeKg || 4850)
            }
          });
          console.log(`✅ Saved finished workout session to PostgreSQL DB fitai_pro [workout_sessions]:`, dbSession.id);
        }
      } catch (err) {
        console.warn('⚠️ Error saving workout session to Prisma DB:', err.message);
      }
    }

    const sessionRecord = dbSession || {
      id: `sess_${Date.now()}`,
      workoutId,
      userId: userId || 'user_default',
      durationSeconds: Number(durationSeconds) || 2700,
      caloriesBurned: Number(caloriesBurned) || 420,
      totalVolumeKg: Math.round(totalVolumeKg || 4850),
      completedAt: new Date(),
      loggedSetsCount: loggedSets.length
    };

    inMemorySessions.unshift(sessionRecord);

    res.status(201).json({
      status: 'success',
      message: 'Workout session completed & saved!',
      data: sessionRecord
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkoutHistory = async (req, res, next) => {
  try {
    let dbSessions = [];
    if (prisma) {
      try {
        dbSessions = await prisma.workoutSession.findMany({ orderBy: { completedAt: 'desc' } });
      } catch (err) {}
    }

    const history = dbSessions.length > 0 ? dbSessions : inMemorySessions;
    res.status(200).json({
      status: 'success',
      data: history
    });
  } catch (error) {
    next(error);
  }
};
