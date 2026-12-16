import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Crosshair, MapPin, ShieldAlert, Upload } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import MapView from '../../components/MapView';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { CHENNAI_CENTER } from '../../utils/constants';

const ACCIDENT_TYPES = [
  'Two-wheeler accident',
  'Car accident',
  'Pedestrian accident',
  'Multi-vehicle accident',
  'Other'
];

const URGENCY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const ReportAccidentPage = () => {
  const { user } = useAuth();
  const { addToast } = useNotifications();

  const [form, setForm] = useState({
    accidentType: 'Two-wheeler accident',
    description: '',
    injuredCount: 1,
    reportedUrgency: 'HIGH',
    latitude: CHENNAI_CENTER[0],
    longitude: CHENNAI_CENTER[1],
    address: '',
    reporterName: user?.name || '',
    reporterPhone: user?.phone || ''
  });
  const [images, setImages] = useState([]);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null);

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
        addToast('Current GPS coordinates captured.', 'success');
      },
      () => {
        setLocating(false);
        addToast('Unable to fetch GPS. Please click on the map to select location.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        formData.append(key, val);
      });
      images.forEach((file) => formData.append('images', file));

      const res = await api.post('/accidents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSubmittedResult(res.data);
      addToast(`Emergency ${res.data.accident.accidentId} reported!`, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit accident report.';
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <PublicNavbar />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {submittedResult ? (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 max-w-3xl mx-auto">
            <div className="flex items-center gap-3 text-[#16A34A]">
              <CheckCircle2 className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold text-[#101B2D]">Emergency Report Submitted</h1>
                <p className="text-sm text-slate-600">
                  Command center and nearby responders have been notified in real time.
                </p>
              </div>
            </div>

            <div className="mt-6 grid sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs text-slate-500 uppercase">Unique Accident ID</p>
                <p className="text-lg font-bold text-[#DC2626]">
                  {submittedResult.accident.accidentId}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Current Status</p>
                <p className="text-lg font-semibold text-[#101B2D]">
                  {submittedResult.accident.status}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <MapView
                center={[
                  submittedResult.accident.location.latitude,
                  submittedResult.accident.location.longitude
                ]}
                zoom={13}
                height="280px"
                accidents={[submittedResult.accident]}
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => setSubmittedResult(null)}
                className="px-4 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700"
              >
                Report Another Incident
              </button>
              {user && (
                <Link
                  to="/public/reports"
                  className="px-4 py-2.5 rounded-lg bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200"
                >
                  View My Reports
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
              <div className="flex items-center gap-2.5 mb-6">
                <div className="p-2 rounded-lg bg-red-100 text-[#DC2626]">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-[#101B2D]">Report a Road Accident</h1>
                  <p className="text-xs text-slate-500">
                    Direct emergency dispatch — no pre-screening delays.
                  </p>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Accident Type *
                    </label>
                    <select
                      value={form.accidentType}
                      onChange={(e) => setForm({ ...form, accidentType: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                    >
                      {ACCIDENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Reported Urgency *
                    </label>
                    <select
                      value={form.reportedUrgency}
                      onChange={(e) => setForm({ ...form, reportedUrgency: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                    >
                      {URGENCY_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Estimated Injured People *
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="500"
                      required
                      value={form.injuredCount}
                      onChange={(e) => setForm({ ...form, injuredCount: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Landmark / Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Guindy Flyover, Chennai"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Accident Description *
                  </label>
                  <textarea
                    rows="3"
                    required
                    placeholder="Describe vehicles involved, visible injuries, or road blockage..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Reporter Name
                    </label>
                    <input
                      type="text"
                      placeholder="Your name"
                      value={form.reporterName}
                      onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Reporter Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91-9XXXXXXXXX"
                      value={form.reporterPhone}
                      onChange={(e) => setForm({ ...form, reporterPhone: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Accident Photographs (Optional, max 4)
                  </label>
                  <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-slate-300 text-sm text-slate-600 cursor-pointer hover:bg-slate-50">
                    <Upload className="w-4 h-4" />
                    <span>
                      {images.length > 0
                        ? `${images.length} image(s) selected`
                        : 'Select JPEG, PNG, or WEBP photos'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="hidden"
                      onChange={(e) => setImages(Array.from(e.target.files || []).slice(0, 4))}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white font-semibold text-sm transition disabled:opacity-60"
                >
                  {submitting ? 'Submitting Emergency Report...' : 'Submit Emergency Report'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#DC2626]" />
                    <h2 className="font-semibold text-sm text-[#101B2D]">
                      Accident Location (Click Map or Use GPS)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={captureGps}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    {locating ? 'Locating...' : 'Use My GPS'}
                  </button>
                </div>

                <MapView
                  center={[Number(form.latitude), Number(form.longitude)]}
                  zoom={12}
                  height="340px"
                  selectedPoint={{
                    latitude: Number(form.latitude),
                    longitude: Number(form.longitude)
                  }}
                  onSelectLocation={(coords) =>
                    setForm((prev) => ({
                      ...prev,
                      latitude: coords.latitude,
                      longitude: coords.longitude
                    }))
                  }
                />

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-500">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      value={form.latitude}
                      onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                      className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      value={form.longitude}
                      onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                      className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ReportAccidentPage;
