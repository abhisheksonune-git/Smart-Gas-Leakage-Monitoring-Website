import { Shield, Bell, LogOut, Menu, X, Flame } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Page } from '../../types';

interface NavbarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  unreadAlerts?: number;
}

export default function Navbar({ currentPage, onNavigate, unreadAlerts = 0 }: NavbarProps) {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const isApp = currentPage !== 'home' && currentPage !== 'login' && currentPage !== 'register';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => onNavigate(user ? 'dashboard' : 'home')}
            className="flex items-center gap-2 group"
          >
            <div className="relative">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-orange-500/30 transition-all">
                <Flame className="w-5 h-5 text-white" />
              </div>
              <Shield className="w-3.5 h-3.5 text-blue-400 absolute -top-1 -right-1" />
            </div>
            <div className="leading-tight">
              <p className="text-white font-bold text-sm tracking-wide">GasGuard</p>
              <p className="text-gray-400 text-xs">Safety System</p>
            </div>
          </button>

          {!isApp && (
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-gray-400 hover:text-white text-sm transition-colors">Features</a>
              <a href="#how-it-works" className="text-gray-400 hover:text-white text-sm transition-colors">How It Works</a>
              <a href="#about" className="text-gray-400 hover:text-white text-sm transition-colors">About</a>
            </div>
          )}

          {isApp && user && (
            <div className="hidden md:flex items-center gap-1">
              {(['dashboard', 'alerts', 'history', 'settings'] as Page[]).map(page => (
                <button
                  key={page}
                  onClick={() => onNavigate(page)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  {page === 'dashboard' ? 'Dashboard' : page.charAt(0).toUpperCase() + page.slice(1)}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3">
            {user && isApp && (
              <button
                onClick={() => onNavigate('alerts')}
                className="relative p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-all"
              >
                <Bell className="w-5 h-5" />
                {unreadAlerts > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
                    {unreadAlerts > 9 ? '9+' : unreadAlerts}
                  </span>
                )}
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-1.5">
                  <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                    {user.email?.[0].toUpperCase()}
                  </div>
                  <span className="text-gray-300 text-sm">{user.email?.split('@')[0]}</span>
                </div>
                <button
                  onClick={signOut}
                  className="flex items-center gap-1.5 text-gray-400 hover:text-red-400 text-sm transition-colors p-2 rounded-lg hover:bg-gray-800"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('login')}
                  className="text-gray-300 hover:text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800 transition-all"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onNavigate('register')}
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-sm px-4 py-2 rounded-lg transition-all shadow-lg shadow-orange-500/20"
                >
                  Get Started
                </button>
              </div>
            )}

            <button
              className="md:hidden p-2 text-gray-400 hover:text-white"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-gray-900 border-t border-gray-800 px-4 py-3 space-y-1">
          {isApp && user ? (
            (['dashboard', 'alerts', 'history', 'settings'] as Page[]).map(page => (
              <button
                key={page}
                onClick={() => { onNavigate(page); setMenuOpen(false); }}
                className={`block w-full text-left px-4 py-2 rounded-lg text-sm capitalize ${
                  currentPage === page ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                {page}
              </button>
            ))
          ) : (
            <>
              <a href="#features" className="block px-4 py-2 text-gray-400 hover:text-white text-sm" onClick={() => setMenuOpen(false)}>Features</a>
              <a href="#how-it-works" className="block px-4 py-2 text-gray-400 hover:text-white text-sm" onClick={() => setMenuOpen(false)}>How It Works</a>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
