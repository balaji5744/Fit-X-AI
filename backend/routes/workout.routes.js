import express from 'express';
import {
  generateWorkout,
  getWorkouts,
  getWorkoutById,
  finishWorkout,
  getWorkoutHistory
} from '../controllers/workout.controller.js';

const router = express.Router();

router.post('/generate', generateWorkout);
router.get('/', getWorkouts);
router.get('/history', getWorkoutHistory);
router.get('/:id', getWorkoutById);
router.post('/:id/finish', finishWorkout);

export default router;
