/**
 * FitAI Pro Token-Optimized AI Prompt Templates
 * Standardized modular prompt templates designed for minimum token consumption & 100% deterministic JSON output.
 */

// Format essential user context snippet cleanly
export const formatUserContextSnippet = (context = {}) => {
  const name = context.name || 'Athlete';
  const goal = context.fitnessGoal || context.primaryGoal || 'Muscle Gain';
  const level = context.fitnessLevel || 'Intermediate';
  const location = context.workoutLocation || 'Gym';
  const diet = context.dietType || 'Non-Vegetarian';
  const allergies = Array.isArray(context.allergies) && context.allergies.length > 0 ? context.allergies.join(',') : 'None';
  const injuries = Array.isArray(context.injuries) && context.injuries.length > 0 ? context.injuries.join(',') : 'None';

  return `[Context: Athlete:${name}, Goal:${goal}, Level:${level}, Loc:${location}, Diet:${diet}, Allergies:${allergies}, Injuries:${injuries}]`;
};

// 1. Single Batched Dashboard AI Request Prompt
export const buildBatchedDashboardPrompt = (params = {}, context = {}) => {
  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are FitAI Pro Central Dashboard Coach API.
Respond ONLY with a valid raw JSON object. Do NOT include markdown codeblocks or conversational text.
JSON Schema:
{
  "greeting": "Welcome back, Athlete!",
  "insight": "1-sentence AI recovery & performance recommendation.",
  "motivation": "Short 1-sentence motivational cue.",
  "recommendedWorkout": "Hypertrophy Push & Core Split",
  "recoveryAdvice": "Hydrate 3L & focus on 8h sleep tonight."
}`;

  const userPrompt = `${contextSnippet} Generate personalized dashboard insights, greeting, motivation cue, workout split recommendation, and recovery advice.`;

  return { systemPrompt, userPrompt };
};

// 2. Workout Generation Prompt
export const buildWorkoutPrompt = (params = {}, context = {}) => {
  const {
    goal = 'Muscle Gain',
    fitnessLevel = 'Intermediate',
    equipment = 'Dumbbell',
    durationMinutes = 45,
    targetMuscle = 'Chest & Shoulders',
    injuries = '',
    workoutStyle = 'Hypertrophy'
  } = params;

  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are a Strength Head Coach API. Respond ONLY with a raw JSON object. No markdown fences.
JSON Schema:
{
  "title": "String",
  "description": "String",
  "estimatedCalories": 350,
  "estimatedDuration": 45,
  "warmUp": ["Step 1", "Step 2"],
  "coolDown": ["Step 1", "Step 2"],
  "exercises": [
    {
      "id": "ex_1",
      "name": "String",
      "muscleGroup": "String",
      "equipment": "String",
      "targetSets": 4,
      "targetReps": 10,
      "targetWeight": 20,
      "restSeconds": 60,
      "instructions": "Technique cue",
      "notes": "Form note"
    }
  ]
}`;

  const userPrompt = `${contextSnippet} Generate a ${durationMinutes}-min ${workoutStyle} workout for ${targetMuscle} using ${equipment}. ${injuries ? `Avoid: ${injuries}` : ''}`;

  return { systemPrompt, userPrompt };
};

// 3. Multi-Day AI Workout Program Generator Prompt (3 to 30 Days)
export const buildMultiDayProgramPrompt = (params = {}, context = {}) => {
  const {
    planDurationDays = 14,
    goal = 'Muscle Gain',
    fitnessLevel = 'Intermediate',
    equipment = 'Dumbbell',
    sessionDurationMinutes = 60,
    startDate = new Date().toISOString().split('T')[0]
  } = params;

  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are a Master Fitness Program Director API.
Respond ONLY with a valid raw JSON object matching this schema. No markdown wrappers.
JSON Schema:
{
  "planTitle": "14-Day Muscle Gain Program",
  "totalDays": 14,
  "estimatedCalories": 5200,
  "weeklyFocus": ["Hypertrophy", "Progressive Overload"],
  "schedule": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "title": "Chest & Triceps Power",
      "type": "Strength" | "Hypertrophy" | "Rest" | "Deload" | "Recovery",
      "duration": 60,
      "difficulty": "Intermediate",
      "muscleGroups": ["Chest", "Triceps"],
      "estimatedCalories": 450,
      "priority": "High" | "Medium" | "Low",
      "recoveryHours": 48,
      "notes": "Focus on controlled eccentric phase.",
      "exercises": [
        {
          "name": "Incline Dumbbell Press",
          "targetSets": 4,
          "targetReps": 10,
          "targetWeight": 22,
          "restSeconds": 60
        }
      ]
    }
  ]
}`;

  const userPrompt = `${contextSnippet} Generate a complete multi-day training program covering exactly ${planDurationDays} days starting from ${startDate}. Goal: ${goal}, Level: ${fitnessLevel}, Equipment: ${equipment}, Session Time: ${sessionDurationMinutes} min.
