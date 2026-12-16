import { z } from 'zod';

export const createReadingSchema = z.object({
  reading: z.number(),
  deviceID: z.number(),
});

export type CreateReadingDto = z.infer<typeof createReadingSchema>;