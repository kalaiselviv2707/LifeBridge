import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import MapView from '../../components/MapView';
import { StatusBadge, UrgencyBadge } from '../../components/StatusBadge';
import api, { getBackendAssetUrl } from '../../services/api';

const ReportDetailsPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/accidents/${id}`);
        setData(res.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout title="Accident Details">
        <div className="p-8 text-center text-sm text-slate-500">Loading details...</div>
      </DashboardLayout>
    );
  }

  if (!data?.accident) {
    return (
      <DashboardLayout title="Accident Details">
        <div className="p-8 text-center text-sm text-red-600">Accident report not found.</div>
      </DashboardLayout>
    );
  }

  const { accident, assignment } = data;

  return (
    <DashboardLayout title={`Report ${accident.accidentId}`}>
      <div className="space-y-6">
        <Link to="/public/reports" className="text-sm text-[#2563EB] hover:underline">
          &larr; Back to My Reports
        </Link>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#101B2D]">{accident.accidentId}</h2>
              <StatusBadge status={accident.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Type</p>
                <p className="font-medium">{accident.accidentType}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Reported Urgency</p>
                <UrgencyBadge urgency={accident.reportedUrgency} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Injured Count</p>
                <p className="font-medium">{accident.injuredCount}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Reported At</p>
                <p className="font-medium">{new Date(accident.reportedAt).toLocaleString()}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500">Description</p>
              <p className="text-sm text-slate-700 mt-1">{accident.description}</p>
            </div>

            {accident.images?.length > 0 && (
              <div>
                <p className="text-xs text-slate-500 mb-2">Uploaded Photos</p>
                <div className="grid grid-cols-2 gap-2">
                  {accident.images.map((img) => (
                    <img
                      key={img}
                      src={getBackendAssetUrl(img)}
                      alt="Accident"
                      className="rounded-lg h-28 w-full object-cover border border-slate-200"
                    />
                  ))}
                </div>
              </div>
            )}

            {assignment && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm space-y-1">
                <p className="font-semibold text-[#101B2D]">Assigned Emergency Response</p>
                <p>Ambulance: {assignment.ambulanceId?.vehicleNumber}</p>
                <p>Destination Hospital: {assignment.hospitalId?.hospitalName}</p>
                <p>Assignment Status: {assignment.assignmentStatus}</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <h3 className="font-semibold text-sm text-[#101B2D] mb-3">Incident Map</h3>
            <MapView
              center={[accident.location.latitude, accident.location.longitude]}
              zoom={13}
              height="360px"
              accidents={[accident]}
              ambulances={assignment?.ambulanceId ? [assignment.ambulanceId] : []}
              hospitals={assignment?.hospitalId ? [assignment.hospitalId] : []}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReportDetailsPage;
