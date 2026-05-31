import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Only connect if the user is logged in
    // Wait, for AlertOverlay, the user might NOT be logged in, they just use a URL with their ID.
    // So we shouldn't strictly tie the socket connection to useAuth for the overlay itself,
    // or we can allow manual initialization.
    
    // Let's connect socket unconditionally but only join room when we have a userId
    const newSocket = io(window.location.origin.includes('localhost:5173') ? 'http://localhost:4000' : '/');
    
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
