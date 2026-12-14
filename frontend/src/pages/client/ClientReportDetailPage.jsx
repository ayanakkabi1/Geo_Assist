import InterventionDetail from '../../components/intervention/InterventionDetail';

export default function ClientReportDetailPage() {
  return (
    <InterventionDetail
      backTo="/client/signalements"
      backLabel="Signalements"
      spaceLabel="Espace client"
      loadingLabel="Chargement du signalement…"
    />
  );
}
