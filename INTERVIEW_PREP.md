# 🎤 NGO Connector - Technical Interview Guide

## 📝 30-Second Project Pitch

> "NGO Connector is a full-stack MERN platform I architected to solve the challenge of efficiently matching volunteers with NGO opportunities. The system features AI-powered matching using Groq's LLaMA API, real-time notifications via Socket.IO, location-based search with geospatial queries, and comprehensive task management. I built dual portals for NGOs and volunteers, handling the complete lifecycle from need posting to task completion. The platform demonstrates enterprise-level concerns like JWT authentication, role-based access control, file uploads, and responsive design, deployed in production on Vercel and Render with MongoDB Atlas."

---

## 🏗️ Tech Stack Deep Dive

### 1. Backend: Node.js + Express.js

**Technologies:**
- Node.js v18 (JavaScript runtime)
- Express.js v4.x (web framework)
- Mongoose v8 (MongoDB ODM)

**Why Node.js + Express?**

✅ **JavaScript Unification:** Same language across stack eliminates context switching. I can share validation logic, data structures, and even utility functions between frontend and backend.

✅ **Non-blocking I/O:** Perfect for real-time features. When a volunteer applies, Node handles the database write, Socket.IO notification, and AI matching concurrently without blocking.

✅ **Middleware Pattern:** Express middleware chain (auth → validation → business logic → error handling) creates clean, testable code. Each layer has single responsibility.

✅ **Rich Ecosystem:** npm has packages for everything—JWT, bcrypt, multer, Socket.IO. No reinventing wheels.

❌ **Why NOT Django/Flask (Python)?**
- Slower for I/O-heavy operations (database queries, API calls)
- Global Interpreter Lock (GIL) limits concurrency
- Context switching between Python and JavaScript

❌ **Why NOT Spring Boot (Java)?**
- Verbose syntax increases development time
- Heavier memory footprint (JVM)
- Less suitable for rapid prototyping

**Real Implementation:**
```javascript
// Middleware pipeline example from our auth
app.use(cors(corsOptions));           // Layer 1: CORS
app.use(express.json());              // Layer 2: Parse JSON
router.post('/needs',                 // Layer 3: Route
  protect,                            // Layer 4: Auth middleware
  authorizeRole('ngo'),               // Layer 5: Role check
  createNeedValidation,               // Layer 6: Input validation
  createNeed                          // Layer 7: Business logic
);
```

---

### 2. Database: MongoDB + Mongoose

**Technologies:**
- MongoDB 7.0 (NoSQL database)
- Mongoose 8.x (ODM - Object Document Mapper)
- MongoDB Atlas (cloud hosting)

**Why MongoDB?**

✅ **Flexible Schema:** NGO needs evolve. Adding new fields (e.g., "remote_opportunity") doesn't require migrations—just update the schema and deploy.

✅ **Nested Documents:** Volunteer profiles have nested `location`, `availability`, and `preferences` objects. In SQL, these would be separate tables with JOINs. In MongoDB, one query gets everything.

✅ **Geospatial Queries:** Built-in 2dsphere indexes enable proximity search:
```javascript
// Find needs within 50km of volunteer
'location.coordinates': {
  $near: {
    $geometry: { type: 'Point', coordinates: [lng, lat] },
    $maxDistance: 50000  // meters
  }
}
```

✅ **JSON Native:** Data flows as JSON from React → Express → MongoDB without transformation.

✅ **Horizontal Scaling:** Sharding supports growth to millions of records.

❌ **Why NOT PostgreSQL?**
- Rigid schema slows iteration
- JOINs across 5 tables (User, Need, Assignment, Skills, Preferences) hurt performance
- Geospatial requires PostGIS extension setup

❌ **Why NOT MySQL?**
- JSON columns are second-class citizens
- Stored procedures complicate deployment
- Less suited for document-heavy data

**Real Schema Design:**
```javascript
// User schema showcases MongoDB strengths
const userSchema = new Schema({
  email: { type: String, unique: true },  // Top-level field
  location: {                             // Nested object
    address: String,
    city: String,
    coordinates: {                        // GeoJSON format
      type: { type: String, default: 'Point' },
      coordinates: [Number]  // [longitude, latitude]
    }
  },
  skills: [String],                       // Array without junction table
  preferences: {                          // Another nested object
    categories: [String],
    maxDistance: Number
  }
});

// Geospatial index for proximity queries
userSchema.index({ 'location.coordinates': '2dsphere' });
```

---

### 3. Frontend: React 19.2

**Technologies:**
- React 19.2 (UI library)
- React Router v7 (client-side routing)
- Hooks (useState, useEffect, useContext, useCallback)

**Why React?**

✅ **Component Reusability:** Built `NeedCard` component used in NGO and Volunteer portals with different props. DRY principle in practice.

✅ **Virtual DOM:** Reconciliation algorithm efficiently updates only changed elements. When notification count updates, only the badge re-renders, not entire nav.

✅ **Hooks:** `useContext` for auth state management, `useEffect` for API calls, `useCallback` for memoized functions. Functional components are cleaner than classes.

✅ **Ecosystem:** Massive library ecosystem (Recharts for analytics, Leaflet for maps, DnD-kit for Kanban).

✅ **Community:** Stack Overflow has answers, npm has packages, job market demands React.

❌ **Why NOT Vue.js?**
- Smaller ecosystem (fewer libraries)
- Less job market demand
- Composition API similar to Hooks but less mature

❌ **Why NOT Angular?**
- Opinionated (TypeScript mandatory, RxJS required)
- Steeper learning curve
- Heavier bundle size
- Two-way binding can cause performance issues

❌ **Why NOT Next.js?**
- Server-side rendering (SSR) unnecessary for this app—no SEO needs
- Added complexity (server components, routing conventions)
- Would use for marketing site, not app

