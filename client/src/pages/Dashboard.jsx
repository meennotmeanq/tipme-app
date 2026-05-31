import React, { useEffect, useState } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { FiDollarSign, FiUsers, FiActivity } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function Dashboard() {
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

  const totalDonations = donations.length;
  const recentDonations = donations.slice(0, 5); // Just show top 5 on dashboard

  return (
    <div className="min-h-screen bg-gray-900 pt-8 pb-12 px-4 relative">
      <div className="absolute top-0 left-1/3 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

      <main className="max-w-5xl mx-auto relative z-10">
        <header className="flex justify-between items-end mb-8 border-b border-gray-800 pb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">ภาพรวมแดชบอร์ด</h1>
            <p className="text-gray-400">ยินดีต้อนรับ, {user?.displayName}</p>
          </div>
          <div className="flex gap-4">
            <Link to="/settings" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-sm font-medium">
              ตั้งค่าบัญชี
            </Link>
            <Link to={`/${user?.username}`} target="_blank" className="px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors text-sm font-medium">
              หน้าโดเนท
            </Link>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 rounded-2xl border-l-4 border-l-violet-500"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">ยอดโดเนทรวมทั้งหมด</p>
                <h3 className="text-3xl font-bold text-white">{(user?.totalReceived || 0).toLocaleString()} <span className="text-xl text-gray-500">THB</span></h3>
              </div>
              <div className="p-3 bg-violet-500/20 rounded-xl text-violet-400">
                <FiDollarSign className="w-6 h-6" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 rounded-2xl border-l-4 border-l-pink-500"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">จำนวนครั้งที่ได้รับ</p>
                <h3 className="text-3xl font-bold text-white">{totalDonations} <span className="text-xl text-gray-500">ครั้ง</span></h3>
              </div>
              <div className="p-3 bg-pink-500/20 rounded-xl text-pink-400">
                <FiUsers className="w-6 h-6" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 rounded-2xl border-l-4 border-l-green-500"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">สถานะระบบโอนเงิน</p>
                <h3 className="text-xl font-bold text-white mt-2">
                  {user?.promptpayId ? <span className="text-green-400">พร้อมใช้งาน</span> : <span className="text-yellow-400 text-sm">ยังไม่ตั้งค่า PromptPay</span>}
                </h3>
              </div>
              <div className="p-3 bg-green-500/20 rounded-xl text-green-400">
                <FiActivity className="w-6 h-6" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Donations Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-gray-800 flex justify-between items-center">
            <h2 className="text-xl font-bold">รายการโดเนทล่าสุด</h2>
            <Link to="/history" className="text-sm text-violet-400 hover:text-violet-300 font-medium">ดูประวัติทั้งหมด &rarr;</Link>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-500">กำลังโหลดข้อมูล...</div>
            ) : recentDonations.length > 0 ? (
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
                  {recentDonations.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-800/30 transition-colors">
                      <td className="p-4 text-sm text-gray-400">
                        {new Date(d.createdAt).toLocaleString('th-TH')}
                      </td>
                      <td className="p-4 font-medium text-pink-400">{d.donorName}</td>
                      <td className="p-4 font-bold text-violet-400">+{d.amount} ฿</td>
                      <td className="p-4 text-sm text-gray-300 italic max-w-xs truncate">
                        {d.message ? `"${d.message}"` : '-'}
                      </td>
                      <td className="p-4 text-right">
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">สำเร็จ</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-12 text-center text-gray-500">
                ยังไม่มีรายการโดเนท โปรโมทลิงก์ของคุณเลย!
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
