import express from 'express';
import {
  getDashboard,
  createNeed,
  getNeedsForNGO,
  getNeedDetail,
  updateNeed,
  deleteNeed,
  getAssignments,
  updateAssignmentStatus,
  getAnalytics
} from '../controllers/ngoController.js';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadCount
} from '../controllers/volunteerController.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  createNeedValidation,
  updateNeedValidation,
  updateAssignmentValidation,
  mongoIdValidation,
  paginationValidation
} from '../middleware/validation.js';

const router = express.Router();

// All NGO routes require authentication and NGO role
router.use(protect);
router.use(authorize('ngo'));

// Dashboard
router.get('/dashboard', getDashboard);

// Needs
router.post('/needs', createNeedValidation, createNeed);
router.get('/needs', paginationValidation, getNeedsForNGO);
router.get('/needs/:id', mongoIdValidation(), getNeedDetail);
router.put('/needs/:id', updateNeedValidation, updateNeed);
router.delete('/needs/:id', mongoIdValidation(), deleteNeed);

// Assignments
router.get('/assignments', paginationValidation, getAssignments);
router.put('/assignments/:id', updateAssignmentValidation, updateAssignmentStatus);

// Analytics
router.get('/analytics', getAnalytics);

// Notifications (same handlers as volunteers: they only read req.user._id)
router.get('/notifications', paginationValidation, getNotifications);
router.get('/notifications/count/unread', getUnreadCount);
router.put('/notifications/mark-all-read', markAllNotificationsAsRead);
router.put('/notifications/:id/read', mongoIdValidation(), markNotificationAsRead);

export default router;
