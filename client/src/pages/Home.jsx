import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
    <div className="min-h-screen flex flex-col bg-gray-900 text-white selection:bg-violet-500/30">
      <Navbar />

      <main className="flex-grow">
        {/* Hero Section */}
        <div className="relative overflow-hidden pt-20 pb-32">
          {/* Background Elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-600/20 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-pink-600/20 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-6xl mx-auto px-4 relative z-10 text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight"
            >
              รับโดเนทง่ายๆ <br />
              <span className="text-gradient-primary">เงินเข้าบัญชีคุณ 100%</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto"
            >
              TipMean แพลตฟอร์มรับโดเนทสำหรับสตรีมเมอร์ชาวไทย 
              ทำงานผ่าน PromptPay และตรวจสลิปอัตโนมัติ ไม่ต้องผ่านตัวกลาง ไม่โดนหักเปอร์เซ็นต์!
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row justify-center items-center gap-4"
            >
              <Link 
                to="/register" 
                className="w-full sm:w-auto px-8 py-4 bg-gradient-primary hover:opacity-90 rounded-full font-bold text-lg transition-transform hover:scale-105 shadow-lg shadow-violet-500/25"
              >
                เริ่มสร้างหน้าโดเนทของคุณ
              </Link>
              <Link 
                to="/login" 
                className="w-full sm:w-auto px-8 py-4 bg-gray-800 hover:bg-gray-700 rounded-full font-bold text-lg transition-colors"
              >
                เข้าสู่ระบบ
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-24 bg-black/30 border-y border-gray-800">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">ทำไมต้อง TipMean?</h2>
              <p className="text-gray-400">ระบบที่ออกแบบมาเพื่อลดต้นทุนของสตรีมเมอร์</p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-6"
              >
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-4 glass-card p-4 rounded-xl">
                    <div className="text-green-400 bg-green-400/10 p-2 rounded-full">
                      <FiCheckCircle className="w-6 h-6" />
                    </div>
                    <p className="text-lg font-medium">{feature}</p>
                  </div>
                ))}
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative"
              >
                {/* Mockup UI illustration */}
                <div className="glass-card rounded-2xl p-6 border-violet-500/30 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-gradient-primary" />
                    <div>
                      <div className="h-4 w-32 bg-gray-700 rounded mb-2" />
                      <div className="h-3 w-24 bg-gray-800 rounded" />
                    </div>
                  </div>
                  <div className="space-y-3 mb-6">
                    <div className="h-12 w-full bg-gray-800 rounded-lg" />
                    <div className="h-24 w-full bg-gray-800 rounded-lg" />
                    <div className="h-12 w-full bg-gradient-primary rounded-lg opacity-80" />
                  </div>
                  <div className="absolute -top-6 -right-6 bg-gray-900 border-2 border-pink-500 p-4 rounded-xl shadow-[0_0_20px_rgba(236,72,153,0.3)] animate-bounce">
                    <p className="text-pink-400 font-bold">🎉 โดเนท 500 บาท</p>
                    <p className="text-xs text-gray-300">"เป็นกำลังใจให้นะครับ!"</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
