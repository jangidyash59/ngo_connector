# 🌐 NGO Connect - AI-Powered Volunteer Matching Platform

NGO Connect bridges the gap between NGOs and volunteers using AI-powered matching, real-time task management, and location-aware coordination — all in one platform.

**Built with MERN Stack** (MongoDB, Express.js, React, Node.js)

## 🚀 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React.js |
| Backend | Node.js + Express.js |
| Database | MongoDB |
| Real-time | Socket.IO |
| AI | Groq API (LLaMA) / OpenAI |
| Maps | Leaflet + OpenStreetMap |
| Geocoding | Photon API |
| Authentication | JWT + bcrypt |

## 🏗️ Architecture Overview

```
React Frontend (Port 3000)
    │
    ├── JWT Authentication
    ├── Socket.IO (Real-time)
    │
    └── Express Backend (Port 5000)
            ├── /api/auth         → Login / Register
            ├── /api/ngo          → NGO operations
            ├── /api/volunteer    → Volunteer operations
            ├── /api/ai           → AI matching & parsing
            └── /api/geo          → Geocoding services
                    │
                    └── MongoDB Database
```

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

## 🤖 AI Features

- **Need Extraction**: Parse raw survey text into structured needs
- **Smart Matching**: AI-powered volunteer-to-need matching
- **Prioritization**: Automatic urgency ranking
- **Scoring Algorithm**:
  ```
  Final Score = (0.5 × Skill Score) + (0.3 × Proximity Score) + 
                (0.2 × Availability Score) × (1 + Rating Bonus)
  ```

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
- `GET /api/ngo/needs` - Get all needs
- `PUT /api/ngo/needs/:id` - Update need
- `DELETE /api/ngo/needs/:id` - Delete need
- `GET /api/ngo/assignments` - Get assignments
- `POST /api/ngo/documents` - Upload document

### Volunteer Endpoints
- `GET /api/volunteer/needs` - Browse needs
- `POST /api/volunteer/apply/:needId` - Apply to need
- `GET /api/volunteer/tasks` - Get my tasks
- `PUT /api/volunteer/profile` - Update profile
- `POST /api/volunteer/task/:id/status` - Update task status

### AI Endpoints
- `POST /api/ai/parse-text` - Extract needs from text
- `POST /api/ai/match-volunteers` - AI volunteer matching
- `POST /api/ai/prioritize-needs` - Prioritize needs

### Geo Endpoints
- `POST /api/geo/geocode` - Convert address to coordinates

## 🔗 NGO ↔ Volunteer Interactions

| Action | Trigger | Effect |
|--------|---------|--------|
| NGO posts need | Create Need | Top 5 volunteers notified |
| Volunteer accepts | Task Detail → Accept | NGO sees "Accepted" status |
| Volunteer reports completion | My Tasks → Reported | NGO gets verification request |
| NGO verifies | Task Board → Verify | Both notified, task completed |

## 🚀 Deployment

### Backend (e.g., Render, Heroku)
1. Create new web service
2. Connect repository
3. Set environment variables
4. Build command: `npm install`
5. Start command: `npm start`

### Frontend (e.g., Vercel, Netlify)
1. Connect repository
2. Build command: `npm run build`
3. Publish directory: `build`
4. Set environment variables

### Database (MongoDB Atlas)
1. Create cluster
2. Get connection string
3. Update `MONGODB_URI` in backend .env

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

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

---

**Need help?** Open an issue or contact the maintainers.
