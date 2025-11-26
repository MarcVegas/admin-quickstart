import { z } from 'zod'
import type { UserStatus, PermissionAction } from '@prisma/client'

/**
 * Zod Validation Schemas for User Management
 *
 * These schemas are used for form validation with vee-validate
 */

// User Profile Schema
export const userProfileSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  userLevelId: z.number({
    required_error: 'User level is required'
  }).int().positive(),
  avatar: z.string().url('Invalid URL').optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING']).default('ACTIVE'),
  studentId: z.number().int().positive().optional().nullable(),
  facultyId: z.number().int().positive().optional().nullable(),
  guardianId: z.number().int().positive().optional().nullable()
})

export type UserProfileFormData = z.infer<typeof userProfileSchema>

// User Level Schema
export const userLevelSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name is too long'),
  description: z.string().max(200, 'Description is too long').optional().or(z.literal(''))
})

export type UserLevelFormData = z.infer<typeof userLevelSchema>

// Permission Schema
export const permissionSchema = z.object({
  resource: z.string().min(1, 'Resource is required'),
  action: z.enum(['VIEW', 'CREATE', 'EDIT', 'DELETE', 'EXPORT', 'GENERATE_REPORT'])
})

export type PermissionFormData = z.infer<typeof permissionSchema>

// Password Reset Schema
export const passwordResetSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Password must be at least 8 characters')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
})

export type PasswordResetFormData = z.infer<typeof passwordResetSchema>

// Profile Update Schema (for current user)
export const profileUpdateSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  avatar: z.string().url('Invalid URL').optional().or(z.literal(''))
})

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>

// Password Change Schema (for current user)
export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Password must be at least 8 characters')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password",
  path: ['newPassword']
})

export type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>

// Alumni Request Schema
export const alumniRequestSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phoneNumber: z.string().optional(),
  message: z.string().max(500, 'Message is too long').optional()
})

export type AlumniRequestFormData = z.infer<typeof alumniRequestSchema>
