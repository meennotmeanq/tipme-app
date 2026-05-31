import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';
import axios from 'axios';

export default function AlertOverlay() {
  const { userId } = useParams();
  const [queue, setQueue] = useState([]);
  const [currentAlert, setCurrentAlert] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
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
        console.error('Failed to load overlay settings', error);
      }
    };
    fetchSettings();

    // Socket Connection
    const socket = io(window.location.origin.includes('localhost:5173') ? 'http://localhost:4000' : '/');
    socket.emit('join-room', userId);

    socket.on('new-donation', (donation) => {
      setQueue((prev) => [...prev, donation]);
    });

    return () => {
      socket.disconnect();
    };
  }, [userId]);

  useEffect(() => {
    // Process queue
    if (!isPlaying && queue.length > 0 && settings) {
      const nextAlert = queue[0];
      setQueue((prev) => prev.slice(1));
      playAlert(nextAlert);
    }
  }, [queue, isPlaying, settings]);

  const playAlert = (donation) => {
    setIsPlaying(true);
    setCurrentAlert(donation);

    // Prepare TTS string
    const actionText = settings?.overlayActionText || 'โดเนท';
    const textToRead = `${donation.donorName} ${actionText} ${donation.amount} บาท. ${donation.message || ''}`;

    // Play TTS if enabled by creator
    if (settings?.ttsEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = 'th-TH';
      
      // Load user selected voice if available
      if (settings.ttsVoice) {
        const voices = window.speechSynthesis.getVoices();
        const selectedVoice = voices.find(v => v.voiceURI === settings.ttsVoice);
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }

      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      
      utterance.onend = () => {
        setTimeout(() => {
          setCurrentAlert(null);
          setIsPlaying(false);
        }, 3000);
      };

      utterance.onerror = () => {
        setTimeout(() => {
          setCurrentAlert(null);
          setIsPlaying(false);
        }, 5000);
      };

      window.speechSynthesis.speak(utterance);
    } else {
      // Fallback if TTS disabled or not supported
      setTimeout(() => {
        setCurrentAlert(null);
        setIsPlaying(false);
      }, 5000);
    }
  };

  if (!settings) return null;

  return (
    <div className="w-screen h-screen bg-transparent overflow-hidden flex items-end justify-center p-12">
      {/* Alert Section */}
      <AnimatePresence>
          {currentAlert && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.5 } }}
              className="text-center max-w-2xl w-full"
            >
            {settings.overlayImage ? (
              <motion.img 
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.2, 1] }}
                transition={{ delay: 0.2, type: 'spring' }}
                src={settings.overlayImage} 
                alt="Alert GIF" 
                className="w-48 h-48 object-contain mx-auto mb-4 drop-shadow-2xl"
              />
            ) : (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.2, 1] }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-6xl mb-4"
              >
                🎉
              </motion.div>
            )}
            
            <h1 className="text-5xl font-black mb-4 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] shadow-black" style={{ color: settings.overlayTextColor }}>
              <span style={{ color: settings.overlayNameColor }}>{currentAlert.donorName}</span> {settings.overlayActionText || 'โดเนท'}{' '}
              <span style={{ color: settings.overlayAmountColor }}>{currentAlert.amount}</span> บาท!
            </h1>
            
            {currentAlert.message && (
              <p className="text-3xl mt-4 italic font-bold drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] shadow-black" style={{ color: settings.overlayTextColor }}>
                "{currentAlert.message}"
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
