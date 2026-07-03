import { z } from 'zod';

export const createEmployeeSchema = z.object({
  email: z.string().email('Invalid email address'),
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['admin', 'employee']),
  department: z.string().optional(),
  designation: z.string().optional(),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-()]+$/, 'Invalid phone number')
    .optional()
    .or(z.literal('')),
  date_of_birth: z.string().optional(),
  date_of_join: z.string().optional(),
});

export const updateEmployeeSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['admin', 'employee']).optional(),
  department: z.string().optional(),
  designation: z.string().optional(),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-()]+$/, 'Invalid phone number')
    .optional()
    .or(z.literal('')),
  date_of_birth: z.string().optional(),
  date_of_join: z.string().optional(),
  is_active: z.boolean().optional(),
});

export type CreateEmployeeValues = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeValues = z.infer<typeof updateEmployeeSchema>;
