import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import { getSocket } from '../../services/socket';

const NEXT_STATUS_FLOW = {
  ASSIGNED: 'DISPATCHED',
  DISPATCHED: 'ARRIVED',
  ARRIVED: 'TRANSPORTING',
  TRANSPORTING: 'COMPLETED'
};

const AssignedEmergenciesPage = () => {
  const { addToast } = useNotifications();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAssignments = async () => {
    try {
      const res = await api.get('/assignments');
      setAssignments(res.data.assignments || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
    const socket = getSocket();
    if (!socket) return;
    socket.on('assignment:created', loadAssignments);
    socket.on('assignment:updated', loadAssignments);
    return () => {
      socket.off('assignment:created', loadAssignments);
      socket.off('assignment:updated', loadAssignments);
    };
  }, []);

  const updateStatus = async (assignmentId, nextStatus) => {
    try {
      await api.patch(`/assignments/${assignmentId}/status`, { assignmentStatus: nextStatus });
      addToast(`Status updated to ${nextStatus}`, 'success');
      loadAssignments();
    } catch (err) {
      addToast(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Assigned Emergencies">
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading assignments...</div>
      ) : assignments.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-sm text-slate-500 border border-slate-200">
          No emergency assignments found for your ambulances.
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => {
            const nextStatus = NEXT_STATUS_FLOW[a.assignmentStatus];
            return (
              <div
                key={a._id}
                className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-[#101B2D]">
                      {a.accidentId?.accidentId} — {a.ambulanceId?.vehicleNumber}
                    </span>
                    <p className="text-xs text-slate-500">
                      {a.accidentId?.accidentType} | Injured: {a.accidentId?.injuredCount}
                    </p>
                  </div>
                  <StatusBadge status={a.assignmentStatus} />
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg">
                  <div>
                    <p className="text-slate-500">Accident Location</p>
                    <p className="font-medium text-slate-800">
                      {a.accidentId?.location?.address ||
                        `${a.accidentId?.location?.latitude}, ${a.accidentId?.location?.longitude}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Suggested Destination Hospital</p>
                    <p className="font-medium text-slate-800">
                      {a.hospitalId?.hospitalName} ({a.hospitalId?.contactNumber})
                    </p>
                  </div>
                </div>

                {nextStatus && (
                  <div className="flex justify-end">
                    <button
                      onClick={() => updateStatus(a._id, nextStatus)}
                      className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                    >
                      Mark as {nextStatus}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
};

export default AssignedEmergenciesPage;
