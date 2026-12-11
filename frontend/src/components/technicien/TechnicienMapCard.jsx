import { useMemo, useState } from 'react';
import { Circle, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { useAuth } from '../../context/useAuth';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const defaultCenter = [32.2994, -9.2372];
const radii = [1, 5, 10, 25, 50];

const toRad = (deg) => (deg * Math.PI) / 180;

function distanceKm([lat1, lng1], [lat2, lng2]) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const formatKm = (km) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

const statutStyles = {
  A_PRENDRE_EN_CHARGE: 'bg-[#FFF0EA] text-[#F24E1E]',
  AFFECTEE: 'bg-[#E8EEF7] text-[#2F5D8A]',
  EN_COURS: 'bg-[#EFE9F7] text-[#5B3E8A]',
  TERMINEE: 'bg-[#E6F2EC] text-[#16845B]',
};

const statutLabels = {
  A_PRENDRE_EN_CHARGE: 'À prendre en charge',
  AFFECTEE: 'Affectée',
  EN_COURS: 'En cours',
  TERMINEE: 'Terminée',
};

export default function TechnicienMapCard({
  markers = [],
  loading = false,
  error = '',
  radiusKm: radiusKmProp,
  onRadiusChange,
}) {
  const { user } = useAuth();
  const [internalRadius, setInternalRadius] = useState(10);
  const radiusKm = radiusKmProp ?? internalRadius;
  const setRadiusKm = onRadiusChange ?? setInternalRadius;

  const userPosition = user?.lastPosition?.coordinates
    ? [user.lastPosition.coordinates[1], user.lastPosition.coordinates[0]]
    : null;

  const origin = userPosition ?? defaultCenter;

  const nearby = useMemo(
    () =>
      markers
        .map((marker) => ({
          ...marker,
          distance: distanceKm(origin, marker.position),
        }))
        .sort((a, b) => a.distance - b.distance)
        .filter((marker) => marker.distance <= radiusKm),
    [markers, origin, radiusKm],
  );

  return (
    <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
          Demandes proches
        </h3>
        <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7A7A7A]">
          Rayon
          <select
            value={radiusKm}
            onChange={(event) => setRadiusKm(Number(event.target.value))}
            className="rounded-[3px] border border-[#D4D4D4] bg-white px-2.5 py-1.5 text-[12px] font-normal normal-case tracking-normal text-[#141414] outline-none focus:border-[#141414]"
          >
            {radii.map((km) => (
              <option key={km} value={km}>
                {km} km
              </option>
            ))}
          </select>
        </label>
      </div>

      {!userPosition && !loading && !error && (
        <p className="mb-3 rounded-[3px] border border-[#F0E2DC] bg-[#FFF8F5] px-3 py-2 text-[12px] text-[#F24E1E]">
          Position non définie — les distances sont calculées depuis le centre de la carte.
          Utilisez « Ma position » pour un rayon précis.
        </p>
      )}

      {error ? (
        <div className="flex h-[320px] items-center justify-center rounded-[3px] border border-red-200 bg-red-50 px-5 text-center sm:h-[450px]">
          <p role="alert" className="text-[13px] text-red-700">{error}</p>
        </div>
      ) : loading ? (
        <div className="flex h-[320px] items-center justify-center rounded-[3px] border border-[#D4D4D4] bg-[#E7E9E7] px-5 text-center text-[13px] text-[#7A7A7A] sm:h-[450px]">
          Chargement des demandes…
        </div>
      ) : markers.length === 0 ? (
        <div className="flex h-[320px] flex-col items-center justify-center gap-2 rounded-[3px] border border-[#D4D4D4] bg-[#E7E9E7] px-5 text-center sm:h-[450px]">
          <p className="text-[14px] font-bold text-[#141414]">Aucune demande</p>
          <p className="max-w-xs text-[13px] text-[#7A7A7A]">
            Il n’y a actuellement aucune intervention à proximité.
          </p>
        </div>
      ) : (
        <>
          <div className="h-[320px] w-full overflow-hidden rounded-[3px] sm:h-[450px]">
            <MapContainer center={origin} zoom={radiusKm <= 1 ? 14 : radiusKm <= 10 ? 12 : 10} className="h-full w-full">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Circle
                center={origin}
                radius={radiusKm * 1000}
                pathOptions={{ color: '#F24E1E', weight: 1.5, fillOpacity: 0.06 }}
              />
              {userPosition && <Marker position={userPosition} />}
              {nearby.map((marker) => (
                <Marker key={marker.id} position={marker.position}>
                  <Popup>
                    <strong>{marker.title}</strong>
                    {marker.description && (
                      <p className="mt-1 text-xs">{marker.description}</p>
                    )}
                    <p className="mt-1 text-xs font-semibold">
                      À {formatKm(marker.distance)}
                    </p>
                    {marker.statut && (
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${statutStyles[marker.statut] ?? 'bg-[#F3F3F3] text-[#7A7A7A]'}`}
                      >
                        {statutLabels[marker.statut] ?? marker.statut}
                      </span>
                    )}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 text-[12px] text-[#7A7A7A]">
            <span>
              {nearby.length} demande{nearby.length > 1 ? 's' : ''} dans un rayon de {radiusKm} km
            </span>
            {nearby.length > 0 && (
              <span className="font-medium text-[#141414]">
                Plus proche : {formatKm(nearby[0].distance)}
              </span>
            )}
          </div>

          {nearby.length === 0 && markers.length > 0 && (
            <p className="mt-2 rounded-[3px] border border-[#D4D4D4] bg-[#F7F7F7] px-3 py-2 text-[12px] text-[#7A7A7A]">
              Aucune demande dans ce rayon — essayez d’augmenter le rayon de recherche.
            </p>
          )}
        </>
      )}
    </div>
  );
}
