import { Link } from 'react-router-dom';
import { ShieldAlert, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ROLE_DASHBOARD_MAP } from '../utils/constants';

const PublicNavbar = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-[#101B2D] text-white sticky top-0 z-40 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#DC2626] flex items-center justify-center font-bold">
            LB
          </div>
          <span className="font-bold text-lg tracking-tight">LifeBridge</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/" className="text-slate-300 hover:text-white transition">
            Home
          </Link>
          <Link to="/about" className="text-slate-300 hover:text-white transition">
            About LifeBridge
          </Link>
          <Link
            to="/report-accident"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white font-semibold transition"
          >
            <ShieldAlert className="w-4 h-4" />
            Report Accident
          </Link>
          {user ? (
            <Link
              to={ROLE_DASHBOARD_MAP[user.role] || '/'}
              className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white transition"
            >
              Go to Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-slate-200 hover:text-white">
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white transition"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 text-slate-300 hover:text-white"
          aria-label="Toggle menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden px-4 pb-4 space-y-2 border-t border-slate-800 bg-[#101B2D]">
          <Link to="/" onClick={() => setOpen(false)} className="block py-2 text-sm text-slate-200">
            Home
          </Link>
          <Link to="/about" onClick={() => setOpen(false)} className="block py-2 text-sm text-slate-200">
            About LifeBridge
          </Link>
          <Link
            to="/report-accident"
            onClick={() => setOpen(false)}
            className="block py-2 text-sm font-semibold text-red-400"
          >
            Report Accident
          </Link>
          {user ? (
            <Link
              to={ROLE_DASHBOARD_MAP[user.role] || '/'}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm font-semibold text-blue-400"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)} className="block py-2 text-sm text-slate-200">
                Login
              </Link>
              <Link to="/register" onClick={() => setOpen(false)} className="block py-2 text-sm text-blue-400">
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
