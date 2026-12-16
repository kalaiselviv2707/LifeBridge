import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  BarChart3,
  Bell,
  Building2,
  ClipboardList,
  FileText,
  Flame,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Radio,
  ShieldAlert,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { ROLE_LABELS } from '../utils/constants';

const NAV_BY_ROLE = {
  PUBLIC: [
    { to: '/public/reports', label: 'My Accident Reports', icon: ClipboardList },
    { to: '/report-accident', label: 'Report Accident', icon: ShieldAlert }
  ],
  AMBULANCE_OPERATOR: [
    { to: '/ambulance/dashboard', label: 'Ambulance Dashboard', icon: LayoutDashboard },
    { to: '/ambulance/requests', label: 'Incoming Requests', icon: Radio },
    { to: '/ambulance/assigned', label: 'Assigned Emergencies', icon: Activity },
    { to: '/ambulance/tracking', label: 'Live Tracking', icon: MapPin },
    { to: '/ambulance/profile', label: 'Ambulance Profile', icon: Ambulance }
  ],
  HOSPITAL_ADMIN: [
    { to: '/hospital/dashboard', label: 'Hospital Dashboard', icon: LayoutDashboard },
    { to: '/hospital/incoming', label: 'Incoming Patients', icon: Ambulance },
    { to: '/hospital/beds', label: 'Bed Availability', icon: Building2 },
    { to: '/hospital/readiness', label: 'Emergency Readiness', icon: UserCheck }
  ],
  SUPER_ADMIN: [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/accidents', label: 'Accident Management', icon: ShieldAlert },
    { to: '/admin/ambulances', label: 'Ambulance Management', icon: Ambulance },
    { to: '/admin/hospitals', label: 'Hospital Management', icon: Building2 },
    { to: '/admin/assignments', label: 'Assignment Management', icon: ClipboardList },
    { to: '/admin/live-map', label: 'Live Emergency Map', icon: MapPin },
    { to: '/admin/hotspots', label: 'Hotspot Analytics', icon: Flame },
    { to: '/admin/reports', label: 'Reports & Export', icon: FileText },
    { to: '/admin/users', label: 'User Management', icon: Users }
  ]
};

const DashboardLayout = ({ children, title }) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#101B2D] text-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#DC2626] flex items-center justify-center text-white font-bold">
              LB
            </div>
            <div>
              <span className="font-bold text-white tracking-tight">LifeBridge</span>
              <span className="block text-[10px] text-slate-400 uppercase tracking-wider">
                Emergency OS
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="text-xs text-slate-400 mb-3">
            <p className="font-semibold text-slate-200 truncate">{user?.name}</p>
            <p>{ROLE_LABELS[user?.role] || user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-red-600/90 text-slate-200 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-[#101B2D] truncate">
              {title || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/report-accident"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold transition"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Report Emergency
            </Link>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#DC2626] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#101B2D]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-[#2563EB] hover:underline font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-slate-500 text-center">No notifications yet.</p>
                    ) : (
                      notifications.slice(0, 12).map((n) => (
                        <div
                          key={n._id}
                          onClick={() => !n.isRead && markAsRead(n._id)}
                          className={`p-3 text-xs cursor-pointer hover:bg-slate-50 ${
                            n.isRead ? 'bg-white' : 'bg-blue-50/50'
                          }`}
                        >
                          <p className="font-semibold text-slate-900">{n.title}</p>
                          <p className="text-slate-600 mt-0.5">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#101B2D] text-white flex items-center justify-center text-xs font-bold">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="text-xs">
                <p className="font-semibold text-slate-800">{user?.name}</p>
                <p className="text-slate-500">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
