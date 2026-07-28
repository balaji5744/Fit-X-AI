import express from 'express';
import {
  generateGroqWorkout,
  createManualWorkout,
  getWorkouts,
  getWorkoutById,
  updateWorkout,
  deleteWorkout,
  finishWorkout,
  getWorkoutHistory,
  getWorkoutStreak,
  getAiRecommendations
} from '../controllers/workout.controller.js';

const router = express.Router();

router.post('/generate-groq', generateGroqWorkout);
router.post('/generate', generateGroqWorkout); // Alias for backwards compatibility
router.post('/manual', createManualWorkout);
router.get('/streak', getWorkoutStreak);
router.get('/recommendations', getAiRecommendations);
router.get('/', getWorkouts);
router.get('/history', getWorkoutHistory);
router.get('/:id', getWorkoutById);
router.put('/:id', updateWorkout);
router.delete('/:id', deleteWorkout);
router.post('/:id/finish', finishWorkout);

export default router;
