import { useEffect, useState } from 'react';
import { Ambulance, BedDouble, Building2, HeartPulse } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import MapView from '../../components/MapView';
import { StatusBadge } from '../../components/StatusBadge';
import api from '../../services/api';
import { CHENNAI_CENTER } from '../../utils/constants';

const HospitalDashboard = () => {
  const [hospital, setHospital] = useState(null);
  const [incoming, setIncoming] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [hospRes, assignRes] = await Promise.all([
          api.get('/hospitals?mine=true'),
          api.get('/assignments')
        ]);
        const myHosp = hospRes.data.hospitals?.[0] || null;
        setHospital(myHosp);
        setIncoming(
          (assignRes.data.assignments || []).filter((a) =>
            ['ASSIGNED', 'DISPATCHED', 'ARRIVED', 'TRANSPORTING'].includes(a.assignmentStatus)
          )
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout title="Hospital Administrator Dashboard">
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading hospital data...</div>
      ) : !hospital ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200 text-center">
          <p className="text-sm text-slate-600">
            No hospital is linked to your account yet. Register your hospital in{' '}
            <strong>Emergency Readiness</strong>.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Available Beds"
              value={`${hospital.availableBeds} / ${hospital.totalBeds}`}
              icon={BedDouble}
              accent="blue"
            />
            <StatCard
              title="ICU Beds"
              value={hospital.icuAvailability ? `${hospital.icuBedsAvailable} Ready` : 'Unavailable'}
              icon={HeartPulse}
              accent={hospital.icuAvailability ? 'green' : 'red'}
            />
            <StatCard
              title="Emergency Status"
              value={hospital.emergencyReadiness}
              icon={Building2}
              accent={hospital.emergencyReadiness === 'READY' ? 'green' : 'amber'}
            />
            <StatCard
              title="Incoming Ambulances"
              value={incoming.length}
              icon={Ambulance}
              accent="red"
            />
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-[#101B2D] mb-3">
                Hospital & Incoming Ambulance Map
              </h2>
              <MapView
                center={
                  hospital.location
                    ? [hospital.location.latitude, hospital.location.longitude]
                    : CHENNAI_CENTER
                }
                zoom={12}
                height="350px"
                hospitals={[hospital]}
                ambulances={incoming.map((i) => i.ambulanceId).filter(Boolean)}
                accidents={incoming.map((i) => i.accidentId).filter(Boolean)}
              />
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl p-5 shadow-sm border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[#101B2D]">Hospital Summary</h2>
                <StatusBadge status={hospital.emergencyReadiness} />
              </div>
              <p className="text-sm font-medium text-slate-800">{hospital.hospitalName}</p>
              <p className="text-xs text-slate-500">{hospital.address}</p>
              <p className="text-xs text-slate-600">Contact: {hospital.contactNumber}</p>
              <p className="text-xs text-slate-600">
                Trauma Care: {hospital.traumaCareAvailability ? 'Available' : 'Not Available'}
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default HospitalDashboard;
