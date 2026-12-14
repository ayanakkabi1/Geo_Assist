import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { requestApi } from '../../lib/api';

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

const nextAction = {
  AFFECTEE: { label: 'Démarrer', target: 'EN_COURS' },
  EN_COURS: { label: 'Clôturer', target: 'TERMINEE' },
};

export default function TechMissionsPage() {
  const { user, token } = useAuth();
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const loadMissions = useCallback(() => {
    let active = true;

    requestApi('/api/interventions', token)
      .then((result) => {
        if (active) {
          setMissions(result.interventions ?? []);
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
  }, [token]);

  useEffect(() => loadMissions(), [loadMissions]);

  const changeStatus = async (interventionId, statut) => {
    setActionId(interventionId);
    setActionError('');
    setNotice('');
    try {
      const result = await requestApi(
        `/api/interventions/${interventionId}/statut`,
        token,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ statut }),
        },
      );
      const updated = result.intervention;
      setMissions((current) =>
        current.map((item) => (item._id === interventionId ? updated : item)),
      );
      setNotice(
        statut === 'EN_COURS'
          ? 'Mission démarrée.'
          : 'Mission clôturée. Merci pour votre intervention.',
      );
    } catch (requestError) {
      setActionError(requestError.message || 'Le changement de statut a échoué.');
      if (requestError.status === 409) loadMissions();
    } finally {
      setActionId(null);
    }
  };

  return (
    <section className="space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
          Espace technicien
        </p>
        <h2 className="mt-2 text-[26px] font-black tracking-tight text-[#141414] sm:text-[32px]">
          Mes missions
        </h2>
        <p className="mt-1 text-[13px] text-[#7A7A7A]">
          Bienvenue, {user?.nom || user?.email || 'Technicien'} — vos interventions assignées.
        </p>
      </header>

      {notice && (
        <p className="rounded-[3px] border border-[#D6EDE1] bg-[#F0FAF4] px-4 py-3 text-[13px] text-[#16845B]">
          {notice}
        </p>
      )}
      {actionError && (
        <p
          role="alert"
          className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700"
        >
          {actionError}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
          Chargement de vos missions…
        </p>
      ) : missions.length === 0 ? (
        <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
          Aucune mission assignée pour le moment.
        </p>
      ) : (
        <ul className="space-y-3">
          {missions.map((item) => {
            const action = nextAction[item.statut];
            return (
              <li
                key={item._id}
                className="rounded-[3px] border border-[#D4D4D4] bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold tracking-tight text-[#141414]">
                      {item.titre}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#7A7A7A]">
                      {item.description}
                    </p>
                    <p className="mt-2 text-[12px] text-[#7A7A7A]">
                      <span className="font-semibold uppercase tracking-[0.14em]">Site&nbsp;:</span>{' '}
                      {item.site?.nom ?? 'Site indisponible'}
                      {item.site?.adresse ? ` — ${item.site.adresse}` : ''}
                      {item.secteur?.libelle ? ` · ${item.secteur.libelle}` : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] ${statutStyles[item.statut] ?? 'bg-[#F3F3F3] text-[#7A7A7A]'}`}
                  >
                    {statutLabels[item.statut] ?? item.statut}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#EFEFEF] pt-4">
                  <Link
                    to={`/technicien/missions/${item._id}`}
                    className="flex h-9 items-center rounded-[3px] border border-[#D4D4D4] px-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#141414] transition hover:border-[#141414]"
                  >
                    Détail / journal
                  </Link>
                  {action && (
                    <button
                      type="button"
                      onClick={() => changeStatus(item._id, action.target)}
                      disabled={actionId === item._id}
                      className={`flex h-9 items-center rounded-[3px] px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition disabled:opacity-60 ${
                        action.target === 'EN_COURS'
                          ? 'bg-[#141414] hover:bg-[#2A2A2A]'
                          : 'bg-[#16845B] hover:bg-[#126B49]'
                      }`}
                    >
                      {actionId === item._id ? 'En cours…' : action.label}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
