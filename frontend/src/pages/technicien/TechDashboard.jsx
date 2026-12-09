import { useAuth } from '../../context/useAuth';
import GeoMap from '../../components/map/GeoMap';

export default function TechDashboard() {
  const { user } = useAuth();
  const sampleMissions = [
    {
      id: 1,
      title: 'Intervention disponible',
      position: [32.305, -9.235],
      description: 'Panne signalée — Secteur Nord',
    },
    {
      id: 2,
      title: 'Intervention à proximité',
      position: [32.288, -9.242],
      description: 'Nouvelle demande',
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">
        Bienvenue, {user?.name || 'Technicien'}
      </h2>
      <GeoMap markers={sampleMissions} />
    </div>
  );
}