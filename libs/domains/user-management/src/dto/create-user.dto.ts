import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  phone: z.string().max(20).optional(),
  employeeId: z.string().max(100).optional(),
  roleId: z.string().uuid('Invalid role ID'),
  preferences: z.record(z.any()).optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
