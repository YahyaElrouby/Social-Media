import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const initSocket = (userId) => {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
    if (userId) {
      socket.emit('userOnline', userId);
    }
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('connect_error', (err) => {
    console.error('Socket connection error:', err.message);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const subscribeToNotifications = (userId, callback) => {
  if (!socket) return;
  socket.on(`notification:${userId}`, callback);
};

export const unsubscribeFromNotifications = (userId) => {
  if (!socket) return;
  socket.off(`notification:${userId}`);
};

export const joinRoom = (roomId) => {
  if (socket) socket.emit('joinRoom', roomId);
};

export const sendMessage = (roomId, message) => {
  if (socket) socket.emit('sendMessage', { roomId, message });
};

export const onReceiveMessage = (callback) => {
  if (socket) socket.on('receiveMessage', callback);
};

export const emitTyping = (roomId, userId) => {
  if (socket) socket.emit('typing', { roomId, userId });
};

export const emitStopTyping = (roomId) => {
  if (socket) socket.emit('stopTyping', { roomId });
};
