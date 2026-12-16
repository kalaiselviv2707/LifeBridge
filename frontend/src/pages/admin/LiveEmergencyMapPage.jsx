import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import MapView from '../../components/MapView';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { DEFAULT_TN_CENTER } from '../../utils/constants';

const LiveEmergencyMapPage = () => {
  const [accidents, setAccidents] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [hospitals, setHospitals] = useState([]);

  const loadMapData = async () => {
    const [accRes, ambRes, hospRes] = await Promise.all([
      api.get('/accidents'),
      api.get('/ambulances'),
      api.get('/hospitals')
    ]);
    setAccidents(accRes.data.accidents || []);
    setAmbulances(ambRes.data.ambulances || []);
    setHospitals(hospRes.data.hospitals || []);
  };

  useEffect(() => {
    loadMapData();
    const socket = getSocket();
    if (!socket) return;

    const handleAmbLoc = ({ ambulanceId, currentLocation }) => {
      setAmbulances((prev) =>
        prev.map((a) => (a._id === ambulanceId ? { ...a, currentLocation } : a))
      );
    };

    socket.on('accident:new', loadMapData);
    socket.on('ambulance:location', handleAmbLoc);
    socket.on('assignment:updated', loadMapData);
    return () => {
      socket.off('accident:new', loadMapData);
      socket.off('ambulance:location', handleAmbLoc);
      socket.off('assignment:updated', loadMapData);
    };
  }, []);

  return (
    <DashboardLayout title="Live Emergency Operations Map">
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#DC2626] inline-block" /> Accidents (
            {accidents.length})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#2563EB] inline-block" /> Ambulances (
            {ambulances.length})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#16A34A] inline-block" /> Hospitals (
            {hospitals.length})
          </span>
        </div>

        <MapView
          center={DEFAULT_TN_CENTER}
          zoom={7}
          height="540px"
          accidents={accidents}
          ambulances={ambulances}
          hospitals={hospitals}
        />
      </div>
    </DashboardLayout>
  );
};

export default LiveEmergencyMapPage;
