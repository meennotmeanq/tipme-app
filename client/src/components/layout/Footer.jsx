import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-gray-900 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-center text-gray-400 text-sm">
          <p>© {new Date().getFullYear()} TipMean. สร้างเพื่อสตรีมเมอร์ชาวไทย.</p>
          <p className="mt-2 text-gray-500">
            ระบบรับโดเนท 0% ค่าธรรมเนียม (รับเงินตรงผ่าน PromptPay)
          </p>
        </div>
      </div>
    </footer>
  );
}
