import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { requestApi } from '../../lib/api';
import GeoMap from '../../components/map/GeoMap';

export default function ClientDashboard() {
  const { user, token } = useAuth();
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [stats, setStats] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  useEffect(() => {
    let active = true;

    requestApi('/api/sites', token)
      .then((result) => {
        if (active) setSites(result.sites ?? []);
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

  useEffect(() => {
    let active = true;

    const params = new URLSearchParams();
    if (dateDebut) params.set('dateDebut', dateDebut);
    if (dateFin) params.set('dateFin', dateFin);
    const query = params.toString();

    requestApi(`/api/statistiques/secteurs${query ? `?${query}` : ''}`, token)
      .then((result) => {
        if (active) setStats(result.statistiques ?? []);
      })
      .catch((requestError) => {
        if (active) setStatsError(requestError.message);
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, dateDebut, dateFin]);

  const markers = sites
    .filter((site) => site.location?.coordinates)
    .map((site) => ({
      id: site._id,
      title: site.nom,
      position: [site.location.coordinates[1], site.location.coordinates[0]],
      description: site.secteur?.libelle ?? site.adresse,
    }));

  return (
    <section className="space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
          Espace client
        </p>
        <h2 className="mt-2 text-[26px] font-black tracking-tight text-[#141414] sm:text-[32px]">
          Tableau de bord
        </h2>
        <p className="mt-1 text-[13px] text-[#7A7A7A]">
          Bienvenue, {user?.name || user?.email || 'Client'} — voici l’état de vos sites.
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A7A7A]">
                Sites
              </p>
              <p className="mt-2 text-[28px] font-black tracking-tight text-[#141414]">
                {loading ? '—' : sites.length}
              </p>
            </div>
            <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A7A7A]">
                Secteurs
              </p>
              <p className="mt-2 text-[28px] font-black tracking-tight text-[#141414]">
                {loading ? '—' : new Set(sites.map((s) => s.secteur?._id).filter(Boolean)).size}
              </p>
            </div>
          </div>

          <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
                Mes sites
              </h3>
              <Link
                to="/client/sites"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#141414] underline decoration-[#BDBDBD] underline-offset-2 hover:text-[#F24E1E]"
              >
                Tout voir
              </Link>
            </div>

            {loading ? (
              <p className="mt-4 text-[13px] text-[#7A7A7A]">Chargement…</p>
            ) : sites.length === 0 ? (
              <p className="mt-4 text-[13px] text-[#7A7A7A]">Aucun site enregistré.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {sites.slice(0, 5).map((site) => (
                  <li
                    key={site._id}
                    className="flex items-start justify-between gap-3 border-b border-[#EFEFEF] pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-bold text-[#141414]">
                        {site.nom}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[#7A7A7A]">
                        {site.adresse}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-medium uppercase tracking-[0.1em] text-[#16845B]">
                      {site.secteur?.libelle ?? '—'}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <Link
              to="/client/signalements"
              className="mt-5 flex h-11 w-full items-center justify-center rounded-[3px] bg-[#F24E1E] text-[12px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#D63F14]"
            >
              Nouveau signalement
            </Link>
          </div>

          <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
                Indicateurs par secteur
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#7A7A7A]">
                <label className="flex items-center gap-1.5">
                  Du
                  <input
                    type="date"
                    value={dateDebut}
                    onChange={(event) => {
                      setDateDebut(event.target.value);
                      setStatsLoading(true);
                    }}
                    className="rounded-[3px] border border-[#D4D4D4] bg-white px-2 py-1.5 text-[12px] text-[#141414] outline-none focus:border-[#141414]"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  Au
                  <input
                    type="date"
                    value={dateFin}
                    onChange={(event) => {
                      setDateFin(event.target.value);
                      setStatsLoading(true);
                    }}
                    className="rounded-[3px] border border-[#D4D4D4] bg-white px-2 py-1.5 text-[12px] text-[#141414] outline-none focus:border-[#141414]"
                  />
                </label>
              </div>
            </div>

            {statsError ? (
              <p role="alert" className="mt-4 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {statsError}
              </p>
            ) : statsLoading ? (
              <p className="mt-4 text-[13px] text-[#7A7A7A]">Chargement des indicateurs…</p>
            ) : stats.length === 0 ? (
              <p className="mt-4 text-[13px] text-[#7A7A7A]">
                Aucune intervention sur la période.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#EFEFEF] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]">
                      <th className="pb-2 pr-3">Secteur</th>
                      <th className="pb-2 pr-3 text-right">Total</th>
                      <th className="pb-2 pr-3 text-right">Terminées</th>
                      <th className="pb-2 text-right">Délai moyen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((row) => (
                      <tr
                        key={row.secteurId}
                        className="border-b border-[#F3F3F3] last:border-0"
                      >
                        <td className="py-2.5 pr-3 font-medium text-[#141414]">
                          {row.secteur}
                        </td>
                        <td className="py-2.5 pr-3 text-right text-[#141414]">
                          {row.totalInterventions}
                        </td>
                        <td className="py-2.5 pr-3 text-right text-[#16845B]">
                          {row.interventionsTerminees}
                        </td>
                        <td className="py-2.5 text-right text-[#141414]">
                          {row.delaiMoyenMinutes != null
                            ? `${Math.round(row.delaiMoyenMinutes)} min`
                            : 'Non renseigné'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
              Carte des sites
            </h3>
            <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#7A7A7A]">
              {markers.length} marqueur{markers.length > 1 ? 's' : ''}
            </span>
          </div>
          {markers.length > 0 ? (
            <GeoMap markers={markers} />
          ) : (
            <div className="flex h-[320px] items-center justify-center rounded-[3px] border border-[#D4D4D4] bg-[#E7E9E7] text-[13px] text-[#7A7A7A] sm:h-[450px]">
              {loading ? 'Chargement de la carte…' : 'Aucun site géolocalisé.'}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
