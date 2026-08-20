import express from 'express';
import {
  browseNeeds,
  getNeedDetail,
  applyToNeed,
  declineNeed,
  getMyTasks,
  getTaskDetail,
  updateTaskStatus,
  getProfile,
  updateProfile,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadCount
} from '../controllers/volunteerController.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  mongoIdValidation,
  paginationValidation,
  updateProfileValidation
} from '../middleware/validation.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// All volunteer routes require authentication
router.use(protect);

// Browse needs (public to all logged-in users, but volunteer-oriented)
router.get('/needs', paginationValidation, browseNeeds);
router.get('/needs/:id', mongoIdValidation(), getNeedDetail);
router.post('/needs/:id/apply', mongoIdValidation(), applyToNeed);
router.post('/needs/:id/decline', mongoIdValidation(), [
  body('reason').optional().trim(),
  validate
], declineNeed);

// My tasks
router.get('/tasks', paginationValidation, getMyTasks);
router.get('/tasks/:id', mongoIdValidation(), getTaskDetail);
router.put('/tasks/:id/status', mongoIdValidation(), [
  body('status')
    .isIn(['Accepted', 'In-Progress', 'Reported', 'Verified', 'Closed'])
    .withMessage('Invalid status'),
  body('notes').optional().trim(),
  validate
], updateTaskStatus);

// Profile
router.get('/profile', getProfile);
router.put('/profile', updateProfileValidation, updateProfile);

// Notifications
router.get('/notifications', paginationValidation, getNotifications);
router.get('/notifications/count/unread', getUnreadCount);
router.put('/notifications/:id/read', mongoIdValidation(), markNotificationAsRead);
router.put('/notifications/mark-all-read', markAllNotificationsAsRead);

export default router;