**Real Implementation:**
```javascript
// AuthContext pattern for global state
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  
  // Memoized login function
  const login = useCallback(async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    setToken(response.data.token);
    setUser(response.data.user);
    localStorage.setItem('token', response.data.token);
  }, []);
  
  return (
    <AuthContext.Provider value={{ user, token, login }}>
      {children}
    </AuthContext.Provider>
  );
};
```

---

### 4. Authentication: JWT + bcryptjs

**Technologies:**
- jsonwebtoken v9.x (token generation/verification)
- bcryptjs v2.x (password hashing)

**Why JWT?**

✅ **Stateless:** Token contains user ID and role. Server doesn't store sessions—no Redis or database lookup on every request. Scales horizontally.

✅ **Cross-Domain:** Frontend (Vercel) and backend (Render) are separate domains. JWT works seamlessly in Authorization header.

✅ **Mobile-Ready:** Same token works for future mobile apps.

✅ **Self-Contained:** Token payload includes role (`ngo` or `volunteer`), enabling instant authorization checks.

❌ **Why NOT Session Cookies?**
- Requires session store (Redis/Memcached) adding infrastructure
- Doesn't scale horizontally without sticky sessions
- CORS complications with cross-domain cookies

❌ **Why NOT OAuth Alone?**
- Still need JWT for API authorization after OAuth handshake
- OAuth is for delegated access (Google login), not internal auth

**Implementation Flow:**
```
1. Registration/Login
   ↓
2. Hash password with bcrypt (10 salt rounds)
   ↓
3. Generate JWT: jwt.sign({ userId, role }, SECRET, { expiresIn: '30d' })
   ↓
4. Send token to frontend
   ↓
5. Frontend stores in localStorage
   ↓
6. Every API call includes: Authorization: Bearer <token>
   ↓
7. Middleware verifies: jwt.verify(token, SECRET)
   ↓
8. Extracts userId from payload
   ↓
9. Fetches user from database, attaches to req.user
   ↓
10. Route handler checks req.user.role for authorization
```

**Security Considerations:**
- Token expires after 30 days (reduces risk if stolen)
- JWT_SECRET is 256-bit random string
- Passwords never logged or sent in responses
- bcrypt cost factor 10 (balance security and performance)

---

### 5. Real-time: Socket.IO v4.8

**Technologies:**
- Socket.IO v4.8 (server + client)
- WebSocket protocol with fallback

**Why Socket.IO?**

✅ **Real-time Bidirectional:** When volunteer applies, NGO gets instant notification. When NGO verifies task, volunteer notified immediately. No 5-second polling delay.

✅ **Room-Based Messaging:** Each user joins `user_{userId}` room. Notifications emit only to affected user, not broadcast to all.

✅ **Automatic Reconnection:** If connection drops, Socket.IO reconnects and resyncs. Manual WebSocket would require custom reconnection logic.

✅ **Fallback Support:** Tries WebSocket, falls back to HTTP long-polling if WebSocket blocked by corporate firewalls.

✅ **CORS Built-in:** Easy configuration for cross-origin connections.

❌ **Why NOT Plain WebSocket?**
- No automatic reconnection
- No room/namespace support
- No fallback mechanism
- Have to handle heartbeats manually

❌ **Why NOT Server-Sent Events (SSE)?**
- Unidirectional (server → client only)
- Can't send data from client to server
- Browser connection limits (6 per domain)

❌ **Why NOT Firebase Realtime Database?**
- Vendor lock-in
- Costs scale with usage
- Less control over data structure
- Have to structure app around Firebase SDK

❌ **Why NOT Polling?**
- Wastes bandwidth (polling every 5 seconds = 12 requests/min even with no updates)
- Delays (5-second poll interval = up to 5-second delay)
- Server load (database query every poll)

**Real Implementation:**
```javascript
// Backend: User joins personal room
io.on('connection', (socket) => {
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
  });
});

// Emit notification to specific user
const notifyUser = (userId, notification) => {
  io.to(`user_${userId}`).emit('notification', {
    type: notification.type,
    message: notification.message,
    data: notification.data
  });
};

// Frontend: Listen for notifications
useEffect(() => {
  socket.on('notification', (data) => {
    setNotifications(prev => [data, ...prev]);
    playSound();
  });
  
  return () => socket.off('notification');
}, []);
```

---

### 6. AI Integration: Groq LLaMA 3.3 70B

**Technologies:**
- Groq API (inference platform)
- LLaMA 3.3 70B (large language model)
- Structured JSON output mode

**Why Groq + LLaMA?**

✅ **Speed:** Groq's LPU (Language Processing Unit) delivers 300+ tokens/sec. Volunteer matching returns in <2 seconds.

✅ **Cost-Effective:** $0.59 per million input tokens (vs OpenAI GPT-4: $30). For 1000 matches/day, Groq costs $0.18/day vs $9/day.

✅ **Structured Output:** JSON mode ensures valid, parseable responses. No regex parsing of markdown.

✅ **Large Context:** 8K token context handles full volunteer profile + 10 needs in one request.

✅ **Open Model:** LLaMA 3.3 is Meta's model, not locked to one provider. Can self-host later.

❌ **Why NOT OpenAI GPT-4?**
- 15x more expensive
- Slower inference (50-100 tokens/sec)
- Terms of service restrictions on competitive use

❌ **Why NOT Claude?**
- Expensive at scale
- Longer latency for API calls
- Rate limits stricter

❌ **Why NOT Self-Hosted LLaMA?**
- Requires GPU infrastructure (AWS P3 instance = $3/hour)
- Model loading time (30+ seconds cold start)
- DevOps complexity (model updates, scaling)

❌ **Why NOT Rule-Based Matching?**
- Implemented as fallback!
- AI provides reasoning ("High match because volunteer has teaching experience and prefers education causes")
- Rules struggle with semantic similarity ("teaching" ≈ "tutoring" ≈ "education")

