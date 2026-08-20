# NGO Connect - API Documentation

Complete API reference for NGO Connect platform.

## Base URL

```
Development: http://localhost:5000/api
Production: https://api.ngoconnect.com/api
```

## Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <jwt_token>
```

Token is obtained from login endpoint and stored in localStorage on client.

## Response Format

All responses follow this format:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "data": null
}
```

## Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

# Authentication Endpoints

## Register User

**Endpoint:** `POST /auth/register`

**Public Access**

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "fullName": "John Doe",
  "phone": "+1234567890",
  "role": "volunteer",
  "organizationName": "Optional for NGO"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "user_id",
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "volunteer",
    "createdAt": "2026-08-21T10:00:00Z"
  }
}
```

## Login

**Endpoint:** `POST /auth/login`

**Public Access**

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "volunteer"
    }
  }
}
```

## Get Current User

**Endpoint:** `GET /auth/me`

**Protected**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "volunteer",
    "phone": "+1234567890",
    "location": { /* location data */ },
    "skills": ["Teaching", "Communication"]
  }
}
```

---

# NGO Endpoints

## Get Dashboard

**Endpoint:** `GET /ngo/dashboard`

**Protected (NGO only)**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalNeeds": 15,
    "openNeeds": 5,
    "inProgressNeeds": 3,
    "fulfilledNeeds": 7,
    "activeVolunteers": 12,
    "unreadNotifications": 3,
    "recentNeeds": [ /* array of recent needs */ ]
  }
}
```

## Create Need

**Endpoint:** `POST /ngo/needs`

**Protected (NGO only)**

**Request Body:**
```json
{
  "title": "Community Teaching Program",
  "description": "We need volunteer teachers for our community center",
  "category": "Education",
  "urgency": "High",
  "skillsRequired": ["Teaching", "Communication", "Leadership"],
  "location": {
    "address": "123 Main Street, New York, NY 10001",
    "city": "New York"
  },
  "deadline": "2026-12-31",
  "startDate": "2026-09-01",
  "endDate": "2026-12-20"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Need created successfully",
  "data": {
    "_id": "need_id",
    "title": "Community Teaching Program",
    "status": "Open",
    "matchScores": [ /* top matching volunteers */ ],
    "createdAt": "2026-08-21T10:00:00Z"
  }
}
```

## Get Needs

**Endpoint:** `GET /ngo/needs`

**Protected (NGO only)**

**Query Parameters:**
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Items per page (default: 10)
- `status` (optional) - Filter by status (Open, In-Progress, Fulfilled)
- `category` (optional) - Filter by category
- `sortBy` (optional) - Sort field (default: -createdAt)

**Example:** `GET /ngo/needs?page=1&limit=10&status=Open&sortBy=-createdAt`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "needs": [ /* array of needs */ ],
    "pagination": {
      "total": 25,
      "page": 1,
      "limit": 10,
      "pages": 3,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

## Get Need Detail

**Endpoint:** `GET /ngo/needs/:id`

**Protected (NGO only)**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "need_id",
    "title": "Community Teaching Program",
    "description": "...",
    "category": "Education",
    "urgency": "High",
    "skillsRequired": ["Teaching", "Communication"],
    "location": { /* location data */ },
    "status": "Open",
    "applicants": 8,
    "acceptedVolunteers": 3,
    "deadline": "2026-12-31",
    "createdAt": "2026-08-21T10:00:00Z"
  }
}
```

## Update Need

**Endpoint:** `PUT /ngo/needs/:id`

**Protected (NGO only)**

**Request Body:** (All fields optional)
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "status": "In-Progress",
  "urgency": "Critical"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Need updated successfully",
  "data": { /* updated need */ }
}
```

## Delete Need

**Endpoint:** `DELETE /ngo/needs/:id`

**Protected (NGO only)**

**Response (200):**
```json
{
  "success": true,
  "message": "Need deleted successfully"
}
```

## Get Assignments

**Endpoint:** `GET /ngo/assignments`

**Protected (NGO only)**

