import type { Permission, UserPermission, PermissionAction } from '@prisma/client'

/**
 * Effective permission with source tracking
 */
export interface EffectivePermission {
  resource: string
  action: PermissionAction
  granted: boolean
  source: 'level' | 'override'
}

/**
 * User level information in permission context
 */
export interface PermissionUserLevel {
  id: number
  name: string
}

/**
 * Complete user permissions response from API
 */
export interface UserPermissionsResponse {
  userLevel: PermissionUserLevel
  levelPermissions: Permission[]
  userOverrides: UserPermission[]
  effectivePermissions: EffectivePermission[]
}

/**
 * Permission check parameters
 */
export interface PermissionCheck {
  resource: string
  action: PermissionAction | string
}

/**
 * Bulk permission override item
 */
export interface PermissionOverride {
  resource: string
  action: PermissionAction | string
  granted: boolean
}
