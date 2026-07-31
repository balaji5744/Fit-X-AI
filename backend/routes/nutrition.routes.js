import express from 'express';
import {
  getNutritionSummary,
  logMeal,
  updateMeal,
  deleteMeal,
  logWater,
  getShoppingList,
  estimateFoodMacros,
  generateMultiDayNutritionPlan,
  getNutritionCalendar,
  getGroceryList
} from '../controllers/nutrition.controller.js';

const router = express.Router();

router.get('/summary', getNutritionSummary);
router.post('/estimate-macros', estimateFoodMacros);
router.post('/log-meal', logMeal);
router.put('/meals/:id', updateMeal);
router.delete('/meals/:id', deleteMeal);
router.post('/log-water', logWater);
router.get('/shopping-list', getShoppingList);

// Multi-Day Nutrition Plan & Grocery List Routes
router.post('/generate-plan', generateMultiDayNutritionPlan);
router.get('/calendar', getNutritionCalendar);
router.get('/grocery-list', getGroceryList);

export default router;
