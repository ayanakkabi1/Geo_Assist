import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-stone-100">
      <h2 className="text-2xl font-bold">Bienvenue sur GeoAssist</h2>
      <p className="text-gray-600">Choisissez un espace pour tester la navigation :</p>
      <div className="flex gap-4">
        <button
          onClick={() => navigate('/client')}
          className="px-4 py-2 bg-emerald-900 text-white rounded"
        >
          Accéder à l'Espace Client
        </button>
        <button
          onClick={() => navigate('/technicien')}
          className="px-4 py-2 bg-zinc-800 text-white rounded"
        >
          Accéder à l'Espace Technicien
        </button>
      </div>
    </div>
  );
}