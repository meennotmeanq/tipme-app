import React, { useEffect, useState } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

export default function History() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const { data } = await api.get('/donations');
        setDonations(data.donations);
      } catch (error) {
        console.error('Error fetching donations:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDonations();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 pt-8 pb-12 px-4 relative">
      <div className="absolute top-0 right-1/3 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      
      <main className="max-w-5xl mx-auto relative z-10">
        <header className="flex justify-between items-end mb-8 border-b border-gray-800 pb-4">
          <div>
            <Link to="/dashboard" className="text-gray-400 hover:text-white flex items-center gap-2 mb-4 transition-colors">
              <FiArrowLeft /> กลับไปที่แดชบอร์ด
            </Link>
            <h1 className="text-3xl font-bold mb-2">ประวัติการโดเนททั้งหมด</h1>
            <p className="text-gray-400">ตรวจสอบยอดโดเนทย้อนหลังของคุณได้ที่นี่</p>
          </div>
          <div>
            <div className="bg-gray-800 rounded-lg px-4 py-2">
              <p className="text-sm text-gray-400">ยอดรวมทั้งหมด</p>
              <p className="text-xl font-bold text-violet-400">{(user?.totalReceived || 0).toLocaleString()} <span className="text-sm">THB</span></p>
            </div>
          </div>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-gray-500">กำลังโหลดข้อมูล...</div>
            ) : donations.length > 0 ? (
              <table className="w-full text-left">
                <thead className="bg-gray-800/50 text-gray-400 text-sm">
                  <tr>
                    <th className="p-4 font-medium">วันที่เวลา</th>
                    <th className="p-4 font-medium">ชื่อผู้โดเนท</th>
                    <th className="p-4 font-medium">จำนวนเงิน</th>
                    <th className="p-4 font-medium">ข้อความ</th>
                    <th className="p-4 font-medium text-right">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {donations.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-800/30 transition-colors">
                      <td className="p-4 text-sm text-gray-400 whitespace-nowrap">
                        {new Date(d.createdAt).toLocaleString('th-TH')}
                      </td>
                      <td className="p-4 font-medium text-pink-400 whitespace-nowrap">{d.donorName}</td>
                      <td className="p-4 font-bold text-violet-400 whitespace-nowrap">+{d.amount} ฿</td>
                      <td className="p-4 text-sm text-gray-300 italic">
                        {d.message ? `"${d.message}"` : '-'}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">สำเร็จ</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-16 text-center text-gray-500">
                ยังไม่มีรายการโดเนท โปรโมทลิงก์ของคุณให้แฟนคลับเลย!
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
