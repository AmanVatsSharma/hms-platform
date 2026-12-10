import { z } from 'zod';

export const createRoleSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  permissions: z.array(z.string()).default([]),
  isSystem: z.boolean().default(false),
});

export type CreateRoleDto = z.infer<typeof createRoleSchema>;
