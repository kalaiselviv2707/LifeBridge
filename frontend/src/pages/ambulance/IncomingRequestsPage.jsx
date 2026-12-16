import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge, UrgencyBadge } from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { getSocket } from '../../services/socket';

const IncomingRequestsPage = () => {
  const { addToast } = useNotifications();
  const [accidents, setAccidents] = useState([]);
  const [myAmbulances, setMyAmbulances] = useState([]);
  const [selectedAmbByAcc, setSelectedAmbByAcc] = useState({});
  const [recommendations, setRecommendations] = useState({});
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [accRes, ambRes] = await Promise.all([
        api.get('/accidents?status=REPORTED'),
        api.get('/ambulances?mine=true&status=AVAILABLE')
      ]);
      const list = accRes.data.accidents || [];
      setAccidents(list);
      setMyAmbulances(ambRes.data.ambulances || []);

      // Fetch intelligent recommendations for each incoming accident
      const recEntries = await Promise.all(
        list.map(async (acc) => {
          try {
            const r = await api.get(`/assignments/recommend/${acc._id}`);
            return [acc._id, r.data.recommendation];
          } catch {
            return [acc._id, null];
          }
        })
      );
      setRecommendations(Object.fromEntries(recEntries));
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
    return () => {
      socket.off('accident:new', loadData);
      socket.off('assignment:created', loadData);
    };
  }, []);

  const handleAcceptRequest = async () => {
    if (!confirmTarget) return;
    const { accident, ambulanceId, hospitalId } = confirmTarget;
    try {
      await api.post('/assignments', {
        accidentId: accident._id,
        ambulanceId,
        hospitalId
      });
      addToast(`Assigned to ${accident.accidentId}`, 'success');
      setConfirmTarget(null);
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to accept request', 'error');
      setConfirmTarget(null);
    }
  };

  return (
    <DashboardLayout title="Incoming Accident Requests">
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading incoming alerts...</div>
      ) : accidents.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-sm text-slate-500 border border-slate-200">
          No pending un-assigned accident reports right now.
        </div>
      ) : (
        <div className="space-y-4">
          {accidents.map((acc) => {
            const rec = recommendations[acc._id];
            const chosenAmb =
              selectedAmbByAcc[acc._id] || myAmbulances[0]?._id || rec?.recommendedAmbulance?._id;
            const chosenHosp = rec?.recommendedHospital?._id;

            return (
              <div
                key={acc._id}
                className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#101B2D]">{acc.accidentId}</span>
                    <UrgencyBadge urgency={acc.reportedUrgency} />
                    <StatusBadge status={acc.status} />
                  </div>
                  <span className="text-xs text-slate-500">
                    Reported: {new Date(acc.reportedAt).toLocaleString()}
                  </span>
                </div>

                <p className="text-sm text-slate-700">{acc.description}</p>
                <p className="text-xs text-slate-500">
                  Type: <strong>{acc.accidentType}</strong> | Injured:{' '}
                  <strong>{acc.injuredCount}</strong> | Location:{' '}
                  {acc.location.address || `${acc.location.latitude}, ${acc.location.longitude}`}
                </p>

                {rec && (
                  <div className="p-3.5 rounded-lg bg-blue-50/70 border border-blue-200 text-xs space-y-1">
                    <p className="font-semibold text-[#101B2D]">
                      Intelligent Resource Coordination Recommendation
                    </p>
                    {rec.recommendedHospital ? (
                      <p className="text-slate-700">
                        Suggested Hospital: <strong>{rec.recommendedHospital.hospitalName}</strong>{' '}
                        (Score: {rec.recommendedHospital.suitabilityScore}/100,{' '}
                        {rec.recommendedHospital.distanceKm} km, ~
                        {rec.recommendedHospital.estimatedMinutes} min, Beds:{' '}
                        {rec.recommendedHospital.availableBeds})
                      </p>
                    ) : (
                      <p className="text-[#DC2626] font-medium">
                        Warning: No suitable hospital currently available.
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500 italic">{rec.disclaimer}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-slate-600">Select Ambulance:</label>
                    <select
                      value={chosenAmb || ''}
                      onChange={(e) =>
                        setSelectedAmbByAcc({ ...selectedAmbByAcc, [acc._id]: e.target.value })
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    >
                      {myAmbulances.length === 0 && <option value="">No available unit</option>}
                      {myAmbulances.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.vehicleNumber} ({a.driverName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    disabled={!chosenAmb || !chosenHosp}
                    onClick={() =>
                      setConfirmTarget({
                        accident: acc,
                        ambulanceId: chosenAmb,
                        hospitalId: chosenHosp
                      })
                    }
                    className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    Accept & Confirm Assignment
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Confirm Emergency Assignment"
        message={`Assign your ambulance to ${confirmTarget?.accident?.accidentId} and notify the recommended hospital?`}
        confirmLabel="Confirm Assignment"
        onConfirm={handleAcceptRequest}
        onCancel={() => setConfirmTarget(null)}
      />
    </DashboardLayout>
  );
};

export default IncomingRequestsPage;
