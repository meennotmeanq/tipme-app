import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';

export default function GoalOverlay() {
  const { userId } = useParams();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    // Fetch Creator's Overlay Settings
    const fetchSettings = async () => {
      try {
        const baseURL = window.location.origin.includes('localhost:5173') 
          ? 'http://localhost:4000/api' 
          : '/api';
        const res = await axios.get(`${baseURL}/users/id/${userId}`);
        setSettings(res.data.user);
      } catch (error) {
        console.error('Failed to load goal settings', error);
      }
    };
    fetchSettings();

    // Socket Connection
    const socket = io(window.location.origin.includes('localhost:5173') ? 'http://localhost:4000' : '/');
    socket.emit('join-room', userId);

    socket.on('new-donation', (donation) => {
      // Update local goal progress immediately
      setSettings(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          goalCurrent: (prev.goalCurrent || 0) + donation.amount
        };
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [userId]);

  if (!settings || !settings.goalEnabled) return null;

  const percentage = Math.min(100, ((settings.goalCurrent || 0) / settings.goalTarget) * 100);
  
  // Custom Styles
  const thicknessClass = `h-[${settings.goalThickness || 32}px]`; // Just as a reference, will use inline style for dynamic value
  const borderClass = settings.goalBorderStyle || 'rounded-full';

  return (
    <div className="w-screen h-screen bg-transparent overflow-hidden p-8 flex items-start justify-center">
      <div className="w-full max-w-4xl pt-4">
        <div className="bg-black/60 p-6 rounded-3xl border-2 border-gray-700/50 shadow-2xl backdrop-blur-md">
          
          <div className="flex justify-between items-end mb-3 px-2">
            <span 
              className="font-black text-3xl shadow-black drop-shadow-lg"
              style={{ color: settings.goalTextColor || '#ffffff' }}
            >
              {settings.goalTitle}
            </span>
            <span 
              className="text-2xl font-black shadow-black drop-shadow-lg" 
              style={{ color: settings.goalColor }}
            >
              {settings.goalCurrent || 0} / {settings.goalTarget} ฿
            </span>
          </div>
          
          <div 
            className={`w-full overflow-hidden relative shadow-inner ${borderClass}`}
            style={{ 
              backgroundColor: settings.goalBgColor || '#1f2937',
              height: `${settings.goalThickness || 32}px`
            }}
          >
            <div 
              className={`h-full flex items-center justify-end px-4 ${borderClass} anim-goal-${settings.goalAnimation || 'smooth'}`}
              style={{ 
                width: `${percentage}%`,
                backgroundColor: settings.goalColor,
                boxShadow: `0 0 20px ${settings.goalColor}`
              }}
            >
              <span className="text-lg font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                {Math.floor(percentage)}%
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
