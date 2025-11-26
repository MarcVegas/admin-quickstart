import { defineStore } from 'pinia'
import { useToast } from '@/components/ui/toast/use-toast'
import { ref, computed } from 'vue'
import type { PermissionAction } from '@prisma/client'
import type {
  UserPermissionsResponse,
  PermissionOverride
} from '@/types/permissions'

const { toast } = useToast()

export const usePermissionsStore = defineStore('permissions', () => {
  // Cache for current user's permissions
  const currentUserPermissions = ref<UserPermissionsResponse | null>(null)
  const isLoading = ref(false)

  async function checkPermission(userId: number, resource: string, action: PermissionAction | string): Promise<boolean> {
    try {
      const { data, error } = await useFetch<{ hasPermission: boolean }>('/api/permissions/check', {
        method: 'GET',
        params: { userId, resource, action }
      })

      if (error.value) {
        console.error('Check permission error:', error.value)
        return false
      }

      if (data.value) {
        return data.value.hasPermission
      }
      return false
    } catch (error) {
      console.error("checkPermission error ", error)
      return false
    }
  }

  async function getUserPermissions(userId: number): Promise<UserPermissionsResponse | null> {
    try {
      const { data, error } = await useFetch<UserPermissionsResponse>(`/api/permissions/user/${userId}`, {
        method: 'GET'
      })

      if (error.value) {
        console.error('Fetch user permissions error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem fetching permissions.',
          variant: 'destructive'
        })
        return null
      }

      if (data.value) {
        return data.value
      }
      return null
    } catch (error) {
      console.error("getUserPermissions error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem fetching permissions.',
        variant: 'destructive'
      })
      return null
    }
  }

  async function getCurrentUserPermissions(forceReload = false): Promise<UserPermissionsResponse | null> {
    // Return cached permissions if available and not forcing reload
    if (currentUserPermissions.value && !forceReload) {
      return currentUserPermissions.value
    }

    isLoading.value = true
    try {
      // Get current user from auth store
      const authStore = useAuthStore()

      // Ensure user profile is loaded
      if (!authStore.userProfile) {
        await authStore.loadUserProfile()
      }

      const userProfile = authStore.userProfile

      if (!userProfile || !userProfile.id) {
        console.error('No user profile available for permissions check')
        return null
      }

      const permissions = await getUserPermissions(userProfile.id)
      currentUserPermissions.value = permissions
      return permissions
    } catch (error) {
      console.error("getCurrentUserPermissions error ", error)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function addPermissionOverride(userId: number, resource: string, action: PermissionAction | string, granted: boolean) {
    try {
      const { data, error } = await useFetch('/api/permissions/user/override', {
        method: 'POST',
        body: { userId, resource, action, granted }
      })

      if (error.value) {
        console.error('Add permission override error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem adding permission override.',
          variant: 'destructive'
        })
        return null
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'Permission override added successfully.',
        })

        // Refresh current user permissions if updating their own permissions
        const authStore = useAuthStore()
        if (authStore.userProfile?.id === userId) {
          await getCurrentUserPermissions(true)
        }

        return data.value
      }
      return null
    } catch (error) {
      console.error("addPermissionOverride error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem adding permission override.',
        variant: 'destructive'
      })
      return null
    }
  }

  async function removePermissionOverride(userId: number, resource: string, action: PermissionAction | string) {
    try {
      const { data, error } = await useFetch('/api/permissions/user/override', {
        method: 'DELETE',
        params: { userId, resource, action }
      })

      if (error.value) {
        console.error('Remove permission override error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem removing permission override.',
          variant: 'destructive'
        })
        return null
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'Permission override removed successfully.',
        })

        // Refresh current user permissions if updating their own permissions
        const authStore = useAuthStore()
        if (authStore.userProfile?.id === userId) {
          await getCurrentUserPermissions(true)
        }

        return data.value
      }
      return null
    } catch (error) {
      console.error("removePermissionOverride error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem removing permission override.',
        variant: 'destructive'
      })
      return null
    }
  }

  async function bulkUpdateOverrides(userId: number, overrides: PermissionOverride[]) {
    try {
      const response = await $fetch('/api/permissions/user/bulk-override', {
        method: 'POST',
        body: { userId, overrides }
      })

      // Refresh current user permissions if updating their own permissions
      const authStore = useAuthStore()
      if (authStore.userProfile?.id === userId) {
        await getCurrentUserPermissions(true)
      }

      return response
    } catch (error: any) {
      console.error('Bulk update permission overrides error:', error)
      throw error
    }
  }

  function refreshPermissions() {
    currentUserPermissions.value = null
  }

  // Computed helper to check if loaded
  const hasPermissions = computed(() => !!currentUserPermissions.value)

  return {
    currentUserPermissions,
    isLoading,
    hasPermissions,
    checkPermission,
    getUserPermissions,
    getCurrentUserPermissions,
    addPermissionOverride,
    removePermissionOverride,
    bulkUpdateOverrides,
    refreshPermissions
  }
})
