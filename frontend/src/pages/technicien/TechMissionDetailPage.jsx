import InterventionDetail from '../../components/intervention/InterventionDetail';

export default function TechMissionDetailPage() {
  return (
    <InterventionDetail
      backTo="/technicien/missions"
      backLabel="Mes missions"
      spaceLabel="Espace technicien"
      loadingLabel="Chargement de la mission…"
    />
  );
}
