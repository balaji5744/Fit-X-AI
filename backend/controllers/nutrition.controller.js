import prisma from '../database/prisma.js';
import { calculateFoodMacrosWithAi, generateGroqMultiDayNutrition } from '../services/aiNutrition.service.js';

// In-Memory Nutrition Store for dev fallback
export const defaultMeals = [
  { id: 'm_1', mealType: 'Breakfast', foodName: 'Oatmeal with Whey Protein & Berries', calories: 450, proteinG: 32, carbsG: 58, fatG: 8 },
  { id: 'm_2', mealType: 'Lunch', foodName: 'Grilled Chicken Breast with Quinoa & Broccoli', calories: 620, proteinG: 55, carbsG: 64, fatG: 12 },
  { id: 'm_3', mealType: 'Dinner', foodName: 'Pan-Seared Salmon Fillet with Sweet Potato', calories: 580, proteinG: 42, carbsG: 48, fatG: 22 },
  { id: 'm_4', mealType: 'Snack', foodName: 'Greek Yogurt with Almonds & Honey', calories: 240, proteinG: 18, carbsG: 22, fatG: 8 }
];

let currentWaterMl = 2250;
const targetWaterMl = 3000;
export let activeMultiDayNutritionProgram = null;

export const getNutritionSummary = async (req, res, next) => {
  try {
    let dbMeals = [];

    if (prisma) {
      try {
        dbMeals = await prisma.meal.findMany({ orderBy: { createdAt: 'desc' } });
      } catch (err) {
        console.warn('⚠️ Could not fetch meals from Prisma DB, using dev fallback:', err.message);
      }
    }

    const allMeals = dbMeals.length > 0 ? dbMeals : defaultMeals;

    const totalCalories = allMeals.reduce((acc, m) => acc + (m.calories || 0), 0);
    const totalProtein = allMeals.reduce((acc, m) => acc + (m.proteinG || 0), 0);
    const totalCarbs = allMeals.reduce((acc, m) => acc + (m.carbsG || 0), 0);
    const totalFat = allMeals.reduce((acc, m) => acc + (m.fatG || 0), 0);

    const summary = {
      macros: {
        calories: { current: Math.round(totalCalories), target: activeMultiDayNutritionProgram?.dailyCalories || 2400, unit: 'kcal' },
        protein: { current: Math.round(totalProtein), target: activeMultiDayNutritionProgram?.dailyProtein || 180, unit: 'g' },
        carbs: { current: Math.round(totalCarbs), target: activeMultiDayNutritionProgram?.dailyCarbs || 260, unit: 'g' },
        fat: { current: Math.round(totalFat), target: activeMultiDayNutritionProgram?.dailyFat || 75, unit: 'g' }
      },
      water: { currentMl: currentWaterMl, targetMl: targetWaterMl, unit: 'L' },
      meals: allMeals,
      activeProgram: activeMultiDayNutritionProgram
    };

    res.status(200).json({
      status: 'success',
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

// Generate Groq AI Multi-Day Nutrition Program & Categorized Grocery List
export const generateMultiDayNutritionPlan = async (req, res, next) => {
  try {
    const { nutritionDurationDays = 14 } = req.body;

    const programData = await generateGroqMultiDayNutrition(req.body, req.user);
    activeMultiDayNutritionProgram = {
      ...programData,
      planDuration: Number(nutritionDurationDays),
      totalPlannedDays: Number(nutritionDurationDays),
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + nutritionDurationDays * 86400000).toISOString().split('T')[0]
    };

    res.status(200).json({
      status: 'success',
      message: `⚡ ${nutritionDurationDays}-Day Multi-Day Nutrition Plan & Grocery List generated with Groq AI!`,
      data: activeMultiDayNutritionProgram
    });
  } catch (error) {
    next(error);
  }
};

// Get Multi-Day Nutrition Calendar
export const getNutritionCalendar = async (req, res, next) => {
  try {
    if (!activeMultiDayNutritionProgram) {
      activeMultiDayNutritionProgram = await generateGroqMultiDayNutrition({ nutritionDurationDays: 14 }, req.user);
    }

    res.status(200).json({
      status: 'success',
      data: activeMultiDayNutritionProgram.schedule || []
    });
  } catch (error) {
    next(error);
  }
};

// Get Categorized Grocery List
export const getGroceryList = async (req, res, next) => {
  try {
    if (!activeMultiDayNutritionProgram) {
      activeMultiDayNutritionProgram = await generateGroqMultiDayNutrition({ nutritionDurationDays: 14 }, req.user);
    }

    res.status(200).json({
      status: 'success',
      data: activeMultiDayNutritionProgram.groceryList || {}
    });
  } catch (error) {
    next(error);
  }
};

export const estimateFoodMacros = async (req, res, next) => {
  try {
    const { foodName } = req.body;
    if (!foodName || !foodName.trim()) {
      return res.status(400).json({ status: 'error', message: 'Food name is required' });
    }

    const macros = await calculateFoodMacrosWithAi(foodName);

    res.status(200).json({
      status: 'success',
      data: macros
    });
  } catch (error) {
    next(error);
  }
};

export const logMeal = async (req, res, next) => {
  try {
    const { mealType = 'Breakfast', foodName, calories, proteinG, carbsG, fatG } = req.body;

    if (!foodName || !foodName.trim()) {
      return res.status(400).json({ status: 'error', message: 'Food name is required' });
    }

    let finalMacros = { calories, proteinG, carbsG, fatG };

    if (!calories || !proteinG) {
      const aiEstimated = await calculateFoodMacrosWithAi(foodName);
      finalMacros = {
        calories: calories ? Number(calories) : aiEstimated.calories,
        proteinG: proteinG ? Number(proteinG) : aiEstimated.proteinG,
        carbsG: carbsG ? Number(carbsG) : aiEstimated.carbsG,
        fatG: fatG ? Number(fatG) : aiEstimated.fatG
      };
    }

    let newMeal = null;

    if (prisma) {
      try {
        let userId = req.user?.userId;
        if (!userId) {
          const firstUser = await prisma.user.findFirst();
          userId = firstUser?.id;
        }

        if (userId) {
          newMeal = await prisma.meal.create({
            data: {
              userId,
              mealType,
              foodName: foodName.trim(),
              calories: Number(finalMacros.calories),
              proteinG: Number(finalMacros.proteinG),
              carbsG: Number(finalMacros.carbsG),
              fatG: Number(finalMacros.fatG)
            }
          });
        }
      } catch (err) {}
    }

    if (!newMeal) {
      newMeal = {
        id: `m_${Date.now()}`,
        mealType,
        foodName: foodName.trim(),
        calories: Number(finalMacros.calories),
        proteinG: Number(finalMacros.proteinG),
        carbsG: Number(finalMacros.carbsG),
        fatG: Number(finalMacros.fatG),
        createdAt: new Date()
      };
      defaultMeals.push(newMeal);
    }

    res.status(201).json({
      status: 'success',
      message: `Logged ${newMeal.foodName} (${newMeal.calories} kcal)!`,
      data: newMeal
    });
  } catch (error) {
    next(error);
  }
};

export const updateMeal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { foodName, calories, proteinG, carbsG, fatG, mealType } = req.body;

    let updatedMeal = null;

    if (prisma) {
      try {
        updatedMeal = await prisma.meal.update({
          where: { id },
          data: {
            ...(foodName && { foodName: foodName.trim() }),
            ...(calories !== undefined && { calories: Number(calories) }),
            ...(proteinG !== undefined && { proteinG: Number(proteinG) }),
            ...(carbsG !== undefined && { carbsG: Number(carbsG) }),
            ...(fatG !== undefined && { fatG: Number(fatG) }),
            ...(mealType && { mealType })
          }
        });
      } catch (err) {}
    }

    const idx = defaultMeals.findIndex((m) => m.id === id);
    if (idx !== -1) {
      defaultMeals[idx] = {
        ...defaultMeals[idx],
        ...(foodName && { foodName: foodName.trim() }),
        ...(calories !== undefined && { calories: Number(calories) }),
        ...(proteinG !== undefined && { proteinG: Number(proteinG) }),
        ...(carbsG !== undefined && { carbsG: Number(carbsG) }),
        ...(fatG !== undefined && { fatG: Number(fatG) }),
        ...(mealType && { mealType })
      };
      if (!updatedMeal) updatedMeal = defaultMeals[idx];
    }

    res.status(200).json({
      status: 'success',
      message: 'Meal updated successfully',
      data: updatedMeal || req.body
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMeal = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (prisma) {
      try {
        await prisma.meal.delete({ where: { id } });
      } catch (err) {}
    }

    const idx = defaultMeals.findIndex((m) => m.id === id);
    if (idx !== -1) {
      defaultMeals.splice(idx, 1);
    }

    res.status(200).json({
      status: 'success',
      message: 'Meal deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const logWater = async (req, res, next) => {
  try {
    const { amountMl = 250 } = req.body;
    currentWaterMl += Number(amountMl);

    res.status(200).json({
      status: 'success',
      message: `Logged ${amountMl}ml of water!`,
      data: { currentWaterMl, targetWaterMl }
    });
  } catch (error) {
    next(error);
  }
};

export const getShoppingList = async (req, res, next) => {
  try {
    const shoppingList = [
      { id: 'shop_1', name: 'Boneless Skinless Chicken Breast', category: 'Proteins', quantity: '1.5 kg', checked: false },
      { id: 'shop_2', name: 'Atlantic Salmon Fillets', category: 'Proteins', quantity: '800 g', checked: false },
      { id: 'shop_3', name: 'Organic Quinoa & Brown Rice', category: 'Carbohydrates', quantity: '1 kg', checked: true },
      { id: 'shop_4', name: 'Sweet Potatoes & Organic Oats', category: 'Carbohydrates', quantity: '2 kg', checked: false },
      { id: 'shop_5', name: 'Avocados & Raw Almonds', category: 'Healthy Fats', quantity: '500 g', checked: true },
      { id: 'shop_6', name: 'Broccoli, Spinach & Kale', category: 'Vitamins & Fiber', quantity: '1 kg', checked: false }
    ];

    res.status(200).json({
      status: 'success',
      data: shoppingList
    });
  } catch (error) {
    next(error);
  }
};
