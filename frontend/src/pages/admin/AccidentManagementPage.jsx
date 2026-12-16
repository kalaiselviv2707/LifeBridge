import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { StatusBadge, UrgencyBadge } from '../../components/StatusBadge';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

const AccidentManagementPage = () => {
  const { addToast } = useNotifications();
  const [accidents, setAccidents] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeRec, setActiveRec] = useState(null);
  const [selectedAccident, setSelectedAccident] = useState(null);
  const [selectedAmb, setSelectedAmb] = useState('');
  const [selectedHosp, setSelectedHosp] = useState('');

  const loadAccidents = async () => {
    const params = {};
    if (search) params.search = search;
    if (status) params.status = status;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    const res = await api.get('/accidents', { params });
    setAccidents(res.data.accidents || []);
  };

  useEffect(() => {
    loadAccidents();
  }, [status, startDate, endDate]);

  const openCoordinator = async (acc) => {
    setSelectedAccident(acc);
    const res = await api.get(`/assignments/recommend/${acc._id}`);
    const rec = res.data.recommendation;
    setActiveRec(rec);
    setSelectedAmb(rec.recommendedAmbulance?._id || '');
    setSelectedHosp(rec.recommendedHospital?._id || '');
  };

  const handleConfirmDispatch = async () => {
    if (!selectedAccident) return;
    try {
      await api.post('/assignments', {
        accidentId: selectedAccident._id,
        ambulanceId: selectedAmb,
        hospitalId: selectedHosp
      });
      addToast(`Resources dispatched to ${selectedAccident.accidentId}`, 'success');
      setSelectedAccident(null);
      setActiveRec(null);
      loadAccidents();
    } catch (err) {
      addToast(err.response?.data?.message || 'Dispatch failed', 'error');
    }
  };

  return (
    <DashboardLayout title="Accident Management & Smart Dispatch">
      <div className="space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Search by Accident ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="LB-ACC-2027-..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                onClick={loadAccidents}
                className="px-3 py-2 rounded-lg bg-[#2563EB] text-white text-sm"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">All Statuses</option>
              <option value="REPORTED">REPORTED</option>
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="DISPATCHED">DISPATCHED</option>
              <option value="ARRIVED">ARRIVED</option>
              <option value="TRANSPORTING">TRANSPORTING</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Accident ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Injured</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Status</th>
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
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {acc.location.address || `${acc.location.latitude}, ${acc.location.longitude}`}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={acc.status} />
                  </td>
                  <td className="px-4 py-3">
                    {acc.status === 'REPORTED' ? (
                      <button
                        onClick={() => openCoordinator(acc)}
                        className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                      >
                        Coordinate & Assign
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Coordinated</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Intelligent Coordination Modal */}
      {selectedAccident && activeRec && (
        <div className="fixed inset-0 z-[9980] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-[#101B2D]">
              Intelligent Coordination for {selectedAccident.accidentId}
            </h3>

            {!activeRec.availability.hasAvailableAmbulance && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626] font-medium">
                No ambulances are currently AVAILABLE.
              </div>
            )}
            {!activeRec.availability.hasAvailableHospital && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626] font-medium">
                No hospitals with available beds and READY/LIMITED status found.
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ranked Available Ambulances (by distance & ETA)
              </label>
              <select
                value={selectedAmb}
                onChange={(e) => setSelectedAmb(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {activeRec.rankedAmbulances.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.vehicleNumber} — {a.distanceKm} km (~{a.estimatedMinutes} min) | Driver:{' '}
                    {a.driverName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ranked Suitable Hospitals (multi-factor score)
              </label>
              <select
                value={selectedHosp}
                onChange={(e) => setSelectedHosp(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {activeRec.rankedHospitals.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.hospitalName} — Score {h.suitabilityScore}/100 ({h.distanceKm} km, Beds:{' '}
                    {h.availableBeds}, ICU: {h.icuAvailability ? 'Yes' : 'No'}, Trauma:{' '}
                    {h.traumaCareAvailability ? 'Yes' : 'No'})
                  </option>
                ))}
              </select>
            </div>

            <p className="text-[11px] text-slate-500 italic">{activeRec.disclaimer}</p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setSelectedAccident(null);
                  setActiveRec(null);
                }}
                className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                disabled={!selectedAmb || !selectedHosp}
                onClick={handleConfirmDispatch}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50"
              >
                Confirm Dispatch
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AccidentManagementPage;
