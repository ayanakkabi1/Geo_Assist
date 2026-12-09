import { Link, Outlet } from 'react-router-dom';

export default function ClientLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-emerald-950 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="font-bold text-lg">GeoAssist — Espace Client</h1>
        <nav className="flex gap-4 text-sm">
          <Link to="/client" className="hover:underline">Tableau de bord</Link>
          <Link to="/client/sites" className="hover:underline">Mes Sites</Link>
          <Link to="/client/signalements" className="hover:underline">Signalements</Link>
          <Link to="/login" className="text-amber-300 hover:underline">Changer de rôle</Link>
        </nav>
      </header>

      <main className="flex-1 p-6 bg-stone-50">

        <Outlet />
      </main>
    </div>
  );
}