import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { requestApi } from '../../lib/api';

export default function ClientSecteursPage() {
  const { token } = useAuth();
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    requestApi('/api/secteurs', token)
      .then((result) => {
        if (active) setSecteurs(result.secteurs ?? []);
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

  return (
    <section className="space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
          Espace client
        </p>
        <h2 className="mt-2 text-[32px] font-black tracking-tight text-[#141414]">
          Secteurs
        </h2>
        <p className="mt-1 text-[13px] text-[#7A7A7A]">
          {loading
            ? 'Chargement…'
            : `${secteurs.length} secteur${secteurs.length > 1 ? 's' : ''} enregistré${secteurs.length > 1 ? 's' : ''}`}
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
          Chargement des secteurs…
        </p>
      ) : secteurs.length === 0 ? (
        <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
          Aucun secteur enregistré.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {secteurs.map((secteur) => (
            <li
              key={secteur._id}
              className="rounded-[3px] border border-[#D4D4D4] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A7A7A]">
                    {secteur.code}
                  </p>
                  <h3 className="mt-1 text-[15px] font-bold tracking-tight text-[#141414]">
                    {secteur.libelle}
                  </h3>
                </div>
                <span
                  className={`mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                    secteur.isActive
                      ? 'bg-[#E6F2EC] text-[#16845B]'
                      : 'bg-[#F3F3F3] text-[#7A7A7A]'
                  }`}
                >
                  {secteur.isActive ? 'Actif' : 'Inactif'}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
