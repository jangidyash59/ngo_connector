import axios from 'axios';

// Groq API endpoint
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

// Make API call to Groq
const callGroqAPI = async (messages, temperature = 0.7) => {
  try {
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: GROQ_MODEL,
        messages,
        temperature,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Groq API Error:', error.response?.data || error.message);
    throw new Error('AI service unavailable');
  }
};

// Parse survey/report text to extract volunteer needs
export const parseNeedsFromText = async (text) => {
  const systemPrompt = `You are an AI assistant that extracts volunteer needs from survey reports and field notes. 
Analyze the text and extract structured volunteer needs.

For each need, provide:
- title (concise, max 100 characters)
- description (detailed explanation)
- category (one of: Technology, Education, Medical, Environment, Legal, Community, Other)
- urgency (one of: Low, Medium, High, Critical, Immediate)
- requiredSkills (array of specific skills needed)
- location (if mentioned, otherwise use "Location not specified")
- estimatedDuration (if mentioned)

Return ONLY a valid JSON array of needs, nothing else. Format:
[
  {
    "title": "string",
    "description": "string",
    "category": "string",
    "urgency": "string",
    "requiredSkills": ["skill1", "skill2"],
    "location": "string",
    "estimatedDuration": "string"
  }
]`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Extract volunteer needs from this text:\n\n${text}` }
  ];

  try {
    const response = await callGroqAPI(messages, 0.5);
    
    // Extract JSON from response
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    const needs = JSON.parse(jsonMatch[0]);
    return needs;
  } catch (error) {
    console.error('Error parsing needs from text:', error);
    throw error;
  }
};

// AI-powered volunteer matching
export const matchVolunteersToNeed = async (need, volunteers) => {
  if (!volunteers || volunteers.length === 0) {
    return [];
  }

  const systemPrompt = `You are an AI assistant that matches volunteers to needs based on their profiles.
Consider:
- Skill match (most important)
- Location proximity
- Availability
- Past experience
- Ratings

Analyze the need and volunteers, then re-rank them by best fit.
Return ONLY a JSON array of volunteer IDs in order of best match, with reasoning. Format:
[
  {
    "volunteerId": "id",
    "matchReason": "brief explanation of why this is a good match"
  }
]`;

  const needDescription = `
Need: ${need.title}
Description: ${need.description}
Category: ${need.category}
Required Skills: ${need.requiredSkills?.join(', ') || 'None specified'}
Location: ${need.location?.address || 'Not specified'}
Urgency: ${need.urgency}
`;

  const volunteersDescription = volunteers.map(v => `
ID: ${v._id}
Name: ${v.name}
Skills: ${v.skills?.join(', ') || 'None'}
Location: ${v.location?.address || 'Not specified'}
Availability: ${v.availability || 'Not specified'}
Rating: ${v.averageRating || 0}/5
Completed Tasks: ${v.completedTasksCount || 0}
`).join('\n---\n');

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Match these volunteers to the need:\n\nNEED:\n${needDescription}\n\nVOLUNTEERS:\n${volunteersDescription}` }
  ];

  try {
    const response = await callGroqAPI(messages, 0.3);
    
    // Extract JSON from response
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    const matches = JSON.parse(jsonMatch[0]);
    return matches;
  } catch (error) {
    console.error('Error matching volunteers:', error);
    // Return empty array on error, let rule-based matching handle it
    return [];
  }
};

// Prioritize needs by urgency using AI
export const prioritizeNeeds = async (needs) => {
  if (!needs || needs.length === 0) {
    return [];
  }

  const systemPrompt = `You are an AI assistant that prioritizes volunteer needs based on urgency, impact, and feasibility.
Consider:
- Stated urgency level
- Potential impact
- Deadline proximity
- Community benefit
- Resource requirements

Analyze the needs and assign each an urgency score from 0-100 (higher = more urgent).
Return ONLY a JSON array with need IDs and scores. Format:
[
  {
    "needId": "id",
    "urgencyScore": 85,
    "reasoning": "brief explanation"
  }
]`;

  const needsDescription = needs.map(n => `
ID: ${n._id}
Title: ${n.title}
Description: ${n.description}
Category: ${n.category}
Current Urgency: ${n.urgency}
Deadline: ${n.deadline}
Required Volunteers: ${n.requiredVolunteers}
Current Applicants: ${n.applicantCount || 0}
`).join('\n---\n');

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Prioritize these needs:\n\n${needsDescription}` }
  ];

  try {
    const response = await callGroqAPI(messages, 0.4);
    
    // Extract JSON from response
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    const priorities = JSON.parse(jsonMatch[0]);
    return priorities;
  } catch (error) {
    console.error('Error prioritizing needs:', error);
    return [];
  }
};

// Auto-fill need form from text
export const autoFillNeedFromText = async (text) => {
  const systemPrompt = `You are an AI assistant that extracts structured information from text to fill a volunteer need form.
Analyze the text and extract:
- title (concise description)
- description (detailed explanation)
- category (one of: Technology, Education, Medical, Environment, Legal, Community, Other)
- urgency (one of: Low, Medium, High, Critical, Immediate)
- requiredSkills (array of skills)
- location (address if mentioned)
- deadline (if mentioned, in ISO format)
- requiredVolunteers (number, if mentioned)
- expectedDuration (if mentioned)

Return ONLY valid JSON, nothing else. Format:
{
  "title": "string",
  "description": "string",
  "category": "string",
  "urgency": "string",
  "requiredSkills": ["skill1", "skill2"],
  "location": "string or null",
  "deadline": "ISO date or null",
  "requiredVolunteers": number or null,
  "expectedDuration": "string or null"
}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Extract need information from this text:\n\n${text}` }
  ];

  try {
    const response = await callGroqAPI(messages, 0.5);
    
    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    const needData = JSON.parse(jsonMatch[0]);
    return needData;
  } catch (error) {
    console.error('Error auto-filling need:', error);
    throw error;
  }
};

// Generate smart suggestions for a need
export const generateNeedSuggestions = async (partialNeed) => {
  const systemPrompt = `You are an AI assistant that provides helpful suggestions for volunteer needs.
Based on the partial need information, suggest:
- Missing or additional required skills
- Better category if current one doesn't fit well
- Improved urgency level based on description
- Key points to add to the description

Return ONLY valid JSON. Format:
{
  "suggestedSkills": ["skill1", "skill2"],
  "suggestedCategory": "category",
  "suggestedUrgency": "urgency",
  "descriptionTips": ["tip1", "tip2"]
}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: JSON.stringify(partialNeed) }
  ];

  try {
    const response = await callGroqAPI(messages, 0.6);
    
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    const suggestions = JSON.parse(jsonMatch[0]);
    return suggestions;
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return null;
  }
};

export default {
  parseNeedsFromText,
  matchVolunteersToNeed,
  prioritizeNeeds,
  autoFillNeedFromText,
  generateNeedSuggestions
};
