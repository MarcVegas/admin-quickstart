import type { PermissionAction } from '@prisma/client'

/**
 * Permission Resources Registry
 *
 * This file defines all resources (pages/entities) in the application
 * and their associated actions for the RBAC system.
 *
 * When adding new pages/features to the app, add them here to enable
 * permission management for those resources.
 */

export interface ResourceDefinition {
  name: string
  label: string
  description: string
  category: 'management' | 'system' | 'content' | 'communication'
  availableActions: PermissionAction[]
}

// All available resources in the system
export const RESOURCES: Record<string, ResourceDefinition> = {
  cms: {
    name: 'cms',
    label: 'Content Management',
    description: 'Create and manage posts and content',
    category: 'content',
    availableActions: [
      'VIEW',
      'CREATE',
      'EDIT',
      'DELETE'
    ]
  },
  'asset-library': {
    name: 'asset-library',
    label: 'Asset Library',
    description: 'Manage uploaded assets, media files, and collections',
    category: 'content',
    availableActions: [
      'VIEW',
      'CREATE',
      'EDIT',
      'DELETE'
    ]
  },
  users: {
    name: 'users',
    label: 'User Management',
    description: 'Manage user accounts and permissions',
    category: 'system',
    availableActions: [
      'VIEW',
      'CREATE',
      'EDIT',
      'DELETE'
    ]
  },
  settings: {
    name: 'settings',
    label: 'Settings',
    description: 'System settings and configuration',
    category: 'system',
    availableActions: [
      'VIEW',
      'EDIT'
    ]
  }
}

// Helper to get all resource names
export const getAllResourceNames = (): string[] => {
  return Object.keys(RESOURCES)
}

// Helper to get resources by category
export const getResourcesByCategory = (category: ResourceDefinition['category']): ResourceDefinition[] => {
  return Object.values(RESOURCES).filter(r => r.category === category)
}

// Helper to get resource definition
export const getResource = (name: string): ResourceDefinition | undefined => {
  return RESOURCES[name]
}

// Helper to check if action is valid for resource
export const isActionValidForResource = (resource: string, action: PermissionAction): boolean => {
  const resourceDef = RESOURCES[resource]
  if (!resourceDef) return false
  return resourceDef.availableActions.includes(action)
}

// Route to resource mapping
// Maps route paths to resource names for middleware checks
export const ROUTE_RESOURCE_MAP: Record<string, string> = {
  '/admin/dashboard/cms': 'cms',
  '/admin/dashboard/cms/v2': 'cms',
  '/admin/dashboard/cms/v2/block': 'cms',
  '/admin/dashboard/cms/v2/blog': 'cms',
  '/admin/dashboard/asset-library': 'asset-library',
  '/admin/dashboard/asset-library/collection': 'asset-library',
  '/admin/dashboard/users': 'users',
  '/admin/dashboard/user-levels': 'users',
  '/admin/dashboard/setting': 'settings',
  '/admin/dashboard/settings': 'settings',
}

// Get resource for a route
export const getResourceForRoute = (path: string): string | null => {
  // Exact match first
  if (ROUTE_RESOURCE_MAP[path]) {
    return ROUTE_RESOURCE_MAP[path]
  }

  // Try to match partial paths (for dynamic routes)
  for (const [routePath, resource] of Object.entries(ROUTE_RESOURCE_MAP)) {
    if (path.startsWith(routePath)) {
      return resource
    }
  }

  return null
}
