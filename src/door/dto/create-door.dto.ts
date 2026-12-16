import { z } from 'zod';

export const createDoorSchema = z.object({
  name: z.string(),
  deviceID: z.number(),
  isActive: z.boolean(),
});

export type CreateDoorDto = z.infer<typeof createDoorSchema>;
