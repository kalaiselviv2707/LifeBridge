import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

const BedAvailabilityPage = () => {
  const { addToast } = useNotifications();
  const [hospital, setHospital] = useState(null);
  const [totalBeds, setTotalBeds] = useState(0);
  const [availableBeds, setAvailableBeds] = useState(0);
  const [icuBedsAvailable, setIcuBedsAvailable] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await api.get('/hospitals?mine=true');
      const h = res.data.hospitals?.[0];
      if (h) {
        setHospital(h);
        setTotalBeds(h.totalBeds);
        setAvailableBeds(h.availableBeds);
        setIcuBedsAvailable(h.icuBedsAvailable || 0);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!hospital) return;
    setSaving(true);
    try {
      const res = await api.patch(`/hospitals/${hospital._id}/readiness`, {
        totalBeds: Number(totalBeds),
        availableBeds: Number(availableBeds),
        icuBedsAvailable: Number(icuBedsAvailable),
        icuAvailability: Number(icuBedsAvailable) > 0
      });
      setHospital(res.data.hospital);
      addToast('Bed availability updated!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Bed Availability Management">
      {!hospital ? (
        <div className="bg-white rounded-xl p-8 text-center text-sm text-slate-500 border border-slate-200">
          Register your hospital first under Emergency Readiness.
        </div>
      ) : (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 max-w-lg">
          <h2 className="font-semibold text-[#101B2D] mb-1">{hospital.hospitalName}</h2>
          <p className="text-xs text-slate-500 mb-5">
            Keep real-time bed counts accurate for the resource coordination engine.
          </p>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Total Beds</label>
              <input
                type="number"
                min="0"
                required
                value={totalBeds}
                onChange={(e) => setTotalBeds(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Available Beds
              </label>
              <input
                type="number"
                min="0"
                max={totalBeds}
                required
                value={availableBeds}
                onChange={(e) => setAvailableBeds(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Available ICU Beds
              </label>
              <input
                type="number"
                min="0"
                required
                value={icuBedsAvailable}
                onChange={(e) => setIcuBedsAvailable(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold"
            >
              {saving ? 'Saving...' : 'Update Bed Availability'}
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default BedAvailabilityPage;