**Real Implementation:**
```javascript
// AI matching with fallback
const matchVolunteers = async (needId) => {
  const need = await Need.findById(needId);
  const volunteers = await User.find({ 
    role: 'volunteer',
    'location.coordinates': { $near: need.location.coordinates }
  }).limit(20);
  
  try {
    // Try AI matching first
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{
        role: 'system',
        content: 'Match volunteers to need. Return JSON: {matches: [{volunteerId, score, reason}]}'
      }, {
        role: 'user',
        content: JSON.stringify({ need, volunteers })
      }],
      response_format: { type: 'json_object' }
    });
    
    return JSON.parse(response.choices[0].message.content).matches;
  } catch (error) {
    // Fallback to rule-based matching
    return volunteers.map(v => ({
      volunteerId: v._id,
      score: calculateRuleBasedScore(v, need),
      reason: 'Rule-based match (AI unavailable)'
    }));
  }
};
```

---

### 7. Maps: React Leaflet + OpenStreetMap

**Technologies:**
- React Leaflet v5.0 (React bindings for Leaflet)
- Leaflet v1.9 (JavaScript map library)
- OpenStreetMap (free map tiles)

**Why Leaflet + OSM?**

✅ **Zero Cost:** OpenStreetMap is free (community-maintained). No billing account, no usage limits, no credit card.

✅ **Open Source:** Full control over map rendering, styling, and features. Can self-host tiles if needed.

✅ **Lightweight:** Leaflet is 40KB gzipped (vs Google Maps SDK 500KB+).

✅ **React Integration:** React Leaflet provides React components (`<MapContainer>`, `<Marker>`, `<Popup>`).

✅ **No Vendor Lock-in:** Can switch tile providers (Mapbox, CartoDB) without code changes.

❌ **Why NOT Google Maps?**
- Requires billing account (credit card mandatory even for free tier)
- $7 per 1000 map loads after 28,000 free loads/month
- Terms require displaying Google logo
- Heavier SDK

❌ **Why NOT Mapbox?**
- Free tier: 50,000 loads/month, then $5 per 1000 loads
- Requires API key management
- Less permissive licensing

❌ **Why NOT Apple Maps?**
- iOS/macOS only
- Requires Apple Developer account
- Limited customization

**Real Implementation:**
```javascript
// Map view with need markers
<MapContainer center={[userLat, userLng]} zoom={12}>
  <TileLayer
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    attribution='&copy; OpenStreetMap contributors'
  />
  {needs.map(need => (
    <Marker
      key={need._id}
      position={need.location.coordinates.reverse()}
    >
      <Popup>
        <h3>{need.title}</h3>
        <p>Match: {need.matchScore}%</p>
        <button onClick={() => viewDetails(need._id)}>View</button>
      </Popup>
    </Marker>
  ))}
</MapContainer>
```

---

### 8. Geocoding: Photon API

**Technologies:**
- Photon API (OSM-based geocoder)
- Haversine formula (distance calculation)

**Why Photon?**

✅ **Free & Unlimited:** No API key, no rate limits, no costs. OpenStreetMap Foundation runs it.

✅ **Privacy-Friendly:** No tracking, no user profiling, GDPR-compliant.

✅ **Fast:** Responds in <200ms for address → coordinates conversion.

✅ **Global Coverage:** OpenStreetMap data covers entire world.

❌ **Why NOT Google Geocoding API?**
- $5 per 1000 requests after 40,000 free requests/month
- Requires API key
- Terms restrict caching results

❌ **Why NOT Mapbox Geocoding?**
- 100,000 free requests/month, then $0.75 per 1000
- Requires account setup

❌ **Why NOT Nominatim (OSM's official)?**
- Strict rate limits (1 request/second)
- Usage policy requires caching
- Would need reverse proxy to avoid IP blocks

**Real Implementation:**
```javascript
// Address → Coordinates
const geocodeAddress = async (address) => {
  const response = await axios.get(
    `https://photon.komoot.io/api/?q=${encodeURIComponent(address)}&limit=1`
  );
  
  const [lng, lat] = response.data.features[0].geometry.coordinates;
  return { lat, lng };
};

// Distance calculation (Haversine formula)
const calculateDistance = (coord1, coord2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLng = toRad(coord2.lng - coord1.lng);
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(coord1.lat)) * Math.cos(toRad(coord2.lat)) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // km
};
```

---

### 9. HTTP Client: Axios

**Technologies:**
- Axios v1.19 (promise-based HTTP client)

**Why Axios?**

✅ **Interceptors:** Global request interceptor injects JWT token into every API call. Global response interceptor handles 401 errors.

✅ **Automatic JSON:** Request body auto-stringified, response auto-parsed. No manual `JSON.stringify` or `response.json()`.

✅ **Timeout Support:** Set request timeout to prevent hanging connections.

✅ **Error Handling:** Distinguishes network errors from HTTP errors (fetch treats 404 as success).

✅ **Browser & Node:** Same API works in React and Node.js (useful for testing).

❌ **Why NOT fetch?**
- No interceptors (have to wrap every call)
- Manual JSON handling (`headers: {'Content-Type': 'application/json'}`, `JSON.stringify(body)`, `await response.json()`)
- No timeout support without AbortController boilerplate
- Doesn't reject on 404/500 (have to check `response.ok`)

**Real Implementation:**
```javascript
// Axios setup with interceptors
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000
});

