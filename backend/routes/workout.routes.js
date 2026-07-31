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
  getAiRecommendations,
  getWeeklySchedule,
  generateAiWeeklySchedule,
  rescheduleWorkout,
  getTomorrowPreview,
  exportCalendarIcs
} from '../controllers/workout.controller.js';

const router = express.Router();

router.post('/generate-groq', generateGroqWorkout);
router.post('/generate', generateGroqWorkout);
router.post('/manual', createManualWorkout);
router.get('/streak', getWorkoutStreak);
router.get('/recommendations', getAiRecommendations);

// Calendar & Scheduling Routes
router.get('/calendar', getWeeklySchedule);
router.post('/calendar/generate', generateAiWeeklySchedule);
router.post('/calendar/reschedule', rescheduleWorkout);
router.get('/calendar/tomorrow', getTomorrowPreview);
router.get('/calendar/export-ics', exportCalendarIcs);

router.get('/', getWorkouts);
router.get('/history', getWorkoutHistory);
router.get('/:id', getWorkoutById);
router.put('/:id', updateWorkout);
router.delete('/:id', deleteWorkout);
router.post('/:id/finish', finishWorkout);

export default router;