Rules:
- Intelligently distribute training & rest days across all ${planDurationDays} days.
- Never train the same muscle group on consecutive days.
- For plans over 20 days, include deload days (lower volume/intensity for recovery).
- Provide 3-5 target exercises for workout days.`;

  return { systemPrompt, userPrompt };
};

// 4. Multi-Day AI Nutrition Program & Grocery List Prompt (1 to 30 Days)
export const buildMultiDayNutritionPrompt = (params = {}, context = {}) => {
  const {
    nutritionDurationDays = 14,
    goal = 'Muscle Gain',
    dietType = 'Vegetarian',
    calorieTarget = 2800,
    proteinTarget = 165,
    cuisine = 'South Indian',
    budget = 'Medium',
    startDate = new Date().toISOString().split('T')[0]
  } = params;

  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are a Chief Clinical Sports Dietitian API.
Respond ONLY with a valid raw JSON object matching this schema. No markdown codeblocks.
JSON Schema:
{
  "planTitle": "14-Day Muscle Gain Nutrition Plan",
  "totalDays": 14,
  "dailyCalories": 2800,
  "dailyProtein": 165,
  "dailyCarbs": 320,
  "dailyFat": 75,
  "waterGoal": "3.5 L",
  "groceryList": {
    "Vegetables": ["Spinach 1kg", "Broccoli 500g", "Tomatoes 1kg"],
    "Fruits": ["Bananas 1 dozen", "Apples 1kg"],
    "Dairy": ["Greek Yogurt 1kg", "Paneer 1kg", "Milk 2L"],
    "Protein Sources": ["Whey Protein 1kg", "Lentils 1kg", "Chickpeas 500g"],
    "Grains": ["Oats 1kg", "Brown Rice 2kg", "Quinoa 500g"],
    "Nuts & Seeds": ["Almonds 250g", "Chia Seeds 200g"],
    "Spices": ["Turmeric", "Cumin", "Black Pepper"],
    "Beverages": ["Green Tea", "Electrolyte Powder"]
  },
  "schedule": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "totalCalories": 2800,
      "protein": 165,
      "carbs": 320,
      "fat": 75,
      "waterGoal": "3.5 L",
      "meals": [
        {
          "type": "Breakfast" | "Lunch" | "Dinner" | "Snack",
          "time": "8:00 AM",
          "title": "Oats with Banana & Peanut Butter",
          "calories": 520,
          "protein": 24,
          "carbs": 58,
          "fat": 18,
          "ingredients": ["Oats 80g", "Banana 1", "Peanut Butter 15g"],
          "preparation": "Boil oats in milk/water, top with sliced banana and peanut butter."
        }
      ]
    }
  ]
}`;

  const userPrompt = `${contextSnippet} Generate a personalized nutrition plan for ${nutritionDurationDays} days starting from ${startDate}. Goal: ${goal}, Diet: ${dietType}, Cuisine: ${cuisine}, Budget: ${budget}, Daily Calories: ${calorieTarget} kcal, Protein: ${proteinTarget}g.
Rules:
- Generate non-repetitive meals across Breakfast, Lunch, Dinner, and Snacks.
- Sync macros with workout days (higher carbs on heavy training days, higher post-workout protein, lower carbs on rest days).
- Strictly observe diet type and food allergies.
- Build a categorized Grocery List with estimated quantities for the entire ${nutritionDurationDays}-day duration.`;

  return { systemPrompt, userPrompt };
};

