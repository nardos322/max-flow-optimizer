import type { Dispatch } from 'react';

import type { AppAction } from '../../../state/appState.js';
import type { InstanceDraft } from '../../../types.js';
import { EmptyState } from '../../../shared/ui/index.js';
import { MedicAvailabilityCard } from './MedicAvailabilityCard.js';

export function MedicsList({
  availabilityByMedic,
  dispatch,
  instanceDraft,
  reviewPeriodId,
  reviewDayId,
  expandedMedicId,
  onToggleMedic,
  onEditMedic
}: {
  availabilityByMedic: Map<string, Set<string>>;
  dispatch: Dispatch<AppAction>;
  instanceDraft: InstanceDraft;
  reviewPeriodId: string | null;
  reviewDayId: string | null;
  expandedMedicId: string | null;
  onToggleMedic: (id: string) => void;
  onEditMedic: (medicId: string) => void;
}) {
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
          reviewDayId={reviewDayId}
          expanded={expandedMedicId === medic.id}
          onToggle={() => onToggleMedic(medic.id)}
          onEditMedic={onEditMedic}
        />
      ))}
    </ul>
  );
}
