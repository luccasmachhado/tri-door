import { z } from 'zod';

import { createDoorSchema } from './create-door.dto.js';

export const updateDoorSchema = createDoorSchema.partial();

export type UpdateDoorDto = z.infer<typeof updateDoorSchema>;


