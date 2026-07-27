import express from 'express';
import {
  getAnalyticsOverview,
  getAnalyticsCharts,
  getMuscleHeatmap,
  getStrengthProgression,
  exportAnalyticsReport
} from '../controllers/analytics.controller.js';

const router = express.Router();

router.get('/overview', getAnalyticsOverview);
router.get('/charts', getAnalyticsCharts);
router.get('/muscle-heatmap', getMuscleHeatmap);
router.get('/strength-progression', getStrengthProgression);
router.get('/export', exportAnalyticsReport);

export default router;
