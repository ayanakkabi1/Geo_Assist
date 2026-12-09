import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import ClientLayout from "../layouts/ClientLayout";
import TechnicienLayout from "../layouts/TechnicienLayout";
import LoginPage from "../pages/auth/LoginPage";
import ClientDashboard from "../pages/client/ClientDashboard";
import ClientSitesPage from "../pages/client/ClientSitesPage";
import ClientReportsPage from "../pages/client/ClientReportsPage";
import TechDashboard from "../pages/technicien/TechDashboard";
import TechMissionsPage from "../pages/technicien/TechMissionsPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/client",
    element: <ClientLayout />,
    children: [
      { index: true, element: <ClientDashboard /> },
      { path: "sites", element: <ClientSitesPage /> },
      { path: "signalements", element: <ClientReportsPage /> },
    ],
  },
  {
    path: "/technicien",
    element: <TechnicienLayout />,
    children: [
      { index: true, element: <TechDashboard /> },
      { path: "missions", element: <TechMissionsPage /> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/login" replace />,
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
