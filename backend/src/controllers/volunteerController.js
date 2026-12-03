import { Need, Assignment, User, Notification } from '../models/index.js';
import { rematchVolunteersForOpenNeeds } from '../services/matchingService.js';
import { NOTIFICATION_TYPES } from '../config/constants.js';
import { getPagination, formatPaginationResponse, calculateMatchingScore, isExpired, normalizeLocation, toGeoPoint } from '../utils/helpers.js';

// @desc    Browse all open needs
// @route   GET /api/volunteer/needs
// @access  Private
export const browseNeeds = async (req, res, next) => {
  try {
    const volunteerId = req.user._id;
    const {
      page = 1,
      limit = 20,
      category,
      urgency,
      search,
      sortBy = 'createdAt',
      radius = 50 // kilometers
    } = req.query;

    const { skip } = getPagination(page, limit);

    // Build filter
    const filter = {
      status: 'Open',
      deadline: { $gt: new Date() } // Only non-expired needs
    };

    if (category) filter.category = category;
    if (urgency) filter.urgency = urgency;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { requiredSkills: { $regex: search, $options: 'i' } }
      ];
    }

    // If volunteer has location, only show needs within `radius` km.
    // Uses the 2dsphere index on location.geoPoint (GeoJSON, [lng, lat]).
    // $geoWithin + $centerSphere is used instead of $near because $near can't
    // be used with countDocuments (needed for pagination) and would force a
    // distance sort, overriding the sort the user picked.
    const volunteer = await User.findById(volunteerId);
    const volunteerPoint = toGeoPoint(volunteer?.location?.coordinates);
    const radiusKm = Number(radius);

    if (volunteerPoint && Number.isFinite(radiusKm) && radiusKm > 0) {
      const EARTH_RADIUS_KM = 6378.1;
      filter['location.geoPoint'] = {
        $geoWithin: {
          $centerSphere: [volunteerPoint.coordinates, radiusKm / EARTH_RADIUS_KM]
        }
      };
    }

    // Build sort
    let sort = {};
    if (sortBy === 'urgency') {
      sort = { urgencyScore: -1 };
    } else if (sortBy === 'deadline') {
      sort = { deadline: 1 };
    } else if (sortBy === 'recent') {
      sort = { createdAt: -1 };
    } else {
      sort = { createdAt: -1 };
    }

    // Get needs
    const needs = await Need.find(filter)
      .sort(sort)
      .limit(limit)
      .skip(skip)
      .populate('createdBy', 'name organizationName coordinatorContact');

    const total = await Need.countDocuments(filter);

    // Calculate match scores for each need
    const needsWithScores = needs.map(need => {
      const matchScore = calculateMatchingScore(volunteer, need);
      return {
        ...need.toObject(),
        matchScore,
        isExpired: isExpired(need.deadline)
      };
    });

    const response = formatPaginationResponse(needsWithScores, page, limit, total);

    res.status(200).json({
      success: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single need details
// @route   GET /api/volunteer/needs/:id
// @access  Private
export const getNeedDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const volunteerId = req.user._id;

    const need = await Need.findById(id)
      .populate('createdBy', 'name organizationName email coordinatorName coordinatorContact');

    if (!need) {
      return res.status(404).json({
        success: false,
        message: 'Need not found'
      });
    }

    // Check if volunteer already applied
    const existingAssignment = await Assignment.findOne({
      need: id,
      volunteer: volunteerId,
      status: { $nin: ['Declined', 'Cancelled'] }
    });

    // Calculate match score
    const volunteer = await User.findById(volunteerId);
    const matchScore = calculateMatchingScore(volunteer, need);

    res.status(200).json({
      success: true,
      data: {
        need: {
          ...need.toObject(),
          isExpired: isExpired(need.deadline),
          alreadyApplied: !!existingAssignment,
          applicationStatus: existingAssignment?.status || null
        },
        matchScore,
        matchPercentage: Math.round(matchScore)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply to a need (accept task)
// @route   POST /api/volunteer/needs/:id/apply
// @access  Private
export const applyToNeed = async (req, res, next) => {
  try {
    const { id } = req.params;
    const volunteerId = req.user._id;

    const need = await Need.findById(id);
    if (!need) {
      return res.status(404).json({
        success: false,
        message: 'Need not found'
      });
    }

    // Check if already applied
    const existingAssignment = await Assignment.findOne({
      need: id,
      volunteer: volunteerId,
      status: { $nin: ['Declined', 'Cancelled'] }
    });

    if (existingAssignment) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this need'
      });
    }

    // Check if deadline has passed
    if (isExpired(need.deadline)) {
      return res.status(400).json({
        success: false,
        message: 'This need has expired'
      });
    }

    // Get volunteer for match score
    const volunteer = await User.findById(volunteerId);
    const matchScore = calculateMatchingScore(volunteer, need);

    // Create assignment
    const assignment = await Assignment.create({
      need: id,
      volunteer: volunteerId,
      ngo: need.createdBy,
      matchScore,
      status: 'Accepted'
    });

    // Update need applicant count
    need.applicantCount = (need.applicantCount || 0) + 1;
    await need.save();

    // Notify NGO
    await Notification.create({
      recipient: need.createdBy,
      sender: volunteerId,
      type: NOTIFICATION_TYPES.TASK_ACCEPTED,
      title: 'New Volunteer Applied',
      message: `${volunteer.name} has applied to "${need.title}"`,
      relatedNeed: id,
      relatedAssignment: assignment._id,
      actionUrl: `/ngo/assignments/${assignment._id}`
    });

    global.emitNotification(need.createdBy.toString(), {
      type: NOTIFICATION_TYPES.TASK_ACCEPTED,
      title: 'New Volunteer Applied',
      message: `${volunteer.name} has applied to "${need.title}"`
    });

    res.status(201).json({
      success: true,
      message: 'Applied to need successfully',
      data: assignment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Decline a need
// @route   POST /api/volunteer/needs/:id/decline
// @access  Private
export const declineNeed = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const volunteerId = req.user._id;

    // Find the assignment
    const assignment = await Assignment.findOne({
      need: id,
      volunteer: volunteerId,
      status: 'Invited'
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'No pending invitation for this need'
      });
    }

    // Update assignment
    assignment.status = 'Declined';
    assignment.declineReason = reason;
    await assignment.save();

    // Notify NGO
    const volunteer = await User.findById(volunteerId);
    const need = await Need.findById(id);

    await Notification.create({
      recipient: need.createdBy,
      sender: volunteerId,
      type: NOTIFICATION_TYPES.TASK_DECLINED,
      title: 'Volunteer Declined',
      message: `${volunteer.name} has declined "${need.title}"`,
      relatedNeed: id,
      relatedAssignment: assignment._id
    });

    res.status(200).json({
      success: true,
      message: 'Need declined successfully',
      data: assignment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get volunteer's tasks (my tasks)
// @route   GET /api/volunteer/tasks
// @access  Private
export const getMyTasks = async (req, res, next) => {
  try {
    const volunteerId = req.user._id;
    const { page = 1, limit = 20, status } = req.query;

    const { skip } = getPagination(page, limit);

    // Build filter
    const filter = {
      volunteer: volunteerId,
      status: { $ne: 'Declined' } // Exclude declined tasks
    };

    if (status) filter.status = status;

    // Get assignments
    const assignments = await Assignment.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate('need', 'title description category urgency deadline')
      .populate('ngo', 'name organizationName');

    const total = await Assignment.countDocuments(filter);

    const response = formatPaginationResponse(assignments, page, limit, total);

    res.status(200).json({
      success: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task detail
// @route   GET /api/volunteer/tasks/:id
// @access  Private
export const getTaskDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const volunteerId = req.user._id;

    const assignment = await Assignment.findById(id)
      .populate('need')
      .populate('ngo', 'name organizationName email');

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Verify ownership
    if (assignment.volunteer.toString() !== volunteerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this task'
      });
    }

    res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status
// @route   PUT /api/volunteer/tasks/:id/status
// @access  Private
export const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const volunteerId = req.user._id;

    const assignment = await Assignment.findById(id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Verify ownership
    if (assignment.volunteer.toString() !== volunteerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task'
      });
    }

    // Update status
    assignment.updateStatus(status);
    if (notes) assignment.volunteerNotes = notes;

    await assignment.save();

    // Notify NGO for status changes
    const need = await Need.findById(assignment.need);
    let notificationType, title, message;

    switch (status) {
      case 'In-Progress':
        notificationType = NOTIFICATION_TYPES.TASK_STARTED;
        title = 'Task Started';
        message = `Volunteer has started working on "${need.title}"`;
        break;
      case 'Reported':
        notificationType = NOTIFICATION_TYPES.TASK_REPORTED;
        title = 'Task Completed';
        message = `Volunteer has reported completion for "${need.title}". Please verify.`;
        break;
      default:
        break;
    }

    if (notificationType) {
      await Notification.create({
        recipient: assignment.ngo,
        sender: volunteerId,
        type: notificationType,
        title,
        message,
        relatedNeed: assignment.need,
        relatedAssignment: id
      });

      global.emitNotification(assignment.ngo.toString(), {
        type: notificationType,
        title,
        message
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task status updated successfully',
      data: assignment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get volunteer profile
// @route   GET /api/volunteer/profile
// @access  Private
export const getProfile = async (req, res, next) => {
  try {
    const volunteerId = req.user._id;

    const volunteer = await User.findById(volunteerId);

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    // Get stats
    const completedTasks = await Assignment.countDocuments({
      volunteer: volunteerId,
      status: 'Closed'
    });

    const totalTasks = await Assignment.countDocuments({
      volunteer: volunteerId
    });

    res.status(200).json({
      success: true,
      data: {
        volunteer,
        stats: {
          completedTasks,
          totalTasks,
          averageRating: volunteer.averageRating,
          skillCount: volunteer.skills?.length || 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update volunteer profile
// @route   PUT /api/volunteer/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const volunteerId = req.user._id;
    const {
      name,
      phone,
      skills,
      languages,
      availability,
      preferredCauses,
      experience,
      location,
      bio
    } = req.body;

    const volunteer = await User.findByIdAndUpdate(
      volunteerId,
      {
        name,
        phone,
        skills: skills || [],
        languages: languages || [],
        availability,
        preferredCauses: preferredCauses || [],
        experience,
        location: normalizeLocation(location),
        bio
      },
      { new: true, runValidators: true }
    );

    // Re-match volunteer to open needs when profile changes
    try {
      await rematchVolunteersForOpenNeeds(volunteerId);
    } catch (matchError) {
      console.error('Error re-matching volunteer:', matchError);
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: volunteer
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get volunteer notifications
// @route   GET /api/volunteer/notifications
// @access  Private
export const getNotifications = async (req, res, next) => {
  try {
    const volunteerId = req.user._id;
    const { page = 1, limit = 20, unreadOnly = false } = req.query;

    const { skip } = getPagination(page, limit);

    // Build filter
    const filter = { recipient: volunteerId };
    if (unreadOnly === 'true') filter.isRead = false;

    // Get notifications
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Notification.countDocuments(filter);

    const response = formatPaginationResponse(notifications, page, limit, total);

    res.status(200).json({
      success: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/volunteer/notifications/:id/read
// @access  Private
export const markNotificationAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const volunteerId = req.user._id;

    const notification = await Notification.findById(id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Verify ownership
    if (notification.recipient.toString() !== volunteerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await notification.markAsRead();

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/volunteer/notifications/mark-all-read
// @access  Private
export const markAllNotificationsAsRead = async (req, res, next) => {
  try {
    const volunteerId = req.user._id;

    await Notification.markAllAsRead(volunteerId);

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unread notification count
// @route   GET /api/volunteer/notifications/count/unread
// @access  Private
export const getUnreadCount = async (req, res, next) => {
  try {
    const volunteerId = req.user._id;

    const unreadCount = await Notification.getUnreadCount(volunteerId);

    res.status(200).json({
      success: true,
      data: { unreadCount }
    });
  } catch (error) {
    next(error);
  }
};

export default {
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
};
