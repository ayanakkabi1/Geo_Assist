import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import GeoMap from '../../components/map/GeoMap';
import TechnicienStatusCard from '../../components/technicien/TechnicienStatusCard';

const sampleMissions = [
  {
    id: 1,
    title: 'Intervention disponible',
    position: [32.305, -9.235],
    description: 'Panne signalée — Secteur Nord',
    statut: 'À prendre en charge',
  },
  {
    id: 2,
    title: 'Intervention à proximité',
    position: [32.288, -9.242],
    description: 'Nouvelle demande',
    statut: 'En cours',
  },
];

const statutStyles = {
  'À prendre en charge': 'bg-[#FFF0EA] text-[#F24E1E]',
  'En cours': 'bg-[#EFE9F7] text-[#5B3E8A]',
};

export default function TechDashboard() {
  const { user } = useAuth();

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
          Bienvenue, {user?.name || user?.email || 'Technicien'} — voici les demandes à proximité.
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
                {sampleMissions.length}
              </p>
            </div>
            <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A7A7A]">
                En cours
              </p>
              <p className="mt-2 text-[28px] font-black tracking-tight text-[#141414]">
                {sampleMissions.filter((m) => m.statut === 'En cours').length}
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

            <ul className="mt-4 space-y-3">
              {sampleMissions.map((mission) => (
                <li
                  key={mission.id}
                  className="border-b border-[#EFEFEF] pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-bold text-[#141414]">
                        {mission.title}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[#7A7A7A]">
                        {mission.description}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${statutStyles[mission.statut] ?? 'bg-[#F3F3F3] text-[#7A7A7A]'}`}
                    >
                      {mission.statut}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-[3px] border border-[#D4D4D4] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
              Carte des interventions
            </h3>
            <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#7A7A7A]">
              {sampleMissions.length} marqueur{sampleMissions.length > 1 ? 's' : ''}
            </span>
          </div>
          <GeoMap markers={sampleMissions} />
        </div>
      </div>
    </section>
  );
}