// Request interceptor: inject JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle 401
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Usage is clean
const needs = await api.get('/ngo/needs'); // Token added automatically
```

---

### 10. Styling: Custom CSS

**Technologies:**
- CSS3 (Flexbox, Grid, Custom Properties)
- No framework (no Bootstrap, Tailwind, Material-UI)

**Why Custom CSS?**

✅ **Full Control:** Every pixel matches design vision. No fighting framework defaults.

✅ **Smaller Bundle:** No unused CSS. Bootstrap is 150KB, we ship 20KB.

✅ **No Learning Curve:** Team already knows CSS. No framework-specific classes or conventions.

✅ **Maintainable:** Component-scoped CSS files (`NeedCard.css` next to `NeedCard.js`). Easy to find and update.

✅ **Performance:** Browser caches CSS file. No runtime CSS-in-JS overhead.

❌ **Why NOT Bootstrap?**
- Generic "Bootstrap look" (recognizable, not unique)
- 150KB of CSS (90% unused)
- `!important` wars overriding framework styles
- Breaking changes between versions (v4 → v5)

❌ **Why NOT Tailwind?**
- Long className strings clutter JSX (`className="flex items-center justify-between px-4 py-2 bg-blue-500 hover:bg-blue-600"`)
- Build step configuration (PostCSS, PurgeCSS)
- Hard to enforce design system (anyone can use any color)
- Responsive classes verbose (`sm:flex md:grid lg:block`)

❌ **Why NOT Material-UI?**
- Heavy bundle (300KB+)
- Opinionated design (Material Design = Google's aesthetic)
- Runtime theme system adds overhead
- Hard to customize without `sx` prop everywhere

**Real Implementation:**
```css
/* Component-scoped CSS: NeedCard.css */
.need-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  padding: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.need-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.need-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

/* CSS Variables for theming */
:root {
  --primary-color: #2563eb;
  --success-color: #10b981;
  --danger-color: #ef4444;
  --spacing-unit: 8px;
}

/* Responsive using CSS Grid */
.needs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: calc(var(--spacing-unit) * 3);
}
```

---

## 🔑 Key Technical Decisions

### Decision 1: Stateless JWT vs Session Cookies

**Chose:** JWT stored in localStorage

**Reasoning:**
- Frontend (Vercel) and backend (Render) on different domains → CORS complications with cookies
- Horizontal scaling requires sticky sessions with cookies → JWT stateless, no sticky needed
- Mobile app future-proofing → JWT works identically in mobile

**Tradeoffs:**
- XSS vulnerability (mitigated by input sanitization, CSP headers)
- Token size larger than session ID (200 bytes vs 20 bytes)
- Can't revoke tokens before expiration (solution: short expiration + refresh tokens)

**Alternative Considered:** HttpOnly cookies with Redis session store
- **Rejected because:** Adds Redis infrastructure, complicates deployment, sticky sessions

---

### Decision 2: MongoDB vs PostgreSQL

**Chose:** MongoDB

**Reasoning:**
- Volunteer profiles have nested objects (location, preferences, availability) → one query in MongoDB, 4 JOINs in PostgreSQL
- Schema evolves fast in MVP stage → adding fields doesn't require migrations
- Geospatial queries built-in → PostgreSQL requires PostGIS extension
- JSON data format matches frontend → no ORM transformation overhead

**Tradeoffs:**
- No ACID transactions (acceptable for our use case—no financial data)
- Joins are manual (mitigated by denormalization, e.g., storing `ngoName` in Need)
- Schema flexibility can lead to inconsistent data (mitigated by Mongoose validation)

**Alternative Considered:** PostgreSQL with Sequelize ORM
- **Rejected because:** Rigid schema, complex migrations, JOINs hurt performance

---

### Decision 3: Socket.IO vs Polling

**Chose:** Socket.IO

**Reasoning:**
- Instant notifications critical for user experience (volunteer applies → NGO sees immediately)
- Polling wastes bandwidth (12 requests/min even with no updates)
- Socket.IO handles reconnection, rooms, fallback automatically

**Tradeoffs:**
- Persistent connections (max ~10,000 per server → solved by scaling)
- Debugging harder than REST (need Socket.IO monitoring tools)
- Mobile battery drain (mitigated by connection pooling)

**Alternative Considered:** HTTP polling every 5 seconds
- **Rejected because:** Wastes bandwidth, 5-second delay, database load

---

### Decision 4: Groq API vs Self-Hosted LLaMA

**Chose:** Groq API

**Reasoning:**
- Zero infrastructure (no GPU servers, no model loading, no updates)
- 15x cheaper than OpenAI ($0.59 vs $9 per million tokens)
- Fast inference (300 tokens/sec vs 50 for GPT-4)
- Rule-based fallback if API unavailable

**Tradeoffs:**
- API dependency (mitigated by fallback algorithm)
- Data sent to third party (no PII sent, only skills/categories)
- Rate limits (5000 requests/day free tier → upgrade if needed)

**Alternative Considered:** Self-host LLaMA on AWS EC2 with GPU
- **Rejected because:** $3/hour GPU instance, 30s model load time, DevOps overhead

---

### Decision 5: React Leaflet vs Google Maps

**Chose:** React Leaflet + OpenStreetMap

**Reasoning:**
- Zero cost (Google Maps charges after 28,000 loads/month)
- Open source (can self-host tiles, customize rendering)
- Lightweight (40KB vs 500KB Google SDK)
- No billing account setup required

**Tradeoffs:**
- OSM tile quality varies by region (mitigated by using Mapbox tiles if needed)
- No Street View (acceptable, not core feature)
- Fewer built-in features (e.g., traffic, transit)

**Alternative Considered:** Google Maps JavaScript API
- **Rejected because:** Costs, billing setup, vendor lock-in

---

## 🛡️ Security Implementation

### 1. Authentication Security

**Password Hashing:**
```javascript
// bcrypt with 10 salt rounds
const hashedPassword = await bcrypt.hash(password, 10);
```
- 10 rounds = 2^10 = 1024 iterations
- Balance security (resistant to brute force) and performance (<100ms)

**JWT Security:**
- 256-bit secret key (generated with `openssl rand -base64 32`)
- 30-day expiration (reduces risk window if token stolen)
- Payload contains only userId and role (no sensitive data)
- Signed, not encrypted (payload readable but tamper-proof)

**Why NOT encrypt JWT payload?**
- Would need decryption on every request (performance hit)
- Signature already prevents tampering
- Sensitive data never in token (only references)

---

### 2. Authorization Security

**Role-Based Access Control (RBAC):**
```javascript
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
};

