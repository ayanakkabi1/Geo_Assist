import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { requestApi } from '../../lib/api';
import TechnicienStatusCard from '../../components/technicien/TechnicienStatusCard';

const statutLabels = {
  A_PRENDRE_EN_CHARGE: 'À prendre en charge',
  AFFECTEE: 'Affectée',
  EN_COURS: 'En cours',
  TERMINEE: 'Terminée',
};

const statutStyles = {
  A_PRENDRE_EN_CHARGE: 'bg-[#FFF0EA] text-[#F24E1E]',
  AFFECTEE: 'bg-[#E8EEF7] text-[#2F5D8A]',
  EN_COURS: 'bg-[#EFE9F7] text-[#5B3E8A]',
  TERMINEE: 'bg-[#E6F2EC] text-[#16845B]',
};

const formatDistance = (kilometres) =>
  kilometres == null
    ? ''
    : `${kilometres.toFixed(2)} km`;

export default function TechDashboard() {
  const { user, token } = useAuth();
  const [radiusKm, setRadiusKm] = useState(10);
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [takingId, setTakingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const loadInterventions = useCallback(() => {
    let active = true;

    requestApi(`/api/interventions/proches?rayon=${radiusKm}`, token)
      .then((result) => {
        if (active) {
          setInterventions(result.interventions ?? []);
          setError('');
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, radiusKm]);

  useEffect(() => loadInterventions(), [loadInterventions]);

  const takeCharge = async (interventionId) => {
    setTakingId(interventionId);
    setActionError('');
    setNotice('');
    try {
      await requestApi(
        `/api/interventions/${interventionId}/prise-en-charge?rayon=${radiusKm}`,
        token,
        { method: 'PATCH' },
      );
      setInterventions((current) =>
        current.filter((item) => item._id !== interventionId),
      );
      setConfirmId(null);
      setNotice('Intervention prise en charge.');
    } catch (requestError) {
      setConfirmId(null);
      if (requestError.status === 409) {
        setActionError(
          'Cette intervention a déjà été prise en charge par un autre technicien.',
        );
        loadInterventions();
      } else {
        setActionError(requestError.message || 'La prise en charge a échoué.');
      }
    } finally {
      setTakingId(null);
    }
  };

  return (
    <section className="space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
          Espace technicien
        </p>
        <h2 className="mt-2 text-[26px] font-black tracking-tight text-[#141414] sm:text-[32px]">
          Tableau de bord
        </h2>
        <p className="mt-1 text-[13px] text-[#7A7A7A]">
          Bienvenue, {user?.nom || user?.email || 'Technicien'} — voici les demandes à proximité.
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-6">
          <TechnicienStatusCard />

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A7A7A]">
                Demandes
              </p>
              <p className="mt-2 text-[28px] font-black tracking-tight text-[#141414]">
                {loading ? '—' : interventions.length}
              </p>
            </div>
            <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A7A7A]">
                Rayon
              </p>
              <p className="mt-2 text-[28px] font-black tracking-tight text-[#141414]">
                {radiusKm} km
              </p>
            </div>
          </div>

          <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
                Demandes proches
              </h3>
              <Link
                to="/technicien/missions"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#141414] underline decoration-[#BDBDBD] underline-offset-2 hover:text-[#F24E1E]"
              >
                Mes missions
              </Link>
            </div>

            {notice && (
              <p className="mt-3 rounded-[3px] border border-[#D6EDE1] bg-[#F0FAF4] px-3 py-2 text-[12px] text-[#16845B]">
                {notice}
              </p>
            )}
            {actionError && (
              <p
                role="alert"
                className="mt-3 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700"
              >
                {actionError}
              </p>
            )}

            {loading ? (
              <p className="mt-4 text-[13px] text-[#7A7A7A]">Chargement des demandes…</p>
            ) : error ? (
              <div className="mt-4 rounded-[3px] border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-[13px] text-red-700">{error}</p>
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    loadInterventions();
                  }}
                  className="mt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#141414] underline"
                >
                  Réessayer
                </button>
              </div>
            ) : interventions.length === 0 ? (
              <p className="mt-4 text-[13px] text-[#7A7A7A]">
                Aucune demande à prendre en charge dans ce rayon.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {interventions.map((item) => (
                  <li
                    key={item._id}
                    className="border-b border-[#EFEFEF] pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-[#141414]">
                          {item.titre}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#7A7A7A]">
                          {item.site} · {item.secteur}
                        </p>
                        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#7A7A7A]">
                          {formatDistance(item.distanceKm)}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${statutStyles.A_PRENDRE_EN_CHARGE}`}>
                        {statutLabels.A_PRENDRE_EN_CHARGE}
                      </span>
                    </div>
                    {confirmId === item._id ? (
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => takeCharge(item._id)}
                          disabled={takingId === item._id}
                          className="flex h-9 items-center rounded-[3px] bg-[#F24E1E] px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#D63F14] disabled:opacity-60"
                        >
                          {takingId === item._id ? 'En cours…' : 'Confirmer'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          disabled={takingId === item._id}
                          className="flex h-9 items-center rounded-[3px] border border-[#D4D4D4] px-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#141414]"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmId(item._id);
                          setActionError('');
                          setNotice('');
                        }}
                        className="mt-3 flex h-9 items-center rounded-[3px] bg-[#141414] px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#2A2A2A]"
                      >
                        Prendre en charge
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
          <label className="flex items-center justify-between gap-3 text-[13px] font-bold uppercase tracking-[0.12em] text-[#7A7A7A]">
            Rayon de recherche
            <select
              value={radiusKm}
              onChange={(event) => {
                setRadiusKm(Number(event.target.value));
                setLoading(true);
                setError('');
              }}
              className="rounded-[3px] border border-[#D4D4D4] bg-white px-3 py-2 text-[13px] font-normal normal-case tracking-normal text-[#141414]"
            >
              {[1, 5, 10, 25, 50].map((km) => (
                <option key={km} value={km}>{km} km</option>
              ))}
            </select>
          </label>
          <p className="mt-4 text-[13px] text-[#7A7A7A]">
            La liste affiche les cinq interventions les plus proches dans ce rayon.
          </p>
        </div>
      </div>
    </section>
  );
}
