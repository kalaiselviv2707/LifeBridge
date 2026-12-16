import { useEffect, useState } from 'react';
import { Crosshair } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { CHENNAI_CENTER } from '../../utils/constants';

const EmergencyReadinessPage = () => {
  const { addToast } = useNotifications();
  const [hospital, setHospital] = useState(null);
  const [locating, setLocating] = useState(false);
  const [form, setForm] = useState({
    hospitalName: '',
    address: '',
    latitude: CHENNAI_CENTER[0],
    longitude: CHENNAI_CENTER[1],
    totalBeds: 50,
    availableBeds: 15,
    icuAvailability: true,
    icuBedsAvailable: 5,
    traumaCareAvailability: true,
    emergencyReadiness: 'READY',
    contactNumber: ''
  });

  useEffect(() => {
    const load = async () => {
      const res = await api.get('/hospitals?mine=true');
      const h = res.data.hospitals?.[0];
      if (h) {
        setHospital(h);
        setForm({
          hospitalName: h.hospitalName,
          address: h.address,
          latitude: h.location.latitude,
          longitude: h.location.longitude,
          totalBeds: h.totalBeds,
          availableBeds: h.availableBeds,
          icuAvailability: h.icuAvailability,
          icuBedsAvailable: h.icuBedsAvailable || 0,
          traumaCareAvailability: h.traumaCareAvailability,
          emergencyReadiness: h.emergencyReadiness,
          contactNumber: h.contactNumber
        });
      }
    };
    load();
  }, []);

  const captureGps = () => {
    if (!navigator.geolocation) {
      addToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6))
        }));
        setLocating(false);
        addToast('Current GPS coordinates captured. Click Save to apply.', 'success');
      },
      () => {
        setLocating(false);
        addToast('Unable to fetch GPS. Please enter coordinates manually.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (hospital) {
        await api.patch(`/hospitals/${hospital._id}/readiness`, {
          emergencyReadiness: form.emergencyReadiness,
          icuAvailability: form.icuAvailability,
          traumaCareAvailability: form.traumaCareAvailability,
          contactNumber: form.contactNumber
        });
        const locRes = await api.patch(`/hospitals/${hospital._id}/location`, {
          latitude: Number(form.latitude),
          longitude: Number(form.longitude)
        });
        setHospital(locRes.data.hospital);
        addToast('Hospital readiness & GPS location updated!', 'success');
      } else {
        const res = await api.post('/hospitals', form);
        setHospital(res.data.hospital);
        addToast('Hospital registered successfully!', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Hospital Registration & Emergency Readiness">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 max-w-2xl">
        <h2 className="font-semibold text-[#101B2D] mb-4">
          {hospital ? `Update Readiness: ${hospital.hospitalName}` : 'Register Hospital'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!hospital && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Hospital Name
                </label>
                <input
                  type="text"
                  required
                  value={form.hospitalName}
                  onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Hospital GPS Location
              </span>
              <button
                type="button"
                onClick={captureGps}
                disabled={locating}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#101B2D] disabled:opacity-60"
              >
                <Crosshair className="w-3.5 h-3.5 text-[#2563EB]" />
                {locating ? 'Fetching GPS...' : 'Use Current GPS'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Emergency Department Readiness
              </label>
              <select
                value={form.emergencyReadiness}
                onChange={(e) => setForm({ ...form, emergencyReadiness: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="READY">READY</option>
                <option value="LIMITED">LIMITED</option>
                <option value="FULL">FULL</option>
                <option value="OFFLINE">OFFLINE</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Emergency Contact Number
              </label>
              <input
                type="text"
                required
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.icuAvailability}
                onChange={(e) => setForm({ ...form, icuAvailability: e.target.checked })}
              />
              ICU Available
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.traumaCareAvailability}
                onChange={(e) => setForm({ ...form, traumaCareAvailability: e.target.checked })}
              />
              Trauma Care Available
            </label>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold"
          >
            {hospital ? 'Save Readiness Settings' : 'Register Hospital'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default EmergencyReadinessPage;
