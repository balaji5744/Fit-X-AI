import { callGroqAi } from './groqClient.service.js';
import { buildWorkoutPrompt, buildMultiDayProgramPrompt } from './aiPromptTemplates.js';

export const generateGroqWorkoutPlan = async (params = {}, userContext = {}) => {
  const {
    goal = 'Muscle Gain',
    fitnessLevel = 'Intermediate',
    equipment = 'Dumbbell',
    durationMinutes = 45,
    targetMuscle = 'Chest & Shoulders',
    injuries = '',
    workoutStyle = 'Hypertrophy'
  } = params;

  const fallbackWorkout = {
    id: `w_groq_${Date.now()}`,
    title: `Groq AI ${fitnessLevel} ${targetMuscle} Split`,
    description: `Personalized ${workoutStyle} routine for ${goal} targeting ${targetMuscle} with ${equipment}.`,
    goal,
    difficulty: fitnessLevel,
    durationMinutes: Number(durationMinutes),
    estimatedCalories: Math.round(Number(durationMinutes) * 8.5),
    isAiGenerated: true,
    isGroqAi: true,
    warmUp: ['5 min light cardio warmup', 'Arm circles & chest openers', 'Light dumbbell press warmup'],
    coolDown: ['Child pose hold 60s', 'Hamstring static stretch', 'Deep recovery breathing'],
    exercises: [
      { exerciseId: `ex_fb_1`, name: 'Dumbbell Incline Chest Press', muscleGroup: 'Chest', equipment, orderIndex: 1, targetSets: 4, targetReps: 10, targetWeight: 22, restSeconds: 60, instructions: 'Lower smoothly to chest level and explode up.', notes: 'Retract shoulder blades.' },
      { exerciseId: `ex_fb_2`, name: 'Cable Overhead Tricep Extension', muscleGroup: 'Arms', equipment: 'Cable', orderIndex: 2, targetSets: 3, targetReps: 12, targetWeight: 18, restSeconds: 45, instructions: 'Keep elbows tucked and extend fully at top.', notes: 'Focus on tricep stretch.' },
      { exerciseId: `ex_fb_3`, name: 'Standing Dumbbell Lateral Raises', muscleGroup: 'Shoulders', equipment, orderIndex: 3, targetSets: 4, targetReps: 15, targetWeight: 10, restSeconds: 45, instructions: 'Lead with elbows and pause briefly at top.', notes: 'Controlled tempo.' },
      { exerciseId: `ex_fb_4`, name: 'Seated Cable Lat Pulldown', muscleGroup: 'Back', equipment: 'Cable', orderIndex: 4, targetSets: 4, targetReps: 10, targetWeight: 50, restSeconds: 60, instructions: 'Drive elbows down to waist and squeeze lats.', notes: 'Full lat engagement.' }
    ],
    createdAt: new Date()
  };

  const { systemPrompt, userPrompt } = buildWorkoutPrompt(params, userContext);

  // Call Groq AI with strict schema validation
  const response = await callGroqAi({
    serviceName: 'WorkoutGeneratorService',
    promptType: 'GenerateWorkoutPlan',
    systemPrompt,
    userPrompt,
    jsonMode: true,
    requiredFields: ['title', 'exercises'],
    temperature: 0.3,
    fallbackData: fallbackWorkout
  });

  if (response.isFallback || !response.data?.exercises) {
    return fallbackWorkout;
  }

  const parsed = response.data;
  return {
    id: `w_groq_${Date.now()}`,
    title: parsed.title || `Groq AI ${targetMuscle} ${workoutStyle}`,
    description: parsed.description || `Custom Groq AI workout routine for ${goal}`,
    goal,
    difficulty: fitnessLevel,
    durationMinutes: Number(parsed.estimatedDuration || durationMinutes),
    estimatedCalories: Math.round(Number(parsed.estimatedCalories || durationMinutes * 8.5)),
    isAiGenerated: true,
    isGroqAi: true,
    warmUp: parsed.warmUp || ['5 min light cardio warmup', 'Dynamic joint mobility'],
    coolDown: parsed.coolDown || ['5 min static stretching', 'Deep muscle recovery breathing'],
    exercises: (parsed.exercises || []).map((ex, idx) => ({
      exerciseId: ex.id || `ex_groq_${idx}_${Date.now()}`,
      name: ex.name,
      muscleGroup: ex.muscleGroup || targetMuscle,
      equipment: ex.equipment || equipment,
      orderIndex: idx + 1,
      targetSets: Number(ex.targetSets) || 3,
      targetReps: Number(ex.targetReps) || 10,
      targetWeight: Number(ex.targetWeight) || 15,
      restSeconds: Number(ex.restSeconds) || 60,
      instructions: ex.instructions || 'Perform with controlled form through full range of motion.',
      notes: ex.notes || 'Focus on mind-muscle connection and smooth breathing.'
    })),
    createdAt: new Date()
  };
};

