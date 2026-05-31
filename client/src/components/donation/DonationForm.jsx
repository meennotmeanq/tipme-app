import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import SlipUpload from './SlipUpload';
import { FiMessageSquare, FiUser, FiDollarSign } from 'react-icons/fi';

const PRESET_AMOUNTS = [20, 50, 100, 500];

export default function DonationForm({ creator }) {
  const [step, setStep] = useState(1); // 1 = Form, 2 = Pay & Upload Slip
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    donorName: '',
    amount: creator.minDonation || 20,
    message: '',
  });
  
  const [paymentData, setPaymentData] = useState({
    donationId: null,
    qrPayload: null,
    promptpayName: null,
  });

  const handleCreateDonation = async (e) => {
    e.preventDefault();
    
    if (formData.amount < (creator.minDonation || 20)) {
      return toast.error(`โดเนทขั้นต่ำ ${creator.minDonation || 20} บาทครับ`);
    }

    setLoading(true);
    try {
      const { data } = await api.post('/donations', {
        creatorId: creator.id,
        donorName: formData.donorName,
        amount: formData.amount,
        message: formData.message,
      });

      setPaymentData({
        donationId: data.donation.id,
        qrPayload: data.qrPayload,
        promptpayName: data.promptpayName,
      });
      setStep(2);
    } catch (error) {
      toast.error(error.response?.data?.error || 'ไม่สามารถสร้างรายการโดเนทได้');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySuccess = () => {
    toast.success('โดเนทสำเร็จ! ขอบคุณมากๆครับ 🎉');
    setStep(1); // Go back or show success message
    setFormData({ ...formData, message: '', donorName: '' });
  };

  return (
    <div className="glass-card p-6 rounded-2xl w-full max-w-lg mx-auto">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form 
            key="form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onSubmit={handleCreateDonation} 
            className="space-y-6"
          >
            <h2 className="text-xl font-bold border-b border-gray-700 pb-2">สนับสนุน {creator.displayName}</h2>
            
            {/* Amount Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">จำนวนเงิน (บาท)</label>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setFormData({ ...formData, amount: amt })}
                    className={`py-2 rounded-lg font-medium transition-all ${
                      formData.amount === amt 
                        ? 'text-white shadow-lg' 
                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    }`}
                    style={formData.amount === amt ? { backgroundColor: 'var(--color-primary)' } : {}}
                  >
                    {amt}
                  </button>
                ))}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                  <FiDollarSign />
                </div>
                <input
                  type="number"
                  min={creator.minDonation || 20}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all text-xl font-bold text-center"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            {/* Donor Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">ชื่อของคุณ</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                  <FiUser />
                </div>
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                  placeholder="Anonymous (ไม่บังคับ)"
                  value={formData.donorName}
                  onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
                />
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">ข้อความ (ให้ Siri อ่าน)</label>
              <div className="relative">
                <div className="absolute top-3 left-3 pointer-events-none text-gray-500">
                  <FiMessageSquare />
                </div>
                <textarea
                  rows="3"
                  className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all resize-none"
                  placeholder="พิมพ์ข้อความให้สตรีมเมอร์..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || formData.amount < (creator.minDonation || 20)}
              className="w-full py-4 px-4 text-white hover:opacity-90 rounded-lg font-bold text-lg transition-opacity disabled:opacity-50 shadow-lg"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              {loading ? 'กำลังสร้าง QR Code...' : `สนับสนุน ${formData.amount} บาท`}
            </button>
          </motion.form>
        )}

        {step === 2 && (
          <motion.div 
            key="payment"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col items-center text-center space-y-6"
          >
            <div className="w-full flex justify-between items-center mb-2">
              <h2 className="text-xl font-bold">สแกนเพื่อโอนเงิน</h2>
              <button 
                onClick={() => setStep(1)}
                className="text-gray-400 hover:text-white text-sm underline"
              >
                ยกเลิก
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-lg border-4" style={{ borderColor: 'var(--color-primary)' }}>
              {paymentData.qrPayload ? (
                <QRCodeSVG value={paymentData.qrPayload} size={200} level="M" />
              ) : (
                <div className="w-[200px] h-[200px] flex items-center justify-center bg-gray-100 text-gray-500">
                  Loading QR...
                </div>
              )}
            </div>

            <div className="space-y-1 w-full p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <p className="text-gray-300">ชื่อบัญชีปลายทาง: <span className="text-white font-medium">{paymentData.promptpayName || 'ไม่ระบุชื่อ'}</span></p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{formData.amount} บาท</p>
              <p className="text-sm text-yellow-400 mt-2">⚠️ กรุณาโอนให้ตรงยอดและแนบสลิปเพื่อยืนยัน</p>
            </div>

            {/* Slip Upload Component */}
            <SlipUpload 
              donationId={paymentData.donationId} 
              onSuccess={handleVerifySuccess} 
            />
            
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
