import express from 'express';
import { sendMessage, getHistory, clearHistory } from '../controllers/aiCoach.controller.js';

const router = express.Router();

router.post('/chat', sendMessage);
router.get('/history', getHistory);
router.delete('/history', clearHistory);

export default router;
