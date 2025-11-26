import { defineStore } from 'pinia'
import { useToast } from '@/components/ui/toast/use-toast'
import type { UserLevel } from '@prisma/client'

const { toast } = useToast()

export const useUserLevelsStore = defineStore('userLevels', () => {
  async function getUserLevels(): Promise<UserLevel[]> {
    try {
      const { data, error } = await useFetch('/api/user-levels', {
        method: 'GET'
      })

      if (error.value) {
        console.error('Fetch user levels error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem fetching user levels.',
          variant: 'destructive'
        })
        return []
      }

      if (data.value) {
        //@ts-expect-error
        return data.value
      }
      return []
    } catch (error) {
      console.error("getUserLevels error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem fetching user levels.',
        variant: 'destructive'
      })
      return []
    }
  }

  async function getUserLevelById(id: number): Promise<any> {
    try {
      const { data, error } = await useFetch('/api/user-levels', {
        method: 'GET',
        params: { id }
      })

      if (error.value) {
        console.error('Fetch user level error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem fetching user level.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        return data.value
      }
      return
    } catch (error) {
      console.error("getUserLevelById error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem fetching user level.',
        variant: 'destructive'
      })
      return
    }
  }

  async function createUserLevel(payload: any): Promise<any> {
    if (!payload || !payload.name) {
      toast({
        title: 'Form data incomplete',
        description: 'User level name is required',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/user-levels', {
        method: 'POST',
        body: payload
      })

      if (error.value) {
        console.error('Create user level error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem creating the user level.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'User level created successfully.',
        })
        //@ts-expect-error
        return data.value.data
      }
      return
    } catch (error) {
      console.error("createUserLevel error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem creating the user level.',
        variant: 'destructive'
      })
      return
    }
  }

  async function updateUserLevel(payload: any): Promise<any> {
    if (!payload || !payload.id) {
      toast({
        title: 'Form data incomplete',
        description: 'User level ID is required',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/user-levels', {
        method: 'PUT',
        body: payload
      })

      if (error.value) {
        console.error('Update user level error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem updating the user level.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'User level updated successfully.',
        })
        //@ts-expect-error
        return data.value.data
      }
      return
    } catch (error) {
      console.error("updateUserLevel error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem updating the user level.',
        variant: 'destructive'
      })
      return
    }
  }

  async function deleteUserLevel(id: number) {
    if (!id) {
      toast({
        title: 'Id is empty',
        description: 'Please provide an id',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/user-levels', {
        method: 'DELETE',
        params: { id }
      })

      if (error.value) {
        console.error('Delete user level error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem deleting the user level.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'User level deleted successfully.',
        })
        return data.value
      }
      return
    } catch (error) {
      console.error("deleteUserLevel error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem deleting the user level.',
        variant: 'destructive'
      })
      return
    }
  }

  async function updateLevelPermissions(userLevelId: number, permissions: any[]) {
    if (!userLevelId || !permissions) {
      toast({
        title: 'Form data incomplete',
        description: 'User level ID and permissions are required',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/user-levels/permissions', {
        method: 'PUT',
        body: { userLevelId, permissions }
      })

      if (error.value) {
        console.error('Update permissions error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem updating permissions.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'Permissions updated successfully.',
        })
        //@ts-expect-error
        return data.value.data
      }
      return
    } catch (error) {
      console.error("updateLevelPermissions error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem updating permissions.',
        variant: 'destructive'
      })
      return
    }
  }

  return {
    getUserLevels,
    getUserLevelById,
    createUserLevel,
    updateUserLevel,
    deleteUserLevel,
    updateLevelPermissions
  }
})