**Query Parameters:**
- `page` (optional) - Page number
- `limit` (optional) - Items per page
- `status` (optional) - Filter by status
- `urgency` (optional) - Filter by urgency

**Response (200):**
```json
{
  "success": true,
  "data": {
    "assignments": [
      {
        "_id": "assignment_id",
        "volunteerId": { "fullName": "John Volunteer", "email": "john@example.com" },
        "needId": { "title": "Community Teaching", "urgency": "High" },
        "status": "In-Progress",
        "matchScore": 85,
        "inviteDate": "2026-08-15T10:00:00Z",
        "acceptanceDate": "2026-08-16T14:30:00Z"
      }
    ],
    "pagination": { /* pagination info */ }
  }
}
```

## Update Assignment Status

**Endpoint:** `PUT /ngo/assignments/:id`

**Protected (NGO only)**

**Request Body:**
```json
{
  "status": "Verified"
}
```

**Valid Status Transitions:**
- Invited → Accepted, Closed
- Accepted → In-Progress, Closed
- In-Progress → Reported, Closed
- Reported → Verified, In-Progress
- Verified → Closed

**Response (200):**
```json
{
  "success": true,
  "message": "Assignment updated successfully",
  "data": { /* updated assignment */ }
}
```

## Get Analytics

**Endpoint:** `GET /ngo/analytics`

**Protected (NGO only)**

**Query Parameters:**
- `startDate` (optional) - Start date (YYYY-MM-DD)
- `endDate` (optional) - End date (YYYY-MM-DD)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalNeeds": 15,
    "totalAssignments": 20,
    "statusBreakdown": {
      "open": 5,
      "inProgress": 3,
      "fulfilled": 7
    },
    "assignmentBreakdown": {
      "invited": 4,
      "accepted": 8,
      "inProgress": 5,
      "reported": 2,
      "verified": 1,
      "closed": 0
    },
    "categoryBreakdown": {
      "Education": 8,
      "Community": 4,
      "Medical": 3
    },
    "topNeeds": [
      {
        "_id": "need_id",
        "title": "Community Teaching",
        "status": "Open",
        "applicantCount": 12
      }
    ]
  }
}
```

---

# Volunteer Endpoints

## Browse Needs

**Endpoint:** `GET /volunteer/needs`

**Protected (Volunteer only)**

**Query Parameters:**
- `page` (optional) - Page number
- `limit` (optional) - Items per page
- `category` (optional) - Filter by category
- `urgency` (optional) - Filter by urgency
- `search` (optional) - Search in title/description
- `radius` (optional) - Max distance in km (default: 50)

**Example:** `GET /volunteer/needs?category=Education&urgency=High&radius=50&page=1`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "_id": "need_id",
        "title": "Community Teaching",
        "description": "...",
        "category": "Education",
        "urgency": "High",
        "location": { "city": "New York", "address": "..." },
        "deadline": "2026-12-31",
        "matchScore": 85,
        "createdBy": { "organizationName": "My NGO" }
      }
    ],
    "pagination": { /* pagination info */ }
  }
}
```

## Get Need Detail

**Endpoint:** `GET /volunteer/needs/:id`

**Protected (Volunteer only)**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "need_id",
    "title": "Community Teaching Program",
    "description": "...",
    "category": "Education",
    "urgency": "High",
    "skillsRequired": ["Teaching", "Communication"],
    "location": { /* location data */ },
    "deadline": "2026-12-31",
    "applicants": 12,
    "userStatus": "Not Applied",
    "matchScore": 85,
    "createdBy": { "organizationName": "My NGO" }
  }
}
```

## Apply to Need

**Endpoint:** `POST /volunteer/needs/:id/apply`

**Protected (Volunteer only)**

**Response (201):**
```json
{
  "success": true,
  "message": "Applied successfully",
  "data": {
    "assignmentId": "assignment_id",
    "status": "Invited",
    "matchScore": 85
  }
}
```

## Decline Need

**Endpoint:** `POST /volunteer/needs/:id/decline`

**Protected (Volunteer only)**

**Response (200):**
```json
{
  "success": true,
  "message": "Need declined"
}
```

## Get My Tasks

**Endpoint:** `GET /volunteer/tasks`

**Protected (Volunteer only)**

**Query Parameters:**
- `page` (optional) - Page number
- `limit` (optional) - Items per page
- `status` (optional) - Filter by status

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "assignment_id",
      "needId": { "title": "Community Teaching", "urgency": "High" },
      "status": "In-Progress",
      "matchScore": 85,
      "deadline": "2026-12-31",
      "createdBy": { "organizationName": "My NGO" }
    }
  ]
}
```

## Get Task Detail

**Endpoint:** `GET /volunteer/tasks/:id`

**Protected (Volunteer only)**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "assignment_id",
    "needId": { /* full need details */ },
    "status": "In-Progress",
    "matchScore": 85,
    "inviteDate": "2026-08-15",
    "acceptanceDate": "2026-08-16",
    "report": null,
    "createdBy": { "organizationName": "My NGO", "email": "ngo@example.com" }
  }
}
```

## Update Task Status

**Endpoint:** `PUT /volunteer/tasks/:id/status`

**Protected (Volunteer only)**

**Request Body:**
```json
{
  "status": "Reported"
}
```

**Valid Status Transitions:**
- Invited → Accepted, Closed
- Accepted → In-Progress, Closed
- In-Progress → Reported, Closed
- Reported → In-Progress (if rejected by NGO)

**Response (200):**
```json
{
  "success": true,
  "message": "Status updated",
  "data": { /* updated assignment */ }
}
```

## Get Profile

**Endpoint:** `GET /volunteer/profile`

**Protected (Volunteer only)**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "fullName": "John Volunteer",
    "email": "john@example.com",
    "phone": "+1234567890",
    "bio": "Passionate about community service",
    "skills": ["Teaching", "Communication", "Leadership"],
    "availability": {
      "daysPerWeek": 3,
      "hoursPerDay": 4,
      "startDate": "2026-09-01",
      "endDate": "2026-12-31"
    },
    "location": { "address": "...", "city": "New York" },
    "preferences": {
      "categories": ["Education", "Community"],
      "urgencyLevels": ["High", "Critical"],
      "maxDistance": 50
    },
    "statistics": {
      "tasksCompleted": 8,
      "totalHours": 120,
      "organizations": 4,
      "rating": 4.8
    }
  }
}
```

## Update Profile

**Endpoint:** `PUT /volunteer/profile`

**Protected (Volunteer only)**

**Request Body:** (All fields optional)
```json
{
  "fullName": "John Volunteer",
  "phone": "+1234567890",
  "bio": "Updated bio",
  "skills": ["Teaching", "Communication"],
  "availability": {
    "daysPerWeek": 3,
    "hoursPerDay": 4,
    "startDate": "2026-09-01",
    "endDate": "2026-12-31"
  },
  "location": {
    "address": "123 Main St",
    "city": "New York"
  },
  "preferences": {
    "categories": ["Education"],
    "urgencyLevels": ["High"],
    "maxDistance": 50
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Profile updated",
  "data": { /* updated profile */ }
}
```

## Get Notifications

**Endpoint:** `GET /volunteer/notifications`

**Protected**

**Query Parameters:**
- `page` (optional) - Page number
- `limit` (optional) - Items per page

**Response (200):**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "_id": "notification_id",
        "type": "assignment",
        "title": "New Assignment",
        "message": "You've been invited to join a community teaching program",
        "read": false,
        "createdAt": "2026-08-21T10:00:00Z"
      }
    ],
    "unreadCount": 3
  }
}
```

## Mark Notification as Read

**Endpoint:** `PUT /volunteer/notifications/:id/read`

**Protected**

**Response (200):**
```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

## Mark All as Read

**Endpoint:** `PUT /volunteer/notifications/mark-all-read`

**Protected**

**Response (200):**
```json
{
  "success": true,
  "message": "All notifications marked as read"
}
```

---

# Document Endpoints

## Upload Document

**Endpoint:** `POST /documents/upload`

**Protected**

