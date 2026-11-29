import { z } from 'zod';
import { DaySchema } from '@maxflow/contracts/v1/schemas';

export const dayFormSchema = DaySchema.pick({ date: true }).extend({
  endDate: DaySchema.shape.date.or(z.literal('')).optional(),
  periodId: z.string().min(1, 'Selecciona un periodo.')
}).refine(({ date, endDate }) => !endDate || endDate >= date, {
  path: ['endDate'], message: 'La última fecha debe ser igual o posterior a la primera.'
});

export type PeriodFormValues = {
  id: string;
};

export type DayFormValues = z.infer<typeof dayFormSchema>;