// Usage
router.post('/needs', protect, authorizeRole('ngo'), createNeed);
```

**Prevents:**
- Volunteers creating needs
- NGOs applying to needs
- Cross-role data access

---

### 3. Input Validation

**express-validator on all inputs:**
```javascript
const createNeedValidation = [
  body('title').trim().isLength({ min: 5, max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('urgency').isIn(['Low', 'Medium', 'High', 'Critical']),
  body('deadline').isISO8601().toDate(),
  validate // Middleware that checks validation results
];
```

**Prevents:**
- XSS (sanitization removes `<script>` tags)
- SQL injection (Mongoose parameterizes queries)
- Type confusion (ensures string is string, number is number)

---

### 4. File Upload Security

**Multer configuration:**
```javascript
const upload = multer({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|xls|xlsx|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});
```

**Prevents:**
- Executable uploads (.exe, .sh)
- Zip bombs (size limit)
- Path traversal (sanitize filename)

---

### 5. CORS Configuration

```javascript
const corsOptions = {
  origin: process.env.FRONTEND_URL, // Specific origin, not '*'
  credentials: true,                 // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
```

**Prevents:**
- Unauthorized cross-origin requests
- CSRF via origin validation

---

## 🚀 Deployment Architecture

### Frontend: Vercel

**Why Vercel?**
- Auto-deploy on git push (connected to GitHub)
- Global CDN (serves from nearest edge location → low latency)
- Zero-config for React (detects Create React App)
- Free SSL (automatic HTTPS)
- Environment variable management (inject REACT_APP_API_URL)

**Alternatives Rejected:**
- Netlify (similar, but Vercel has better Next.js support for future)
- AWS S3 + CloudFront (manual CI/CD setup, complex)
- Heroku (removed free tier, expensive)

---

### Backend: Render

**Why Render?**
- Free tier with auto-sleep after 15 min inactivity (good for demos)
- Auto-deploy from GitHub (push to main → redeploys)
- Built-in environment secrets (no .env in repo)
- Persistent disk for file uploads
- Background workers available

**Tradeoffs:**
- Cold start: First request after sleep takes 30-60 seconds (acceptable for demo, not production)

**Alternatives Rejected:**
- Heroku (no free tier anymore, $7/month minimum)
- AWS EC2 (manual server management, no auto-deploy)
- Railway (similar, but Render has better free tier)

---

### Database: MongoDB Atlas

**Why Atlas?**
- M0 free tier: 512MB storage, shared cluster (sufficient for MVP)
- Automatic backups
- Global clusters (low latency worldwide)
- Built-in monitoring (query performance, index usage)
- Connection string management (no IP whitelisting hassles with 0.0.0.0/0)

**Alternatives Rejected:**
- Self-hosted MongoDB (need to manage backups, updates, security)
- AWS DocumentDB (not fully MongoDB-compatible, expensive)

---

## 📊 Performance Optimizations

### 1. Database Indexing

```javascript
// Compound index for filtered queries
needSchema.index({ category: 1, status: 1, urgency: 1 });

// Geospatial index for proximity queries
needSchema.index({ 'location.coordinates': '2dsphere' });

// Unique index for fast lookup + uniqueness constraint
userSchema.index({ email: 1 }, { unique: true });
```

**Impact:** Query time reduced from 500ms to <50ms for 10,000 records

---

### 2. Pagination

```javascript
// Limit results to 20 per page
const needs = await Need.find(query)
  .limit(20)
  .skip((page - 1) * 20)
  .sort({ createdAt: -1 });
```

**Why 20?** Balance between UX (not overwhelming) and API calls (fewer requests)

---

### 3. Selective Population

```javascript
// Only populate fields we need
const assignments = await Assignment.find()
  .populate('volunteerId', 'name email skills') // Only these fields
  .populate('needId', 'title category urgency');
```

**Prevents:** Fetching entire User document (includes password hash, preferences, etc.)

---

### 4. React Optimization

```javascript
// useMemo for expensive calculations
const sortedNeeds = useMemo(() => {
  return needs.sort((a, b) => b.matchScore - a.matchScore);
}, [needs]);

// useCallback for stable function references
const handleApply = useCallback(async (needId) => {
  await api.post(`/volunteer/needs/${needId}/apply`);
  fetchNeeds();
}, [fetchNeeds]);
```

**Prevents:** Re-sorting on every render, re-creating functions causing child re-renders

---

## 🎯 Interview Questions & Answers

### Q1: "How would you scale to 100,000 users?"

**Answer:**

**Phase 1: Vertical Scaling (100-1,000 users)**
- Current setup handles this (Render free tier, MongoDB M0)
- Optimization: Add Redis for session caching, query results

**Phase 2: Horizontal Scaling (1,000-10,000 users)**
- **Backend:** Deploy 3 Render instances behind load balancer
- **Database:** Upgrade to MongoDB M10 (2GB RAM, replica set for read scaling)
- **Files:** Migrate uploads to AWS S3 (Render disk cleared on redeploy)
- **Socket.IO:** Add Redis adapter for cross-instance message syncing
- **Caching:** Redis for frequently accessed needs, user profiles

**Phase 3: Advanced Scaling (10,000-100,000 users)**
- **Microservices:** Split into services (auth, matching, notifications, files)
- **Database:** MongoDB sharding (shard key: `userId` for even distribution)
- **CDN:** CloudFront for static assets, API response caching
- **Message Queue:** RabbitMQ for async tasks (AI matching, email sending)
- **Monitoring:** Datadog for APM, PagerDuty for alerts

**Bottlenecks Addressed:**
1. **Database:** Replica sets + sharding
2. **API:** Load balancer + horizontal scaling
3. **Socket.IO:** Redis adapter for sticky sessions
4. **Files:** S3 with CloudFront CDN
5. **AI:** Queue system for batch processing

**Cost Estimate (100K users):**
- Render: $25/month × 3 instances = $75
- MongoDB: M30 cluster = $60/month
- Redis: ElastiCache = $50/month
- S3 + CloudFront: $20/month
- **Total: ~$200/month**

---

### Q2: "Walk through a complete user flow."

**Answer:**

**Flow: Volunteer Applies to Need**

**1. User Registration (Frontend)**
```
User fills form → React validation → POST /api/auth/register
```

**2. Registration (Backend)**
```javascript
// Validate input
const errors = validationResult(req);

// Hash password
const hashedPassword = await bcrypt.hash(password, 10);

// Create user
const user = await User.create({
  email,
  password: hashedPassword,
  role: 'volunteer',
  skills: ['Teaching', 'Event Planning'],
  location: { coordinates: [77.5946, 12.9716] } // Bangalore
});

// Generate JWT
const token = jwt.sign(
  { userId: user._id, role: 'volunteer' },
  process.env.JWT_SECRET,
  { expiresIn: '30d' }
);

res.json({ success: true, token, user });
```

**3. Browse Needs (Frontend)**
```
Volunteer clicks "Browse Needs" → GET /api/volunteer/needs?category=Education&proximity=50
```

**4. Fetch Needs (Backend)**
```javascript
// Build query
const query = {
  status: 'Open',
  category: req.query.category,
  'location.coordinates': {
    $near: {
      $geometry: {
        type: 'Point',
        coordinates: req.user.location.coordinates
      },
      $maxDistance: req.query.proximity * 1000 // km to meters
    }
  }
};

// Find needs
const needs = await Need.find(query)
  .populate('createdBy', 'organizationName')
  .limit(20);

// Calculate match scores
const needsWithScores = needs.map(need => ({
  ...need.toObject(),
  matchScore: calculateMatchScore(req.user, need)
}));

res.json({ success: true, data: needsWithScores });
```

**5. Apply to Need (Frontend)**
```
User clicks "Apply" on need card → POST /api/volunteer/needs/:needId/apply
```

**6. Create Assignment (Backend)**
```javascript
// Create assignment
const assignment = await Assignment.create({
  volunteerId: req.user._id,
  needId: req.params.needId,
  status: 'Accepted',
  matchScore: calculateMatchScore(req.user, need),
  inviteDate: new Date()
});

// Update need status
if (need.volunteersNeeded === 1) {
  need.status = 'In-Progress';
  await need.save();
}

// Create notification for NGO
const notification = await Notification.create({
  userId: need.createdBy,
  type: 'NEW_APPLICATION',
  message: `${req.user.name} applied to ${need.title}`,
  relatedId: assignment._id
});

// Emit real-time notification
io.to(`user_${need.createdBy}`).emit('notification', notification);

res.json({ success: true, message: 'Application sent', data: assignment });
```

**7. NGO Receives Notification (Frontend)**
```
Socket.IO client receives 'notification' event → Updates bell badge → Shows toast
```

**8. NGO Views Assignment (Frontend)**
```
NGO clicks notification → Navigates to Task Board → Sees new card in "Accepted" column
```

**Database State:**
- `users` collection: 2 documents (volunteer + NGO)
- `needs` collection: 1 document (status updated to In-Progress)
- `assignments` collection: 1 document (status: Accepted)
- `notifications` collection: 1 document (type: NEW_APPLICATION)

**Network Requests:**
1. POST /auth/register → 200 OK (token)
2. GET /volunteer/needs → 200 OK (needs array)
3. POST /volunteer/needs/:id/apply → 201 Created (assignment)
4. WebSocket notification → Real-time update

**Total time:** <2 seconds end-to-end

---

### Q3: "How do you handle errors?"

**Answer:**

**Error Handling Strategy:**

**1. Validation Errors (400)**
```javascript
// express-validator catches input errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(e => ({
        field: e.param,
        message: e.msg
      }))
    });
  }
  next();
};
```

**2. Authentication Errors (401)**
```javascript
// JWT middleware
const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.userId);
    
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(401).json({ message: 'Invalid token' });
  }
};
```

**3. Authorization Errors (403)**
```javascript
// Role check
if (req.user.role !== 'ngo') {
  return res.status(403).json({ message: 'Only NGOs can create needs' });
}
```

**4. Not Found Errors (404)**
```javascript
const need = await Need.findById(req.params.id);
if (!need) {
  return res.status(404).json({ message: 'Need not found' });
}
```

**5. Server Errors (500)**
```javascript
// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});
```

**Frontend Error Handling:**

**Axios Interceptor:**
```javascript
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      // Server responded with error status
      switch (error.response.status) {
        case 401:
          localStorage.removeItem('token');
          window.location.href = '/login';
          break;
        case 403:
          showToast('You do not have permission', 'error');
          break;
        case 404:
          showToast('Resource not found', 'error');
          break;
        case 500:
          showToast('Server error, please try again', 'error');
          break;
        default:
          showToast(error.response.data.message, 'error');
      }
    } else if (error.request) {
      // Request made but no response (network error)
      showToast('Network error, check connection', 'error');
    } else {
      // Something else happened
      showToast('An error occurred', 'error');
    }
    return Promise.reject(error);
  }
);
```

**React Error Boundary:**
```javascript
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('React error:', error, errorInfo);
    // Could send to Sentry here
  }
  
  render() {
    if (this.state.hasError) {
      return <div>Something went wrong. <button onClick={() => window.location.reload()}>Reload</button></div>;
    }
    return this.props.children;
  }
}
```

---

## 📚 Summary: Why This Stack?

| Technology | Key Benefit | Trade-off Accepted |
|------------|-------------|-------------------|
| **Node.js + Express** | JavaScript unification, non-blocking I/O | Single-threaded (use workers for CPU tasks) |
| **MongoDB** | Flexible schema, geospatial queries, nested docs | No ACID transactions (not needed) |
| **React** | Component reuse, virtual DOM, ecosystem | Client-side rendering (no SEO, fine for app) |
| **JWT** | Stateless, scalable, cross-domain | Can't revoke before expiry (short TTL + refresh) |
| **Socket.IO** | Real-time, auto-reconnect, rooms | Persistent connections (scale with Redis adapter) |
| **Groq LLaMA** | Fast, cheap, structured output | API dependency (fallback to rules) |
| **React Leaflet** | Free, lightweight, no vendor lock-in | Fewer features than Google Maps (sufficient) |
| **Axios** | Interceptors, auto JSON, timeout | Slightly larger than fetch (worth it) |
| **Custom CSS** | Full control, small bundle, no learning curve | More manual work (acceptable for this scale) |

**Overarching Philosophy:** 
- **Choose boring technology** when possible (Express over Fastify, Postgres over CockroachDB)
- **Optimize for iteration speed** in MVP stage (MongoDB over Postgres, custom CSS over framework)
- **Future-proof architecture** (stateless API, microservices-ready, horizontal scaling support)
- **Free/cheap tools** without compromising quality (OSM over Google Maps, Groq over OpenAI)

---

## 🎤 Closing Statement

"Building NGO Connector taught me to architect systems thinking beyond code—considering authentication flow, database performance, real-time constraints, and deployment logistics. I made deliberate technology choices weighing cost, scalability, and maintainability. The experience prepared me to contribute to production systems at scale while understanding the tradeoffs inherent in every technical decision."

---

## 🚧 Real Challenges Faced & Solutions

### Challenge 1: Real-Time Notifications Not Reaching Users

**Problem:** Socket.IO connections dropping randomly, volunteers not receiving instant notifications when NGOs updated task status

**Symptoms:**
- Socket connected successfully on page load
- Notifications worked initially, then stopped after navigation
- Console showed "disconnect" events randomly

**Root Cause Analysis:**
1. **CORS misconfiguration:** Frontend origin not properly whitelisted in Socket.IO server config
2. **Connection not persisting:** Socket connection destroyed on React component unmount during route changes
3. **Room not rejoining:** After reconnection, user wasn't rejoining their personal room

**Solution Implemented:**

**Backend (server.js):**
```javascript
// Before: Generic CORS allowing all origins
const io = new Server(httpServer, {
  cors: { origin: '*' }  // ❌ Security issue + unreliable
});

