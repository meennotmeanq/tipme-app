import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../context/AuthContext';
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
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !creator) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
        <div className="card p-8 text-center max-w-md w-full">
          <h1 className="text-4xl mb-4">404 Not Found</h1>
          <h2 className="text-xl font-bold mb-2 text-gray-900">ไม่พบหน้าเว็บนี้</h2>
          <p className="text-gray-600">{error || 'หน้าเว็บที่คุณค้นหาไม่มีอยู่จริง'}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gray-50 relative"
      style={{
        '--color-primary': creator.themeColor || '#3b82f6',
      }}
    >
      {creator.backgroundUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 pointer-events-none"
          style={{ backgroundImage: `url(${creator.backgroundUrl})` }}
        />
      )}

      <main className="container mx-auto px-4 py-12 relative z-10 flex flex-col md:flex-row gap-8 items-start justify-center max-w-5xl">
        <div className="w-full md:w-1/2 md:max-w-md">
          <div className="card p-8 text-center sticky top-12 border-t-4" style={{ borderColor: 'var(--color-primary)' }}>
            <div className="w-32 h-32 mx-auto rounded-full mb-6 p-1" style={{ background: 'var(--color-primary)' }}>
              <img
                src={creator.avatar || `https://ui-avatars.com/api/?name=${creator.displayName}&background=${(creator.themeColor || '#3b82f6').replace('#', '')}&color=fff&size=128`}
                alt={creator.displayName}
                className="w-full h-full rounded-full object-cover border-4 border-white"
              />
            </div>

            <h1 className="text-3xl font-bold mb-2 text-gray-900">{creator.displayName}</h1>
            <p className="font-medium mb-6" style={{ color: 'var(--color-primary)' }}>@{creator.username}</p>

            {creator.bio && (
              <p className="text-gray-600 mb-8 whitespace-pre-line leading-relaxed">
                {creator.bio}
              </p>
            )}
          </div>
        </div>

        <div className="w-full md:w-1/2">
          {(creator.hasPromptpay || creator.hasBankAccount) ? (
            <DonationForm creator={creator} />
          ) : (
            <div className="card p-8 text-center border-amber-200 bg-amber-50">
              <h2 className="text-xl font-bold text-amber-600 mb-2">ยังไม่เปิดรับโดเนท</h2>
              <p className="text-gray-600">ครีเอเตอร์นี้ยังไม่ได้ตั้งค่าบัญชีรับเงิน กรุณากลับมาใหม่ภายหลัง</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
