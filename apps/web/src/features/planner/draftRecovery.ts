import type { DraftEditor, InstanceDraft } from '../../types.js';
import type { DraftIssue } from '../draft/index.js';

export type MetadataField = 'instanceId' | 'maxDaysPerMedic';

type DraftRecovery = {
  message: string;
  label: string;
  target: DraftEditor | { kind: 'metadata'; field: MetadataField };
};

export function getDraftRecovery(issue: DraftIssue, draft: InstanceDraft): DraftRecovery | null {
  if (issue.source === 'domain') {
    const day = issue.code === 'DUPLICATE_DAY_DATE'
      ? draft.days.find(({ date }) => date === issue.details?.date)
      : draft.days.find(({ id }) => id === issue.details?.dayId);
    if (!day) return null;
    const target = { kind: 'day', id: day.id } as const;
    switch (issue.code) {
      case 'DUPLICATE_DAY_DATE':
        return { message: `La fecha ${day.date} está repetida.`, label: 'Editar fecha', target };
      case 'DAY_WITHOUT_PERIOD':
        return { message: `La fecha ${day.date} necesita un período.`, label: 'Asignar período', target };
      case 'DAY_IN_MULTIPLE_PERIODS':
        return { message: `La fecha ${day.date} debe pertenecer a un solo período.`, label: 'Revisar período', target };
      default:
        return null;
    }
  }

  const [field, index, property] = issue.path?.split('.') ?? [];
  if (field === 'instanceId' || field === 'maxDaysPerMedic') {
    const target = { kind: 'metadata', field } as const;
    return field === 'instanceId'
      ? { message: 'El ID del borrador debe tener entre 1 y 128 caracteres.', label: 'Editar ID del borrador', target }
      : { message: 'El máximo de guardias por médico debe ser un número entero mayor o igual a cero.', label: 'Editar máximo de guardias', target };
  }

  if (issue.code === 'MINITEMS') {
    switch (issue.path) {
      case 'periods':
        return { message: 'Agrega al menos un período para resolver el calendario.', label: 'Crear período', target: { kind: 'period', id: null } };
      case 'days':
        return { message: 'Agrega al menos una fecha para resolver el calendario.', label: 'Agregar fecha', target: { kind: 'day', id: null } };
      case 'medics':
        return { message: 'Agrega al menos un médico para resolver el calendario.', label: 'Crear médico', target: { kind: 'medic', id: null } };
    }
    const period = draft.periods[Number(index)];
    if (field === 'periods' && property === 'dayIds' && period) {
      return { message: `El período ${period.id} necesita al menos una fecha.`, label: 'Agregar fecha', target: { kind: 'day', id: null, fixedPeriodId: period.id } };
    }
  }

  const period = draft.periods[Number(index)];
  if (field === 'periods' && property === 'id' && period && draft.periods.filter(({ id }) => id === period.id).length === 1) {
    return { message: 'El nombre del período debe tener entre 1 y 128 caracteres.', label: 'Editar período', target: { kind: 'period', id: period.id } };
  }
  const medic = draft.medics[Number(index)];
  if (field === 'medics' && property === 'name' && medic) {
    return { message: 'El nombre del médico debe tener entre 1 y 128 caracteres.', label: 'Editar médico', target: { kind: 'medic', id: medic.id } };
  }
  const day = draft.days[Number(index)];
  if (field === 'days' && property === 'date' && day) {
    return { message: 'Revisa la fecha de la guardia.', label: 'Editar fecha', target: { kind: 'day', id: day.id } };
  }
  return null;
}
