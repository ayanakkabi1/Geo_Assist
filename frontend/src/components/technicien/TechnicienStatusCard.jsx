import { useState } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { useAuth } from '../../context/useAuth';
import { requestApi } from '../../lib/api';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const defaultCenter = [32.2994, -9.2372];

function ClickHandler({ onPick }) {
  useMapEvents({
    click(event) {
      onPick([event.latlng.lat, event.latlng.lng]);
    },
  });
  return null;
}

const toGeoJson = ([lat, lng]) => ({
  type: 'Point',
  coordinates: [lng, lat],
});

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Jamais enregistrée';

export default function TechnicienStatusCard() {
  const { user, token, updateUser } = useAuth();
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [locating, setLocating] = useState(false);
  const [savingPosition, setSavingPosition] = useState(false);
  const [manualPick, setManualPick] = useState(null);
  const [geoError, setGeoError] = useState('');
  const [error, setError] = useState('');

  const isAvailable = Boolean(user?.isAvailable);
  const lastPosition = user?.lastPosition?.coordinates
    ? [user.lastPosition.coordinates[1], user.lastPosition.coordinates[0]]
    : null;

  const toggleAvailability = async () => {
    const next = !isAvailable;
    setSavingAvailability(true);
    setError('');
    try {
      const result = await requestApi('/api/techniciens/me/disponibilite', token, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: next }),
      });
      updateUser({ isAvailable: result.user?.isAvailable ?? next });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingAvailability(false);
    }
  };

  const savePosition = async (latLng) => {
    setSavingPosition(true);
    setError('');
    try {
      const result = await requestApi('/api/techniciens/me/position', token, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ position: toGeoJson(latLng) }),
      });
      updateUser({
        lastPosition: result.user?.lastPosition,
        positionUpdatedAt: result.user?.positionUpdatedAt,
      });
      setManualPick(null);
      setGeoError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingPosition(false);
    }
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) {
      setGeoError('La géolocalisation n’est pas supportée par ce navigateur.');
      setManualPick(lastPosition ?? defaultCenter);
      return;
    }
    setLocating(true);
    setGeoError('');
    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        savePosition([position.coords.latitude, position.coords.longitude]);
      },
      (geoErrorObj) => {
        setLocating(false);
        setGeoError(
          'Position refusée ou indisponible. Choisissez manuellement votre position sur la carte.',
        );
        setManualPick(lastPosition ?? defaultCenter);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  const mapCenter = manualPick ?? lastPosition ?? defaultCenter;
  const mapMarker = manualPick ?? lastPosition;

  return (
    <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
          Ma disponibilité
        </h3>
        <button
          type="button"
          role="switch"
          aria-checked={isAvailable}
          disabled={savingAvailability}
          onClick={toggleAvailability}
          className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-60 ${
            isAvailable ? 'bg-[#16845B]' : 'bg-[#D4D4D4]'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
              isAvailable ? 'left-[22px]' : 'left-0.5'
            }`}
          />
        </button>
      </div>
      <p className="mt-2 text-[12px] text-[#7A7A7A]">
        {isAvailable ? 'Disponible pour les interventions.' : 'Indisponible — aucune nouvelle mission.'}
      </p>

      <div className="mt-5 border-t border-[#EFEFEF] pt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]">
              Dernière position
            </p>
            <p className="mt-1 text-[12px] text-[#141414]">
              {formatDateTime(user?.positionUpdatedAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleGeolocate}
            disabled={locating || savingPosition}
            className="flex h-10 items-center rounded-[3px] bg-[#141414] px-4 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#2A2A2A] disabled:cursor-wait disabled:opacity-60"
          >
            {locating || savingPosition ? 'Localisation…' : 'Ma position'}
          </button>
        </div>

        {geoError && (
          <p className="mt-3 rounded-[3px] border border-[#F0E2DC] bg-[#FFF8F5] px-3 py-2 text-[12px] text-[#F24E1E]">
            {geoError}
          </p>
        )}

        {(manualPick || lastPosition) && (
          <div className="mt-3">
            <div className="relative h-[220px] w-full overflow-hidden rounded-[3px] border border-[#D4D4D4]">
              <MapContainer center={mapCenter} zoom={14} className="h-full w-full">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {manualPick !== null && <ClickHandler onPick={setManualPick} />}
                {mapMarker && <Marker position={mapMarker} />}
              </MapContainer>
              {manualPick !== null && (
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-[#141414]/85 px-3 py-2">
                  <span className="text-[11px] font-medium text-white">
                    Cliquez pour ajuster, puis validez
                  </span>
                  <button
                    type="button"
                    onClick={() => savePosition(manualPick)}
                    disabled={savingPosition}
                    className="rounded-[3px] bg-[#F24E1E] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#D63F14] disabled:opacity-60"
                  >
                    {savingPosition ? 'Enregistrement…' : 'Valider'}
                  </button>
                </div>
              )}
            </div>
            {manualPick !== null && (
              <button
                type="button"
                onClick={() => setManualPick(null)}
                className="mt-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#7A7A7A] hover:text-[#141414]"
              >
                Annuler la sélection manuelle
              </button>
            )}
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
