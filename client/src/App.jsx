import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import CreatorPage from './pages/CreatorPage';
import AlertOverlay from './pages/AlertOverlay';
import GoalOverlay from './pages/GoalOverlay';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Settings from './pages/Settings';
import Home from './pages/Home';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center">กำลังโหลด...</div>;
  if (!user) return <Navigate to="/login" replace />;
  
  return children;
};

export default function App() {
  const location = useLocation();
  const isOverlay = location.pathname.startsWith('/alert') || location.pathname.startsWith('/goal');

  return (
    <div className={`min-h-screen font-sans text-gray-100 ${isOverlay ? 'bg-transparent' : 'bg-gray-900'}`}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/history" 
          element={
            <ProtectedRoute>
              <History />
            </ProtectedRoute>
          } 
        />
        
        {/* Public Creator Profile */}
        <Route path="/:username" element={<CreatorPage />} />
        
        {/* OBS Alert Overlay (Transparent Background) */}
        <Route path="/alert/:userId" element={<AlertOverlay />} />
        
        {/* OBS Goal Overlay (Transparent Background) */}
        <Route path="/goal/:userId" element={<GoalOverlay />} />
        
        {/* Landing Page */}
        <Route path="/" element={<Home />} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
