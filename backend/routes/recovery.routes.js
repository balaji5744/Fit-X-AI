import express from 'express';
import {
  getRecoverySummary,
  getSleepTimeline,
  getRecoveryRoutines,
  logRecovery
} from '../controllers/recovery.controller.js';

const router = express.Router();

router.get('/summary', getRecoverySummary);
router.get('/sleep-timeline', getSleepTimeline);
router.get('/routines', getRecoveryRoutines);
router.post('/log', logRecovery);

export default router;
