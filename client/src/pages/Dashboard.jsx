import React, { useEffect, useState } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { FiUsers, FiActivity } from 'react-icons/fi';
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
  const recentDonations = donations.slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-12 px-4">
      <main className="max-w-5xl mx-auto">
        <header className="flex justify-between items-end mb-8 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2 text-gray-900">ภาพรวมแดชบอร์ด</h1>
            <p className="text-gray-600">ยินดีต้อนรับ, {user?.displayName}</p>
          </div>
          <div className="flex gap-4">
            <Link to="/settings" className="px-4 py-2 border border-gray-300 hover:bg-white rounded-lg transition-colors duration-200 text-sm font-medium text-gray-700">
              ตั้งค่าบัญชี
            </Link>
            <Link to={`/${user?.username}`} target="_blank" className="px-4 py-2 btn-primary rounded-lg text-sm font-medium">
              หน้าโดเนท
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6 border-l-4 border-l-blue-500">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600 text-sm mb-1">ยอดโดเนทรวมทั้งหมด</p>
                <h3 className="text-3xl font-bold text-gray-900">{(user?.totalReceived || 0).toLocaleString()} <span className="text-xl text-gray-500">THB</span></h3>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-blue-500 flex items-center justify-center font-bold text-xl w-12 h-12">
                THB
              </div>
            </div>
          </div>

          <div className="card p-6 border-l-4 border-l-blue-500">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600 text-sm mb-1">จำนวนครั้งที่ได้รับ</p>
                <h3 className="text-3xl font-bold text-gray-900">{totalDonations} <span className="text-xl text-gray-500">ครั้ง</span></h3>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-blue-500">
                <FiUsers className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="card p-6 border-l-4 border-l-blue-500">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600 text-sm mb-1">สถานะระบบโอนเงิน</p>
                <h3 className="text-xl font-bold text-gray-900 mt-2">
                  {user?.promptpayId ? <span className="text-green-600">พร้อมใช้งาน</span> : <span className="text-amber-600 text-sm">ยังไม่ตั้งค่า PromptPay</span>}
                </h3>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-blue-500">
                <FiActivity className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">รายการโดเนทล่าสุด</h2>
            <Link to="/history" className="text-sm text-blue-600 hover:underline font-medium">ดูประวัติทั้งหมด &rarr;</Link>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-500">กำลังโหลดข้อมูล...</div>
            ) : recentDonations.length > 0 ? (
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4 font-medium">วันที่เวลา</th>
                    <th className="p-4 font-medium">ชื่อผู้โดเนท</th>
                    <th className="p-4 font-medium">จำนวนเงิน</th>
                    <th className="p-4 font-medium">ข้อความ</th>
                    <th className="p-4 font-medium text-right">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentDonations.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="p-4 text-sm text-gray-600">
                        {new Date(d.createdAt).toLocaleString('th-TH')}
                      </td>
                      <td className="p-4 font-medium text-gray-900">{d.donorName}</td>
                      <td className="p-4 font-bold text-blue-600">+{d.amount} ฿</td>
                      <td className="p-4 text-sm text-gray-600 italic max-w-xs truncate">
                        {d.message ? `"${d.message}"` : '-'}
                      </td>
                      <td className="p-4 text-right">
                        <span className="px-2 py-1 bg-green-50 text-green-600 text-xs rounded-full">สำเร็จ</span>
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
        </div>
      </main>
    </div>
  );
}
