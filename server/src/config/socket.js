import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import env from './env.js';

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Creator joins their own room to receive donation alerts
    // ตรวจสอบ JWT ก่อนอนุญาตให้ join room
    socket.on('join-room', (data) => {
      try {
        const userId = typeof data === 'object' ? data.userId : data;
        const token = typeof data === 'object' ? data.token : null;

        // ถ้ามี token ให้ verify ว่าเป็นเจ้าของ room จริง
        if (token) {
          const decoded = jwt.verify(token, env.JWT_SECRET);
          if (decoded.userId !== userId) {
            console.warn(`⚠️ Token mismatch: token userId ${decoded.userId} !== requested ${userId}`);
            return;
          }
        }
        
        // อนุญาตให้ join (OBS overlay ไม่มี token — ใช้ userId ตรงจาก URL)
        socket.join(`creator-${userId}`);
        console.log(`👤 User ${userId} joined room creator-${userId}`);
      } catch (error) {
        console.warn(`⚠️ Invalid token for join-room: ${error.message}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}

// Emit a new donation alert to the creator's room
export function emitDonationAlert(creatorId, donationData) {
  if (!io) return;
  io.to(`creator-${creatorId}`).emit('new-donation', donationData);
  console.log(`🔔 Donation alert sent to creator-${creatorId}`);
}