**Request Format:** multipart/form-data

**Fields:**
- `file` (required) - Document file (max 50MB)
- `documentType` (optional) - Type (survey, report, certificate, proposal, photo, other)
- `description` (optional) - Document description
- `tags` (optional) - Comma-separated tags

**Response (201):**
```json
{
  "success": true,
  "message": "Document uploaded successfully",
  "data": {
    "_id": "document_id",
    "fileName": "doc-123456-survey.pdf",
    "originalName": "survey.pdf",
    "fileSize": 1024000,
    "documentType": "survey",
    "description": "Community survey data",
    "tags": ["community", "survey"],
    "createdAt": "2026-08-21T10:00:00Z"
  }
}
```

## Get Documents

**Endpoint:** `GET /documents`

**Protected**

**Query Parameters:**
- `page` (optional) - Page number
- `limit` (optional) - Items per page
- `documentType` (optional) - Filter by type
- `sortBy` (optional) - Sort field

**Response (200):**
```json
{
  "success": true,
  "data": {
    "documents": [ /* array of documents */ ],
    "pagination": { /* pagination info */ }
  }
}
```

## Get Document Detail

**Endpoint:** `GET /documents/:id`

**Protected**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "document_id",
    "fileName": "doc-123456-survey.pdf",
    "originalName": "survey.pdf",
    "fileSize": 1024000,
    "documentType": "survey",
    "description": "...",
    "tags": ["community", "survey"],
    "isPublic": false,
    "downloadCount": 5,
    "createdAt": "2026-08-21T10:00:00Z"
  }
}
```

## Update Document

**Endpoint:** `PUT /documents/:id`

**Protected**

**Request Body:**
```json
{
  "description": "Updated description",
  "documentType": "report",
  "tags": ["report", "2026"],
  "isPublic": true
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Document updated",
  "data": { /* updated document */ }
}
```

## Delete Document

**Endpoint:** `DELETE /documents/:id`

**Protected**

**Response (200):**
```json
{
  "success": true,
  "message": "Document deleted successfully"
}
```

## Download Document

**Endpoint:** `GET /documents/:id/download`

**Protected**

**Response:** Binary file with appropriate content-type

---

# AI Endpoints

## Parse Text

**Endpoint:** `POST /ai/parse-text`

**Public**

**Request Body:**
```json
{
  "text": "We need volunteers to teach English to children in the community center. Volunteers should have teaching experience and good communication skills. We need at least 5 volunteers for 3 months starting from September 2026."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "extractedText": "...",
    "analysis": "..."
  }
}
```

## Autofill Need

**Endpoint:** `POST /ai/autofill-need`

**Public**

**Request Body:**
```json
{
  "text": "Survey/report text to parse for need extraction"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "title": "Community Teaching Program",
    "description": "Extracted description from text",
    "category": "Education",
    "urgency": "High",
    "skillsRequired": ["Teaching", "Communication"],
    "suggestedLocation": "Extracted location",
    "estimatedDuration": "3 months"
  }
}
```

## Match Volunteers

**Endpoint:** `POST /ai/match-volunteers/:needId`

**Protected (NGO only)**

**Request Body:**
```json
{
  "topN": 10
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "matches": [
      {
        "volunteerId": "volunteer_id",
        "volunteerName": "John Volunteer",
        "matchScore": 85,
        "reasoning": "Excellent match due to teaching skills and availability",
        "skillOverlap": ["Teaching", "Communication"],
        "proximityScore": 0.8,
        "availabilityScore": 0.9
      }
    ]
  }
}
```

---

# Error Handling

Common error responses:

### Validation Error (400)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": "Invalid email format",
    "password": "Password must be at least 8 characters"
  }
}
```

### Authentication Error (401)
```json
{
  "success": false,
  "message": "Invalid credentials or token expired"
}
```

### Authorization Error (403)
```json
{
  "success": false,
  "message": "You don't have permission to access this resource"
}
```

### Not Found Error (404)
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### Server Error (500)
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

**Last Updated:** August 2026
**API Version:** 1.0.0
