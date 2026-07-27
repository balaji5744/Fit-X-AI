import express from 'express';
import {
  getDashboardSummary,
  getTodayWorkout,
  getActivityFeed,
  getDashboardStats
} from '../controllers/dashboard.controller.js';

const router = express.Router();

router.get('/summary', getDashboardSummary);
router.get('/today-workout', getTodayWorkout);
router.get('/activity-feed', getActivityFeed);
router.get('/stats', getDashboardStats);

export default router;
