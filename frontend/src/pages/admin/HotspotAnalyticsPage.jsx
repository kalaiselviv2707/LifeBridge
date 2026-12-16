import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import MapView from '../../components/MapView';
import api from '../../services/api';
import { DEFAULT_TN_CENTER } from '../../utils/constants';

const ACCIDENT_TYPES = [
  '',
  'Two-wheeler accident',
  'Car accident',
  'Pedestrian accident',
  'Multi-vehicle accident',
  'Other'
];

const HotspotAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [accidentType, setAccidentType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadHotspots = async () => {
    const params = {};
    if (accidentType) params.accidentType = accidentType;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    const res = await api.get('/analytics/hotspots', { params });
    setData(res.data);
  };

  useEffect(() => {
    loadHotspots();
  }, [accidentType, startDate, endDate]);

  return (
    <DashboardLayout title="Road Accident Hotspot Analytics">
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Accident Type
            </label>
            <select
              value={accidentType}
              onChange={(e) => setAccidentType(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {ACCIDENT_TYPES.map((t) => (
                <option key={t || 'all'} value={t}>
                  {t || 'All Accident Types'}
                </option>
              ))}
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

        {data?.insufficientData && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
            <span>{data.notice}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <h2 className="font-semibold text-sm text-[#101B2D] mb-3">
              Geographic Hotspot Clusters ({data?.totalReportsAnalyzed || 0} stored reports)
            </h2>
            <MapView
              center={DEFAULT_TN_CENTER}
              zoom={7}
              height="420px"
              accidents={data?.accidents || []}
              hotspots={data?.hotspots || []}
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-xl p-5 shadow-sm border border-slate-200 overflow-y-auto max-h-[490px]">
            <h2 className="font-semibold text-sm text-[#101B2D] mb-3">
              Accident Counts by Location Zone
            </h2>
            <div className="space-y-3">
              {(data?.hotspots || []).map((spot) => (
                <div
                  key={spot.clusterKey}
                  className={`p-3.5 rounded-lg border ${
                    spot.isHighFrequency
                      ? 'border-red-200 bg-red-50/50'
                      : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-[#101B2D]">{spot.areaLabel}</p>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        spot.isHighFrequency
                          ? 'bg-[#DC2626] text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {spot.count} reports
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Total Injured: {spot.totalInjured} | High/Critical: {spot.criticalOrHighCount}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HotspotAnalyticsPage;