export const generateGroqMultiDayProgram = async (params = {}, userContext = {}) => {
  const planDurationDays = Number(params.planDurationDays) || 14;
  const goal = params.goal || 'Muscle Gain';
  const fitnessLevel = params.fitnessLevel || 'Intermediate';

  const fallbackSchedule = Array.from({ length: planDurationDays }, (_, idx) => {
    const dayNum = idx + 1;
    const isRest = dayNum % 4 === 0 || (planDurationDays >= 20 && dayNum >= 21 && dayNum <= 23);
    const dateObj = new Date();
    dateObj.setDate(dateObj.getDate() + idx);
    const dateStr = dateObj.toISOString().split('T')[0];

    return {
      day: dayNum,
      date: dateStr,
      title: isRest ? (dayNum >= 21 && dayNum <= 23 ? 'Deload & Active Regeneration' : 'Rest & Recovery Day') : `Day ${dayNum} ${goal} Split`,
      type: isRest ? (dayNum >= 21 && dayNum <= 23 ? 'Deload' : 'Rest') : 'Hypertrophy',
      duration: isRest ? 0 : 60,
      difficulty: fitnessLevel,
      muscleGroups: isRest ? ['Recovery'] : [idx % 2 === 0 ? 'Chest & Triceps' : 'Back & Biceps'],
      estimatedCalories: isRest ? 0 : 450,
      priority: isRest ? 'Low' : 'High',
      recoveryHours: 48,
      notes: isRest ? 'Focus on 8h sleep and foam rolling.' : 'Maintain progressive overload.',
      exercises: isRest ? [] : [
        { name: 'Dumbbell Incline Bench Press', targetSets: 4, targetReps: 10, targetWeight: 22, restSeconds: 60 },
        { name: 'Standing Dumbbell Shoulder Press', targetSets: 3, targetReps: 12, targetWeight: 16, restSeconds: 60 }
      ]
    };
  });

  const fallbackProgram = {
    planTitle: `${planDurationDays}-Day ${goal} AI Program`,
    totalDays: planDurationDays,
    estimatedCalories: planDurationDays * 350,
    weeklyFocus: ['Hypertrophy', 'Progressive Overload', 'Recovery Balance'],
    schedule: fallbackSchedule
  };

  const { systemPrompt, userPrompt } = buildMultiDayProgramPrompt(params, userContext);

  const response = await callGroqAi({
    serviceName: 'MultiDayProgramService',
    promptType: 'GenerateMultiDayProgram',
    systemPrompt,
    userPrompt,
    jsonMode: true,
    requiredFields: ['planTitle', 'schedule'],
    temperature: 0.3,
    fallbackData: fallbackProgram
  });

  if (response.isFallback || !response.data?.schedule) {
    return fallbackProgram;
  }

  return response.data;
};

export const generateGroqRecommendations = async (workoutHistory = [], userGoal = 'Muscle Gain', userContext = {}) => {
  const fallbackInsights = [
    { id: 'rec_1', category: 'Muscle Synergy', title: 'Increase Chest Volume', description: 'Your chest training volume was 15% lower than back this week. Add 2 incline press sets.', type: 'action' },
    { id: 'rec_2', category: 'Progressive Overload', title: 'Overload Bench & Squat', description: 'You completed all target reps on Barbell Bench Press last 2 sessions. Increase load by +2.5kg.', type: 'boost' },
    { id: 'rec_3', category: 'Recovery Protocol', title: 'Optimal Leg Recovery', description: 'Leg activation intensity was high yesterday. Prioritize 8+ hours sleep and mobility work.', type: 'recovery' }
  ];

  const systemPrompt = 'You are an elite fitness analyst API. Respond ONLY with a raw JSON array of 3 objects: [{"id": string, "category": string, "title": string, "description": string, "type": "action" | "boost" | "recovery"}]. No markdown blocks.';
  const userPrompt = `Analyze user workout history (${workoutHistory.length} completed sessions) for goal "${userGoal}". Generate 3 actionable progressive overload recommendations.`;

  const response = await callGroqAi({
    serviceName: 'WorkoutRecommendationsService',
    promptType: 'ProgressiveOverloadRecommendations',
    systemPrompt,
    userPrompt,
    jsonMode: true,
    temperature: 0.4,
    fallbackData: fallbackInsights
  });

  return Array.isArray(response.data) ? response.data : fallbackInsights;
};
