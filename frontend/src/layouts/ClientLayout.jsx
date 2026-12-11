import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const linkClass = ({ isActive }) =>
  `text-[12px] font-semibold uppercase tracking-[0.18em] transition ${
    isActive ? 'text-white' : 'text-[#9A9A9A] hover:text-white'
  }`;

const mobileLinkClass = ({ isActive }) =>
  `block rounded-[3px] px-3 py-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] transition ${
    isActive ? 'bg-[#2A2A2A] text-white' : 'text-[#9A9A9A] hover:bg-[#1E1E1E] hover:text-white'
  }`;

export default function ClientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EAEAEA]">
      <header className="bg-[#141414] px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-4 w-[3px] bg-[#F24E1E]" />
            <Link to="/client" className="text-[15px] font-black uppercase tracking-[0.28em] text-white">
              GeoAssist
            </Link>
          </div>

          <nav className="hidden items-center gap-8 md:flex">
            <NavLink to="/client" end className={linkClass}>
              Tableau de bord
            </NavLink>
            <NavLink to="/client/sites" className={linkClass}>
              Mes sites
            </NavLink>
            <NavLink to="/client/secteurs" className={linkClass}>
              Secteurs
            </NavLink>
            <NavLink to="/client/signalements" className={linkClass}>
              Signalements
            </NavLink>
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A9A9A] lg:block">
              {user?.email}
            </span>
            <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#343434] text-[10px] font-bold uppercase tracking-wide text-white">
              Client
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden text-[11px] font-medium uppercase tracking-[0.14em] text-[#9A9A9A] hover:text-white sm:block"
            >
              Quitter
            </button>
            <button
              type="button"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-[3px] border border-[#333] md:hidden"
            >
              <span className={`h-[2px] w-5 bg-white transition ${menuOpen ? 'translate-y-[5px] rotate-45' : ''}`} />
              <span className={`h-[2px] w-5 bg-white transition ${menuOpen ? 'opacity-0' : ''}`} />
              <span className={`h-[2px] w-5 bg-white transition ${menuOpen ? '-translate-y-[5px] -rotate-45' : ''}`} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="mt-3 flex flex-col gap-1 border-t border-[#2A2A2A] pt-3 md:hidden">
            <NavLink to="/client" end className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
              Tableau de bord
            </NavLink>
            <NavLink to="/client/sites" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
              Mes sites
            </NavLink>
            <NavLink to="/client/secteurs" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
              Secteurs
            </NavLink>
            <NavLink to="/client/signalements" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
              Signalements
            </NavLink>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                handleLogout();
              }}
              className="mt-1 w-full border-t border-[#2A2A2A] px-3 py-2.5 text-left text-[13px] font-semibold uppercase tracking-[0.14em] text-[#9A9A9A]"
            >
              Quitter
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <Outlet />
      </main>
    </div>
  );
}
