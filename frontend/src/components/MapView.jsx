import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';

// Fix default Leaflet marker icons broken by Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Auto-fit the map bounds whenever the businesses list changes
const FitBounds = ({ positions }) => {
  const map = useMap();
  useEffect(() => {
    if (positions.length === 1) {
      map.setView(positions[0], 14);
    } else if (positions.length > 1) {
      map.fitBounds(positions, { padding: [40, 40] });
    }
  }, [map, positions]);
  return null;
};

const MapView = ({ businesses = [], center = [20.5937, 78.9629], zoom = 5, singleBusiness = null, userCoords = null }) => {
  const validBusinesses = singleBusiness
    ? (singleBusiness.location?.coordinates ? [singleBusiness] : [])
    : businesses.filter((b) => b.location?.coordinates?.length === 2);

  const positions = useMemo(
    () => validBusinesses.map((b) => [b.location.coordinates[1], b.location.coordinates[0]]),
    [validBusinesses],
  );

  const mapCenter = positions.length > 0 ? positions[0] : center;

  return (
    <div className="map-container">
      <MapContainer center={mapCenter} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {positions.length > 0 && <FitBounds positions={positions} />}
        {userCoords && (
          <CircleMarker
            center={[userCoords.lat, userCoords.lng]}
            radius={10}
            pathOptions={{ color: '#1a73e8', fillColor: '#4a90e2', fillOpacity: 0.9, weight: 3 }}
          >
            <Tooltip permanent direction="top" offset={[0, -12]}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>You are here</span>
            </Tooltip>
          </CircleMarker>
        )}
        {validBusinesses.map((biz) => (
          <Marker
            key={biz._id}
            position={[biz.location.coordinates[1], biz.location.coordinates[0]]}
          >
            <Popup>
              <div style={{ minWidth: 160 }}>
                <strong style={{ fontSize: 14 }}>{biz.name}</strong><br />
                <span style={{ color: '#666', fontSize: 12 }}>{biz.category}</span><br />
                <span style={{ color: '#f5a623' }}>{'★'.repeat(Math.round(biz.averageRating || 0))}</span>
                <span style={{ fontSize: 12, marginLeft: 4 }}>({biz.totalReviews || 0} reviews)</span><br />
                <span style={{ fontSize: 12 }}>{biz.address?.city}, {biz.address?.state}</span><br />
                {biz.slug && (
                  <a href={`/business/${biz.slug}`} style={{ fontSize: 12, color: '#e74c3c' }}>View Details →</a>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
