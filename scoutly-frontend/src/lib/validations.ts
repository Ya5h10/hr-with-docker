import { z } from 'zod';

// Login validation schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Register validation schema
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
  consultancy_name: z.string().min(2, 'Consultancy name must be at least 2 characters'),
  phone: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export type RegisterFormData = z.infer<typeof registerSchema>;

// Profile update validation schema
export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  avatar_url: z.string().optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

// Change password validation schema
export const changePasswordSchema = z.object({
  oldPassword: z.string().min(6, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

// Reset password request validation schema
export const resetPasswordRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type ResetPasswordRequestFormData = z.infer<typeof resetPasswordRequestSchema>;

// Reset password validation schema
export const resetPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

// Team member invitation validation schema
export const inviteTeamMemberSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['ADMIN', 'RECRUITER', 'TEAM_MEMBER', 'VIEWER']),
});

export type InviteTeamMemberFormData = z.infer<typeof inviteTeamMemberSchema>;

// Job creation/edit validation schema
export const jobSchema = z.object({
  title: z.string().min(3, 'Job title must be at least 3 characters'),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  department: z.string().min(2, 'Department is required'),
  location: z.string().min(2, 'Location is required'),
  work_location: z.enum(['REMOTE', 'ONSITE', 'HYBRID']),
  job_type: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'TEMPORARY']),
  experience_level: z.enum(['ENTRY', 'MID', 'SENIOR', 'LEAD', 'EXECUTIVE']),
  salary_min: z.number().min(0).optional(),
  salary_max: z.number().min(0).optional(),
  salary_currency: z.string().default('USD'),
  required_skills: z.array(z.string()).min(1, 'At least one required skill must be specified'),
  preferred_skills: z.array(z.string()).optional(),
  required_experience_years: z.number().min(0, 'Experience years must be 0 or greater'),
  education_requirement: z.string().optional(),
  certifications_required: z.array(z.string()).optional(),
  responsibilities: z.array(z.string()).min(1, 'At least one responsibility must be specified'),
  benefits: z.array(z.string()).optional(),
  team_size: z.number().min(0).optional(),
  reports_to: z.string().optional(),
  application_deadline: z.string().optional(),
  start_date: z.string().optional(),
  positions_available: z.number().min(1, 'At least 1 position must be available'),
  hiring_manager_id: z.string().optional(),
  recruiter_ids: z.array(z.string()).optional(),
  client_id: z.string().optional(),
  tags: z.array(z.string()).optional(),
  source_method: z.enum(['PLATFORM', 'SOURCING', 'HYBRID']).default('PLATFORM'),
}).refine(
  (data) => {
    if (data.salary_min && data.salary_max) {
      return data.salary_max >= data.salary_min;
    }
    return true;
  },
  {
    message: 'Maximum salary must be greater than or equal to minimum salary',
    path: ['salary_max'],
  }
);

export type JobFormData = z.infer<typeof jobSchema>;

