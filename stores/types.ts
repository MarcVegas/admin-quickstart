
import type { Prisma } from "@prisma/client";

export interface MenuItem {
  label: string
  value: string
  shortcut?: string
  separator?: boolean
  url?: string | ((row: any) => string) // URL for NuxtLink navigation
}

export interface User {
  email: string,
  password: string
}

export interface Profile {
  firstName: string
  lastName: string  // Fixed typo: was "lastname"
  avatar: string
  level: USER_LEVEL | string
}

export interface SMS {
  recipients: string | string[]
  message: string
  sim: string
  campaign?: string
}

export type CollectionWithAssets = Prisma.CollectionGetPayload<{
  include: {
    assets: {
      include: {
        asset: true
      }
    }
  };
}>

export type AssetWithCollections = Prisma.AssetGetPayload<{
  include: {
    collections: {
      include: {
        collection: true
      }
    }
  }
}>

export type FacultyWithDepartment = Prisma.FacultyGetPayload<{
  include: { department: true }
}>

export type StudentWithDepartment = Prisma.StudentGetPayload<{
  include: { department: true }
}>

export type ContactGroupWithRelations = Prisma.ContactGroupGetPayload<{
  include: {
    students: true,
    guardians: true,
    faculty: true
  }
}>

export type GradeLevelWithDepartment = Prisma.GradeLevelGetPayload<{
  include: { department: true }
}>

export enum USER_LEVEL {
  SITE_ADMIN = "SITE_ADMIN",
  SCHOOL_ADMIN = "SCHOOL_ADMIN",
  FACULTY = "FACULTY"
}

export enum FORM_MODE {
  ADD = "ADD",
  EDIT = "EDIT"
}

export enum POST_MODE {
  ADD = "ADD",
  EDIT = "EDIT",
  VIEW = "VIEW"
}

export enum POST_LIST {
  PUBLISHED = "PUBLISHED",
  DRAFT = "DRAFT",
  TRASHED = "TRASHED"
}

export enum TERMINAL_MODE {
  TIME_IN = "TIME_IN",
  TIME_OUT = "TIME_OUT",
  AUTO = "AUTO"
}

// ============================================
// RBAC Types
// ============================================

export type UserProfileWithRelations = Prisma.UserProfileGetPayload<{
  include: {
    userLevel: {
      include: {
        permissions: true
      }
    }
    permissions: true
    student: true
    faculty: true
    guardian: true
  }
}>

export type UserLevelWithPermissions = Prisma.UserLevelGetPayload<{
  include: {
    permissions: true
  }
}>

export type UserLevelWithUsers = Prisma.UserLevelGetPayload<{
  include: {
    permissions: true
    users: {
      select: {
        id: true
        email: true
        firstName: true
        lastName: true
        status: true
      }
    }
  }
}>

export interface EffectivePermission {
  resource: string
  action: string
  granted: boolean
  source: 'level' | 'override'
}

export interface CreateUserPayload {
  email: string
  password: string
  firstName: string
  lastName: string
  userLevelId: number
  avatar?: string
  studentId?: number
  facultyId?: number
  guardianId?: number
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING'
}

export interface UpdateUserPayload {
  id: number
  firstName?: string
  lastName?: string
  userLevelId?: number
  avatar?: string
  studentId?: number | null
  facultyId?: number | null
  guardianId?: number | null
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING'
  preferences?: any
}

export interface CreateUserLevelPayload {
  name: string
  description?: string
  permissions?: Array<{
    resource: string
    action: string
  }>
}

export interface UpdateUserLevelPayload {
  id: number
  name?: string
  description?: string
}

// Re-export Prisma enums for convenience
export { UserStatus, PermissionAction, AlumniRequestStatus } from '@prisma/client'

// ============================================
// Asset Library Types
// ============================================

export const FILE_TYPES = {
  PDF: 'pdf',
  IMAGE: 'image',
  VIDEO: 'video',
} as const

export type FileType = typeof FILE_TYPES[keyof typeof FILE_TYPES]

export const COLLECTION_COLORS = [
  { name: 'Red', value: '#DC2626' },        // red-600
  { name: 'Blue', value: '#3B82F6' },       // blue-500
  { name: 'Amber', value: '#F59E0B' },      // amber-500
  { name: 'Green', value: '#10B981' },      // emerald-500
  { name: 'Purple', value: '#8B5CF6' },     // violet-500
  { name: 'Pink', value: '#EC4899' },       // pink-500
  { name: 'Indigo', value: '#6366F1' },     // indigo-500
  { name: 'Teal', value: '#14B8A6' },       // teal-500
  { name: 'Orange', value: '#F97316' },     // orange-500
  { name: 'Cyan', value: '#06B6D4' },       // cyan-500
] as const

export const COLLECTION_ICONS = [
  'FileText',
  'Image',
  'Clapperboard',
  'Folder',
  'FolderOpen',
  'Files',
  'FileImage',
  'FileVideo',
  'Book',
  'Bookmark',
] as const

export type CollectionColor = typeof COLLECTION_COLORS[number]
export type CollectionIcon = typeof COLLECTION_ICONS[number]

export interface AssetFormData {
  file?: File
  videoUrl?: string
  filename: string
  description?: string
  folder: string
  collectionIds?: number[]
}

export interface CollectionFormData {
  title: string
  description?: string
  type: 'any' | 'images' | 'videos' | 'pdf'
  color?: string
  icon?: string
  pinned: boolean
  thumbnail?: string
  assetIds?: number[]
}