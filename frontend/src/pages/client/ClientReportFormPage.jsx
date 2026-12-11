import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { requestApi } from '../../lib/api';

const inputClass =
  'mt-2 h-11 w-full rounded-[3px] border border-[#D4D4D4] bg-white px-4 text-[14px] text-[#141414] outline-none transition focus:border-[#141414]';
const labelClass =
  'block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]';

export default function ClientReportFormPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [sites, setSites] = useState([]);
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [siteId, setSiteId] = useState('');
  const [loadingSites, setLoadingSites] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;

    requestApi('/api/sites', token)
      .then((result) => {
        if (active) setSites(result.sites ?? []);
      })
      .catch((requestError) => {
        if (active) setLoadError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadingSites(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const selectedSite = sites.find((site) => site._id === siteId);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const errors = {};
    if (!titre.trim()) errors.titre = 'Le titre est requis.';
    if (!description.trim()) errors.description = 'La description est requise.';
    if (!siteId) errors.site = 'Veuillez choisir un site.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await requestApi('/api/interventions', token, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titre: titre.trim(),
          description: description.trim(),
          site: siteId,
          secteur: selectedSite.secteur?._id,
          location: selectedSite.location,
        }),
      });
      setConfirmed(true);
    } catch (requestError) {
      setError(requestError.message || 'Le signalement a échoué.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <section className="space-y-6">
        <div className="rounded-[3px] border border-[#D4D4D4] bg-white px-6 py-12 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E6F2EC] text-[#16845B]">
            <svg viewBox="0 0 20 20" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 className="mt-4 text-[22px] font-black tracking-tight text-[#141414]">
            Signalement envoyé
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-[#7A7A7A]">
            Votre signalement « {titre} » a bien été transmis. Un technicien sera
            assigné pour traiter l’intervention.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setConfirmed(false);
                setTitre('');
                setDescription('');
                setSiteId('');
              }}
              className="flex h-11 items-center justify-center rounded-[3px] bg-[#141414] px-6 text-[12px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#2A2A2A]"
            >
              Nouveau signalement
            </button>
            <Link
              to="/client/signalements"
              className="flex h-11 items-center justify-center rounded-[3px] border border-[#D4D4D4] px-6 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#141414] transition hover:border-[#141414]"
            >
              Voir mes signalements
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
          Espace client
        </p>
        <h2 className="mt-2 text-[26px] font-black tracking-tight text-[#141414] sm:text-[32px]">
          Nouveau signalement
        </h2>
        <p className="mt-1 text-[13px] text-[#7A7A7A]">
          Décrivez la panne sur l’un de vos sites.
        </p>
      </header>

      {loadingSites ? (
        <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
          Chargement de vos sites…
        </p>
      ) : loadError ? (
        <div className="rounded-[3px] border border-red-200 bg-red-50 px-5 py-8 text-center">
          <p role="alert" className="text-[13px] text-red-700">{loadError}</p>
          <Link
            to="/client/signalements"
            className="mt-4 inline-flex h-10 items-center rounded-[3px] bg-[#141414] px-5 text-[12px] font-bold uppercase tracking-[0.16em] text-white"
          >
            Retour
          </Link>
        </div>
      ) : sites.length === 0 ? (
        <div className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center">
          <p className="text-[13px] text-[#7A7A7A]">
            Vous devez d’abord créer un site pour pouvoir signaler une panne.
          </p>
          <Link
            to="/client/sites/nouveau"
            className="mt-4 inline-flex h-10 items-center rounded-[3px] bg-[#141414] px-5 text-[12px] font-bold uppercase tracking-[0.16em] text-white"
          >
            Créer un site
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid max-w-3xl gap-6"
        >
          <div className="space-y-5 rounded-[3px] border border-[#D4D4D4] bg-white p-5">
            <div>
              <label htmlFor="titre" className={labelClass}>
                Titre du signalement
              </label>
              <input
                id="titre"
                type="text"
                required
                value={titre}
                onChange={(event) => {
                  setTitre(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, titre: '' }));
                }}
                placeholder="Ex. Panne climatisation"
                className={inputClass}
              />
              {fieldErrors.titre && (
                <p className="mt-1.5 text-[12px] text-[#F24E1E]">{fieldErrors.titre}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className={labelClass}>
                Description
              </label>
              <textarea
                id="description"
                required
                rows={5}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, description: '' }));
                }}
                placeholder="Décrivez la panne : symptômes, depuis quand, impact sur l’activité…"
                className="mt-2 w-full rounded-[3px] border border-[#D4D4D4] bg-white px-4 py-3 text-[14px] text-[#141414] outline-none transition focus:border-[#141414]"
              />
              {fieldErrors.description && (
                <p className="mt-1.5 text-[12px] text-[#F24E1E]">{fieldErrors.description}</p>
              )}
            </div>

            <div>
              <label htmlFor="site" className={labelClass}>
                Site concerné
              </label>
              <select
                id="site"
                required
                value={siteId}
                onChange={(event) => {
                  setSiteId(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, site: '' }));
                }}
                className={inputClass}
              >
                <option value="">Choisir un site</option>
                {sites.map((site) => (
                  <option key={site._id} value={site._id}>
                    {site.nom} — {site.secteur?.libelle ?? 'Secteur'}
                  </option>
                ))}
              </select>
              {fieldErrors.site && (
                <p className="mt-1.5 text-[12px] text-[#F24E1E]">{fieldErrors.site}</p>
              )}
            </div>

            {selectedSite && (
              <div className="rounded-[3px] border border-[#D4D4D4] bg-[#F7F7F7] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]">
                  Localisation du signalement
                </p>
                <p className="mt-1 text-[13px] text-[#141414]">
                  {selectedSite.adresse}
                  {selectedSite.location?.coordinates &&
                    ` · Lat ${selectedSite.location.coordinates[1].toFixed(5)}, Lng ${selectedSite.location.coordinates[0].toFixed(5)}`}
                </p>
              </div>
            )}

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
                className="flex h-11 flex-1 items-center justify-center rounded-[3px] bg-[#F24E1E] text-[12px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#D63F14] disabled:cursor-wait disabled:opacity-60 sm:flex-none sm:px-8"
              >
                {submitting ? 'Envoi en cours…' : 'Envoyer le signalement'}
              </button>
              <Link
                to="/client/signalements"
                className="flex h-11 items-center justify-center rounded-[3px] border border-[#D4D4D4] px-6 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#141414] transition hover:border-[#141414]"
              >
                Annuler
              </Link>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