// 5. AI Analytics Predictions, Goal Forecasts & Plateau Detection Prompt
export const buildAnalyticsPredictionsPrompt = (params = {}, context = {}) => {
  const { goal = 'Muscle Gain', timeframe = '30d' } = params;
  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are FitAI Chief Predictive Fitness Scientist API.
Respond ONLY with a valid raw JSON object. No markdown fences.
JSON Schema:
{
  "performanceScore": 88,
  "estimatedGoalCompletionDate": "2026-10-15",
  "goalAchievementProbabilityPercent": 92,
  "requiredWeeklyPace": "+0.4 kg lean mass / week",
  "plateauRisk": "Low" | "Moderate" | "High",
  "plateauWarning": "1-sentence plateau warning or reassurance.",
  "strongestHabit": "Consistent daily protein intake (94% adherence)",
  "weakestHabit": "Weekend water intake (68% adherence)",
  "weeklyNarrative": "Paragraph synthesizing overall volume, progressive overload, recovery, and macro adherence trends.",
  "recommendedAdjustments": [
    "Increase bench press working weight by +2.5kg",
    "Add 300ml water on high volume leg training days"
  ]
}`;

  const userPrompt = `${contextSnippet} Analyze training trends, habit adherence, volume curve, and recovery over ${timeframe} for goal "${goal}". Predict goal completion date, plateau risk, and performance score.`;

  return { systemPrompt, userPrompt };
};

// 6. AI Weekly Schedule Generator Prompt
export const buildWeeklySchedulePrompt = (params = {}, context = {}) => {
  const { daysPerWeek = 5, startDate = new Date().toISOString().split('T')[0] } = params;
  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are a Master Fitness Scheduler API. Respond ONLY with a valid raw JSON object. No markdown fences.
JSON Schema:
{
  "weeklySchedule": [
    {
      "dayName": "Monday",
      "date": "YYYY-MM-DD",
      "workoutTitle": "Chest & Triceps Hypertrophy",
      "type": "Workout" | "Rest" | "Recovery",
      "targetMuscle": "Chest & Triceps",
      "durationMinutes": 45,
      "estimatedCalories": 380,
      "priority": "High" | "Medium" | "Low",
      "reason": "Optimal recovery window after rest day"
    }
  ]
}`;

  const userPrompt = `${contextSnippet} Distribute a ${daysPerWeek}-day training split starting from ${startDate}. Enforce recovery rules: do not schedule the same muscle group on consecutive days.`;

  return { systemPrompt, userPrompt };
};

// 7. Meal Plan Generation Prompt
export const buildMealPlanPrompt = (params = {}, context = {}) => {
  const { daysCount = 3, calorieTarget = 2400, proteinTarget = 160 } = params;
  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are a Clinical Nutritionist API. Respond ONLY with a raw JSON array of meal objects. No markdown.
JSON Schema:
[
  {
    "dayNumber": 1,
    "meals": [
      { "mealType": "Breakfast", "foodName": "String", "calories": 450, "proteinG": 35, "carbsG": 55, "fatG": 8 },
      { "mealType": "Lunch", "foodName": "String", "calories": 600, "proteinG": 52, "carbsG": 60, "fatG": 12 },
      { "mealType": "Dinner", "foodName": "String", "calories": 580, "proteinG": 44, "carbsG": 50, "fatG": 18 },
      { "mealType": "Snack", "foodName": "String", "calories": 250, "proteinG": 20, "carbsG": 22, "fatG": 8 }
    ]
  }
]`;

  const userPrompt = `${contextSnippet} Generate a ${daysCount}-day nutrition plan targeting ~${calorieTarget} kcal & ${proteinTarget}g protein. Respect diet type & food allergies strictly.`;

  return { systemPrompt, userPrompt };
};

// 8. Recovery Routines Prompt
export const buildRecoveryPrompt = (params = {}, context = {}) => {
  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are a Sports Recovery Specialist API. Respond ONLY with a raw JSON array of 3 objects. No markdown.
JSON Schema:
[
  {
    "id": "rec_1",
    "title": "String",
    "durationMinutes": 10,
    "category": "Breathwork" | "Mobility" | "Meditation",
    "icon": "Wind" | "Activity" | "Moon",
    "description": "Guidance cue"
  }
]`;

  const userPrompt = `${contextSnippet} Generate 3 recovery protocols (Breathwork, Mobility, Meditation) tailored for post-workout restoration.`;

  return { systemPrompt, userPrompt };
};

// 9. Weekly AI Report Prompt
export const buildWeeklyReportPrompt = (params = {}, context = {}) => {
  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are a Performance Analytics Director API. Respond ONLY with a raw JSON object. No markdown.
JSON Schema:
{
  "reportTitle": "Weekly Performance Report",
  "workoutConsistencyScore": 92,
  "nutritionAdherenceScore": 88,
  "narrativeSummary": "Executive summary paragraph",
  "strengths": ["Strength 1", "Strength 2"],
  "areasToImprove": ["Area 1", "Area 2"],
  "nextWeekFocus": "Next week focus cue"
}`;

  const userPrompt = `${contextSnippet} Generate a weekly performance progress report.`;

  return { systemPrompt, userPrompt };
};

// 10. AI Coach Prompt
export const buildCoachPrompt = (userQuery, context = {}, actionResult = null) => {
  const contextSnippet = formatUserContextSnippet(context);

  const systemPrompt = `You are FitAI Central AI Coach & App Controller. Respond concisely, confirm executed actions, and outline actionable guidance.`;

  const userPrompt = `${contextSnippet} Question: "${userQuery}"${actionResult ? ` [Action Executed: ${actionResult.message}]` : ''}`;

  return { systemPrompt, userPrompt };
};
