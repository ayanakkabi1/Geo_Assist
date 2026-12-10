import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function GeoMap({
  center = [32.2994, -9.2372],
  zoom = 13,
  markers = [],
}) {
  return (
    <div className="h-[320px] w-full overflow-hidden rounded-[3px] border border-[#D4D4D4] bg-[#E7E9E7] sm:h-[450px]">
      <MapContainer center={center} zoom={zoom} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((item) => (
          <Marker key={item.id} position={item.position}>
            <Popup>
              <strong>{item.title}</strong>
              {item.description && (
                <p className="mt-1 text-xs">{item.description}</p>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}