import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import api from '../../services/api';

const HospitalManagementPage = () => {
  const [hospitals, setHospitals] = useState([]);

  useEffect(() => {
    api.get('/hospitals').then((res) => setHospitals(res.data.hospitals || []));
  }, []);

  return (
    <DashboardLayout title="Hospital Network Management">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Hospital Name</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">Beds (Avail/Total)</th>
              <th className="px-4 py-3">ICU</th>
              <th className="px-4 py-3">Trauma Care</th>
              <th className="px-4 py-3">Readiness</th>
              <th className="px-4 py-3">Contact</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {hospitals.map((h) => (
              <tr key={h._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-[#101B2D]">{h.hospitalName}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{h.address}</td>
                <td className="px-4 py-3">
                  {h.availableBeds} / {h.totalBeds}
                </td>
                <td className="px-4 py-3">
                  {h.icuAvailability ? `Yes (${h.icuBedsAvailable})` : 'No'}
                </td>
                <td className="px-4 py-3">{h.traumaCareAvailability ? 'Yes' : 'No'}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={h.emergencyReadiness} />
                </td>
                <td className="px-4 py-3 text-xs">{h.contactNumber}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

export default HospitalManagementPage;
