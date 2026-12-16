import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge, UrgencyBadge } from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { getSocket } from '../../services/socket';

const IncomingPatientsPage = () => {
  const { addToast } = useNotifications();
  const [assignments, setAssignments] = useState([]);
  const [confirmItem, setConfirmItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get('/assignments');
      setAssignments(res.data.assignments || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    if (!socket) return;
    socket.on('assignment:created', load);
    socket.on('assignment:updated', load);
    return () => {
      socket.off('assignment:created', load);
      socket.off('assignment:updated', load);
    };
  }, []);

  const confirmArrival = async () => {
    if (!confirmItem) return;
    try {
      await api.patch(`/assignments/${confirmItem._id}/status`, {
        assignmentStatus: 'COMPLETED'
      });
      addToast('Patient arrival confirmed & emergency marked COMPLETED.', 'success');
      setConfirmItem(null);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to confirm arrival', 'error');
      setConfirmItem(null);
    }
  };

  return (
    <DashboardLayout title="Incoming Patients & Ambulances">
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading incoming patients...</div>
      ) : assignments.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-sm text-slate-500 border border-slate-200">
          No incoming ambulance assignments at this time.
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <div
              key={a._id}
              className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#101B2D]">{a.accidentId?.accidentId}</span>
                  <UrgencyBadge urgency={a.accidentId?.reportedUrgency} />
                  <StatusBadge status={a.assignmentStatus} />
                </div>
                <p className="text-sm text-slate-700">
                  {a.accidentId?.accidentType} — Estimated Injured:{' '}
                  <strong>{a.accidentId?.injuredCount}</strong>
                </p>
                <p className="text-xs text-slate-500">
                  Ambulance: <strong>{a.ambulanceId?.vehicleNumber}</strong> (Driver:{' '}
                  {a.ambulanceId?.driverName}, {a.ambulanceId?.contactNumber}) | ETA:{' '}
                  <strong>{a.estimatedArrival?.totalEstimatedMinutes || '--'} mins</strong>
                </p>
              </div>

              {a.assignmentStatus !== 'COMPLETED' && a.assignmentStatus !== 'CANCELLED' && (
                <button
                  onClick={() => setConfirmItem(a)}
                  className="px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-green-700 text-white text-xs font-semibold"
                >
                  Confirm Patient Arrival
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmItem)}
        title="Confirm Patient Arrival"
        message={`Confirm that patient(s) from ${confirmItem?.accidentId?.accidentId} arrived via ${confirmItem?.ambulanceId?.vehicleNumber}?`}
        confirmLabel="Confirm Arrival"
        onConfirm={confirmArrival}
        onCancel={() => setConfirmItem(null)}
      />
    </DashboardLayout>
  );
};

export default IncomingPatientsPage;
