import { z } from 'zod';

export const deviceStatusSchema = z.object({
  deviceID: z.number().int().positive(),
  status: z.enum(['online', 'offline']),
});

export type DeviceStatusDto = z.infer<typeof deviceStatusSchema>;