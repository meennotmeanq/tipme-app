import React from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function Home() {
  const features = [
    "รับเงินตรงเข้าบัญชี PromptPay ทันที",
    "0% ค่าธรรมเนียมแอบแฝง",
    "เด้งแจ้งเตือนบนจอสตรีม (OBS) อัตโนมัติ",
    "มีเสียง Siri (TTS) อ่านข้อความโดเนท",
    "ระบบตรวจสลิปอัจฉริยะ ป้องกันสลิปปลอม/ซ้ำ",
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-grow">
        <div className="pt-16 pb-24">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              รับโดเนทง่ายๆ <br />
              <span className="text-brand">เงินเข้าบัญชีคุณ 100%</span>
            </h1>

            <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
              TipMean แพลตฟอร์มรับโดเนทสำหรับสตรีมเมอร์ชาวไทย
              ทำงานผ่าน PromptPay และตรวจสลิปอัตโนมัติ ไม่ต้องผ่านตัวกลาง ไม่โดนหักเปอร์เซ็นต์!
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-6 py-3 btn-primary rounded-lg font-medium text-lg"
              >
                เริ่มสร้างหน้าโดเนทของคุณ
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-6 py-3 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium text-lg transition-colors duration-200"
              >
                เข้าสู่ระบบ
              </Link>
            </div>
          </div>
        </div>

        <div className="py-20 bg-gray-50 border-y border-gray-200">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4 text-gray-900">ทำไมต้อง TipMean?</h2>
              <p className="text-gray-600">ระบบที่ออกแบบมาเพื่อลดต้นทุนของสตรีมเมอร์</p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-4">
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-4 card p-4">
                    <div className="text-blue-500 bg-blue-50 p-2 rounded-lg">
                      <FiCheckCircle className="w-5 h-5" />
                    </div>
                    <p className="text-gray-800 font-medium">{feature}</p>
                  </div>
                ))}
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-blue-500" />
                  <div>
                    <div className="h-4 w-32 bg-gray-200 rounded mb-2" />
                    <div className="h-3 w-24 bg-gray-100 rounded" />
                  </div>
                </div>
                <div className="space-y-3 mb-6">
                  <div className="h-12 w-full bg-gray-100 rounded-lg" />
                  <div className="h-24 w-full bg-gray-100 rounded-lg" />
                  <div className="h-12 w-full bg-blue-500 rounded-lg" />
                </div>
                <div className="card p-4 border-blue-200 bg-blue-50">
                  <p className="text-blue-600 font-bold">โดเนท 500 บาท</p>
                  <p className="text-sm text-gray-600">"เป็นกำลังใจให้นะครับ!"</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
