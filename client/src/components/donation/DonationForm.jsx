import React, { useState } from 'react';
import { api } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import SlipUpload from './SlipUpload';
import { FiMessageSquare, FiUser } from 'react-icons/fi';

const PRESET_AMOUNTS = [20, 50, 100, 500];

export default function DonationForm({ creator }) {
  const [step, setStep] = useState(1);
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
      return toast.error(`โดเนทขั้นต่ำ ฿{creator.minDonation || 20} บาทครับ`);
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
    setStep(1);
    setFormData({ ...formData, message: '', donorName: '' });
  };

  return (
    <div className="card p-6 w-full max-w-lg mx-auto">
      {step === 1 && (
        <form onSubmit={handleCreateDonation} className="space-y-6">
          <h2 className="text-xl font-bold border-b border-gray-200 pb-2 text-gray-900">สนับสนุน {creator.displayName}</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">จำนวนเงิน (บาท)</label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setFormData({ ...formData, amount: amt })}
                  className={`py-2 rounded-lg font-medium border transition-colors duration-200 hover:cursor-pointer ${formData.amount === amt
                    ? 'bg-blue-50 border-blue-500 text-blue-600'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  {amt}
                </button>
              ))}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              </div>
              <input
                type="number"
                min={creator.minDonation || 20}
                required
                className="input-field pl-10 text-xl font-bold text-center"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อของคุณ</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <FiUser />
              </div>
              <input
                type="text"
                className="input-field pl-10"
                placeholder="Anonymous (ไม่บังคับ)"
                value={formData.donorName}
                onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ข้อความ (ให้ Siri อ่าน)</label>
            <div className="relative">
              <div className="absolute top-3 left-3 pointer-events-none text-gray-400">
                <FiMessageSquare />
              </div>
              <textarea
                rows="3"
                className="input-field pl-10 resize-none"
                placeholder=" พิมพ์ข้อความให้สตรีมเมอร์..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || formData.amount < (creator.minDonation || 20)}
            className="w-full py-4 px-4 btn-primary rounded-lg font-bold text-lg disabled:opacity-50 hover:cursor-pointer"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            {loading ? 'กำลังสร้าง QR Code...' : `สนับสนุน ${formData.amount} บาท`}
          </button>
        </form>
      )}

      {step === 2 && (
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="w-full flex justify-between items-center mb-2">
            <h2 className="text-xl font-bold text-gray-900">สแกนเพื่อโอนเงิน</h2>
            <button
              onClick={() => setStep(1)}
              className="text-gray-600 hover:text-blue-600 text-sm underline transition-colors duration-200"
            >
              ยกเลิก
            </button>
          </div>

          <div className="bg-white p-4 rounded-lg border-2" style={{ borderColor: 'var(--color-primary)' }}>
            {paymentData.qrPayload ? (
              <QRCodeSVG value={paymentData.qrPayload} size={200} level="M" />
            ) : (
              <div className="w-[200px] h-[200px] flex items-center justify-center bg-gray-100 text-gray-500">
                Loading QR...
              </div>
            )}
          </div>

          <div className="space-y-1 w-full p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-gray-600">ชื่อบัญชีปลายทาง: <span className="text-gray-900 font-medium">{paymentData.promptpayName || 'ไม่ระบุชื่อ'}</span></p>
            <p className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{formData.amount} บาท</p>
            <p className="text-sm text-amber-600 mt-2">กรุณาโอนให้ตรงยอดและแนบสลิปเพื่อยืนยัน</p>
          </div>

          <SlipUpload
            donationId={paymentData.donationId}
            onSuccess={handleVerifySuccess}
          />
        </div>
      )}
    </div>
  );
}
