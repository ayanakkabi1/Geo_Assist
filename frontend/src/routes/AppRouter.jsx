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
import ClientSiteFormPage from "../pages/client/ClientSiteFormPage";
import ClientSiteEditPage from "../pages/client/ClientSiteEditPage";
import ClientReportsPage from "../pages/client/ClientReportsPage";
import ClientReportFormPage from "../pages/client/ClientReportFormPage";
import ClientReportDetailPage from "../pages/client/ClientReportDetailPage";
import ClientSecteursPage from "../pages/client/ClientSecteursPage";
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
      { path: "sites/nouveau", element: <ClientSiteFormPage /> },
      { path: "sites/:id/edit", element: <ClientSiteEditPage /> },
      { path: "sites", element: <ClientSitesPage /> },
      { path: "secteurs", element: <ClientSecteursPage /> },
      { path: "signalements/nouveau", element: <ClientReportFormPage /> },
      { path: "signalements/:id", element: <ClientReportDetailPage /> },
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
