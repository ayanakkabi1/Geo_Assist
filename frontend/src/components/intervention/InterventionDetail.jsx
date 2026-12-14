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

const historiqueLabels = {
  CREATION: 'Signalement créé',
  PRISE_EN_CHARGE: 'Prise en charge',
  EN_COURS: 'Mission démarrée',
  TERMINEE: 'Mission clôturée',
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '—';

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

const authorName = (auteur) =>
  auteur?.nom ?? auteur?.email ?? 'Utilisateur';

export default function InterventionDetail({
  backTo,
  backLabel,
  spaceLabel,
  loadingLabel = 'Chargement…',
}) {
  const { id } = useParams();
  const { token } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [sendingNote, setSendingNote] = useState(false);
  const [noteError, setNoteError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;

    requestApi(`/api/interventions/${id}`, token)
      .then((result) => {
        if (active) setItem(result.intervention);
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

  const submitNote = async (event) => {
    event.preventDefault();
    if (!note.trim()) return;
    setSendingNote(true);
    setNoteError('');
    setNotice('');
    try {
      const result = await requestApi(
        `/api/interventions/${id}/notes`,
        token,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texte: note.trim() }),
        },
      );
      setItem(result.intervention);
      setNote('');
      setNotice('Note ajoutée.');
    } catch (requestError) {
      setNoteError(requestError.message || "L'ajout de la note a échoué.");
    } finally {
      setSendingNote(false);
    }
  };

  if (loading) {
    return (
      <p className="rounded-[3px] border border-[#D4D4D4] bg-white px-5 py-8 text-center text-[13px] text-[#7A7A7A]">
        {loadingLabel}
      </p>
    );
  }

  if (error || !item) {
    return (
      <div className="rounded-[3px] border border-red-200 bg-red-50 px-5 py-8 text-center">
        <p role="alert" className="text-[13px] text-red-700">
          {error || 'Intervention introuvable.'}
        </p>
        <Link
          to={backTo}
          className="mt-4 inline-flex h-10 items-center rounded-[3px] bg-[#141414] px-5 text-[12px] font-bold uppercase tracking-[0.16em] text-white"
        >
          {backLabel}
        </Link>
      </div>
    );
  }

  const isClosed = item.statut === 'TERMINEE';
  const historique = [...(item.historique ?? [])].sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );
  const notes = [...(item.notes ?? [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );

  return (
    <section className="space-y-6">
      <header>
        <Link
          to={backTo}
          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A] hover:text-[#141414]"
        >
          ← {backLabel}
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A7A7A]">
              {spaceLabel}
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
              Historique
            </h3>
            {historique.length === 0 ? (
              <p className="mt-3 text-[13px] text-[#7A7A7A]">Aucun événement enregistré.</p>
            ) : (
              <ol className="mt-4 space-y-0">
                {historique.map((entry, index) => (
                  <li
                    key={entry._id ?? index}
                    className="relative flex gap-4 pb-5 last:pb-0"
                  >
                    <div className="flex flex-col items-center">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#F24E1E]" />
                      {index < historique.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-[#E0E0E0]" />
                      )}
                    </div>
                    <div className="min-w-0 pb-1">
                      <p className="text-[13px] font-semibold text-[#141414]">
                        {historiqueLabels[entry.action] ?? entry.action}
                        {entry.statut && entry.statut !== item.statut && (
                          <span className="ml-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#7A7A7A]">
                            → {statutLabels[entry.statut] ?? entry.statut}
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#7A7A7A]">
                        {authorName(entry.auteur)} · {formatDateTime(entry.date)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-5">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
              Observations
            </h3>
            {notes.length === 0 ? (
              <p className="mt-3 text-[13px] text-[#7A7A7A]">Aucune observation pour le moment.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {notes.map((entry) => (
                  <li
                    key={entry._id}
                    className="rounded-[3px] border border-[#EFEFEF] bg-[#FAFAFA] p-3"
                  >
                    <p className="whitespace-pre-line text-[13px] leading-relaxed text-[#141414]">
                      {entry.texte}
                    </p>
                    <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#7A7A7A]">
                      {authorName(entry.auteur)} · {formatDateTime(entry.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {isClosed ? (
              <p className="mt-4 rounded-[3px] border border-[#EFEFEF] bg-[#F7F7F7] px-3 py-2 text-[12px] text-[#7A7A7A]">
                Intervention clôturée — l’ajout d’observations n’est plus possible.
              </p>
            ) : (
              <form onSubmit={submitNote} className="mt-4 space-y-3">
                <div className="relative">
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value.slice(0, 1000))}
                    rows={3}
                    maxLength={1000}
                    placeholder="Ajouter une observation (visible par le client et le technicien)…"
                    className="w-full rounded-[3px] border border-[#D4D4D4] bg-white px-4 py-3 pr-16 text-[14px] text-[#141414] outline-none transition focus:border-[#141414]"
                  />
                  <span
                    className={`pointer-events-none absolute bottom-2 right-3 text-[11px] font-medium ${
                      note.length >= 1000 ? 'text-[#F24E1E]' : 'text-[#7A7A7A]'
                    }`}
                  >
                    {note.length}/1000
                  </span>
                </div>
                <p className="text-[11px] text-[#7A7A7A]">
                  Maximum 1000 caractères.
                </p>
                {noteError && (
                  <p role="alert" className="text-[12px] text-[#F24E1E]">
                    {noteError}
                  </p>
                )}
                {notice && (
                  <p className="text-[12px] text-[#16845B]">{notice}</p>
                )}
                <button
                  type="submit"
                  disabled={sendingNote || !note.trim()}
                  className="flex h-10 items-center rounded-[3px] bg-[#141414] px-5 text-[12px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#2A2A2A] disabled:cursor-wait disabled:opacity-60"
                >
                  {sendingNote ? 'Envoi…' : 'Ajouter la note'}
                </button>
              </form>
            )}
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
                <dd className="font-medium text-[#141414]">{formatDate(item.dateCloture)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
