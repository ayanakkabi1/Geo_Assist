import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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

const inputClass =
  'mt-2 h-11 w-full rounded-[3px] border border-[#D4D4D4] bg-white px-4 text-[14px] text-[#141414] outline-none transition focus:border-[#141414] disabled:cursor-not-allowed disabled:bg-[#F3F3F3] disabled:text-[#7A7A7A]';
const labelClass =
  'block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]';

export default function ClientSiteEditPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [site, setSite] = useState(null);
  const [nom, setNom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [secteurId, setSecteurId] = useState('');
  const [secteurs, setSecteurs] = useState([]);
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const locked = Boolean(site?.hasInterventions);

  useEffect(() => {
    let active = true;

    Promise.all([
      requestApi('/api/sites', token),
      requestApi('/api/secteurs?actifs=true', token),
    ])
      .then(([siteResult, secteurResult]) => {
        if (!active) return;
        const found = (siteResult.sites ?? []).find((item) => item._id === id);
        if (!found) {
          setLoadError('Site introuvable.');
          return;
        }
        setSite(found);
        setNom(found.nom ?? '');
        setAdresse(found.adresse ?? '');
        setSecteurId(found.secteur?._id ?? '');
        if (found.location?.coordinates) {
          const [lng, lat] = found.location.coordinates;
          setPosition([lat, lng]);
        }
        setSecteurs(secteurResult.secteurs ?? []);
      })
      .catch((requestError) => {
        if (active) setLoadError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, id]);

  const handlePick = (latLng) => {
    if (locked) return;
    setPosition(latLng);
    setFieldErrors((prev) => ({ ...prev, location: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const errors = {};
    if (!nom.trim()) errors.nom = 'Le nom du site est requis.';
    if (!adresse.trim()) errors.adresse = "L'adresse est requise.";
    if (!locked && !secteurId) errors.secteur = 'Veuillez choisir un secteur.';
    if (!locked && !position) errors.location = 'Cliquez sur la carte pour positionner le site.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const body = {
      nom: nom.trim(),
      adresse: adresse.trim(),
    };
    if (!locked) {
      body.secteur = secteurId;
      body.location = {
        type: 'Point',
        coordinates: [position[1], position[0]],
      };
    }

    setSubmitting(true);
    try {
      await requestApi(`/api/sites/${id}`, token, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      navigate('/client/sites');
    } catch (requestError) {
      setError(requestError.message || "La mise à jour du site a échoué.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
        Chargement du site…
      </p>
    );
  }

  if (loadError || !site) {
    return (
      <div className="rounded-[3px] border border-red-200 bg-red-50 px-5 py-8 text-center">
        <p className="text-[13px] text-red-700">{loadError || 'Site introuvable.'}</p>
        <Link
          to="/client/sites"
          className="mt-4 inline-flex h-10 items-center rounded-[3px] bg-[#141414] px-5 text-[12px] font-bold uppercase tracking-[0.16em] text-white"
        >
          Retour aux sites
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
          Espace client
        </p>
        <h2 className="mt-2 text-[26px] font-black tracking-tight text-[#141414] sm:text-[32px]">
          Modifier le site
        </h2>
        <p className="mt-1 text-[13px] text-[#7A7A7A]">
          {locked
            ? 'Ce site a déjà fait l’objet d’un signalement : le secteur et la position sont verrouillés.'
            : 'Modifiez les informations du site.'}
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
      >
        <div className="space-y-5 rounded-[3px] border border-[#D4D4D4] bg-white p-5">
          <div>
            <label htmlFor="nom" className={labelClass}>
              Nom du site
            </label>
            <input
              id="nom"
              type="text"
              required
              value={nom}
              onChange={(event) => {
                setNom(event.target.value);
                setFieldErrors((prev) => ({ ...prev, nom: '' }));
              }}
              className={inputClass}
            />
            {fieldErrors.nom && (
              <p className="mt-1.5 text-[12px] text-[#F24E1E]">{fieldErrors.nom}</p>
            )}
          </div>

          <div>
            <label htmlFor="adresse" className={labelClass}>
              Adresse
            </label>
            <input
              id="adresse"
              type="text"
              required
              value={adresse}
              onChange={(event) => {
                setAdresse(event.target.value);
                setFieldErrors((prev) => ({ ...prev, adresse: '' }));
              }}
              className={inputClass}
            />
            {fieldErrors.adresse && (
              <p className="mt-1.5 text-[12px] text-[#F24E1E]">{fieldErrors.adresse}</p>
            )}
          </div>

          <div>
            <label htmlFor="secteur" className={labelClass}>
              Secteur
              {locked && (
                <span className="ml-2 rounded-full bg-[#FFF0EA] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F24E1E]">
                  Verrouillé
                </span>
              )}
            </label>
            <select
              id="secteur"
              required
              value={secteurId}
              disabled={locked}
              onChange={(event) => {
                setSecteurId(event.target.value);
                setFieldErrors((prev) => ({ ...prev, secteur: '' }));
              }}
              className={inputClass}
            >
              {secteurs.map((secteur) => (
                <option key={secteur._id} value={secteur._id}>
                  {secteur.libelle}
                </option>
              ))}
              {!secteurs.some((s) => s._id === secteurId) && secteurId && site.secteur && (
                <option value={secteurId}>{site.secteur.libelle}</option>
              )}
            </select>
            {fieldErrors.secteur && (
              <p className="mt-1.5 text-[12px] text-[#F24E1E]">{fieldErrors.secteur}</p>
            )}
          </div>

          <div className="rounded-[3px] border border-[#D4D4D4] bg-[#F7F7F7] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]">
              Position
            </p>
            <p className="mt-1 text-[13px] text-[#141414]">
              {position
                ? `Lat ${position[0].toFixed(5)}, Lng ${position[1].toFixed(5)}`
                : 'Aucune position'}
            </p>
            {fieldErrors.location && (
              <p className="mt-1.5 text-[12px] text-[#F24E1E]">{fieldErrors.location}</p>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 flex-1 items-center justify-center rounded-[3px] bg-[#141414] text-[12px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#2A2A2A] disabled:cursor-wait disabled:opacity-60 sm:flex-none sm:px-8"
            >
              {submitting ? 'Enregistrement…' : 'Enregistrer'}
            </button>
            <Link
              to="/client/sites"
              className="flex h-11 items-center justify-center rounded-[3px] border border-[#D4D4D4] px-6 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#141414] transition hover:border-[#141414]"
            >
              Annuler
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-[3px] border border-[#D4D4D4] bg-white p-3 sm:p-4">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]">
            {locked
              ? 'Position verrouillée — le site a déjà fait l’objet d’un signalement'
              : 'Cliquez sur la carte pour positionner le site'}
          </p>
          <div className="relative h-[320px] w-full overflow-hidden rounded-[3px] sm:h-[420px] lg:h-full lg:min-h-[480px]">
            <MapContainer
              center={position ?? defaultCenter}
              zoom={13}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {!locked && <ClickHandler onPick={handlePick} />}
              {position && <Marker position={position} />}
            </MapContainer>
            {locked && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#141414]/40">
                <span className="rounded-full bg-[#141414] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                  Position verrouillée
                </span>
              </div>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
