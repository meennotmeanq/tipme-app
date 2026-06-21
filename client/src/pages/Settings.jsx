import React, { useState, useEffect, useRef } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { FiSave, FiCopy, FiImage, FiMonitor, FiUser } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function Settings() {
  const { user, logout, checkAuth } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  
  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    promptpayId: '',
    promptpayName: '',
    minDonation: 20,
    ttsEnabled: true,
    themeColor: '#3b82f6',
    backgroundUrl: '',
    avatar: '',
    overlayNameColor: '#ec4899',
    overlayAmountColor: '#3b82f6',
    overlayTextColor: '#ffffff',
    overlayImage: '',
    overlayActionText: 'โดเนท',
    ttsVoice: '',
    goalEnabled: false,
    goalTitle: 'เป้าหมายโดเนท',
    goalTarget: 1000,
    goalColor: '#10b981',
    goalBgColor: '#1f2937',
    goalTextColor: '#ffffff',
    goalThickness: 32,
    goalBorderStyle: 'rounded-full',
    goalAnimation: 'smooth',
    bankName: '',
    bankAccountNo: '',
    bankAccountName: '',
  });
  
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const [voices, setVoices] = useState([]);

  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadVoices = () => {
      let sysVoices = window.speechSynthesis.getVoices();
      if (sysVoices.length > 0) {
        setVoices(sysVoices);
      }
    };
    
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);
  const [currentUploadType, setCurrentUploadType] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        displayName: user.displayName || '',
        bio: user.bio || '',
        promptpayId: user.promptpayId || '',
        promptpayName: user.promptpayName || '',
        minDonation: user.minDonation || 20,
        ttsEnabled: user.ttsEnabled ?? true,
        themeColor: user.themeColor || '#3b82f6',
        backgroundUrl: user.backgroundUrl || '',
        avatar: user.avatar || '',
        overlayNameColor: user.overlayNameColor || '#ec4899',
        overlayAmountColor: user.overlayAmountColor || '#3b82f6',
        overlayTextColor: user.overlayTextColor || '#ffffff',
        overlayImage: user.overlayImage || '',
        overlayActionText: user.overlayActionText || 'โดเนท',
        ttsVoice: user.ttsVoice || '',
        goalEnabled: user.goalEnabled || false,
        goalTitle: user.goalTitle || 'เป้าหมายโดเนท',
        goalTarget: user.goalTarget || 1000,
        goalColor: user.goalColor || '#10b981',
        goalBgColor: user.goalBgColor || '#1f2937',
        goalTextColor: user.goalTextColor || '#ffffff',
        goalThickness: user.goalThickness || 32,
        goalBorderStyle: user.goalBorderStyle || 'rounded-full',
        goalAnimation: user.goalAnimation || 'smooth',
        bankName: user.bankName || '',
        bankAccountNo: user.bankAccountNo || '',
        bankAccountName: user.bankAccountName || '',
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (formData.minDonation < 1) {
        toast.error('ขั้นต่ำต้องไม่น้อยกว่า 1 บาท');
        setSaving(false);
        return;
      }

      await api.put('/users/profile', formData);
      await checkAuth(); // Refresh the user context so colors persist without reload
      toast.success('บันทึกข้อมูลเรียบร้อย');
    } catch (error) {
      toast.error(error.response?.data?.error || 'บันทึกข้อมูลล้มเหลว');
    } finally {
      setSaving(false);
    }
  };

  const handleResetGoal = async () => {
    if (!window.confirm('คุณแน่ใจหรือไม่ที่จะรีเซ็ตหลอด Stream Goal ให้กลับไปเป็น 0? (ยอดโดเนทรวมทั้งหมดจะไม่หาย)')) {
      return;
    }
    try {
      await api.post('/users/profile/reset-goal');
      toast.success('รีเซ็ตยอด Goal เรียบร้อยแล้ว');
      await checkAuth();
    } catch (error) {
      toast.error('ไม่สามารถรีเซ็ตได้');
    }
  };

  const handleTestAlert = async () => {
    try {
      setTesting(true);
      await api.post('/users/profile/test-alert');
      toast.success('ส่งการแจ้งเตือนจำลองไปที่ OBS แล้ว!');
    } catch (error) {
      toast.error('ทดสอบการแจ้งเตือนไม่สำเร็จ');
    } finally {
      setTesting(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.mimetype?.startsWith('image/') && !file.type.startsWith('image/')) {
       return toast.error('กรุณาอัปโหลดไฟล์รูปภาพหรือ GIF เท่านั้น');
    }

    setUploadingField(currentUploadType);
    
    const data = new FormData();
    data.append('image', file);

    try {
      const res = await api.post('/users/profile/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setFormData(prev => ({
        ...prev,
        [currentUploadType]: res.data.url
      }));
      toast.success('อัปโหลดรูปสำเร็จ');
    } catch (error) {
      toast.error('อัปโหลดล้มเหลว');
    } finally {
      setUploadingField(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerUpload = (type) => {
    setCurrentUploadType(type);
    fileInputRef.current?.click();
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    toast.success(`คัดลอกลิงก์ ${type} เรียบร้อย`);
  };

  const overlayUrl = `${window.location.origin}/alert/${user?.id}`;
  const goalUrl = `${window.location.origin}/goal/${user?.id}`;
  const profileUrl = `${window.location.origin}/${user?.username}`;

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-12 px-4 relative">
      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
      />

      <div className="max-w-5xl mx-auto relative z-10">
        
        <header className="flex justify-between items-center mb-8 border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-bold text-gray-900">ตั้งค่าบัญชี</h1>
          <div className="flex gap-4">
            <Link to="/dashboard" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 py-2 px-4">
              กลับไปแดชบอร์ด
            </Link>
            <button onClick={logout} className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200 text-sm font-medium">
              ออกจากระบบ
            </button>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 space-y-2">
            <button 
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 text-left ${activeTab === 'profile' ? 'bg-blue-50 text-blue-600 font-bold border border-blue-200' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
            >
              <FiUser /> ข้อมูลโปรไฟล์
            </button>
            <button 
              onClick={() => setActiveTab('payment')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 text-left ${activeTab === 'payment' ? 'bg-blue-50 text-blue-600 font-bold border border-blue-200' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
            >
              <span className="font-bold">THB</span> การรับเงิน
            </button>
            <button 
              onClick={() => setActiveTab('page')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 text-left ${activeTab === 'page' ? 'bg-blue-50 text-blue-600 font-bold border border-blue-200' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
            >
              <FiImage /> ตกแต่งหน้าโดเนท
            </button>
            <button 
              onClick={() => setActiveTab('overlay')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 text-left ${activeTab === 'overlay' ? 'bg-blue-50 text-blue-600 font-bold border border-blue-200' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
            >
              <FiMonitor /> แจ้งเตือนสตรีม (OBS)
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <form onSubmit={handleSave} className="card p-8 min-h-[500px]">
                
                {/* PROFILE TAB */}
                {activeTab === 'profile' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold border-b border-gray-200 text-gray-900 pb-2">ข้อมูลโปรไฟล์</h2>
                    
                    <div className="flex items-center gap-6 mb-6">
                      <div className="w-24 h-24 rounded-full border-4 border-gray-200 bg-gray-100 overflow-hidden shrink-0">
                        <img 
                          src={formData.avatar || `https://ui-avatars.com/api/?name=${formData.displayName || 'U'}&background=${(formData.themeColor || '#3b82f6').replace('#','')}&color=fff&size=128`} 
                          alt="Avatar" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <p className="text-sm text-gray-600">อัปโหลดรูปโปรไฟล์ใหม่</p>
                        <div className="flex gap-4 items-center">
                          <button 
                            type="button" 
                            onClick={() => triggerUpload('avatar')}
                            className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg text-sm transition-colors duration-200 text-gray-700"
                          >
                            {uploadingField === 'avatar' ? 'กำลังอัปโหลด...' : 'เลือกรูปโปรไฟล์'}
                          </button>
                          {formData.avatar && (
                             <button type="button" onClick={() => setFormData({...formData, avatar: ''})} className="text-red-600 text-sm hover:underline">ลบรูป</button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg mb-6">
                      <h3 className="text-sm font-bold text-gray-600 mb-2">ลิงก์หน้าโดเนทของคุณ</h3>
                      <div className="flex gap-2">
                        <input type="text" readOnly value={profileUrl} className="input-field text-sm bg-white" />
                        <button type="button" onClick={() => copyToClipboard(profileUrl, 'หน้าโดเนท')} className="border border-gray-300 hover:bg-gray-50 p-2 rounded-lg text-gray-600 transition-colors duration-200">
                          <FiCopy />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">ชื่อที่แสดง (Display Name)</label>
                        <input
                          type="text" required value={formData.displayName}
                          onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">คำแนะนำตัว (Bio)</label>
                        <textarea
                          rows="3" value={formData.bio}
                          onChange={(e) => setFormData({...formData, bio: e.target.value})}
                          className="input-field resize-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* PAYMENT TAB */}
                {activeTab === 'payment' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold border-b border-gray-200 text-gray-900 pb-2">การรับเงิน (PromptPay)</h2>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-sm text-blue-700">
                      เงินโดเนททั้งหมดจะถูกโอนตรงเข้าบัญชีพร้อมเพย์ของคุณ ไม่มีหัก % ใดๆ ทั้งสิ้น
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">หมายเลข PromptPay</label>
                        <input
                          type="text" required value={formData.promptpayId}
                          onChange={(e) => setFormData({...formData, promptpayId: e.target.value})}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">ชื่อบัญชี PromptPay</label>
                        <input
                          type="text" required value={formData.promptpayName}
                          onChange={(e) => setFormData({...formData, promptpayName: e.target.value})}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">ขั้นต่ำในการโดเนท (บาท)</label>
                        <input
                          type="number" min="1" required value={formData.minDonation}
                          onChange={(e) => setFormData({...formData, minDonation: parseInt(e.target.value) || 0})}
                          className="input-field"
                        />
                      </div>
                    </div>

                    <h2 className="text-xl font-bold border-b border-gray-200 text-gray-900 pb-2 mt-8">บัญชีธนาคาร (โอนตรง)</h2>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4 text-sm text-green-700">
                      เพิ่มบัญชีธนาคารเพื่อให้ผู้โดเนทสามารถเลือกโอนเงินเข้าบัญชีธนาคารของคุณได้โดยตรง
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">ธนาคาร</label>
                        <select
                          value={formData.bankName}
                          onChange={(e) => setFormData({...formData, bankName: e.target.value})}
                          className="input-field"
                        >
                          <option value="">-- เลือกธนาคาร --</option>
                          <option value="กสิกรไทย (KBANK)">กสิกรไทย (KBANK)</option>
                          <option value="กรุงเทพ (BBL)">กรุงเทพ (BBL)</option>
                          <option value="ไทยพาณิชย์ (SCB)">ไทยพาณิชย์ (SCB)</option>
                          <option value="กรุงไทย (KTB)">กรุงไทย (KTB)</option>
                          <option value="กรุงศรีอยุธยา (BAY)">กรุงศรีอยุธยา (BAY)</option>
                          <option value="ทหารไทยธนชาต (TTB)">ทหารไทยธนชาต (TTB)</option>
                          <option value="ออมสิน (GSB)">ออมสิน (GSB)</option>
                          <option value="เกียรตินาคินภัทร (KKP)">เกียรตินาคินภัทร (KKP)</option>
                          <option value="ซีไอเอ็มบีไทย (CIMBT)">ซีไอเอ็มบีไทย (CIMBT)</option>
                          <option value="ยูโอบี (UOB)">ยูโอบี (UOB)</option>
                          <option value="แลนด์แอนด์เฮ้าส์ (LHBANK)">แลนด์แอนด์เฮ้าส์ (LHBANK)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">เลขบัญชี</label>
                        <input
                          type="text" value={formData.bankAccountNo}
                          onChange={(e) => setFormData({...formData, bankAccountNo: e.target.value})}
                          className="input-field"
                          placeholder="xxx-x-xxxxx-x"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">ชื่อบัญชี</label>
                        <input
                          type="text" value={formData.bankAccountName}
                          onChange={(e) => setFormData({...formData, bankAccountName: e.target.value})}
                          className="input-field"
                          placeholder="ชื่อ-สกุล เจ้าของบัญชี"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* PAGE DESIGN TAB */}
                {activeTab === 'page' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold border-b border-gray-200 text-gray-900 pb-2">ตกแต่งหน้าโดเนท</h2>
                    
                    <div className="grid grid-cols-1 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">ภาพพื้นหลัง (Background)</label>
                        <div className="flex items-center gap-4">
                          {formData.backgroundUrl && (
                            <img src={formData.backgroundUrl} alt="BG" className="w-32 h-20 object-cover rounded-lg border border-gray-200" />
                          )}
                          <button 
                            type="button" 
                            onClick={() => triggerUpload('backgroundUrl')}
                            className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg text-sm transition-colors duration-200 text-gray-700"
                          >
                            {uploadingField === 'backgroundUrl' ? 'กำลังอัปโหลด...' : 'อัปโหลดภาพพื้นหลัง'}
                          </button>
                          {formData.backgroundUrl && (
                             <button type="button" onClick={() => setFormData({...formData, backgroundUrl: ''})} className="text-red-600 text-sm hover:underline">ลบรูป</button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">ธีมสีหลัก (Theme Color)</label>
                        <div className="flex items-center gap-4">
                          <input 
                            type="color" 
                            value={formData.themeColor} 
                            onChange={(e) => setFormData({...formData, themeColor: e.target.value})}
                            className="w-12 h-12 rounded cursor-pointer bg-transparent border-0 p-0"
                          />
                          <input 
                            type="text" 
                            value={formData.themeColor}
                            onChange={(e) => setFormData({...formData, themeColor: e.target.value})}
                            className="input-field text-sm uppercase w-32"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* OVERLAY OBS TAB */}
                {activeTab === 'overlay' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold border-b border-gray-200 text-gray-900 pb-2">การแจ้งเตือนสตรีม (OBS)</h2>
                    
                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6 space-y-4">
                      <div>
                        <h3 className="text-sm font-bold text-blue-600 mb-2 flex items-center gap-2">
                          ลิงก์แจ้งเตือนโดเนท (Alert) <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">อย่าแชร์ให้ใคร</span>
                        </h3>
                        <div className="flex gap-2">
                          <input type="password" readOnly value={overlayUrl} className="input-field text-sm bg-white" />
                          <button type="button" onClick={() => copyToClipboard(overlayUrl, 'ลิงก์แจ้งเตือน')} className="border border-gray-300 hover:bg-gray-50 p-2 rounded-lg text-gray-600 transition-colors duration-200">
                            <FiCopy />
                          </button>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-bold text-green-600 mb-2 flex items-center gap-2">
                          ลิงก์หลอดเป้าหมาย (Stream Goal) <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">อย่าแชร์ให้ใคร</span>
                        </h3>
                        <div className="flex gap-2">
                          <input type="password" readOnly value={goalUrl} className="input-field text-sm bg-white" />
                          <button type="button" onClick={() => copyToClipboard(goalUrl, 'ลิงก์ Stream Goal')} className="border border-gray-300 hover:bg-gray-50 p-2 rounded-lg text-gray-600 transition-colors duration-200">
                            <FiCopy />
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold border-b border-gray-200 text-gray-900 pb-2">แจ้งเตือนโดเนท</h2>
                      <button 
                        type="button" 
                        onClick={handleTestAlert}
                        disabled={testing}
                        className="btn-primary px-4 py-2 rounded-lg font-bold disabled:opacity-50"
                      >
                        {testing ? 'กำลังส่ง...' : 'ทดสอบแจ้งเตือน (Test Alert)'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4">
                      <div>
                        <p className="font-medium text-gray-900">เปิดใช้งานสิริอ่านข้อความ (TTS)</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={formData.ttsEnabled} onChange={(e) => setFormData({...formData, ttsEnabled: e.target.checked})} />
                        <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                      </label>
                    </div>

                    {formData.ttsEnabled && (
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-600 mb-2">เสียงอ่านข้อความ (Voice)</label>
                        <select 
                          value={formData.ttsVoice} 
                          onChange={(e) => setFormData({...formData, ttsVoice: e.target.value})}
                          className="input-field"
                        >
                          <option value="">ค่าเริ่มต้นของระบบ (System Default)</option>
                          {voices.map((voice, idx) => (
                            <option key={idx} value={voice.voiceURI}>
                              {voice.name} ({voice.lang})
                            </option>
                          ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-2">*รายการเสียงขึ้นอยู่กับเว็บเบราว์เซอร์และระบบปฏิบัติการที่คุณกำลังใช้งานเปิด OBS</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">รูปภาพหรือ GIF ประกอบ Alert</label>
                        <div className="flex flex-col gap-4">
                          {formData.overlayImage && (
                            <img src={formData.overlayImage} alt="Alert GIF" className="w-32 h-32 object-contain bg-gray-100 rounded-lg border border-gray-200" />
                          )}
                          <div className="flex items-center gap-4">
                            <button 
                              type="button" 
                              onClick={() => triggerUpload('overlayImage')}
                              className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg text-sm transition-colors duration-200 text-gray-700"
                            >
                              {uploadingField === 'overlayImage' ? 'กำลังอัปโหลด...' : 'อัปโหลด GIF / ภาพ'}
                            </button>
                            {formData.overlayImage && (
                              <button type="button" onClick={() => setFormData({...formData, overlayImage: ''})} className="text-red-600 text-sm hover:underline">ลบรูป</button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-2">คำทักทายตอนโดเนท (แทนคำว่า "โดเนท")</label>
                          <input 
                            type="text" 
                            value={formData.overlayActionText} 
                            onChange={(e) => setFormData({...formData, overlayActionText: e.target.value})} 
                            className="input-field" 
                            placeholder="เช่น สนับสนุน, ให้ทิป"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-2">สีชื่อผู้โดเนท</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={formData.overlayNameColor} onChange={(e) => setFormData({...formData, overlayNameColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer p-0 border-0 bg-transparent" />
                            <input type="text" value={formData.overlayNameColor} onChange={(e) => setFormData({...formData, overlayNameColor: e.target.value})} className="input-field text-sm uppercase" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-2">สีจำนวนเงิน</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={formData.overlayAmountColor} onChange={(e) => setFormData({...formData, overlayAmountColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer p-0 border-0 bg-transparent" />
                            <input type="text" value={formData.overlayAmountColor} onChange={(e) => setFormData({...formData, overlayAmountColor: e.target.value})} className="input-field text-sm uppercase" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-2">สีข้อความทักทาย</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={formData.overlayTextColor} onChange={(e) => setFormData({...formData, overlayTextColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer p-0 border-0 bg-transparent" />
                            <input type="text" value={formData.overlayTextColor} onChange={(e) => setFormData({...formData, overlayTextColor: e.target.value})} className="input-field text-sm uppercase" />
                          </div>
                        </div>
                      </div>

                      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-bold text-lg text-green-600">Stream Goal (หลอดเป้าหมาย)</h4>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" checked={formData.goalEnabled} onChange={(e) => setFormData({...formData, goalEnabled: e.target.checked})} />
                            <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                          </label>
                        </div>
                        
                        {formData.goalEnabled && (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">ชื่อเป้าหมาย</label>
                              <input type="text" value={formData.goalTitle} onChange={(e) => setFormData({...formData, goalTitle: e.target.value})} className="input-field" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">เป้าหมายจำนวนเงิน (บาท)</label>
                              <input type="number" min="1" value={formData.goalTarget} onChange={(e) => setFormData({...formData, goalTarget: parseInt(e.target.value) || 1000})} className="input-field" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">ความหนาหลอด (px)</label>
                              <input type="number" min="10" max="100" value={formData.goalThickness} onChange={(e) => setFormData({...formData, goalThickness: parseInt(e.target.value) || 32})} className="input-field" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">รูปแบบขอบหลอด</label>
                              <select 
                                value={formData.goalBorderStyle} 
                                onChange={(e) => setFormData({...formData, goalBorderStyle: e.target.value})}
                                className="input-field"
                              >
                                <option value="rounded-none">แบบเหลี่ยม (Square)</option>
                                <option value="rounded-md">โค้งเล็กน้อย (Rounded)</option>
                                <option value="rounded-full">โค้งมน (Pill)</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">รูปแบบแอนิเมชัน</label>
                              <select 
                                value={formData.goalAnimation} 
                                onChange={(e) => setFormData({...formData, goalAnimation: e.target.value})}
                                className="input-field"
                              >
                                <option value="smooth">เรียบง่าย (Smooth)</option>
                                <option value="striped">ลายทางวิ่ง (Striped)</option>
                                <option value="pulse">คลื่นแสง (Pulse)</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">สีข้อความเป้าหมาย</label>
                              <div className="flex items-center gap-2">
                                <input type="color" value={formData.goalTextColor} onChange={(e) => setFormData({...formData, goalTextColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer p-0 border-0 bg-transparent" />
                                <input type="text" value={formData.goalTextColor} onChange={(e) => setFormData({...formData, goalTextColor: e.target.value})} className="input-field text-sm uppercase" />
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">สีหลอด (ตอนเต็ม)</label>
                              <div className="flex items-center gap-2">
                                <input type="color" value={formData.goalColor} onChange={(e) => setFormData({...formData, goalColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer p-0 border-0 bg-transparent" />
                                <input type="text" value={formData.goalColor} onChange={(e) => setFormData({...formData, goalColor: e.target.value})} className="input-field text-sm uppercase" />
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-2">สีพื้นหลังหลอด (ตอนว่าง)</label>
                              <div className="flex items-center gap-2">
                                <input type="color" value={formData.goalBgColor} onChange={(e) => setFormData({...formData, goalBgColor: e.target.value})} className="w-8 h-8 rounded cursor-pointer p-0 border-0 bg-transparent" />
                                <input type="text" value={formData.goalBgColor} onChange={(e) => setFormData({...formData, goalBgColor: e.target.value})} className="input-field text-sm uppercase" />
                              </div>
                            </div>
                            
                            <div className="flex items-end lg:col-span-2">
                              <button type="button" onClick={handleResetGoal} className="border border-red-200 hover:bg-red-50 text-red-600 rounded-lg px-4 py-2 w-full font-bold transition-colors duration-200">
                                รีเซ็ตยอดปัจจุบันเป็น 0
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Live Preview Box */}
                      <div className="mt-4 border border-gray-700 rounded-xl p-6 bg-[url('https://transparenttextures.com/patterns/cubes.png')] bg-gray-900">
                        <h4 className="text-xs text-gray-500 mb-4 uppercase tracking-wider font-bold">Live Preview</h4>
                        <div className="text-center">
                          {formData.overlayImage && (
                            <img src={formData.overlayImage} alt="GIF" className="w-32 h-32 object-contain mx-auto mb-4 drop-shadow-2xl" />
                          )}
                          <h1 className="text-3xl font-bold mb-2 shadow-black drop-shadow-md" style={{ color: formData.overlayTextColor }}>
                            <span style={{ color: formData.overlayNameColor }}>ผู้ชมใจดี</span> {formData.overlayActionText}{' '}
                            <span style={{ color: formData.overlayAmountColor }}>500</span> บาท!
                          </h1>
                          <p className="text-xl italic bg-gray-800/80 backdrop-blur p-4 rounded-lg inline-block shadow-lg" style={{ color: formData.overlayTextColor }}>
                            "เป็นกำลังใจให้นะครับ!"
                          </p>

                          {formData.goalEnabled && (
                            <div className="mt-12 bg-black/60 p-4 rounded-xl border border-gray-700 max-w-md mx-auto">
                              <div className="flex justify-between items-end mb-2">
                                <span className="font-bold text-lg shadow-black drop-shadow-md" style={{ color: formData.goalTextColor }}>{formData.goalTitle}</span>
                                <span className="text-sm font-bold shadow-black drop-shadow-md" style={{ color: formData.goalColor }}>
                                  {user?.goalCurrent || 0} / {formData.goalTarget} ฿
                                </span>
                              </div>
                              <div 
                                className={`w-full overflow-hidden relative shadow-inner ${formData.goalBorderStyle}`}
                                style={{
                                  backgroundColor: formData.goalBgColor,
                                  height: `${formData.goalThickness}px`
                                }}
                              >
                                <div 
                                  className={`h-full flex items-center justify-end px-2 ${formData.goalBorderStyle} anim-goal-${formData.goalAnimation}`}
                                  style={{ 
                                    width: `${Math.min(100, ((user?.goalCurrent || 0) / formData.goalTarget) * 100)}%`,
                                    backgroundColor: formData.goalColor,
                                    boxShadow: `0 0 10px ${formData.goalColor}80`
                                  }}
                                >
                                  <span className="text-xs font-bold text-white drop-shadow-md">
                                    {Math.floor(Math.min(100, ((user?.goalCurrent || 0) / formData.goalTarget) * 100))}%
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              <div className="pt-8 mt-8 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-4 px-4 btn-primary rounded-lg font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <FiSave /> {saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่าทั้งหมด'}
                </button>
              </div>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
