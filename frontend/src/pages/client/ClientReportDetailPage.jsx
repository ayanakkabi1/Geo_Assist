import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }) : '—';

export default function ClientReportDetailPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    requestApi(`/api/interventions/${id}`, token)
      .then((result) => {
        if (!active) return;
        setItem(result.intervention);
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
  }, [token, id]);

  if (loading) {
    return (
      <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
        Chargement du signalement…
      </p>
    );
  }

  if (error || !item) {
    return (
      <div className="rounded-[3px] border border-red-200 bg-red-50 px-5 py-8 text-center">
        <p role="alert" className="text-[13px] text-red-700">
          {error || 'Signalement introuvable.'}
        </p>
        <Link
          to="/client/signalements"
          className="mt-4 inline-flex h-10 items-center rounded-[3px] bg-[#141414] px-5 text-[12px] font-bold uppercase tracking-[0.16em] text-white"
        >
          Retour aux signalements
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <header>
        <Link
          to="/client/signalements"
          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A] hover:text-[#141414]"
        >
          ← Signalements
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
              Espace client
            </p>
            <h2 className="mt-2 text-[26px] font-black tracking-tight text-[#141414] sm:text-[32px]">
              {item.titre}
            </h2>
          </div>
          <span
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] ${statutStyles[item.statut] ?? 'bg-[#F3F3F3] text-[#7A7A7A]'}`}
          >
            {statutLabels[item.statut] ?? item.statut}
          </span>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-5">
          <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
              Description
            </h3>
            <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-[#141414]">
              {item.description}
            </p>
          </div>

          <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
              Suivi
            </h3>
            <dl className="mt-4 space-y-3 text-[13px]">
              <div className="flex justify-between gap-4 border-b border-[#EFEFEF] pb-3">
                <dt className="text-[#7A7A7A]">Signalé le</dt>
                <dd className="font-medium text-[#141414]">{formatDate(item.createdAt)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#EFEFEF] pb-3">
                <dt className="text-[#7A7A7A]">Dernière mise à jour</dt>
                <dd className="font-medium text-[#141414]">{formatDate(item.updatedAt)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#7A7A7A]">Clôturé le</dt>
                <dd className="font-medium text-[#141414]">{formatDate(item.closedAt)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
              Site concerné
            </h3>
            <p className="mt-2 text-[15px] font-bold tracking-tight text-[#141414]">
              {item.site?.nom ?? 'Site indisponible'}
            </p>
            <p className="mt-1 text-[13px] text-[#7A7A7A]">{item.site?.adresse}</p>
            <div className="mt-4 space-y-2 border-t border-[#EFEFEF] pt-4 text-[13px]">
              <p className="flex justify-between gap-4">
                <span className="text-[#7A7A7A]">Secteur</span>
                <span className="font-medium text-[#141414]">
                  {item.secteur?.libelle ?? '—'}
                </span>
              </p>
              {item.technicien && (
                <p className="flex justify-between gap-4">
                  <span className="text-[#7A7A7A]">Technicien</span>
                  <span className="font-medium text-[#141414]">
                    {item.technicien.nom ?? item.technicien.email ?? '—'}
                  </span>
                </p>
              )}
              {item.location?.coordinates && (
                <p className="flex justify-between gap-4">
                  <span className="text-[#7A7A7A]">Position</span>
                  <span className="font-medium text-[#141414]">
                    Lat {item.location.coordinates[1].toFixed(5)}, Lng{' '}
                    {item.location.coordinates[0].toFixed(5)}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
