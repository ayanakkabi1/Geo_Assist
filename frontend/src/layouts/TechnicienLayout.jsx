import { Link, Outlet } from 'react-router-dom';

export default function TechnicienLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-zinc-900 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="font-bold text-lg">GeoAssist — Espace Technicien</h1>
        <nav className="flex gap-4 text-sm">
          <Link to="/technicien" className="hover:underline">Demandes proches</Link>
          <Link to="/technicien/missions" className="hover:underline">Mes Missions</Link>
          <Link to="/login" className="text-amber-300 hover:underline">Changer de rôle</Link>
        </nav>
      </header>

      <main className="flex-1 p-6 bg-stone-50">
        <Outlet />
      </main>
    </div>
  );
}