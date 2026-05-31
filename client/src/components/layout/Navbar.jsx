import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link to="/" className="text-2xl font-bold text-gradient-primary">
              TipMean
            </Link>
          </div>
          
          <div>
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/dashboard" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">
                  แดชบอร์ด
                </Link>
                <button 
                  onClick={logout}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors text-sm font-medium"
                >
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">
                  เข้าสู่ระบบ
                </Link>
                <Link to="/register" className="px-4 py-2 bg-gradient-primary hover:opacity-90 rounded-lg text-white transition-opacity text-sm font-medium">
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
