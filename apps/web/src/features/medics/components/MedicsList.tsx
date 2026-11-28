import { useState, type Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';
import { EmptyState } from '../../../shared/ui/index.js';
import { MedicAvailabilityCard } from './MedicAvailabilityCard.js';

export function MedicsList({
  availabilityByMedic,
  dispatch,
  instanceDraft,
  reviewPeriodId,
  onEditMedic
}: {
  availabilityByMedic: Map<string, Set<string>>;
  dispatch: Dispatch<AppAction>;
  instanceDraft: InstanceDraft;
  reviewPeriodId: string | null;
  onEditMedic: (medicId: string) => void;
}) {
  const [expandedMedicId, setExpandedMedicId] = useState<string | null>(null);

  if (instanceDraft.medics.length === 0) {
    return <EmptyState title="Sin médicos" message="Crea el primer médico para cargar disponibilidad y resolver la instancia." />;
  }

  return (
    <ul aria-label="Plantel médico" className="space-y-2">
      {instanceDraft.medics.map((medic) => (
        <MedicAvailabilityCard
          key={medic.id}
          dispatch={dispatch}
          instanceDraft={instanceDraft}
          medic={medic}
          selectedDays={availabilityByMedic.get(medic.id) ?? new Set<string>()}
          reviewPeriodId={reviewPeriodId}
          expanded={expandedMedicId === medic.id}
          onToggle={() => setExpandedMedicId((currentId) => currentId === medic.id ? null : medic.id)}
          onEditMedic={onEditMedic}
        />
      ))}
    </ul>
  );
}
