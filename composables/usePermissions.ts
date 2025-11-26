import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { usePermissionsStore } from '@/stores/permissions'
import type { PermissionAction } from '@prisma/client'

/**
 * usePermissions Composable
 *
 * Provides reactive permission checking for the current user.
 * Use this in components to show/hide UI elements based on permissions.
 *
 * @example
 * ```vue
 * <script setup>
 * const { canView, canCreate, canEdit, canDelete } = usePermissions()
 * </script>
 *
 * <template>
 *   <Button v-if="canCreate('students')" @click="addStudent">
 *     Add Student
 *   </Button>
 * </template>
 * ```
 */
export const usePermissions = () => {
  const authStore = useAuthStore()
  const permissionsStore = usePermissionsStore()

  // Auto-load permissions if not loaded (non-blocking)
  // This ensures permissions are loaded as soon as the composable is used
  if (authStore.userProfile && !permissionsStore.currentUserPermissions && !permissionsStore.isLoading) {
    console.log('[usePermissions] Permissions not loaded, triggering auto-load...')
    permissionsStore.getCurrentUserPermissions().catch(error => {
      console.error('[usePermissions] Auto-load failed:', error)
    })
  }

  // Current user's effective permissions (cached)
  const permissions = computed(() => {
    return permissionsStore.currentUserPermissions?.effectivePermissions || []
  })

  // Check if permissions are currently loaded
  const permissionsLoaded = computed(() => {
    return !!permissionsStore.currentUserPermissions
  })

  // Check if user has a specific permission
  const hasPermission = (resource: string, action: PermissionAction | string): boolean => {
    if (!authStore.userProfile) return false

    // Site admins have all permissions
    if (authStore.userProfile.userLevel?.name === 'Site Admin') {
      return true
    }

    // School admins also get most permissions
    if (authStore.userProfile.userLevel?.name === 'School Admin') {
      return true
    }

    // If permissions aren't loaded yet, return false (safer than showing everything)
    // The auto-load above will trigger loading in the background
    if (!permissionsLoaded.value) {
      console.warn('[usePermissions] Permissions not loaded yet, returning false for safety')
      return false
    }

    // Check in effective permissions
    return permissions.value.some(
      p => p.resource === resource && p.action === action && p.granted
    )
  }

  // Shorthand helpers for common actions
  const canView = (resource: string): boolean => {
    return hasPermission(resource, 'VIEW')
  }

  const canCreate = (resource: string): boolean => {
    return hasPermission(resource, 'CREATE')
  }

  const canEdit = (resource: string): boolean => {
    return hasPermission(resource, 'EDIT')
  }

  const canDelete = (resource: string): boolean => {
    return hasPermission(resource, 'DELETE')
  }

  const canExport = (resource: string): boolean => {
    return hasPermission(resource, 'EXPORT')
  }

  const canGenerateReport = (resource: string): boolean => {
    return hasPermission(resource, 'GENERATE_REPORT')
  }

  const canPromote = (resource: string): boolean => {
    return hasPermission(resource, 'PROMOTE')
  }

  // Generic permission checker (alias for clarity)
  const canPerformAction = (resource: string, action: PermissionAction | string): boolean => {
    return hasPermission(resource, action)
  }

  // Check multiple permissions at once
  const hasAnyPermission = (checks: Array<{ resource: string; action: PermissionAction | string }>): boolean => {
    return checks.some(({ resource, action }) => hasPermission(resource, action))
  }

  const hasAllPermissions = (checks: Array<{ resource: string; action: PermissionAction | string }>): boolean => {
    return checks.every(({ resource, action }) => hasPermission(resource, action))
  }

  // Load permissions if not already loaded
  const ensurePermissionsLoaded = async () => {
    if (!permissionsStore.currentUserPermissions) {
      await permissionsStore.getCurrentUserPermissions()
    }
  }

  // Check if user is admin
  const isAdmin = computed(() => {
    const userLevelName = authStore.userProfile?.userLevel?.name
    return userLevelName === 'Site Admin' || userLevelName === 'School Admin'
  })

  const isSiteAdmin = computed(() => {
    return authStore.userProfile?.userLevel?.name === 'Site Admin'
  })

  // Get user's role/level
  const userLevel = computed(() => {
    return authStore.userProfile?.userLevel?.name || null
  })

  // Check if user is active
  const isActive = computed(() => {
    return authStore.userProfile?.status === 'ACTIVE'
  })

  return {
    // Core permission checking
    hasPermission,
    canPerformAction,
    canView,
    canCreate,
    canEdit,
    canDelete,
    canExport,
    canGenerateReport,
    canPromote,

    // Batch checks
    hasAnyPermission,
    hasAllPermissions,

    // User info
    isAdmin,
    isSiteAdmin,
    userLevel,
    isActive,

    // Utilities
    ensurePermissionsLoaded,
    permissions,
    permissionsLoaded,
    isLoadingPermissions: computed(() => permissionsStore.isLoading)
  }
}
