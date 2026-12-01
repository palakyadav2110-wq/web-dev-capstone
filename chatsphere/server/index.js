import dns from 'node:dns';

// DNS fix for MongoDB Atlas
dns.setServers(['1.1.1.1']);

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import http from 'http';
import { Server } from 'socket.io';

import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import Room from './models/Room.js';
import User from './models/User.js';

const app = express();
const server = http.createServer(app);

// CORS configuration
const allowedOrigin =
  process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Middleware
app.use(express.json({ limit: '2mb' }));

app.use((req, res, next) => {
  req.io = io;
  next();
});

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    credentials: true,
    methods: ['GET', 'POST'],
  },
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ChatSphere API online',
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

// Socket.IO authentication
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Auth required'));
    }

    const jwt = (await import('jsonwebtoken')).default;

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    socket.userId = decoded.id;

    next();
  } catch (error) {
    next(new Error('Invalid token'));
  }
});

// Socket.IO connections
io.on('connection', async (socket) => {
  try {
    socket.join(`user:${socket.userId}`);

    await User.findByIdAndUpdate(socket.userId, {
      online: true,
    });

    socket.broadcast.emit('presence:update', {
      userId: socket.userId,
      online: true,
    });

    // Join chat room
    socket.on('room:join', async (roomId) => {
      try {
        const roomExists = await Room.exists({
          _id: roomId,
          members: socket.userId,
        });

        if (roomExists) {
          socket.join(String(roomId));
        }
      } catch (error) {
        console.error('Room join error:', error.message);
      }
    });

    // Leave chat room
    socket.on('room:leave', (roomId) => {
      socket.leave(String(roomId));
    });

    // Typing indicator
    socket.on('typing', ({ roomId, typing }) => {
      socket.to(String(roomId)).emit('typing:update', {
        userId: socket.userId,
        typing,
      });
    });

    // Disconnect
    socket.on('disconnect', async () => {
      try {
        await User.findByIdAndUpdate(socket.userId, {
          online: false,
          lastSeen: new Date(),
        });

        socket.broadcast.emit('presence:update', {
          userId: socket.userId,
          online: false,
          lastSeen: new Date(),
        });
      } catch (error) {
        console.error('Disconnect update error:', error.message);
      }
    });
  } catch (error) {
    console.error('Socket connection error:', error.message);
  }
});

// Start server after MongoDB connection
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully');

    server.listen(PORT, () => {
      console.log(`ChatSphere server running on port ${PORT}`);
      console.log(`Frontend allowed origin: ${allowedOrigin}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });