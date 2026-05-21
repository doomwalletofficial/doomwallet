import React, { useState } from 'react';
import { Menu, X, Wallet, LogIn, UserPlus } from 'lucide-react';
import { NAV_ITEMS } from '../constants';
import { useAuth } from '../context/AuthContext';
import UserMenu from './UserMenu';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, signOut } = useAuth();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsMenuOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header className="fixed w-full top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative">
          {/* Background blur effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-950/[0.01] via-slate-900/[0.01] to-red-950/[0.01] backdrop-blur-sm rounded-[30px] border-2 border-white/[0.05] shadow-2xl"></div>
          
          <div className="relative">
            <div className="flex justify-between items-center h-16 px-6">
              <div className="flex items-center">
                <a href="/" className="flex flex-col items-start flex-shrink-0 text-white mr-6">
                  <div className="flex items-center">
                    <div className="h-8 w-8 mr-2 text-red-500">
                      <Wallet size={32} className="fill-red-500 text-slate-900" />
                    </div>
                    <span className="font-bold text-xl tracking-tight">
                      <span className="text-red-500">Doom</span>
                      <span className="text-white">Wallet</span>
                    </span>
                  </div>
                </a>
              </div>

              <nav className="hidden md:flex space-x-1 items-center">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className={`text-gray-300 hover:text-white px-4 py-2 rounded-2xl text-sm font-medium transition-all duration-200 hover:bg-white/[0.03] ${
                      item.label === 'My Wallet' ? 'bg-red-500/10 text-red-500 hover:text-red-400 hover:bg-red-500/20' : ''
                    }`}
                  >
                    {item.label}
                  </a>
                ))}

                {user ? (
                  <UserMenu />
                ) : (
                  <>
                    <a 
                      href="#signin"
                      className="flex items-center gap-2 text-gray-300 hover:text-white font-medium py-2 px-4 rounded-2xl transition-all duration-200 hover:bg-white/[0.03]"
                    >
                      <LogIn size={18} />
                      Sign In
                    </a>
                    <a 
                      href="#signup"
                      className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-red-500/20"
                    >
                      <UserPlus size={18} />
                      Sign Up
                    </a>
                  </>
                )}
              </nav>

              <div className="md:hidden flex items-center">
                <button
                  onClick={toggleMenu}
                  className="p-2 text-gray-300 hover:text-white rounded-2xl hover:bg-white/[0.03] transition-colors"
                  aria-label="Open menu"
                >
                  {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>
            </div>
          </div>

          {isMenuOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 md:hidden bg-slate-900/95 backdrop-blur-md rounded-2xl border-2 border-white/[0.05] shadow-xl">
              <div className="px-4 pt-2 pb-3 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className={`block px-3 py-2 rounded-2xl text-base font-medium transition-colors duration-200 ${
                      item.label === 'My Wallet' 
                        ? 'bg-red-500/10 text-red-500 hover:text-red-400' 
                        : 'text-gray-300 hover:text-white hover:bg-white/[0.03]'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                ))}
                {user ? (
                  <div className="border-t-2 border-white/[0.05] pt-2 mt-2">
                    <div className="px-3 py-2">
                      <p className="text-sm text-white font-medium">{user.displayName}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-3 py-2 text-red-500 hover:text-red-400 font-medium rounded-2xl hover:bg-white/[0.03]"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <>
                    <a
                      href="#signin"
                      className="block w-full text-left px-3 py-2 text-gray-300 hover:text-white font-medium rounded-2xl hover:bg-white/[0.03]"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign In
                    </a>
                    <a
                      href="#signup"
                      className="block w-full text-center bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-2xl transition-colors duration-200 mt-2 shadow-lg shadow-red-500/20"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign Up
                    </a>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;