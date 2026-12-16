import { useEffect, useRef, useState } from 'react';
import { Crosshair, Play, Square } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import MapView from '../../components/MapView';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { CHENNAI_CENTER } from '../../utils/constants';

const LiveTrackingPage = () => {
  const { addToast } = useNotifications();
  const [ambulances, setAmbulances] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [simulating, setSimulating] = useState(false);
  const simTimerRef = useRef(null);

  const loadAmbulances = async () => {
    const res = await api.get('/ambulances?mine=true');
    const list = res.data.ambulances || [];
    setAmbulances(list);
    if (!selectedId && list[0]) {
      setSelectedId(list[0]._id);
    }
  };

  useEffect(() => {
    loadAmbulances();
    return () => {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, []);

  const selectedAmb = ambulances.find((a) => a._id === selectedId) || ambulances[0];

  const pushGpsUpdate = async (lat, lng) => {
    if (!selectedAmb) return;
    await api.patch(`/ambulances/${selectedAmb._id}/location`, {
      latitude: lat,
      longitude: lng
    });
    setAmbulances((prev) =>
      prev.map((a) =>
        a._id === selectedAmb._id
          ? { ...a, currentLocation: { latitude: lat, longitude: lng, updatedAt: new Date() } }
          : a
      )
    );
  };

  const handleBrowserGps = () => {
    if (!navigator.geolocation || !selectedAmb) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await pushGpsUpdate(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6))
        );
        addToast('Live GPS location updated', 'success');
      },
      () => addToast('GPS unavailable. Use Simulation Mode instead.', 'error')
    );
  };

  const toggleSimulation = () => {
    if (simulating) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
      setSimulating(false);
      addToast('Ambulance movement simulation stopped', 'info');
      return;
    }

    if (!selectedAmb) return;
    setSimulating(true);
    addToast('Ambulance movement simulation started (updates every 3s)', 'success');

    let currentLat = selectedAmb.currentLocation.latitude;
    let currentLng = selectedAmb.currentLocation.longitude;

    simTimerRef.current = setInterval(async () => {
      const targetLat = selectedAmb.assignedAccident?.location?.latitude;
      const targetLng = selectedAmb.assignedAccident?.location?.longitude;

      if (targetLat && targetLng) {
        currentLat = Number((currentLat + (targetLat - currentLat) * 0.15).toFixed(6));
        currentLng = Number((currentLng + (targetLng - currentLng) * 0.15).toFixed(6));
      } else {
        currentLat = Number((currentLat + 0.0012).toFixed(6));
        currentLng = Number((currentLng + 0.001).toFixed(6));
      }

      try {
        await pushGpsUpdate(currentLat, currentLng);
      } catch {
        // Ignore transient network errors during demo simulation
      }
    }, 3000);
  };

  return (
    <DashboardLayout title="Live Ambulance Tracking & Simulation">
      <div className="space-y-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-600">Select Unit:</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {ambulances.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.vehicleNumber} ({a.availabilityStatus})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleBrowserGps}
              disabled={!selectedAmb}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Crosshair className="w-4 h-4" />
              Push Live GPS
            </button>
            <button
              onClick={toggleSimulation}
              disabled={!selectedAmb}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-semibold ${
                simulating ? 'bg-[#DC2626] hover:bg-red-700' : 'bg-[#16A34A] hover:bg-green-700'
              }`}
            >
              {simulating ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {simulating ? 'Stop Simulation' : 'Start Movement Simulation'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
          <MapView
            center={
              selectedAmb
                ? [selectedAmb.currentLocation.latitude, selectedAmb.currentLocation.longitude]
                : CHENNAI_CENTER
            }
            zoom={13}
            height="460px"
            ambulances={ambulances}
            accidents={selectedAmb?.assignedAccident ? [selectedAmb.assignedAccident] : []}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LiveTrackingPage;
