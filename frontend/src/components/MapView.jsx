import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  Circle,
  useMap,
  useMapEvents
} from 'react-leaflet';
import L from 'leaflet';
import { DEFAULT_TN_CENTER } from '../utils/constants';

const createDivIcon = (color, label) =>
  L.divIcon({
    className: 'custom-lifebridge-marker',
    html: `<div style="background:${color};color:#fff;width:28px;height:28px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });

const accidentIcon = createDivIcon('#DC2626', '!');
const ambulanceIcon = createDivIcon('#2563EB', 'A');
const hospitalIcon = createDivIcon('#16A34A', 'H');

const MapRecenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && Array.isArray(center) && center.length === 2) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

const LocationClickHandler = ({ onSelectLocation }) => {
  useMapEvents({
    click(e) {
      if (onSelectLocation) {
        onSelectLocation({
          latitude: Number(e.latlng.lat.toFixed(6)),
          longitude: Number(e.latlng.lng.toFixed(6))
        });
      }
    }
  });
  return null;
};

const MapView = ({
  center = DEFAULT_TN_CENTER,
  zoom = 7,
  height = '420px',
  accidents = [],
  ambulances = [],
  hospitals = [],
  hotspots = [],
  selectedPoint = null,
  onSelectLocation = null
}) => {
  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm">
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {center && <MapRecenter center={center} />}
        {onSelectLocation && <LocationClickHandler onSelectLocation={onSelectLocation} />}

        {selectedPoint && (
          <Marker position={[selectedPoint.latitude, selectedPoint.longitude]} icon={accidentIcon}>
            <Popup>
              Selected Accident Location
              <br />
              {selectedPoint.latitude}, {selectedPoint.longitude}
            </Popup>
          </Marker>
        )}

        {accidents.map((acc) => (
          <Marker
            key={acc._id || acc.accidentId}
            position={[acc.location.latitude, acc.location.longitude]}
            icon={accidentIcon}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-[#DC2626]">{acc.accidentId}</p>
                <p className="font-medium">{acc.accidentType}</p>
                <p>Urgency: {acc.reportedUrgency} | Injured: {acc.injuredCount}</p>
                <p>Status: {acc.status}</p>
                {acc.location.address && <p className="text-slate-500">{acc.location.address}</p>}
              </div>
            </Popup>
          </Marker>
        ))}

        {ambulances.map((amb) => (
          <Marker
            key={amb._id || amb.vehicleNumber}
            position={[amb.currentLocation.latitude, amb.currentLocation.longitude]}
            icon={ambulanceIcon}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-[#2563EB]">{amb.vehicleNumber}</p>
                <p>Driver: {amb.driverName}</p>
                <p>Status: {amb.availabilityStatus}</p>
                <p>Contact: {amb.contactNumber}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {hospitals.map((hosp) => (
          <Marker
            key={hosp._id || hosp.hospitalName}
            position={[hosp.location.latitude, hosp.location.longitude]}
            icon={hospitalIcon}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-[#16A34A]">{hosp.hospitalName}</p>
                <p>Readiness: {hosp.emergencyReadiness}</p>
                <p>
                  Beds: {hosp.availableBeds}/{hosp.totalBeds}
                </p>
                <p>
                  ICU: {hosp.icuAvailability ? 'Yes' : 'No'} | Trauma:{' '}
                  {hosp.traumaCareAvailability ? 'Yes' : 'No'}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {hotspots.map((spot) => (
          <Circle
            key={spot.clusterKey}
            center={[spot.latitude, spot.longitude]}
            radius={spot.isHighFrequency ? 3500 : 1800}
            pathOptions={{
              color: spot.isHighFrequency ? '#DC2626' : '#F59E0B',
              fillColor: spot.isHighFrequency ? '#DC2626' : '#F59E0B',
              fillOpacity: 0.25
            }}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold">{spot.areaLabel}</p>
                <p>Reported Accidents: {spot.count}</p>
                <p>Total Injured: {spot.totalInjured}</p>
                <p>High/Critical: {spot.criticalOrHighCount}</p>
              </div>
            </Popup>
          </Circle>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
