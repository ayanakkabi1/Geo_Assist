import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { requestApi } from '../../lib/api';

export default function ClientSitesPage() {
  const { token } = useAuth();
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [secteurFilter, setSecteurFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      requestApi('/api/sites', token),
      requestApi('/api/secteurs?actifs=true', token),
    ])
      .then(([siteResult, secteurResult]) => {
        if (!active) return;
        setSites(siteResult.sites);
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
    ? sites.filter((site) => site.secteur?._id === secteurFilter)
    : sites;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
            Espace client
          </p>
          <h2 className="mt-2 text-[32px] font-black tracking-tight text-[#141414]">
            Mes sites
          </h2>
          <p className="mt-1 text-[13px] text-[#7A7A7A]">
            {loading
              ? 'Chargement…'
              : `${filtered.length} site${filtered.length > 1 ? 's' : ''} enregistré${filtered.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/client/sites/nouveau"
            className="flex h-10 items-center rounded-[3px] bg-[#141414] px-5 text-[12px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#2A2A2A]"
          >
            Nouveau site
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
          Chargement des sites…
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
          {secteurFilter ? 'Aucun site pour ce secteur.' : 'Vous n’avez pas encore de site.'}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((site) => (
            <li
              key={site._id}
              className="rounded-[3px] border border-[#D4D4D4] bg-white p-5 transition hover:border-[#141414]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[15px] font-bold tracking-tight text-[#141414]">
                    {site.nom}
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#7A7A7A]">
                    {site.adresse}
                  </p>
                </div>
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-[#16845B]" />
              </div>
              <div className="mt-4 border-t border-[#EFEFEF] pt-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A7A7A]">
                  Secteur
                </p>
                <p className="mt-1 text-[13px] font-medium text-[#141414]">
                  {site.secteur?.libelle ?? 'Secteur indisponible'}
                </p>
                {site.hasInterventions && (
                  <p className="mt-2 inline-flex rounded-full bg-[#FFF0EA] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F24E1E]">
                    Signalé — position verrouillée
                  </p>
                )}
                <Link
                  to={`/client/sites/${site._id}/edit`}
                  className="mt-3 inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.12em] text-[#141414] underline decoration-[#BDBDBD] underline-offset-2 hover:text-[#F24E1E]"
                >
                  Modifier
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
