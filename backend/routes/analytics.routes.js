import express from 'express';
import {
  getAnalyticsOverview,
  getAnalyticsCharts,
  getMuscleHeatmap,
  getStrengthProgression,
  exportAnalyticsReport,
  getAdvancedAnalytics,
  getAiForecastAndPredictions,
  getPersonalRecords
} from '../controllers/analytics.controller.js';

const router = express.Router();

router.get('/overview', getAnalyticsOverview);
router.get('/charts', getAnalyticsCharts);
router.get('/muscle-heatmap', getMuscleHeatmap);
router.get('/strength-progression', getStrengthProgression);
router.get('/export', exportAnalyticsReport);

// Advanced AI Analytics & Prediction Routes
router.get('/advanced', getAdvancedAnalytics);
router.get('/forecast', getAiForecastAndPredictions);
router.get('/pr-board', getPersonalRecords);

export default router;
