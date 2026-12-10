import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Identifiant ou mot de passe incorrect.');
      if (!result.user || !['CLIENT', 'TECHNICIEN'].includes(result.user.role)) {
        throw new Error('Le serveur a renvoyé un profil utilisateur invalide.');
      }

      login(result);
      navigate(result.user.role === 'CLIENT' ? '/client' : '/technicien');
    } catch (loginError) {
      setError(loginError instanceof TypeError
        ? 'Serveur indisponible. Vérifiez que le backend GeoAssist est démarré.'
        : loginError.message || 'La connexion a échoué. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-screen w-full overflow-hidden bg-[#EAEAEA]">
      {/* Panneau Carbon — 744px */}
      <section
        className="relative hidden w-[51.67%] flex-col justify-between overflow-hidden bg-[#141414] px-16 py-12 lg:flex"
        style={{
          backgroundImage:
            'linear-gradient(to right, #222222 1px, transparent 1px), linear-gradient(to bottom, #222222 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <div>
          <p className="text-[22px] font-black tracking-tight text-white">GEOASSIST</p>
          <div className="mt-12 h-1 w-13 bg-[#F24E1E]" />
          <h1 className="mt-16 text-[56px] font-black leading-[1.05] tracking-tight text-white">
            EMPLACER<br />
            LOCALISER<br />
            INTERVENIR
          </h1>
          <p className="mt-10 max-w-120 text-[15px] leading-relaxed text-[#8C8C8C]">
            La plateforme de gestion des interventions terrain : signalez une panne,
            localisez vos sites et suivez le traitement par les techniciens.
          </p>
          <p className="mt-6 text-[12px] uppercase tracking-[0.18em] text-[#858585]">
            Clients &amp; techniciens — un seul portail
          </p>
        </div>

        <div className="border-t border-[#353535] pt-5">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#16845B]" />
            <p className="text-[12px] tracking-wide text-[#D5D5D5]">
              OPÉRATIONNEL · API SAINE · BASE DE DONNÉES CONNECTÉE
            </p>
          </div>
        </div>
      </section>

      {/* Panneau formulaire — 696px */}
      <section className="relative hidden flex-1 flex-col overflow-y-auto bg-[#EAEAEA] px-8 py-10 sm:px-20 lg:flex lg:px-28">
        <header className="pt-6 lg:pt-14">
          <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-[#7A7A7A]">
            login
          </p>
          <h2 className="mt-4 text-[44px] font-black leading-none tracking-tight text-[#141414]">
            PORTAL CLIENT<br />&amp; TECHNICIEN
          </h2>
          <p className="mt-4 max-w-105 text-[14px] leading-relaxed text-[#7A7A7A]">
            Connectez-vous avec les identifiants de votre compte GeoAssist pour
            accéder à votre espace.
          </p>
        </header>

        <div className="flex flex-1 items-center justify-center py-10">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-136.75 rounded-sm border border-[#D4D4D4] bg-white p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          >
            <h3 className="text-[13px] font-bold uppercase tracking-[0.18em] text-[#7A7A7A]">
              Se connecter
            </h3>

            <div className="mt-6">
              <label htmlFor="email" className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nom@entreprise.com"
                className="mt-2 h-13.25 w-full rounded-[3px] border border-[#D4D4D4] bg-white px-4 text-[14px] text-[#141414] outline-none transition focus:border-[#141414]"
              />
            </div>

            <div className="mt-5">
              <label htmlFor="password" className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7A7A]">
                Mot de passe
              </label>
              <div className="relative mt-2">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••••••"
                  className="h-13.25 w-full rounded-[3px] border border-[#D4D4D4] bg-white px-4 pr-32 text-[14px] tracking-widest text-[#141414] outline-none transition focus:border-[#141414]"
                />
                <div className="absolute inset-y-0 right-0 flex items-center gap-4 pr-4">
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-[11px] font-medium text-[#7A7A7A] hover:text-[#141414]"
                  >
                    {showPassword ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
              </div>
              <div className="mt-2 text-right">
                <span className="cursor-pointer text-[11px] font-medium text-[#7A7A7A] underline decoration-[#BDBDBD] underline-offset-2 hover:text-[#141414]">
                  Mot de passe oublié ?
                </span>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {error}
              </p>
            )}

            <div className="mt-8 flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className="flex h-15 w-45.5 items-center justify-center rounded-[3px] bg-[#141414] text-[12px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#2A2A2A] disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? 'Connexion…' : 'Se connecter'}
              </button>
            </div>
          </form>
        </div>

        <footer className="mt-auto flex flex-col gap-4 pb-8">
          <div className="border-t border-[#D4D4D4] pt-4 text-center">
            <p className="text-[11px] text-[#7A7A7A]">
              Connexion sécurisée · mot de passe chiffré en transit
            </p>
          </div>
          <p className="text-right text-[10px] uppercase tracking-[0.2em] text-[#666666]">
            Portal interne · données locales
          </p>
        </footer>
      </section>

      {/* Fallback mobile : panneau sombre simplifié */}
      <section className="flex flex-1 flex-col bg-[#141414] px-8 py-10 text-white lg:hidden">
        <p className="text-[20px] font-black tracking-tight">GEOASSIST</p>
        <div className="mt-8 h-1 w-13 bg-[#F24E1E]" />
        <h1 className="mt-10 text-[36px] font-black leading-[1.05] tracking-tight">
          EMPLACER<br />LOCALISER<br />INTERVENIR
        </h1>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="h-13.25 w-full rounded-[3px] border border-[#333] bg-[#1E1E1E] px-4 text-[14px] text-white outline-none"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Mot de passe"
            className="h-13.25 w-full rounded-[3px] border border-[#333] bg-[#1E1E1E] px-4 text-[14px] text-white outline-none"
          />
          {error && <p role="alert" className="text-[12px] text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="flex h-13.25 w-full items-center justify-center rounded-[3px] bg-white text-[12px] font-bold uppercase tracking-[0.18em] text-[#141414] disabled:opacity-60"
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </section>
    </main>
  );
}
