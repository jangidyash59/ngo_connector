# NGO Connect Backend

Express.js backend API for NGO Connect platform.

## Features

- JWT Authentication
- Role-based access control (NGO/Volunteer)
- RESTful API endpoints
- Real-time notifications with Socket.IO
- MongoDB with Mongoose ODM
- Input validation
- Error handling
- File upload support

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + bcrypt
- **Real-time**: Socket.IO
- **Validation**: express-validator
- **File Upload**: Multer

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.js  # MongoDB connection
│   │   └── constants.js # App constants
│   ├── models/          # Mongoose models
│   │   ├── User.js
│   │   ├── Need.js
│   │   ├── Assignment.js
│   │   ├── Notification.js
│   │   └── Document.js
│   ├── controllers/     # Route controllers
│   │   └── authController.js
│   ├── routes/          # API routes
│   │   └── authRoutes.js
│   ├── middleware/      # Custom middleware
│   │   ├── auth.js      # JWT authentication
│   │   ├── error.js     # Error handling
│   │   └── validation.js # Input validation
│   ├── utils/           # Helper functions
│   │   └── helpers.js
│   └── server.js        # Entry point
├── uploads/             # File uploads directory
├── .env                 # Environment variables
├── .env.example         # Environment template
└── package.json
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/ngo_connect

# JWT
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=30d

# AI APIs
GROQ_API_KEY=your_groq_api_key
OPENAI_API_KEY=your_openai_api_key

# Frontend URL
FRONTEND_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
```

## Installation

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run in production mode
npm start
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Private |
| PUT | `/api/auth/profile` | Update profile | Private |
| PUT | `/api/auth/password` | Change password | Private |
| POST | `/api/auth/logout` | Logout user | Private |

### Request Examples

#### Register
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "volunteer",
  "phone": "+1234567890",
  "skills": ["Technology", "Education"],
  "location": {
    "address": "123 Main St, City, Country",
    "coordinates": {
      "latitude": 40.7128,
      "longitude": -74.0060
    }
  }
}
```

#### Login
```json
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Response Format
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "volunteer"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

## Socket.IO Events

### Client → Server

- `join` - Join user-specific room
  ```javascript
  socket.emit('join', userId);
  ```

- `leave` - Leave user room
  ```javascript
  socket.emit('leave', userId);
  ```

### Server → Client

- `notification` - Receive real-time notification
  ```javascript
  socket.on('notification', (notification) => {
    console.log('New notification:', notification);
  });
  ```

## Error Handling

All errors return a consistent format:

```json
{
  "success": false,
  "message": "Error message here",
  "errors": [] // Optional: validation errors
}
```

## Validation

Input validation is performed using express-validator. Validation errors return:

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "msg": "Email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

## Authentication

Protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Development

```bash
# Run with nodemon (auto-restart)
npm run dev

# Run tests
npm test
```

## Database Models

### User
- Supports both NGO and Volunteer roles
- Password hashing with bcrypt
- Location with coordinates
- Skills and preferences

### Need
- Created by NGOs
- Location-based with coordinates
- Urgency levels
- Matched volunteers tracking

### Assignment
- Tracks volunteer-need relationships
- Status flow management
- Rating system
- Timestamps for each status

### Notification
- Real-time alerts
- Multiple notification types
- Read/unread tracking

### Document
- File uploads
- AI processing support
- Access control

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT
