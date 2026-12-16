import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge, UrgencyBadge } from '../../components/StatusBadge';
import api from '../../services/api';

const MyReportsPage = () => {
  const [accidents, setAccidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/accidents');
        setAccidents(res.data.accidents || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout title="My Accident Reports">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-[#101B2D]">Submitted Emergency Reports</h2>
            <p className="text-xs text-slate-500">Track live status of accidents you reported.</p>
          </div>
          <Link
            to="/report-accident"
            className="px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
          >
            New Report
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading reports...</div>
        ) : accidents.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            You have not submitted any accident reports yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Accident ID</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Urgency</th>
                  <th className="px-4 py-3">Injured</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Reported At</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accidents.map((acc) => (
                  <tr key={acc._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-[#101B2D]">{acc.accidentId}</td>
                    <td className="px-4 py-3">{acc.accidentType}</td>
                    <td className="px-4 py-3">
                      <UrgencyBadge urgency={acc.reportedUrgency} />
                    </td>
                    <td className="px-4 py-3">{acc.injuredCount}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={acc.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(acc.reportedAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/public/reports/${acc._id}`}
                        className="text-[#2563EB] hover:underline font-medium"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyReportsPage;
