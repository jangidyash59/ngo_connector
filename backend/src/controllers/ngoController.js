import { Need, Assignment, Notification, Document, User } from '../models/index.js';
import { autoMatchOnNeedCreation } from '../services/matchingService.js';
import { geocodeAddress } from '../services/geoService.js';
import { URGENCY_SCORES, NEED_STATUS, ASSIGNMENT_STATUS, NOTIFICATION_TYPES } from '../config/constants.js';
import { getPagination, formatPaginationResponse, getUrgencyScore } from '../utils/helpers.js';

// @desc    Get NGO dashboard metrics
// @route   GET /api/ngo/dashboard
// @access  Private (NGO only)
export const getDashboard = async (req, res, next) => {
  try {
    const ngoId = req.user._id;

    // Get all needs for this NGO
    const needs = await Need.find({ createdBy: ngoId });

    // Calculate metrics
    const totalNeeds = needs.length;
    const openNeeds = needs.filter(n => n.status === 'Open').length;
    const fulfilledNeeds = needs.filter(n => n.status === 'Fulfilled').length;
    const inProgressNeeds = needs.filter(n => n.status === 'In-Progress').length;

    // Get total volunteers working with this NGO
    const assignments = await Assignment.find({ ngo: ngoId });
    const activeVolunteers = new Set(
      assignments
        .filter(a => a.status !== 'Declined' && a.status !== 'Cancelled')
        .map(a => a.volunteer.toString())
    ).size;

    // Get unread notifications
    const unreadNotifications = await Notification.countDocuments({
      recipient: ngoId,
      isRead: false
    });

    res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalNeeds,
          openNeeds,
          inProgressNeeds,
          fulfilledNeeds,
          activeVolunteers,
          unreadNotifications
        },
        urgencyBreakdown: {
          low: needs.filter(n => n.urgency === 'Low').length,
          medium: needs.filter(n => n.urgency === 'Medium').length,
          high: needs.filter(n => n.urgency === 'High').length,
          critical: needs.filter(n => n.urgency === 'Critical' || n.urgency === 'Immediate').length
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new need
// @route   POST /api/ngo/needs
// @access  Private (NGO only)
export const createNeed = async (req, res, next) => {
  try {
    const ngoId = req.user._id;
    const {
      title,
      description,
      category,
      urgency,
      requiredSkills,
      deadline,
      location,
      coordinatorName,
      coordinatorContact,
      requiredVolunteers = 1,
      expectedDuration,
      benefits,
      requirements
    } = req.body;

    // Geocode the address if provided
    let coordinates = location.coordinates;
    if (!coordinates || (!coordinates.latitude || !coordinates.longitude)) {
      try {
        const geocodeResult = await geocodeAddress(location.address);
        if (geocodeResult.success && geocodeResult.results.length > 0) {
          const firstResult = geocodeResult.results[0];
          coordinates = {
            latitude: firstResult.latitude,
            longitude: firstResult.longitude
          };
        }
      } catch (geoError) {
        console.error('Geocoding error:', geoError.message);
        // Continue without coordinates
      }
    }

    // Create need object
    const needData = {
      title,
      description,
      category,
      urgency,
      urgencyScore: getUrgencyScore(urgency),
      requiredSkills: requiredSkills || [],
      deadline,
      location: {
        ...location,
        coordinates
      },
      createdBy: ngoId,
      coordinatorName,
      coordinatorContact,
      requiredVolunteers,
      expectedDuration,
      benefits,
      requirements
    };

    // Create need
    const need = await Need.create(needData);

    // Populate creator info
    await need.populate('createdBy', 'name organizationName');

    // Auto-match volunteers
    const io = req.app.get('io');
    try {
      await autoMatchOnNeedCreation(need._id, io);
    } catch (matchError) {
      console.error('Auto-matching error:', matchError);
    }

    // Create notification for NGO (informational)
    await Notification.create({
      recipient: ngoId,
      type: NOTIFICATION_TYPES.NEED_CREATED,
      title: 'Need Created Successfully',
      message: `Your need "${title}" has been posted and volunteers are being matched.`,
      relatedNeed: need._id,
      actionUrl: `/ngo/needs/${need._id}`
    });

    res.status(201).json({
      success: true,
      message: 'Need created successfully',
      data: need
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all needs for NGO
// @route   GET /api/ngo/needs
// @access  Private (NGO only)
export const getNeedsForNGO = async (req, res, next) => {
  try {
    const ngoId = req.user._id;
    const { page = 1, limit = 20, status, category, sortBy = 'createdAt' } = req.query;

    const { skip } = getPagination(page, limit);

    // Build filter
    const filter = { createdBy: ngoId };
    if (status) filter.status = status;
    if (category) filter.category = category;

    // Build sort
    let sort = {};
    if (sortBy === 'urgency') {
      sort = { urgencyScore: -1, deadline: 1 };
    } else if (sortBy === 'deadline') {
      sort = { deadline: 1 };
    } else {
      sort = { createdAt: -1 };
    }

    // Get needs
    const needs = await Need.find(filter)
      .sort(sort)
      .limit(limit)
      .skip(skip)
      .populate('createdBy', 'name organizationName');

    // Get total count
    const total = await Need.countDocuments(filter);

    const response = formatPaginationResponse(needs, page, limit, total);

    res.status(200).json({
      success: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single need
// @route   GET /api/ngo/needs/:id
// @access  Private (NGO only)
export const getNeedDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ngoId = req.user._id;

    const need = await Need.findById(id).populate('createdBy', 'name organizationName');

    if (!need) {
      return res.status(404).json({
        success: false,
        message: 'Need not found'
      });
    }

    // Verify ownership
    if (need.createdBy._id.toString() !== ngoId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this need'
      });
    }

    // Get related assignments
    const assignments = await Assignment.find({ need: id })
      .populate('volunteer', 'name email skills averageRating');

    res.status(200).json({
      success: true,
      data: {
        need,
        assignments,
        assignmentCount: assignments.length,
        acceptedCount: assignments.filter(a => a.status === 'Accepted').length,
        inProgressCount: assignments.filter(a => a.status === 'In-Progress').length
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update need
// @route   PUT /api/ngo/needs/:id
// @access  Private (NGO only)
export const updateNeed = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ngoId = req.user._id;
    const {
      title,
      description,
      urgency,
      status,
      requiredSkills,
      deadline,
      coordinatorName,
      coordinatorContact
    } = req.body;

    const need = await Need.findById(id);

    if (!need) {
      return res.status(404).json({
        success: false,
        message: 'Need not found'
      });
    }

    // Verify ownership
    if (need.createdBy.toString() !== ngoId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this need'
      });
    }

    // Update fields
    if (title !== undefined) need.title = title;
    if (description !== undefined) need.description = description;
    if (urgency !== undefined) {
      need.urgency = urgency;
      need.urgencyScore = getUrgencyScore(urgency);
    }
    if (status !== undefined) {
      need.status = status;
      
      // Create notification if status changed to Fulfilled
      if (status === 'Fulfilled' && need.status !== 'Fulfilled') {
        const assignments = await Assignment.find({
          need: id,
          status: 'Verified'
        });

        for (const assignment of assignments) {
          await Notification.create({
            recipient: assignment.volunteer,
            sender: ngoId,
            type: NOTIFICATION_TYPES.TASK_CLOSED,
            title: 'Task Completed',
            message: `The task "${need.title}" has been marked as fulfilled.`,
            relatedNeed: id,
            relatedAssignment: assignment._id
          });

          global.emitNotification(assignment.volunteer.toString(), {
            type: NOTIFICATION_TYPES.TASK_CLOSED,
            title: 'Task Completed',
            message: `The task "${need.title}" has been marked as fulfilled.`
          });
        }
      }
    }
    if (requiredSkills !== undefined) need.requiredSkills = requiredSkills;
    if (deadline !== undefined) need.deadline = deadline;
    if (coordinatorName !== undefined) need.coordinatorName = coordinatorName;
    if (coordinatorContact !== undefined) need.coordinatorContact = coordinatorContact;

    await need.save();

    res.status(200).json({
      success: true,
      message: 'Need updated successfully',
      data: need
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete need
// @route   DELETE /api/ngo/needs/:id
// @access  Private (NGO only)
export const deleteNeed = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ngoId = req.user._id;

    const need = await Need.findById(id);

    if (!need) {
      return res.status(404).json({
        success: false,
        message: 'Need not found'
      });
    }

    // Verify ownership
    if (need.createdBy.toString() !== ngoId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this need'
      });
    }

    // Cancel all related assignments
    await Assignment.updateMany(
      { need: id },
      { status: 'Cancelled' }
    );

    await Need.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Need deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assignments for NGO
// @route   GET /api/ngo/assignments
// @access  Private (NGO only)
export const getAssignments = async (req, res, next) => {
  try {
    const ngoId = req.user._id;
    const { page = 1, limit = 20, status, needId } = req.query;

    const { skip } = getPagination(page, limit);

    // Build filter
    const filter = { ngo: ngoId };
    if (status) filter.status = status;
    if (needId) filter.need = needId;

    // Get assignments
    const assignments = await Assignment.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate('volunteer', 'name email skills averageRating')
      .populate('need', 'title category urgency');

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

// @desc    Update assignment status
// @route   PUT /api/ngo/assignments/:id
// @access  Private (NGO only)
export const updateAssignmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const ngoId = req.user._id;

    const assignment = await Assignment.findById(id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    // Verify ownership
    if (assignment.ngo.toString() !== ngoId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this assignment'
      });
    }

    const oldStatus = assignment.status;
    assignment.updateStatus(status);

    await assignment.save();

    // Notify volunteer
    const notificationData = {
      recipient: assignment.volunteer,
      sender: ngoId,
      relatedAssignment: id
    };

    let notificationType, title, message;

    switch (status) {
      case 'Accepted':
        notificationType = NOTIFICATION_TYPES.TASK_ACCEPTED;
        title = 'Task Accepted';
        message = 'Your task has been accepted by the NGO.';
        break;
      case 'In-Progress':
        notificationType = NOTIFICATION_TYPES.TASK_STARTED;
        title = 'Task Started';
        message = 'You have started working on the task.';
        break;
      case 'Verified':
        notificationType = NOTIFICATION_TYPES.TASK_VERIFIED;
        title = 'Task Verified';
        message = 'Your task completion has been verified by the NGO.';
        break;
      case 'Closed':
        notificationType = NOTIFICATION_TYPES.TASK_CLOSED;
        title = 'Task Closed';
        message = 'The task has been closed.';
        break;
      default:
        break;
    }

    if (notificationType) {
      const notification = await Notification.create({
        ...notificationData,
        type: notificationType,
        title,
        message
      });

      global.emitNotification(assignment.volunteer.toString(), {
        type: notificationType,
        title,
        message
      });
    }

    res.status(200).json({
      success: true,
      message: 'Assignment updated successfully',
      data: assignment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get analytics for NGO
// @route   GET /api/ngo/analytics
// @access  Private (NGO only)
export const getAnalytics = async (req, res, next) => {
  try {
    const ngoId = req.user._id;
    const { startDate, endDate } = req.query;

    // Build date filter
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const filter = { createdBy: ngoId };
    if (Object.keys(dateFilter).length > 0) {
      filter.createdAt = dateFilter;
    }

    // Get needs data
    const needs = await Need.find(filter);
    const assignments = await Assignment.find({ ngo: ngoId });

    // Calculate analytics
    const statusBreakdown = {
      open: needs.filter(n => n.status === 'Open').length,
      inProgress: needs.filter(n => n.status === 'In-Progress').length,
      fulfilled: needs.filter(n => n.status === 'Fulfilled').length,
      closed: needs.filter(n => n.status === 'Closed').length
    };

    const assignmentBreakdown = {
      invited: assignments.filter(a => a.status === 'Invited').length,
      accepted: assignments.filter(a => a.status === 'Accepted').length,
      inProgress: assignments.filter(a => a.status === 'In-Progress').length,
      verified: assignments.filter(a => a.status === 'Verified').length,
      completed: assignments.filter(a => a.status === 'Closed').length,
      declined: assignments.filter(a => a.status === 'Declined').length
    };

    // Category breakdown
    const categoryBreakdown = {};
    needs.forEach(need => {
      categoryBreakdown[need.category] = (categoryBreakdown[need.category] || 0) + 1;
    });

    // Top needs by applicants
    const topNeeds = needs
      .sort((a, b) => b.applicantCount - a.applicantCount)
      .slice(0, 5)
      .map(n => ({
        id: n._id,
        title: n.title,
        applicantCount: n.applicantCount,
        status: n.status
      }));

    res.status(200).json({
      success: true,
      data: {
        statusBreakdown,
        assignmentBreakdown,
        categoryBreakdown,
        topNeeds,
        totalNeeds: needs.length,
        totalAssignments: assignments.length
      }
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getDashboard,
  createNeed,
  getNeedsForNGO,
  getNeedDetail,
  updateNeed,
  deleteNeed,
  getAssignments,
  updateAssignmentStatus,
  getAnalytics
};
