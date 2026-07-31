import { callGroqAi } from './groqClient.service.js';
import { buildMealPlanPrompt, buildMultiDayNutritionPrompt } from './aiPromptTemplates.js';

export const calculateFoodMacrosWithAi = async (foodName) => {
  const cleanName = foodName.trim();
  const lower = cleanName.toLowerCase();

  // Local fallback calculations for instant fallback
  let fallbackMacros = { calories: 320, proteinG: 22, carbsG: 30, fatG: 10 };
  if (lower.includes('egg') || lower.includes('omelette')) {
    fallbackMacros = { calories: 226, proteinG: 17, carbsG: 2, fatG: 16 };
  } else if (lower.includes('chicken')) {
    fallbackMacros = { calories: 380, proteinG: 42, carbsG: 12, fatG: 8 };
  } else if (lower.includes('salmon') || lower.includes('fish')) {
    fallbackMacros = { calories: 420, proteinG: 36, carbsG: 8, fatG: 18 };
  } else if (lower.includes('banana')) {
    fallbackMacros = { calories: 105, proteinG: 1.3, carbsG: 27, fatG: 0.3 };
  } else if (lower.includes('oatmeal') || lower.includes('oats')) {
    fallbackMacros = { calories: 310, proteinG: 12, carbsG: 48, fatG: 6 };
  }

  const systemPrompt = 'You are a professional nutritionist API. Respond ONLY with a raw valid JSON object without markdown formatting. The JSON must contain: {"calories": number, "proteinG": number, "carbsG": number, "fatG": number}.';
  const userPrompt = `Estimate calories and macros for: "${cleanName}".`;

  const response = await callGroqAi({
    serviceName: 'NutritionEstimatorService',
    promptType: 'EstimateFoodMacros',
    systemPrompt,
    userPrompt,
    jsonMode: true,
    temperature: 0.1,
    fallbackData: fallbackMacros
  });

  if (response.isFallback || !response.data?.calories) {
    return fallbackMacros;
  }

  return {
    calories: Math.round(response.data.calories || fallbackMacros.calories),
    proteinG: Math.round(response.data.proteinG || fallbackMacros.proteinG),
    carbsG: Math.round(response.data.carbsG || fallbackMacros.carbsG),
    fatG: Math.round(response.data.fatG || fallbackMacros.fatG)
  };
};

export const generateGroqMealPlan = async (params = {}, userContext = {}) => {
  const { daysCount = 3, calorieTarget = 2400, proteinTarget = 160 } = params;

  const fallbackMealPlan = [
    {
      dayNumber: 1,
      meals: [
        { mealType: 'Breakfast', foodName: 'Protein Oatmeal with Whey & Berries', calories: 450, proteinG: 35, carbsG: 55, fatG: 8 },
        { mealType: 'Lunch', foodName: 'Grilled Chicken & Quinoa Power Salad', calories: 600, proteinG: 52, carbsG: 60, fatG: 12 },
        { mealType: 'Dinner', foodName: 'Baked Atlantic Salmon with Sweet Potato & Broccoli', calories: 580, proteinG: 44, carbsG: 50, fatG: 18 },
        { mealType: 'Snack', foodName: 'Greek Yogurt with Honey & Raw Almonds', calories: 250, proteinG: 20, carbsG: 22, fatG: 8 }
      ]
    }
  ];

  const { systemPrompt, userPrompt } = buildMealPlanPrompt(params, userContext);

  const response = await callGroqAi({
    serviceName: 'MealPlannerService',
    promptType: 'GenerateMealPlan',
    systemPrompt,
    userPrompt,
    jsonMode: true,
    temperature: 0.3,
    fallbackData: fallbackMealPlan
  });

  return Array.isArray(response.data) ? response.data : fallbackMealPlan;
};

export const generateGroqMultiDayNutrition = async (params = {}, userContext = {}) => {
  const nutritionDurationDays = Number(params.nutritionDurationDays) || 14;
  const goal = params.goal || 'Muscle Gain';
  const dietType = params.dietType || 'Vegetarian';
  const calorieTarget = Number(params.calorieTarget) || 2800;

  const fallbackSchedule = Array.from({ length: nutritionDurationDays }, (_, idx) => {
    const dayNum = idx + 1;
    const dateObj = new Date();
    dateObj.setDate(dateObj.getDate() + idx);
    const dateStr = dateObj.toISOString().split('T')[0];

    return {
      day: dayNum,
      date: dateStr,
      totalCalories: calorieTarget,
      protein: 165,
      carbs: 320,
      fat: 75,
      waterGoal: '3.5 L',
      meals: [
        { type: 'Breakfast', time: '8:00 AM', title: 'Protein Oats with Banana & Peanut Butter', calories: 520, protein: 28, carbs: 62, fat: 16, ingredients: ['Oats 80g', 'Banana 1', 'Peanut Butter 15g'], preparation: 'Boil oats and mix in toppings.' },
        { type: 'Lunch', time: '1:00 PM', title: 'Grilled Tofu & Quinoa Power Bowl', calories: 680, protein: 42, carbs: 75, fat: 20, ingredients: ['Tofu 200g', 'Quinoa 150g', 'Veggies 100g'], preparation: 'Grill tofu and assemble with warm quinoa.' },
        { type: 'Snack', time: '4:30 PM', title: 'Greek Yogurt & Mixed Berries', calories: 280, protein: 22, carbs: 30, fat: 6, ingredients: ['Greek Yogurt 200g', 'Berries 80g'], preparation: 'Top yogurt with fresh berries.' },
        { type: 'Dinner', time: '8:00 PM', title: 'Lentil & Sweet Potato Curry with Rice', calories: 720, protein: 38, carbs: 90, fat: 18, ingredients: ['Lentils 150g', 'Sweet Potato 150g', 'Basmati Rice 150g'], preparation: 'Simmer lentils with spices and serve over rice.' }
      ]
    };
  });

  const fallbackProgram = {
    planTitle: `${nutritionDurationDays}-Day ${goal} Nutrition Plan`,
    totalDays: nutritionDurationDays,
    dailyCalories: calorieTarget,
    dailyProtein: 165,
    dailyCarbs: 320,
    dailyFat: 75,
    waterGoal: '3.5 L',
    groceryList: {
      'Vegetables': ['Spinach - 1kg', 'Broccoli - 500g', 'Tomatoes - 1.5kg', 'Sweet Potatoes - 2kg'],
      'Fruits': ['Bananas - 1.5 dozen', 'Apples - 1kg', 'Mixed Berries - 500g'],
      'Dairy': ['Greek Yogurt - 1.5kg', 'Paneer / Tofu - 2kg', 'Milk - 3L'],
      'Protein Sources': ['Whey Protein - 1kg', 'Lentils - 2kg', 'Chickpeas - 1kg'],
      'Grains': ['Rolled Oats - 1.5kg', 'Basmati Rice - 3kg', 'Quinoa - 1kg'],
      'Nuts & Seeds': ['Raw Almonds - 400g', 'Peanut Butter - 500g', 'Chia Seeds - 250g'],
      'Spices': ['Turmeric Powder', 'Cumin Seeds', 'Black Pepper', 'Sea Salt'],
      'Beverages': ['Green Tea Bags', 'Electrolyte Powder - 1 box']
    },
    schedule: fallbackSchedule
  };

  const { systemPrompt, userPrompt } = buildMultiDayNutritionPrompt(params, userContext);

  const response = await callGroqAi({
    serviceName: 'MultiDayNutritionService',
    promptType: 'GenerateMultiDayNutrition',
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
