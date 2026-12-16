import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { CHENNAI_CENTER } from '../../utils/constants';

const AmbulanceProfilePage = () => {
  const { addToast } = useNotifications();
  const [ambulances, setAmbulances] = useState([]);
  const [form, setForm] = useState({
    vehicleNumber: '',
    driverName: '',
    contactNumber: '',
    latitude: CHENNAI_CENTER[0],
    longitude: CHENNAI_CENTER[1]
  });

  const load = async () => {
    const res = await api.get('/ambulances?mine=true');
    setAmbulances(res.data.ambulances || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await api.post('/ambulances', form);
      addToast('Ambulance registered successfully!', 'success');
      setForm({
        vehicleNumber: '',
        driverName: '',
        contactNumber: '',
        latitude: CHENNAI_CENTER[0],
        longitude: CHENNAI_CENTER[1]
      });
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Ambulance Profile & Registration">
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="font-semibold text-[#101B2D] mb-4">Register New Ambulance</h2>
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Vehicle Registration Number
              </label>
              <input
                type="text"
                required
                placeholder="TN-01-LB-9999"
                value={form.vehicleNumber}
                onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Driver Name</label>
              <input
                type="text"
                required
                value={form.driverName}
                onChange={(e) => setForm({ ...form, driverName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Contact Number
              </label>
              <input
                type="tel"
                required
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold"
            >
              Register Ambulance
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="font-semibold text-[#101B2D] mb-4">Registered Ambulances</h2>
          {ambulances.length === 0 ? (
            <p className="text-sm text-slate-500">No ambulances registered yet.</p>
          ) : (
            <div className="space-y-3">
              {ambulances.map((a) => (
                <div
                  key={a._id}
                  className="p-4 rounded-lg border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-[#101B2D]">{a.vehicleNumber}</p>
                    <p className="text-xs text-slate-500">
                      Driver: {a.driverName} | {a.contactNumber}
                    </p>
                    <p className="text-xs text-slate-400">
                      GPS: {a.currentLocation.latitude}, {a.currentLocation.longitude}
                    </p>
                  </div>
                  <StatusBadge status={a.availabilityStatus} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AmbulanceProfilePage;
