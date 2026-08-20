import {
  parseNeedsFromText,
  matchVolunteersToNeed,
  prioritizeNeeds,
  autoFillNeedFromText,
  generateNeedSuggestions
} from '../services/aiService.js';
import { User, Need } from '../models/index.js';
import { calculateMatchingScore } from '../utils/helpers.js';

// @desc    Parse text to extract volunteer needs
// @route   POST /api/ai/parse-text
// @access  Private (NGO only)
export const parseText = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide text to parse'
      });
    }

    // Call AI service
    const extractedNeeds = await parseNeedsFromText(text);

    res.status(200).json({
      success: true,
      message: 'Needs extracted successfully',
      data: {
        count: extractedNeeds.length,
        needs: extractedNeeds
      }
    });
  } catch (error) {
    console.error('Error in parseText:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to parse text',
      error: error.message
    });
  }
};

// @desc    Auto-fill need form from text
// @route   POST /api/ai/autofill-need
// @access  Private (NGO only)
export const autofillNeed = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide text to analyze'
      });
    }

    // Call AI service
    const needData = await autoFillNeedFromText(text);

    res.status(200).json({
      success: true,
      message: 'Need form auto-filled successfully',
      data: needData
    });
  } catch (error) {
    console.error('Error in autofillNeed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to auto-fill need',
      error: error.message
    });
  }
};

// @desc    Match volunteers to a specific need
// @route   POST /api/ai/match-volunteers/:needId
// @access  Private (NGO only)
export const matchVolunteers = async (req, res, next) => {
  try {
    const { needId } = req.params;
    const { topN = 5 } = req.body;

    // Get the need
    const need = await Need.findById(needId);
    if (!need) {
      return res.status(404).json({
        success: false,
        message: 'Need not found'
      });
    }

    // Get all active volunteers
    const volunteers = await User.find({
      role: 'volunteer',
      isActive: true
    }).select('name email skills location availability averageRating completedTasksCount');

    if (volunteers.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No volunteers available',
        data: []
      });
    }

    // Calculate rule-based scores for all volunteers
    const scoredVolunteers = volunteers.map(volunteer => ({
      volunteer,
      ruleBasedScore: calculateMatchingScore(volunteer, need)
    }));

    // Sort by rule-based score
    scoredVolunteers.sort((a, b) => b.ruleBasedScore - a.ruleBasedScore);

    // Get top candidates for AI re-ranking
    const topCandidates = scoredVolunteers.slice(0, Math.min(20, volunteers.length));

    // Try AI-powered re-ranking
    let finalMatches = topCandidates.slice(0, topN);
    
    try {
      const aiMatches = await matchVolunteersToNeed(
        need,
        topCandidates.map(c => c.volunteer)
      );

      if (aiMatches && aiMatches.length > 0) {
        // Merge AI reasoning with rule-based scores
        finalMatches = aiMatches.slice(0, topN).map(aiMatch => {
          const scored = topCandidates.find(
            c => c.volunteer._id.toString() === aiMatch.volunteerId
          );
          
          return {
            volunteer: scored ? scored.volunteer : null,
            matchScore: scored ? scored.ruleBasedScore : 0,
            aiReasoning: aiMatch.matchReason
          };
        }).filter(m => m.volunteer !== null);
      }
    } catch (aiError) {
      console.error('AI matching failed, using rule-based only:', aiError);
      // Fall back to rule-based matching
      finalMatches = topCandidates.slice(0, topN).map(c => ({
        volunteer: c.volunteer,
        matchScore: c.ruleBasedScore,
        aiReasoning: 'Matched based on skills, location, and availability'
      }));
    }

    res.status(200).json({
      success: true,
      message: 'Volunteers matched successfully',
      data: {
        need: {
          id: need._id,
          title: need.title,
          category: need.category
        },
        matches: finalMatches,
        totalVolunteersAnalyzed: volunteers.length
      }
    });
  } catch (error) {
    console.error('Error in matchVolunteers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to match volunteers',
      error: error.message
    });
  }
};

// @desc    Prioritize multiple needs by urgency
// @route   POST /api/ai/prioritize-needs
// @access  Private (NGO only)
export const prioritizeNeedsEndpoint = async (req, res, next) => {
  try {
    const { needIds } = req.body;

    if (!needIds || !Array.isArray(needIds) || needIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of need IDs'
      });
    }

    // Get the needs
    const needs = await Need.find({ _id: { $in: needIds } });

    if (needs.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No needs found'
      });
    }

    // Call AI service
    const priorities = await prioritizeNeeds(needs);

    // Merge AI scores with existing data
    const prioritizedNeeds = needs.map(need => {
      const aiPriority = priorities.find(
        p => p.needId === need._id.toString()
      );

      return {
        id: need._id,
        title: need.title,
        urgency: need.urgency,
        deadline: need.deadline,
        currentScore: need.urgencyScore || 50,
        aiScore: aiPriority ? aiPriority.urgencyScore : null,
        aiReasoning: aiPriority ? aiPriority.reasoning : null
      };
    });

    // Sort by AI score if available, otherwise by current score
    prioritizedNeeds.sort((a, b) => {
      const scoreA = a.aiScore || a.currentScore;
      const scoreB = b.aiScore || b.currentScore;
      return scoreB - scoreA;
    });

    res.status(200).json({
      success: true,
      message: 'Needs prioritized successfully',
      data: prioritizedNeeds
    });
  } catch (error) {
    console.error('Error in prioritizeNeeds:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to prioritize needs',
      error: error.message
    });
  }
};

// @desc    Get suggestions for a need
// @route   POST /api/ai/suggest
// @access  Private (NGO only)
export const getSuggestions = async (req, res, next) => {
  try {
    const { partialNeed } = req.body;

    if (!partialNeed) {
      return res.status(400).json({
        success: false,
        message: 'Please provide need information'
      });
    }

    // Call AI service
    const suggestions = await generateNeedSuggestions(partialNeed);

    res.status(200).json({
      success: true,
      message: 'Suggestions generated successfully',
      data: suggestions
    });
  } catch (error) {
    console.error('Error in getSuggestions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate suggestions',
      error: error.message
    });
  }
};

export default {
  parseText,
  autofillNeed,
  matchVolunteers,
  prioritizeNeedsEndpoint,
  getSuggestions
};
