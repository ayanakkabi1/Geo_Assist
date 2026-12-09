import { useAuth } from '../../context/useAuth';
import GeoMap from '../../components/map/GeoMap';

export default function ClientDashboard() {
  const { user } = useAuth();
  const sampleSites = [
    {
      id: 1,
      title: 'Site Industriel Nord',
      position: [32.305, -9.235],
      description: 'Secteur actif',
    },
    {
      id: 2,
      title: 'Entrepôt Sud',
      position: [32.288, -9.242],
      description: '1 panne signalée',
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">
        Bienvenue, {user?.name || 'Client'}
      </h2>
      <GeoMap markers={sampleSites} />
    </div>
  );
}