import { z } from 'zod';

export const updateRoleSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).nullable().optional(),
  permissions: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateRoleDto = z.infer<typeof updateRoleSchema>;
