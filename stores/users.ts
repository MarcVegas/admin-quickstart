import { defineStore } from 'pinia'
import { useToast } from '@/components/ui/toast/use-toast'
import type { UserProfile } from '@prisma/client'

const { toast } = useToast()

export const useUsersStore = defineStore('users', () => {
  async function getUsers(filters?: { status?: string; userLevelId?: number }): Promise<UserProfile[]> {
    try {
      const { data, error } = await useFetch('/api/users', {
        method: 'GET',
        params: filters
      })

      if (error.value) {
        console.error('Fetch users error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem fetching users.',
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
      console.error("getUsers error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem fetching users.',
        variant: 'destructive'
      })
      return []
    }
  }

  async function getUserById(id: number): Promise<UserProfile | undefined> {
    try {
      const { data, error } = await useFetch('/api/users', {
        method: 'GET',
        params: { id }
      })

      if (error.value) {
        console.error('Fetch user error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem fetching user.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        //@ts-expect-error
        return data.value
      }
      return
    } catch (error) {
      console.error("getUserById error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem fetching user.',
        variant: 'destructive'
      })
      return
    }
  }

  async function getUserBySupabaseId(supabaseId: string): Promise<UserProfile | undefined> {
    try {
      const { data, error } = await useFetch('/api/users', {
        method: 'GET',
        params: { supabaseId }
      })

      if (error.value) {
        console.error('Fetch user error:', error.value)
        return
      }

      if (data.value) {
        //@ts-expect-error
        return data.value
      }
      return
    } catch (error) {
      console.error("getUserBySupabaseId error ", error)
      return
    }
  }

  async function createUser(payload: any): Promise<any> {
    if (!payload) {
      toast({
        title: 'Form data incomplete',
        description: 'One or more required fields in the form is empty',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/users', {
        method: 'POST',
        body: payload
      })

      if (error.value) {
        console.error('Create user error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem creating the user.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'User created successfully.',
        })
        //@ts-expect-error
        return data.value.data
      }
      return
    } catch (error) {
      console.error("createUser error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem creating the user.',
        variant: 'destructive'
      })
      return
    }
  }

  async function updateUser(payload: any): Promise<any> {
    if (!payload || !payload.id) {
      toast({
        title: 'Form data incomplete',
        description: 'User ID is required',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/users', {
        method: 'PUT',
        body: payload
      })

      if (error.value) {
        console.error('Update user error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem updating the user.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'User updated successfully.',
        })
        //@ts-expect-error
        return data.value.data
      }
      return
    } catch (error) {
      console.error("updateUser error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem updating the user.',
        variant: 'destructive'
      })
      return
    }
  }

  async function deleteUser(id: number) {
    if (!id) {
      toast({
        title: 'Id is empty',
        description: 'Please provide an id',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/users', {
        method: 'DELETE',
        params: { id }
      })

      if (error.value) {
        console.error('Delete user error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem deleting the user.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'User deactivated successfully.',
        })
        return data.value
      }
      return
    } catch (error) {
      console.error("deleteUser error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem deleting the user.',
        variant: 'destructive'
      })
      return
    }
  }

  async function resetUserPassword(userId: number, newPassword: string) {
    if (!userId || !newPassword) {
      toast({
        title: 'Form data incomplete',
        description: 'User ID and new password are required',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/users/reset-password', {
        method: 'POST',
        body: { userId, newPassword }
      })

      if (error.value) {
        console.error('Reset password error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem resetting the password.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'Password reset successfully.',
        })
        return data.value
      }
      return
    } catch (error) {
      console.error("resetUserPassword error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem resetting the password.',
        variant: 'destructive'
      })
      return
    }
  }

  async function updateUserStatus(userId: number, status: string) {
    if (!userId || !status) {
      toast({
        title: 'Form data incomplete',
        description: 'User ID and status are required',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/users/update-status', {
        method: 'PUT',
        body: { userId, status }
      })

      if (error.value) {
        console.error('Update status error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem updating user status.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success!',
          description: 'User status updated successfully.',
        })
        return data.value
      }
      return
    } catch (error) {
      console.error("updateUserStatus error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem updating user status.',
        variant: 'destructive'
      })
      return
    }
  }

  return {
    getUsers,
    getUserById,
    getUserBySupabaseId,
    createUser,
    updateUser,
    deleteUser,
    resetUserPassword,
    updateUserStatus
  }
})
