import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = (role) => {
    login({
      id: role === 'CLIENT' ? 'client-1' : 'tech-1',
      name: role === 'CLIENT' ? 'Entreprise Safi Port' : 'Aya (Technicienne)',
      role,
    });
    navigate(role === 'CLIENT' ? '/client' : '/technicien');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-stone-100">
      <h2 className="text-2xl font-bold text-emerald-950">Connexion GeoAssist</h2>
      <div className="flex gap-4">
        <button
          onClick={() => handleLogin('CLIENT')}
          className="rounded bg-emerald-900 px-4 py-2 text-white hover:bg-emerald-800"
        >
          Se connecter en tant que Client
        </button>
        <button
          onClick={() => handleLogin('TECHNICIEN')}
          className="rounded bg-zinc-800 px-4 py-2 text-white hover:bg-zinc-700"
        >
          Se connecter en tant que Technicien
        </button>
      </div>
    </div>
  );
}