import React, { useEffect, useState } from 'react';
import { api, useAuth } from '../context/AuthContext';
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
    <div className="min-h-screen bg-gray-50 pt-8 pb-12 px-4">
      <main className="max-w-5xl mx-auto">
        <header className="flex justify-between items-end mb-8 border-b border-gray-200 pb-4">
          <div>
            <Link to="/dashboard" className="text-gray-600 hover:text-blue-600 flex items-center gap-2 mb-4 transition-colors duration-200">
              <FiArrowLeft /> กลับไปที่แดชบอร์ด
            </Link>
            <h1 className="text-3xl font-bold mb-2 text-gray-900">ประวัติการโดเนททั้งหมด</h1>
            <p className="text-gray-600">ตรวจสอบยอดโดเนทย้อนหลังของคุณได้ที่นี่</p>
          </div>
          <div>
            <div className="card px-4 py-2">
              <p className="text-sm text-gray-600">ยอดรวมทั้งหมด</p>
              <p className="text-xl font-bold text-blue-600">{(user?.totalReceived || 0).toLocaleString()} <span className="text-sm">THB</span></p>
            </div>
          </div>
        </header>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-gray-500">กำลังโหลดข้อมูล...</div>
            ) : donations.length > 0 ? (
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
                  {donations.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="p-4 text-sm text-gray-600 whitespace-nowrap">
                        {new Date(d.createdAt).toLocaleString('th-TH')}
                      </td>
                      <td className="p-4 font-medium text-gray-900 whitespace-nowrap">{d.donorName}</td>
                      <td className="p-4 font-bold text-blue-600 whitespace-nowrap">+{d.amount} ฿</td>
                      <td className="p-4 text-sm text-gray-600 italic">
                        {d.message ? `"${d.message}"` : '-'}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <span className="px-2 py-1 bg-green-50 text-green-600 text-xs rounded-full">สำเร็จ</span>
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
        </div>
      </main>
    </div>
  );
}
