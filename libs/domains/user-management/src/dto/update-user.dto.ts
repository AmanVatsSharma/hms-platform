import { z } from 'zod';

export const updateUserSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  phone: z.string().max(20).nullable().optional(),
  employeeId: z.string().max(100).nullable().optional(),
  roleId: z.string().uuid().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  preferences: z.record(z.any()).optional(),
});

export type UpdateUserDto = z.infer<typeof updateUserSchema>;
