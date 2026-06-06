import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link to="/" className="text-2xl font-bold text-blue-600">
              TipMean
            </Link>
          </div>

          <div>
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/dashboard" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm font-medium">
                  แดชบอร์ด
                </Link>
                <button
                  onClick={logout}
                  className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg transition-colors duration-200 text-sm font-medium"
                >
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm font-medium">
                  เข้าสู่ระบบ
                </Link>
                <Link to="/register" className="px-4 py-2 btn-primary rounded-lg text-sm font-medium">
                  เริ่มใช้งานฟรี
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
