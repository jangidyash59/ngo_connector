import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import connectDB from './config/database.js';
import { User } from './models/index.js';
import { errorHandler, notFound } from './middleware/error.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import geoRoutes from './routes/geoRoutes.js';
import ngoRoutes from './routes/ngoRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import documentRoutes from './routes/documentRoutes.js';

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Make io accessible to routes
app.set('io', io);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// Health check route
// Health check used by Docker HEALTHCHECK, docker compose and Render.
// Returns 503 when MongoDB isn't connected, so a container that can't reach
// its database is reported unhealthy (and isn't sent traffic) instead of
// looking fine while every real request fails.
app.get('/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    message: dbConnected ? 'Server is running' : 'Database not connected',
    database: dbConnected ? 'connected' : 'disconnected',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/geo', geoRoutes);
app.use('/api/ngo', ngoRoutes);
app.use('/api/volunteer', volunteerRoutes);
app.use('/api/documents', documentRoutes);

// Welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to NGO Connect API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      ngo: '/api/ngo',
      volunteer: '/api/volunteer',
      ai: '/api/ai',
      geo: '/api/geo',
      documents: '/api/documents'
    }
  });
});

// Socket.IO authentication: every connection must present a valid JWT.
// The client sends it as `io(url, { auth: { token } })`. The user ID comes
// from the verified token, never from the client, so nobody can join
// another user's private room.
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('_id role isActive');

    if (!user || !user.isActive) {
      return next(new Error('User not found or inactive'));
    }

    socket.userId = user._id.toString();
    socket.userRole = user.role;
    next();
  } catch (error) {
    next(new Error('Invalid or expired token'));
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  // Join the user's private room automatically. All tabs/devices of the same
  // user share this room, so one emit reaches all of them.
  socket.join(`user_${socket.userId}`);
  console.log(`✅ User ${socket.userId} connected (${socket.id})`);

  socket.on('disconnect', () => {
    console.log(`❌ User ${socket.userId} disconnected (${socket.id})`);
  });
});

// Global function to emit notifications
global.emitNotification = (userId, notification) => {
  io.to(`user_${userId}`).emit('notification', notification);
};

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 NGO Connect Server Running                          ║
║                                                           ║
║   📍 Port: ${PORT}                                         ║
║   🌍 Environment: ${process.env.NODE_ENV || 'development'}                        ║
║   📊 Database: see /health (connecting...)                ║
║   🔌 WebSocket: Socket.IO Active                          ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`❌ Unhandled Rejection: ${err.message}`);
  // Close server & exit process
  httpServer.close(() => process.exit(1));
});

export default app;
