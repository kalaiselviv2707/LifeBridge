import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import api from '../../services/api';

const AmbulanceManagementPage = () => {
  const [ambulances, setAmbulances] = useState([]);

  useEffect(() => {
    api.get('/ambulances').then((res) => setAmbulances(res.data.ambulances || []));
  }, []);

  return (
    <DashboardLayout title="Ambulance Fleet Management">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Vehicle Number</th>
              <th className="px-4 py-3">Driver</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Current GPS</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Assigned Accident</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ambulances.map((a) => (
              <tr key={a._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-[#101B2D]">{a.vehicleNumber}</td>
                <td className="px-4 py-3">{a.driverName}</td>
                <td className="px-4 py-3">{a.contactNumber}</td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {a.currentLocation.latitude.toFixed(4)}, {a.currentLocation.longitude.toFixed(4)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={a.availabilityStatus} />
                </td>
                <td className="px-4 py-3 text-xs">
                  {a.assignedAccident?.accidentId || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

export default AmbulanceManagementPage;
