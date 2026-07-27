import express from 'express';
import {
  getSettings,
  updateSettings,
  exportUserData,
  deleteAccount
} from '../controllers/settings.controller.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/', updateSettings);
router.get('/export', exportUserData);
router.delete('/account', deleteAccount);

export default router;
