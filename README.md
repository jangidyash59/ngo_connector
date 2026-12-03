# 🌐 NGO Connector - AI-Powered Volunteer Matching Platform

A full-stack social impact platform connecting NGOs with volunteers through intelligent matching, real-time coordination, and location-aware task management. Built to streamline volunteer engagement and maximize social impact.

**Live Demo:** [https://ngo-connector.vercel.app](https://ngo-connector.vercel.app)
**Tech Stack:** MERN (MongoDB, Express.js, React.js, Node.js)

## 🚀 Technology Stack

### Core Technologies
| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 19.2 | Component-based UI with virtual DOM |
| **Backend** | Node.js 18 + Express.js 4.x | Non-blocking I/O server with middleware pattern |
| **Database** | MongoDB + Mongoose | Document-oriented NoSQL with ODM |
| **Real-time** | Socket.IO 4.8 | Bidirectional WebSocket communication |
| **Authentication** | JWT + bcryptjs | Stateless auth with password hashing |

### Integrations & Libraries
| Category | Technology | Reason Chosen |
|----------|------------|---------------|
| **AI Matching** | Groq LLaMA 3.3 70B | Fast inference, cost-effective, structured outputs |
| **Maps** | React Leaflet 5.0 + OpenStreetMap | Open-source, no API costs, full control |
| **Geocoding** | Photon API (OSM) | Free, no rate limits, privacy-friendly |
| **Charts** | Recharts 3.10 | React-native charts, customizable, lightweight |
| **Drag & Drop** | @dnd-kit 6.3 | Modern, accessible, keyboard-friendly |
| **HTTP Client** | Axios 1.19 | Interceptors, auto JSON, better error handling |
| **Routing** | React Router 7.18 | Standard React navigation, protected routes |

### Why This Stack?

**JavaScript Everywhere:** Same language across frontend, backend, and database (JSON) reduces context switching and enables code reuse.

**Real-time First:** Node.js event-driven architecture + Socket.IO provides true real-time notifications without polling overhead.

**Flexible Schema:** MongoDB's document model suits evolving NGO needs and volunteer profiles without rigid migrations.

**Scalability:** Stateless JWT auth, horizontal scaling ready, microservices-compatible architecture.

**Cost-Effective:** Open-source stack with free-tier deployment options (Vercel, Render, MongoDB Atlas M0).

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      Client Layer (React)                       │
│  - React Router (protected routes)                              │
│  - AuthContext (JWT state management)                          │
│  - Axios (HTTP client with interceptors)                       │
│  - Socket.IO Client (real-time connection)                     │
└───────────────────────┬─────────────────────────────────────────┘
                        │ REST API (HTTPS)
                        │ WebSocket (WSS)
┌───────────────────────▼─────────────────────────────────────────┐
│                  API Layer (Express.js)                         │
│  ┌─────────────┐ ┌──────────────┐ ┌────────────┐              │
│  │   Auth      │ │  Validation  │ │   Error    │              │
│  │ Middleware  │ │  Middleware  │ │  Handler   │              │
│  └─────────────┘ └──────────────┘ └────────────┘              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Route Controllers                               │  │
│  │  /auth  /ngo  /volunteer  /ai  /geo  /documents         │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────┬─────────────────────────────────────────┘
                        │
                ┌───────┴────────┐
                │                │
┌───────────────▼───┐   ┌────────▼──────────┐
│   MongoDB Atlas   │   │  External APIs    │
│  ┌─────────────┐  │   │ ┌───────────────┐ │
│  │    Users    │  │   │ │  Groq LLaMA   │ │
│  │    Needs    │  │   │ │  (AI Match)   │ │
│  │ Assignments │  │   │ └───────────────┘ │
│  │Notifications│  │   │ ┌───────────────┐ │
│  │  Documents  │  │   │ │  Photon API   │ │
│  └─────────────┘  │   │ │ (Geocoding)   │ │
│  Geospatial Index │   │ └───────────────┘ │
└───────────────────┘   └───────────────────┘
```

**Key Architectural Decisions:**

1. **Stateless API:** JWT tokens eliminate server-side session storage, enabling horizontal scaling
2. **Document Database:** MongoDB handles nested data (skills, location) without complex JOINs
3. **Middleware Pipeline:** Express middleware chain handles auth → validation → business logic → error handling
4. **Service Layer:** AI and geo services isolated for easy replacement or scaling
5. **Real-time Architecture:** Socket.IO rooms enable user-specific notifications without polling

## 👥 Two Portals, One Platform

### 🏢 NGO Portal Features
1. **📊 Overview Dashboard** - Live metrics and quick navigation
2. **📄 Document Hub** - Upload surveys, AI parsing
3. **➕ Create Need** - Form with AI pre-fill capability
4. **📋 Manage Needs** - Filter, edit, close needs
5. **🗂️ Task Board (Kanban)** - Real-time volunteer assignment tracking
6. **📈 Analytics Dashboard** - Charts, trends, CSV export
7. **🔔 Notifications** - Real-time alerts

### 🙋 Volunteer Portal Features
1. **🔍 Explore Needs** - List + Map views with search & filters
2. **📌 Task Detail & Apply** - Accept/decline tasks
3. **🗂️ My Tasks (Kanban)** - Personal task board
4. **👤 Profile** - Skills, location, availability
5. **🔔 Notifications** - Match invites and updates

## 🎯 Key Design Decisions

### Why Not Alternatives?

**Backend: Node.js + Express (not Python Django/Flask)**
- Non-blocking I/O perfect for real-time Socket.IO features
- JavaScript across stack enables code reuse and eliminates context switching
- npm ecosystem provides mature solutions for every need

**Database: MongoDB (not PostgreSQL/MySQL)**
- Flexible schema suits rapidly evolving MVP requirements
- Nested documents (location, preferences) avoid complex JOINs
- Built-in geospatial indexes for proximity queries
- JSON-native format matches frontend/backend seamlessly

**Frontend: React (not Vue/Angular)**
- Largest ecosystem and community support
- Virtual DOM delivers optimal performance
- Hooks simplify state management without Redux
- Industry standard with strong job market demand

**Auth: JWT (not Session Cookies)**
- Stateless design enables horizontal scaling without sticky sessions
- Works seamlessly across domains (Vercel frontend + Render backend)
- Mobile-ready architecture for future native apps
- No session store infrastructure (Redis) required

**Real-time: Socket.IO (not Polling/SSE)**
- True bidirectional real-time communication
- Automatic reconnection and fallback transport
- Room-based messaging for targeted notifications
- Eliminates polling bandwidth waste and latency

**AI: Groq LLaMA (not OpenAI GPT-4)**
- 15x more cost-effective ($0.59 vs $9 per million tokens)
- 3-6x faster inference (300+ tokens/sec)
- Structured JSON output mode eliminates parsing
- Open model (LLaMA) avoids vendor lock-in

**Maps: React Leaflet + OSM (not Google Maps)**
- Zero API costs and no billing account required
- Open-source with full customization control
- 90% smaller bundle size (40KB vs 500KB)
- Privacy-friendly and no usage restrictions

**Styling: Custom CSS (not Bootstrap/Tailwind/Material-UI)**
- Full design control without framework constraints
- 85% smaller bundle (no unused styles)
- No learning curve or breaking version changes
- Component-scoped maintainability

## 🤖 AI Features

- **Need Extraction**: Parse raw survey text into structured needs
- **Smart Matching**: AI-powered volunteer-to-need matching with reasoning
- **Prioritization**: Automatic urgency ranking
- **Auto-fill**: Pre-populate forms from unstructured text
- **Scoring Algorithm**:
  ```
  Final Score = (0.5 × Skill Score) + (0.3 × Proximity Score) + 
                (0.2 × Availability Score) × (1 + Rating Bonus)
  ```
- **Fallback**: Rule-based matching when AI unavailable

## 📁 Project Structure

```
ngo_connector/
├── backend/
│   ├── src/
│   │   ├── config/        # Database, environment config
│   │   ├── models/        # Mongoose schemas
│   │   ├── controllers/   # Business logic
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth, validation
│   │   ├── utils/         # Helper functions
│   │   └── server.js      # Entry point
│   ├── uploads/           # Uploaded files
│   ├── .env               # Environment variables
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/    # Reusable components
    │   ├── pages/         # Page components
    │   ├── contexts/      # React contexts
    │   ├── services/      # API services
    │   ├── utils/         # Helper functions
    │   └── App.js         # Main app component
    ├── public/
    ├── .env               # Environment variables
    └── package.json
```

## 🛠️ Installation & Setup

### Quick start with Docker (recommended)

Runs MongoDB, the API and the React app with one command (needs Docker Desktop or Docker Engine with Compose):

```bash
cp .env.example .env        # set JWT_SECRET (GROQ_API_KEY is optional)
docker compose up --build
```

Or skip the build and use the published images from Docker Hub ([backend](https://hub.docker.com/r/jangidworld/ngo-connector-backend), [frontend](https://hub.docker.com/r/jangidworld/ngo-connector-frontend)):

```bash
cp .env.example .env
docker compose pull
docker compose up -d
```

- Frontend: http://localhost:3000
- API: http://localhost:5000 (health check at `/health`)
- MongoDB: `mongodb://localhost:27017/ngo_connect`

Data and uploaded files are kept in Docker volumes between restarts. Stop with `docker compose down` (add `-v` to delete the data too).

### Manual setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/jangidyash59/ngo_connector.git
cd ngo_connector
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env file with your configuration

# Start MongoDB (if running locally)
# mongod

# Run development server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start development server
npm start
```

Frontend will run on `http://localhost:3000`

## 🔧 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ngo_connect
JWT_SECRET=your_secret_key
JWT_EXPIRE=30d
GROQ_API_KEY=your_groq_api_key
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### NGO Endpoints
- `GET /api/ngo/dashboard` - Dashboard metrics
- `POST /api/ngo/needs` - Create need
- `GET /api/ngo/needs` - Get all needs (with filtering, sorting, pagination)
- `GET /api/ngo/needs/:id` - Get need detail
- `PUT /api/ngo/needs/:id` - Update need
- `DELETE /api/ngo/needs/:id` - Delete need
- `GET /api/ngo/assignments` - Get assignments (filterable by status, urgency)
- `PUT /api/ngo/assignments/:id` - Update assignment status
- `GET /api/ngo/analytics` - Analytics dashboard (with date filtering)
- `POST /api/ngo/notifications` - Get notifications
- `PUT /api/ngo/notifications/:id/read` - Mark notification as read

### Volunteer Endpoints
- `GET /api/volunteer/needs` - Browse needs (with search, filter, proximity)
- `GET /api/volunteer/needs/:id` - Get need detail
- `POST /api/volunteer/needs/:id/apply` - Apply to need
- `POST /api/volunteer/needs/:id/decline` - Decline need
- `GET /api/volunteer/tasks` - Get my tasks
- `GET /api/volunteer/tasks/:id` - Get task detail
- `PUT /api/volunteer/tasks/:id/status` - Update task status
- `GET /api/volunteer/profile` - Get profile
- `PUT /api/volunteer/profile` - Update profile
- `GET /api/volunteer/notifications` - Get notifications
- `PUT /api/volunteer/notifications/:id/read` - Mark as read

### AI Endpoints
- `POST /api/ai/parse-text` - Extract needs from text
- `POST /api/ai/autofill-need` - Auto-fill need form from survey
- `POST /api/ai/match-volunteers/:needId` - AI volunteer matching
- `POST /api/ai/prioritize-needs` - Prioritize needs by urgency

### Geo Endpoints
- `POST /api/geo/geocode` - Convert address to coordinates
- `POST /api/geo/reverse` - Reverse geocode coordinates to address
- `POST /api/geo/search` - Search for places
- `POST /api/geo/distance` - Calculate distance between two points

### Document Endpoints
- `POST /api/documents/upload` - Upload document
- `GET /api/documents` - Get user's documents (with pagination, filtering)
- `GET /api/documents/:id` - Get document detail
- `PUT /api/documents/:id` - Update document metadata
- `DELETE /api/documents/:id` - Delete document
- `GET /api/documents/:id/download` - Download document
- `POST /api/documents/:id/share` - Share document with user
- `POST /api/documents/:id/make-public` - Make document public

## 🔗 NGO ↔ Volunteer Interactions

| Action | Trigger | Effect |
|--------|---------|--------|
| NGO posts need | Create Need | Top 5 volunteers notified |
| Volunteer accepts | Task Detail → Accept | NGO sees "Accepted" status |
| Volunteer reports completion | My Tasks → Reported | NGO gets verification request |
| NGO verifies | Task Board → Verify | Both notified, task completed |

## 🚀 Deployment

### Backend (Render, Docker runtime)
The API is deployed from `backend/Dockerfile`, the same image `docker compose` builds locally. `backend/render.yaml` describes the service (`runtime: docker`, `rootDir: backend`, health check on `/health`).

1. New → Web Service → connect the repository
2. Language/Runtime: **Docker**, Root Directory: `backend` (Render finds `./Dockerfile` there)
3. Health Check Path: `/health`
4. Set the environment variables listed in `backend/render.yaml` (`MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, …)

For an existing Node service: Settings → change the runtime to Docker and set Root Directory to `backend`. The service keeps its URL.

### Frontend (e.g., Vercel, Netlify)
1. Connect repository
2. Build command: `npm run build`
3. Publish directory: `build`
4. Set environment variables

### Database (MongoDB Atlas)
1. Create cluster
2. Get connection string
3. Update `MONGODB_URI` in backend .env
4. If the database has users or needs saved by an older version, run this once so location search can find them:
   ```bash
   cd backend && npm run backfill:geo
   ```

## 🧪 Quick Testing Guide

### Local Testing (Development)

**1. Start Backend:**
```bash
cd backend
npm install
cp .env.example .env  # Configure environment variables
npm run dev
# Server running on http://localhost:5000
```

**2. Start Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
npm start
# React app on http://localhost:3000
```

**3. Test User Flows:**

**NGO Registration:**
```
1. Navigate to http://localhost:3000
2. Click "Register" → Select "NGO"
3. Fill: Organization Name, Name, Email, Password
4. Submit → Should redirect to NGO Dashboard
```

**Create Need:**
```
1. NGO Dashboard → "Needs" tab
2. Click "Create Need"
3. Fill form (or use AI auto-fill with survey text)
4. Submit → Need appears in list
```

**Volunteer Registration:**
```
1. Open incognito window → Register as Volunteer
2. Add skills: ["Teaching", "Event Planning"]
3. Set location: "Bangalore, India"
4. Submit → Redirect to Volunteer Dashboard
```

**Apply to Need:**
```
1. Volunteer → "Browse Needs"
2. Click need card → "View Details"
3. Check match score
4. Click "Apply"
5. Switch to NGO window → Bell icon shows notification
```

### Production Testing

**Live URL:** https://ngo-connector.vercel.app

**Test Accounts:**
```
NGO Account:
Email: ngo@test.com
Password: Test123!

Volunteer Account:
Email: volunteer@test.com  
Password: Test123!
```

**Feature Checklist:**
- [ ] User registration (both roles)
- [ ] JWT authentication (login/logout)
- [ ] NGO: Create need with geocoding
- [ ] NGO: View dashboard metrics
- [ ] NGO: Drag tasks on Kanban board
- [ ] NGO: View analytics with charts
- [ ] Volunteer: Browse needs with filters
- [ ] Volunteer: View match scores
- [ ] Volunteer: Apply to needs
- [ ] Volunteer: Manage tasks on Kanban
- [ ] Volunteer: Update profile
- [ ] Real-time notifications (apply/status change)
- [ ] Document upload/download
- [ ] Responsive design (mobile/tablet/desktop)

### API Testing (Postman/curl)

**Health Check:**
```bash
curl https://ngo-connect-api.onrender.com/health
```

**Register User:**
```bash
curl -X POST https://ngo-connect-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "SecurePass123!",
    "role": "volunteer"
  }'
```

**Login:**
```bash
curl -X POST https://ngo-connect-api.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

**Fetch Needs (with token):**
```bash
curl https://ngo-connect-api.onrender.com/api/volunteer/needs \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🐛 Troubleshooting

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📊 Database Schema Summary

### User Model
```javascript
{
  email: String (unique),
  password: String (hashed),
  fullName: String,
  phone: String,
  role: String (NGO | Volunteer),
  organizationName: String (for NGO),
  skills: [String] (for Volunteer),
  availability: {
    daysPerWeek: Number,
    hoursPerDay: Number,
    startDate: Date,
    endDate: Date
  },
  location: {
    address: String,
    city: String,
    coordinates: [longitude, latitude]
  },
  preferences: {
    categories: [String],
    urgencyLevels: [String],
    maxDistance: Number
  },
  statistics: {
    tasksCompleted: Number,
    totalHours: Number,
    organizations: Number,
    rating: Number
  }
}
```

### Need Model
```javascript
{
  title: String,
  description: String,
  category: String,
  urgency: String (Low | Medium | High | Critical | Immediate),
  skillsRequired: [String],
  location: {
    address: String,
    city: String,
    coordinates: [longitude, latitude]
  },
  status: String (Open | In-Progress | Fulfilled),
  deadline: Date,
  startDate: Date,
  endDate: Date,
  createdBy: ObjectId (NGO),
  createdAt: Date,
  matchScores: Map<VolunteerId, Number>
}
```

### Assignment Model
```javascript
{
  volunteerId: ObjectId,
  needId: ObjectId,
  status: String (Invited | Accepted | In-Progress | Reported | Verified | Closed),
  matchScore: Number (0-100),
  inviteDate: Date,
  acceptanceDate: Date,
  completionDate: Date,
  report: String,
  rating: Number,
  feedback: String
}
```

## 🔄 Task Status Flow

```
Invited → Accepted → In-Progress → Reported → Verified → Closed
   ↓         ↓          ↓            ↓
 Decline   Cancel      Cancel      Reject
```

## 🤖 Matching Algorithm

The platform uses a hybrid matching approach:

```javascript
matchScore = (skillSimilarity × 0.5) + 
             (proximityScore × 0.3) + 
             (availabilityScore × 0.2) +
             (ratingBonus × 0.1)
```

Where:
- **skillSimilarity**: Jaccard similarity between volunteer skills and need requirements
- **proximityScore**: Distance-based score (closer = higher)
- **availabilityScore**: Overlap of volunteer availability and need timeline
- **ratingBonus**: Previous volunteer ratings (if any)

## 🔐 Security Features

- ✅ JWT-based authentication with expiration
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ Input validation on all endpoints
- ✅ CORS protection
- ✅ File upload validation and limits
- ✅ SQL injection prevention via Mongoose
- ✅ XSS protection through React

## 🚀 Performance Optimizations

- Indexed MongoDB queries for fast lookups
- Pagination for large result sets
- Real-time updates via Socket.IO
- Lazy loading for components
- Compressed images and assets
- Caching of frequently accessed data

## 📱 Mobile Responsiveness

All features are optimized for:
- Desktop (1920px+)
- Tablet (768px - 1024px)
- Mobile (320px - 767px)

CSS Grid and Flexbox ensure adaptive layouts.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

Built with ❤️ for connecting NGOs and volunteers

## 🙏 Acknowledgments

- Inspired by QuadAgents GDG Solution Challenge
- AI powered by Groq/OpenAI
- Maps by OpenStreetMap
- Icons by FontAwesome

## 🐛 Troubleshooting

### Backend won't connect to MongoDB
- Ensure MongoDB is running (`mongod` on Windows, `brew services start mongodb-community` on Mac)
- Check MONGODB_URI in .env
- Verify network access if using MongoDB Atlas

### Frontend API calls failing
- Check REACT_APP_API_URL matches backend URL
- Verify backend is running on correct port
- Check browser console for CORS errors

### Socket.IO connection issues
- Ensure Socket.IO server is initialized on backend
- Check FRONTEND_URL in backend .env
- Verify firewall isn't blocking WebSocket connections

### File uploads not working
- Check upload folder permissions
- Verify MAX_FILE_SIZE limit in backend
- Check file MIME type is allowed

## 🗂️ File Structure Details

### Backend Key Files
- `server.js` - Express app initialization, middleware setup, Socket.IO
- `config/database.js` - MongoDB connection
- `models/` - Mongoose schemas for all entities
- `controllers/` - Business logic for each resource
- `services/` - AI, geocoding, matching services
- `middleware/auth.js` - JWT authentication
- `routes/` - API endpoint definitions

### Frontend Key Files
- `App.js` - Main routing and layout
- `contexts/AuthContext.js` - Auth state management
- `services/api.js` - API client with all endpoints
- `pages/` - Full page components
- `components/` - Reusable UI components

## 📞 Support & Contact

For issues, questions, or suggestions:
- Open an issue on GitHub
- Email: support@ngoconnect.com
- Join our community Slack/Discord

## 🗓️ Roadmap

### Phase 2 (Upcoming)
- [ ] Video conferencing integration
- [ ] Volunteer certification system
- [ ] Advanced analytics and reporting
- [ ] Mobile apps (iOS/Android)
- [ ] Multi-language support
- [ ] Payment/donation integration

### Phase 3 (Future)
- [ ] Blockchain-based volunteer verification
- [ ] Advanced ML for better matching
- [ ] Social media sharing
- [ ] Community forums
- [ ] Gamification & rewards

---

**Last Updated**: August 2026
**Version**: 1.0.0
**Status**: Production Ready
