import { useEffect, useState } from 'react';
import {
  Activity,
  Ambulance,
  Building2,
  CheckCircle2,
  Clock,
  ShieldAlert
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import api from '../../services/api';
import { getSocket } from '../../services/socket';

const PIE_COLORS = ['#2563EB', '#DC2626', '#16A34A', '#F59E0B', '#6366F1', '#64748B'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      const [statsRes, analyticsRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/analytics/accidents')
      ]);
      setStats(statsRes.data.stats);
      setAnalytics(analyticsRes.data.analytics);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    const socket = getSocket();
    if (!socket) return;
    socket.on('accident:new', loadDashboard);
    socket.on('assignment:created', loadDashboard);
    socket.on('assignment:updated', loadDashboard);
    socket.on('hospital:updated', loadDashboard);
    return () => {
      socket.off('accident:new', loadDashboard);
      socket.off('assignment:created', loadDashboard);
      socket.off('assignment:updated', loadDashboard);
      socket.off('hospital:updated', loadDashboard);
    };
  }, []);

  const ambulanceUtilData = (stats?.ambulanceStatusBreakdown || []).map((item) => ({
    name: item._id,
    count: item.count
  }));

  const hospitalReadinessData = (stats?.hospitalReadinessBreakdown || []).map((item) => ({
    name: item._id,
    count: item.count
  }));

  return (
    <DashboardLayout title="Central Command Dashboard">
      {loading || !stats ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading command analytics...</div>
      ) : (
        <div className="space-y-6">
          {/* 7 Required KPI Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Accidents"
              value={stats.totalAccidents}
              icon={ShieldAlert}
              accent="navy"
            />
            <StatCard
              title="Active Emergencies"
              value={stats.activeEmergencies}
              icon={Activity}
              accent="red"
            />
            <StatCard
              title="Completed Emergencies"
              value={stats.completedEmergencies}
              icon={CheckCircle2}
              accent="green"
            />
            <StatCard
              title="Avg Response Time"
              value={`${stats.avgResponseMinutes} min`}
              subtitle="Assign to scene arrival"
              icon={Clock}
              accent="blue"
            />
            <StatCard
              title="Available Ambulances"
              value={stats.availableAmbulances}
              subtitle={`Busy: ${stats.busyAmbulances} / Total: ${stats.totalAmbulances}`}
              icon={Ambulance}
              accent="green"
            />
            <StatCard
              title="Busy Ambulances"
              value={stats.busyAmbulances}
              icon={Ambulance}
              accent="amber"
            />
            <StatCard
              title="Registered Hospitals"
              value={stats.registeredHospitals}
              subtitle={`Ready Now: ${stats.readyHospitals}`}
              icon={Building2}
              accent="blue"
            />
            <StatCard
              title="Hospitals Ready"
              value={stats.readyHospitals}
              icon={Building2}
              accent="green"
            />
          </div>

          {/* 6 Required Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-sm text-[#101B2D] mb-4">Accidents by Month</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={analytics?.accidentsByMonth || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} name="Accidents" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-sm text-[#101B2D] mb-4">Accidents by Type</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={analytics?.accidentsByType || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="type" type="category" width={135} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#DC2626" radius={[0, 4, 4, 0]} name="Reports" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-sm text-[#101B2D] mb-4">
                Reported Urgency / Severity Distribution
              </h2>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={analytics?.severityDistribution || []}
                    dataKey="count"
                    nameKey="severity"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {(analytics?.severityDistribution || []).map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-sm text-[#101B2D] mb-4">
                Emergency Response Time (Minutes)
              </h2>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={analytics?.responseTimeSeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="accidentId" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="responseMinutes"
                    stroke="#16A34A"
                    strokeWidth={2}
                    name="Minutes"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-sm text-[#101B2D] mb-4">Ambulance Utilization</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={ambulanceUtilData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#101B2D" radius={[4, 4, 0, 0]} name="Units" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-sm text-[#101B2D] mb-4">Hospital Readiness</h2>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={hospitalReadinessData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {hospitalReadinessData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
