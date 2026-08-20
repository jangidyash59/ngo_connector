import { User, Need, Assignment, Notification } from '../models/index.js';
import { calculateMatchingScore } from '../utils/helpers.js';
import { matchVolunteersToNeed } from './aiService.js';
import { NOTIFICATION_TYPES } from '../config/constants.js';

/**
 * Find and match top volunteers for a need
 * Combines rule-based scoring with AI re-ranking
 */
export const findMatchingVolunteers = async (needId, topN = 5) => {
  try {
    const need = await Need.findById(needId).populate('createdBy', 'name organizationName');
    
    if (!need) {
      throw new Error('Need not found');
    }

    // Get all active volunteers
    const volunteers = await User.find({
      role: 'volunteer',
      isActive: true
    });

    if (volunteers.length === 0) {
      return [];
    }

    // Calculate rule-based match scores
    const scoredVolunteers = volunteers.map(volunteer => ({
      volunteerId: volunteer._id,
      volunteer,
      score: calculateMatchingScore(volunteer, need)
    }));

    // Sort by score (descending)
    scoredVolunteers.sort((a, b) => b.score - a.score);

    // Get top candidates
    const topCandidates = scoredVolunteers.slice(0, Math.min(20, volunteers.length));

    // Try AI re-ranking for top candidates
    let finalMatches = topCandidates.slice(0, topN);
    
    try {
      const aiMatches = await matchVolunteersToNeed(
        need,
        topCandidates.map(c => c.volunteer)
      );

      if (aiMatches && aiMatches.length > 0) {
        // Reorder based on AI recommendations
        const reordered = [];
        
        for (const aiMatch of aiMatches.slice(0, topN)) {
          const scored = topCandidates.find(
            c => c.volunteerId.toString() === aiMatch.volunteerId
          );
          
          if (scored) {
            reordered.push({
              ...scored,
              aiReasoning: aiMatch.matchReason
            });
          }
        }
        
        if (reordered.length > 0) {
          finalMatches = reordered;
        }
      }
    } catch (aiError) {
      console.error('AI matching failed, using rule-based scores:', aiError);
    }

    return finalMatches.map(match => ({
      volunteer: match.volunteer,
      volunteerId: match.volunteerId,
      matchScore: match.score,
      aiReasoning: match.aiReasoning
    }));
  } catch (error) {
    console.error('Error in findMatchingVolunteers:', error);
    throw error;
  }
};

/**
 * Create assignments and notify matched volunteers
 */
export const createAssignmentsForMatches = async (needId, matches, io) => {
  try {
    const need = await Need.findById(needId).populate('createdBy');
    
    if (!need) {
      throw new Error('Need not found');
    }

    const assignments = [];
    const notifications = [];

    // Create assignments for each matched volunteer
    for (const match of matches) {
      // Check if assignment already exists
      const existingAssignment = await Assignment.findOne({
        need: needId,
        volunteer: match.volunteerId,
        status: { $nin: ['Declined', 'Cancelled', 'Closed'] }
      });

      if (existingAssignment) {
        console.log(`Assignment already exists for volunteer ${match.volunteerId}`);
        continue;
      }

      // Create assignment
      const assignment = await Assignment.create({
        need: needId,
        volunteer: match.volunteerId,
        ngo: need.createdBy._id,
        matchScore: match.matchScore,
        status: 'Invited'
      });

      assignments.push(assignment);

      // Create notification for volunteer
      const notification = await Notification.create({
        recipient: match.volunteerId,
        sender: need.createdBy._id,
        type: NOTIFICATION_TYPES.MATCH_INVITE,
        title: 'New Opportunity Match!',
        message: `You've been matched to "${need.title}". Check it out and apply if interested!`,
        relatedNeed: needId,
        relatedAssignment: assignment._id,
        actionUrl: `/volunteer/needs/${needId}`,
        actionLabel: 'View Opportunity',
        priority: need.urgency === 'Critical' || need.urgency === 'Immediate' ? 'high' : 'medium'
      });

      notifications.push(notification);

      // Emit real-time notification via Socket.IO
      if (io) {
        io.to(`user_${match.volunteerId}`).emit('notification', notification);
      } else if (global.emitNotification) {
        global.emitNotification(match.volunteerId, notification);
      }
    }

    // Update need with matched volunteers
    need.matchedVolunteers = matches.map(match => ({
      volunteer: match.volunteerId,
      score: match.matchScore,
      notifiedAt: new Date()
    }));
    await need.save();

    return {
      assignments,
      notifications,
      matchCount: matches.length
    };
  } catch (error) {
    console.error('Error in createAssignmentsForMatches:', error);
    throw error;
  }
};

/**
 * Auto-match volunteers when a new need is created
 */
export const autoMatchOnNeedCreation = async (needId, io) => {
  try {
    console.log(`Auto-matching volunteers for need: ${needId}`);
    
    // Find top 5 matching volunteers
    const matches = await findMatchingVolunteers(needId, 5);
    
    if (matches.length === 0) {
      console.log('No matching volunteers found');
      return { matchCount: 0 };
    }

    // Create assignments and notify
    const result = await createAssignmentsForMatches(needId, matches, io);
    
    console.log(`Created ${result.matchCount} assignments for need ${needId}`);
    
    return result;
  } catch (error) {
    console.error('Error in autoMatchOnNeedCreation:', error);
    // Don't throw - matching failure shouldn't prevent need creation
    return { matchCount: 0, error: error.message };
  }
};

/**
 * Re-match volunteers for a need (when volunteer profile updates)
 */
export const rematchVolunteersForOpenNeeds = async (volunteerId) => {
  try {
    console.log(`Re-matching volunteer ${volunteerId} to open needs`);
    
    // Get all open needs
    const openNeeds = await Need.find({ status: 'Open' });
    
    if (openNeeds.length === 0) {
      return { matchCount: 0 };
    }

    // Get volunteer
    const volunteer = await User.findById(volunteerId);
    
    if (!volunteer) {
      throw new Error('Volunteer not found');
    }

    let matchCount = 0;

    // Check each open need for potential matches
    for (const need of openNeeds) {
      // Calculate match score
      const score = calculateMatchingScore(volunteer, need);
      
      // If score is above threshold (e.g., 60), create invitation
      if (score >= 60) {
        // Check if assignment already exists
        const existingAssignment = await Assignment.findOne({
          need: need._id,
          volunteer: volunteerId,
          status: { $nin: ['Declined', 'Cancelled', 'Closed'] }
        });

        if (!existingAssignment) {
          await createAssignmentsForMatches(
            need._id,
            [{ volunteerId, matchScore: score }]
          );
          matchCount++;
        }
      }
    }

    console.log(`Matched volunteer ${volunteerId} to ${matchCount} new needs`);
    
    return { matchCount };
  } catch (error) {
    console.error('Error in rematchVolunteersForOpenNeeds:', error);
    throw error;
  }
};

export default {
  findMatchingVolunteers,
  createAssignmentsForMatches,
  autoMatchOnNeedCreation,
  rematchVolunteersForOpenNeeds
};
