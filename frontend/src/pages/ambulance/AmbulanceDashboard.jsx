import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Ambulance, CheckCircle2, Radio } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import MapView from '../../components/MapView';
import { StatusBadge } from '../../components/StatusBadge';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { CHENNAI_CENTER } from '../../utils/constants';

const AmbulanceDashboard = () => {
  const [ambulances, setAmbulances] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [openAccidents, setOpenAccidents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [ambRes, assignRes, accRes] = await Promise.all([
        api.get('/ambulances?mine=true'),
        api.get('/assignments'),
        api.get('/accidents?status=REPORTED')
      ]);
      setAmbulances(ambRes.data.ambulances || []);
      setAssignments(assignRes.data.assignments || []);
      setOpenAccidents(accRes.data.accidents || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const socket = getSocket();
    if (!socket) return;
    socket.on('accident:new', loadData);
    socket.on('assignment:created', loadData);
    socket.on('assignment:updated', loadData);
    return () => {
      socket.off('accident:new', loadData);
      socket.off('assignment:created', loadData);
      socket.off('assignment:updated', loadData);
    };
  }, []);

  const activeAssignments = assignments.filter((a) =>
    ['ASSIGNED', 'DISPATCHED', 'ARRIVED', 'TRANSPORTING'].includes(a.assignmentStatus)
  );
  const completedCount = assignments.filter((a) => a.assignmentStatus === 'COMPLETED').length;

  return (
    <DashboardLayout title="Ambulance Operator Dashboard">
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading dashboard...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="My Ambulances"
              value={ambulances.length}
              icon={Ambulance}
              accent="blue"
            />
            <StatCard
              title="Incoming Alerts"
              value={openAccidents.length}
              icon={Radio}
              accent="red"
            />
            <StatCard
              title="Active Dispatches"
              value={activeAssignments.length}
              icon={Activity}
              accent="amber"
            />
            <StatCard
              title="Completed Missions"
              value={completedCount}
              icon={CheckCircle2}
              accent="green"
            />
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-[#101B2D]">Live Fleet & Emergency Map</h2>
                <Link to="/ambulance/tracking" className="text-xs text-[#2563EB] hover:underline">
                  Open Live Tracking &rarr;
                </Link>
              </div>
              <MapView
                center={
                  ambulances[0]
                    ? [
                        ambulances[0].currentLocation.latitude,
                        ambulances[0].currentLocation.longitude
                      ]
                    : CHENNAI_CENTER
                }
                zoom={10}
                height="350px"
                ambulances={ambulances}
                accidents={openAccidents}
              />
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl p-5 shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[#101B2D]">My Fleet Status</h2>
                <Link to="/ambulance/profile" className="text-xs text-[#2563EB] hover:underline">
                  Manage
                </Link>
              </div>
              {ambulances.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No ambulances registered under your account yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {ambulances.map((amb) => (
                    <div
                      key={amb._id}
                      className="p-3.5 rounded-lg border border-slate-200 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-sm text-[#101B2D]">{amb.vehicleNumber}</p>
                        <p className="text-xs text-slate-500">
                          Driver: {amb.driverName} | {amb.contactNumber}
                        </p>
                      </div>
                      <StatusBadge status={amb.availabilityStatus} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AmbulanceDashboard;
