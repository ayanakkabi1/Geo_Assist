import { useEffect, useState } from 'react';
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

export default function ClientReportsPage() {
  const { token } = useAuth();
  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [secteurFilter, setSecteurFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      requestApi('/api/interventions', token),
      requestApi('/api/secteurs?actifs=true', token),
    ])
      .then(([interventionResult, secteurResult]) => {
        if (!active) return;
        setInterventions(interventionResult.interventions ?? []);
        setSecteurs(secteurResult.secteurs ?? []);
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

  const filtered = secteurFilter
    ? interventions.filter((item) => item.secteur?._id === secteurFilter)
    : interventions;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
            Espace client
          </p>
          <h2 className="mt-2 text-[32px] font-black tracking-tight text-[#141414]">
            Signalements
          </h2>
          <p className="mt-1 text-[13px] text-[#7A7A7A]">
            {loading
              ? 'Chargement…'
              : `${filtered.length} signalement${filtered.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/client/signalements/nouveau"
            className="flex h-10 items-center rounded-[3px] bg-[#F24E1E] px-5 text-[12px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#D63F14]"
          >
            Nouveau signalement
          </Link>
          <label className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#7A7A7A]">
          Secteur
          <select
            value={secteurFilter}
            onChange={(event) => setSecteurFilter(event.target.value)}
            className="rounded-[3px] border border-[#D4D4D4] bg-white px-3 py-2 text-[13px] font-normal normal-case tracking-normal text-[#141414] outline-none focus:border-[#141414]"
          >
            <option value="">Tous les secteurs</option>
            {secteurs.map((secteur) => (
              <option key={secteur._id} value={secteur._id}>
                {secteur.libelle}
              </option>
            ))}
          </select>
          </label>
        </div>
      </header>

      {error && (
        <p role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
          Chargement des signalements…
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
          {secteurFilter ? 'Aucun signalement pour ce secteur.' : 'Vous n’avez pas encore de signalement.'}
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => (
            <li
              key={item._id}
              className="rounded-[3px] border border-[#D4D4D4] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[15px] font-bold tracking-tight text-[#141414]">
                    {item.titre}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#7A7A7A]">
                    {item.description}
                  </p>
                  <p className="mt-2 text-[12px] text-[#7A7A7A]">
                    <span className="font-semibold uppercase tracking-[0.14em]">Site&nbsp;:</span>{' '}
                    {item.site?.nom ?? 'Site indisponible'}
                    {item.secteur?.libelle ? ` · ${item.secteur.libelle}` : ''}
                    {item.technicien?.nom ? ` · ${item.technicien.nom}` : ''}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] ${statutStyles[item.statut] ?? 'bg-[#F3F3F3] text-[#7A7A7A]'}`}
                >
                  {statutLabels[item.statut] ?? item.statut}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
