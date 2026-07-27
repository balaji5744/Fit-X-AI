import express from 'express';
import {
  getAdminStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getExercises,
  createExercise,
  deleteExercise,
  getAnnouncements,
  createAnnouncement
} from '../controllers/admin.controller.js';

const router = express.Router();

router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

router.get('/exercises', getExercises);
router.post('/exercises', createExercise);
router.delete('/exercises/:id', deleteExercise);

router.get('/announcements', getAnnouncements);
router.post('/announcements', createAnnouncement);

export default router;
