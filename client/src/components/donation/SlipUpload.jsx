import React, { useState, useRef } from 'react';
import { api } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { FiUploadCloud, FiCheckCircle } from 'react-icons/fi';

export default function SlipUpload({ donationId, onSuccess }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/')) {
      return toast.error('กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น');
    }

    setFile(selectedFile);

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      return toast.error('กรุณาเลือกรูปสลิปก่อน');
    }

    setUploading(true);

    const formData = new FormData();
    formData.append('slip', file);

    try {
      const { data } = await api.post(`/donations/${donationId}/verify`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      onSuccess(data.donation);
    } catch (error) {
      toast.error(error.response?.data?.error || 'เกิดข้อผิดพลาดในการตรวจสอบสลิป');
      setFile(null);
      setPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        ref={fileInputRef}
        className="hidden"
      />

      {!preview ? (
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50 hover:bg-blue-100 text-blue-600 py-8 px-4 rounded-lg flex flex-col items-center justify-center transition-colors duration-200 cursor-pointer"
        >
          <FiUploadCloud className="w-10 h-10 mb-2 text-blue-500" />
          <span className="font-medium">กดเพื่อแนบสลิปการโอนเงิน</span>
          <span className="text-xs text-gray-500 mt-1">รองรับไฟล์ JPG, PNG</span>
        </button>
      ) : (
        <div className="w-full">
          <div className="relative mb-4">
            <img
              src={preview}
              alt="Slip Preview"
              className="w-full max-h-64 object-contain rounded-lg border border-gray-200 bg-gray-50"
            />
            <button
              onClick={() => { setFile(null); setPreview(null); }}
              className="absolute top-2 right-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 p-2 rounded-lg text-sm transition-colors duration-200"
            >
              เปลี่ยนรูป
            </button>
          </div>

          <button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full py-4 px-4 btn-primary rounded-lg font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {uploading ? 'กำลังตรวจสอบสลิปอัตโนมัติ...' : (
              <>
                <FiCheckCircle /> ยืนยันการโอนเงิน
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
