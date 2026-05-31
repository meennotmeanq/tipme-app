import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../context/AuthContext';
import { motion } from 'framer-motion';
import DonationForm from '../components/donation/DonationForm';

export default function CreatorPage() {
  const { username } = useParams();
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCreator = async () => {
      try {
        const { data } = await api.get(`/users/${username}`);
        setCreator(data.user);
      } catch (err) {
        setError(err.response?.data?.error || 'ไม่พบครีเอเตอร์นี้');
      } finally {
        setLoading(false);
      }
    };

    fetchCreator();
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !creator) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card p-8 rounded-2xl text-center max-w-md w-full">
          <h1 className="text-4xl mb-4">😢</h1>
          <h2 className="text-xl font-bold mb-2">ไม่พบหน้าเว็บนี้</h2>
          <p className="text-gray-400">{error || 'หน้าเว็บที่คุณค้นหาไม่มีอยู่จริง'}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-gray-900 relative"
      style={{
        '--color-primary': creator.themeColor || '#8b5cf6',
      }}
    >
      {/* Background Image or blobs */}
      {creator.backgroundUrl ? (
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 pointer-events-none" 
          style={{ backgroundImage: `url(${creator.backgroundUrl})` }}
        />
      ) : (
        <>
          <div className="absolute top-0 left-1/4 w-full max-w-3xl h-96 rounded-full blur-3xl pointer-events-none opacity-20" style={{ backgroundColor: 'var(--color-primary)' }} />
          <div className="absolute bottom-0 right-1/4 w-full max-w-3xl h-96 bg-pink-600/10 rounded-full blur-3xl pointer-events-none" />
        </>
      )}

      {/* Dark overlay to ensure readability */}
      <div className="absolute inset-0 bg-black/60 pointer-events-none" />

      <main className="container mx-auto px-4 py-12 relative z-10 flex flex-col md:flex-row gap-8 items-start justify-center max-w-5xl">
        
        {/* Creator Profile Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full md:w-1/2 md:max-w-md"
        >
          <div className="glass-card rounded-3xl p-8 text-center sticky top-12 border-t-4" style={{ borderColor: 'var(--color-primary)' }}>
            <div className="w-32 h-32 mx-auto rounded-full mb-6 p-1" style={{ background: 'var(--color-primary)' }}>
              <img 
                src={creator.avatar || `https://ui-avatars.com/api/?name=${creator.displayName}&background=${(creator.themeColor || '#8b5cf6').replace('#','')}&color=fff&size=128`} 
                alt={creator.displayName}
                className="w-full h-full rounded-full object-cover border-4 border-gray-900"
              />
            </div>
            
            <h1 className="text-3xl font-bold mb-2">{creator.displayName}</h1>
            <p className="font-medium mb-6" style={{ color: 'var(--color-primary)' }}>@{creator.username}</p>
            
            {creator.bio && (
              <p className="text-gray-300 mb-8 whitespace-pre-line leading-relaxed">
                {creator.bio}
              </p>
            )}
          </div>
        </motion.div>

        {/* Donation Form Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full md:w-1/2"
        >
          {creator.hasPromptpay ? (
            <DonationForm creator={creator} />
          ) : (
            <div className="glass-card p-8 rounded-2xl text-center border border-yellow-500/30 bg-yellow-500/5">
              <h2 className="text-xl font-bold text-yellow-500 mb-2">ยังไม่เปิดรับโดเนท</h2>
              <p className="text-gray-300">ครีเอเตอร์นี้ยังไม่ได้ตั้งค่าบัญชีรับเงิน (PromptPay) กรุณากลับมาใหม่ภายหลัง</p>
            </div>
          )}
        </motion.div>

      </main>
    </div>
  );
}
