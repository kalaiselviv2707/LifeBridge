import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import api from '../../services/api';

const AssignmentManagementPage = () => {
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    api.get('/assignments').then((res) => setAssignments(res.data.assignments || []));
  }, []);

  return (
    <DashboardLayout title="Assignment Management">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Accident ID</th>
              <th className="px-4 py-3">Ambulance</th>
              <th className="px-4 py-3">Hospital</th>
              <th className="px-4 py-3">ETA (min)</th>
              <th className="px-4 py-3">Assigned At</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assignments.map((a) => (
              <tr key={a._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-[#101B2D]">
                  {a.accidentId?.accidentId}
                </td>
                <td className="px-4 py-3">{a.ambulanceId?.vehicleNumber}</td>
                <td className="px-4 py-3">{a.hospitalId?.hospitalName}</td>
                <td className="px-4 py-3">
                  {a.estimatedArrival?.totalEstimatedMinutes ?? '--'}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {new Date(a.assignedAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={a.assignmentStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

export default AssignmentManagementPage;
