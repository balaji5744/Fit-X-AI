import express from 'express';
import {
  getNutritionSummary,
  logMeal,
  updateMeal,
  deleteMeal,
  logWater,
  getShoppingList,
  estimateFoodMacros
} from '../controllers/nutrition.controller.js';

const router = express.Router();

router.get('/summary', getNutritionSummary);
router.post('/estimate-macros', estimateFoodMacros);
router.post('/log-meal', logMeal);
router.put('/meals/:id', updateMeal);
router.delete('/meals/:id', deleteMeal);
router.post('/log-water', logWater);
router.get('/shopping-list', getShoppingList);

export default router;