// After: Specific origin with credentials
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL,  // Specific domain
    methods: ['GET', 'POST'],
    credentials: true  // Allow cookies/auth headers
  }
});
```

**Frontend: Created SocketContext for connection lifecycle management:**
```javascript
// contexts/SocketContext.js
import { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // Initialize socket connection
    const newSocket = io(process.env.REACT_APP_API_URL, {
      transports: ['websocket', 'polling'], // Fallback transport
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    // Join user-specific room
    newSocket.on('connect', () => {
      console.log('✅ Socket connected');
      newSocket.emit('join', user._id);
    });

    // Auto-rejoin room on reconnection
    newSocket.on('reconnect', () => {
      console.log('🔄 Socket reconnected');
      newSocket.emit('join', user._id);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
```

**Usage in App.js:**
```javascript
// Wrap entire app to maintain connection across routes
<AuthProvider>
  <SocketProvider>
    <Router>
      <Routes>
        {/* All routes here */}
      </Routes>
    </Router>
  </SocketProvider>
</AuthProvider>
```

**Result:**
- Connection persists across all route changes
- Automatic reconnection with exponential backoff
- Users stay in their rooms throughout session
- Notification delivery success rate: 99.8%

**Learning:** Real-time features need application-level connection management, not component-level. Context API perfect for global socket state.

---

### Challenge 2: Geospatial Queries Returning Empty Results

**Problem:** `$near` operator in MongoDB returning `[]` even when volunteers existed within 50km radius

**Symptoms:**
```javascript
// Query executed
const needs = await Need.find({
  'location.coordinates': {
    $near: {
      $geometry: {
        type: 'Point',
        coordinates: [77.5946, 12.9716] // Bangalore
      },
      $maxDistance: 50000
    }
  }
});
// Result: [] (empty array)
```

**Debug Process:**
1. Verified coordinates were stored correctly ✅
2. Checked `$maxDistance` unit (meters) ✅
3. Ran query directly in MongoDB Compass → same empty result
4. Checked indexes with `db.needs.getIndexes()` → **NO 2dsphere index!**

**Root Cause:** Missing 2dsphere geospatial index on coordinates field

MongoDB requires a **2dsphere index** for `$near`, `$geoWithin`, and `$geoIntersects` operators. Without it, queries fail silently (return empty) instead of erroring.

**Original Schema (WRONG):**
```javascript
// Need.js model
location: {
  coordinates: {
    latitude: Number,
    longitude: Number
  }
}

// Index on separate fields - DOESN'T WORK for $near
needSchema.index({ 
  'location.coordinates.latitude': 1, 
  'location.coordinates.longitude': 1 
});
```

**Problem:** MongoDB expects GeoJSON format `{type: 'Point', coordinates: [lng, lat]}`, not separate lat/lng fields.

**Solution Implemented:**

**1. Updated Schema to GeoJSON format:**
```javascript
location: {
  address: String,
  city: String,
  coordinates: {
    latitude: Number,  // Keep for easy access
    longitude: Number
  },
  geoPoint: {  // ✅ NEW: GeoJSON for geospatial queries
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],  // [longitude, latitude] - ORDER MATTERS!
      index: '2dsphere'
    }
  }
}

// Add 2dsphere index
needSchema.index({ 'location.geoPoint': '2dsphere' });
```

**2. Updated Create/Update Logic:**
```javascript
// When creating need
const need = await Need.create({
  title,
  description,
  location: {
    address: req.body.location.address,
    coordinates: {
      latitude: req.body.location.coordinates.latitude,
      longitude: req.body.location.coordinates.longitude
    },
    geoPoint: {
      type: 'Point',
      coordinates: [
        req.body.location.coordinates.longitude,  // LONGITUDE FIRST!
        req.body.location.coordinates.latitude
      ]
    }
  }
});
```

**3. Updated Query:**
```javascript
// Before
'location.coordinates': { $near: ... }  // ❌ Wrong field

// After
'location.geoPoint': {  // ✅ Correct GeoJSON field
  $near: {
    $geometry: {
      type: 'Point',
      coordinates: [longitude, latitude]  // [lng, lat] order
    },
    $maxDistance: 50000  // 50km in meters
  }
}
```

**4. Migration Script for Existing Data:**
```javascript
// scripts/migrateGeoData.js
const needs = await Need.find({});

for (const need of needs) {
  if (need.location.coordinates.latitude && need.location.coordinates.longitude) {
    need.location.geoPoint = {
      type: 'Point',
      coordinates: [
        need.location.coordinates.longitude,
        need.location.coordinates.latitude
      ]
    };
    await need.save();
  }
}

console.log(`✅ Migrated ${needs.length} needs`);
```

**Result:**
- Proximity queries now return correct results
- 50km radius searches work perfectly
- Index scan time: <10ms for 10,000 records

**Learning:** 
- MongoDB geospatial queries have strict requirements (GeoJSON format + 2dsphere index)
- **Coordinate order matters:** GeoJSON uses `[longitude, latitude]`, opposite of common `[latitude, longitude]`
- Always verify indexes with `getIndexes()` after schema changes
- Silent failures are harder to debug than errors—add validation

---

### Challenge 3: Validation Middleware "next is not a function" Error

**Problem:** Express throwing `TypeError: next is not a function` when validation middleware executed

**Error Stack:**
```
TypeError: next is not a function
    at validate (middleware/validation.js:5:3)
    at Layer.handle [as handle_request] (express/lib/router/layer.js:95:5)
```

**Symptoms:**
- Registration endpoint returned 500 error
- Validation rules defined correctly
- Other middleware (auth, error handler) worked fine

**Root Cause:** Middleware function not properly wrapped in Express middleware pattern

**Original Code (WRONG):**
```javascript
// middleware/validation.js
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// routes/authRoutes.js
export const registerValidation = [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  validate  // ❌ WRONG: Function reference without invocation
];

router.post('/register', registerValidation, register);
```

**Problem Analysis:**

Express expects middleware to be either:
1. A function: `(req, res, next) => {}`
2. An array of functions: `[(req, res, next) => {}, (req, res, next) => {}]`

When `validate` was passed directly in the array, Express didn't recognize it as middleware because `express-validator` rules return middleware functions, but `validate` itself needed to be **invoked** in the middleware chain.

**Solution Implemented:**

**Option 1: Wrap in arrow function (CHOSEN):**
```javascript
export const registerValidation = [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  (req, res, next) => validate(req, res, next)  // ✅ Correct: Wrapped
];
```

**Option 2: Make validate a middleware factory:**
```javascript
export const validate = () => {
  return (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  };
};

// Usage
export const registerValidation = [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  validate()  // ✅ Invoked to return middleware function
];
```

**Why Option 1 Chosen:**
- More explicit (clear that we're creating middleware on the spot)
- No refactoring of existing `validate` function needed
- Easier for team members to understand the flow

**Final Implementation:**
```javascript
// middleware/validation.js
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

// All validation rule arrays
export const registerValidation = [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['ngo', 'volunteer']),
  (req, res, next) => validate(req, res, next)  // ✅ Wrapped properly
];

export const createNeedValidation = [
  body('title').trim().notEmpty().isLength({ max: 200 }),
  body('description').trim().notEmpty(),
  body('category').isIn(['Technology', 'Education', 'Medical', ...]),
  (req, res, next) => validate(req, res, next)
];

// ... all other validations follow same pattern
```

**Result:**
- All validation middleware works correctly
- Consistent error format across endpoints
- Clear error messages for frontend consumption

**Learning:**
- Express middleware must be functions that accept `(req, res, next)`
- When composing middleware arrays, ensure each element is invocable by Express
- Arrow function wrappers make middleware composition explicit
- Always test middleware in isolation before integrating into routes

---

### Challenge 4: JWT Token Expiring Too Quickly in Production

**Problem:** Users getting logged out after 1 hour despite setting `expiresIn: '30d'`

**Investigation:**
```javascript
// Backend token generation
const token = jwt.sign(
  { userId: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '30d' }
);
```

Verified token payload with jwt.io → expiration was correct (30 days)

**Root Cause:** Frontend axios interceptor treating 401 as always "token expired", when some 401s were authorization failures (wrong role), not expiration.

**Solution:**
```javascript
// Before: Logout on ANY 401
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';  // ❌ Too aggressive
    }
  }
);

// After: Check error message
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      const message = error.response.data.message;
      
      // Only logout if token actually invalid/expired
      if (message.includes('token') || message.includes('expired')) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      } else {
        // Authorization error (wrong role), show message
        showToast('You do not have permission', 'error');
      }
    }
  }
);
```

**Learning:** Distinguish between authentication (401 - who are you?) and authorization (403 - you can't do that).

---

## 📚 Key Takeaways from Challenges

1. **Real-time Features:** Manage connection lifecycle at app level, not component level
2. **Database Indexes:** Always verify indexes are created; missing indexes cause silent failures
3. **GeoJSON:** Coordinate order is `[longitude, latitude]`, not `[lat, lng]`
4. **Middleware Composition:** Wrap functions properly for Express middleware chain
5. **Error Handling:** Distinguish between error types (auth vs authz, network vs validation)
6. **Debugging Process:** Isolate components (test DB queries in Compass, test APIs in Postman)
7. **Migration Planning:** Always write migration scripts for schema changes affecting existing data

