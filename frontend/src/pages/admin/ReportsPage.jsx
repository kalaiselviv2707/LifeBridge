import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge, UrgencyBadge } from '../../components/StatusBadge';
import api from '../../services/api';
import { exportToCsv } from '../../utils/constants';

const ReportsPage = () => {
  const [accidents, setAccidents] = useState([]);

  useEffect(() => {
    api.get('/accidents').then((res) => setAccidents(res.data.accidents || []));
  }, []);

  const handleExportCsv = () => {
    const rows = accidents.map((a) => ({
      AccidentID: a.accidentId,
      Type: a.accidentType,
      Urgency: a.reportedUrgency,
      InjuredCount: a.injuredCount,
      Status: a.status,
      Latitude: a.location.latitude,
      Longitude: a.location.longitude,
      Address: a.location.address,
      ReportedAt: new Date(a.reportedAt).toISOString()
    }));
    exportToCsv(`lifebridge-accidents-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  return (
    <DashboardLayout title="Accident History & CSV Reports">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-[#101B2D]">Stored Accident Reports</h2>
            <p className="text-xs text-slate-500">Total records: {accidents.length}</p>
          </div>
          <button
            onClick={handleExportCsv}
            disabled={accidents.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-green-700 text-white text-xs font-semibold disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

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
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accidents.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[#101B2D]">{a.accidentId}</td>
                  <td className="px-4 py-3">{a.accidentType}</td>
                  <td className="px-4 py-3">
                    <UrgencyBadge urgency={a.reportedUrgency} />
                  </td>
                  <td className="px-4 py-3">{a.injuredCount}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(a.reportedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReportsPage;
