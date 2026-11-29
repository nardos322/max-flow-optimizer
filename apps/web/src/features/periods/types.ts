import { z } from 'zod';
import { DaySchema } from '@maxflow/contracts/v1/schemas';

export const dayFormSchema = DaySchema.pick({ date: true }).extend({
  periodId: z.string().min(1, 'Selecciona un periodo.')
});

export type PeriodFormValues = {
  id: string;
};

export type DayFormValues = z.infer<typeof dayFormSchema>;
