import React, { useState, useRef, useEffect } from 'react';
import { LogOut, User, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const UserMenu: React.FC = () => {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [signOutSuccess, setSignOutSuccess] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      setSignOutSuccess(true);
      setTimeout(async () => {
        await signOut();
        setIsOpen(false);
        setSignOutSuccess(false);
      }, 1000);
    } catch (error) {
      console.error('Error signing out:', error);
      setSignOutSuccess(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-gray-300 hover:text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
      >
        <User size={18} />
        <span className="max-w-[150px] truncate">{user?.displayName}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-slate-800 rounded-lg shadow-lg border border-slate-700 py-1 z-50 animate-[slideDown_0.2s_ease-out]">
          <div className="px-4 py-2 border-b border-slate-700">
            <p className="text-sm text-white font-medium truncate">
              {user?.displayName}
            </p>
            <p className="text-xs text-gray-400 truncate">
              {user?.email}
            </p>
          </div>
          
          <button
            onClick={handleSignOut}
            disabled={signOutSuccess}
            className="flex items-center gap-2 px-4 py-2 text-red-500 hover:text-red-400 hover:bg-slate-700 transition-colors duration-200 w-full text-left disabled:opacity-50"
          >
            {signOutSuccess ? (
              <>
                <Check size={16} className="text-green-500" />
                <span className="text-green-500">Signed out!</span>
              </>
            ) : (
              <>
                <LogOut size={16} />
                Sign Out
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;