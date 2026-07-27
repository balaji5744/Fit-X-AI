import express from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import workoutRoutes from './workout.routes.js';
import nutritionRoutes from './nutrition.routes.js';
import analyticsRoutes from './analytics.routes.js';
import recoveryRoutes from './recovery.routes.js';
import aiCoachRoutes from './aiCoach.routes.js';
import settingsRoutes from './settings.routes.js';
import adminRoutes from './admin.routes.js';

const router = express.Router();

router.use('/', healthRoutes);
router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/workouts', workoutRoutes);
router.use('/nutrition', nutritionRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/recovery', recoveryRoutes);
router.use('/ai-coach', aiCoachRoutes);
router.use('/settings', settingsRoutes);
router.use('/admin', adminRoutes);

export default router;
