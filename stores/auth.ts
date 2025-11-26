import { defineStore } from 'pinia'
import { useToast } from '@/components/ui/toast/use-toast'
import type { User, Profile, UserProfileWithRelations } from '@/stores/types'
import type { UserProfile } from '@prisma/client'

type Role = 'STUDENT' | 'FACULTY' | 'GUARDIAN'

export const useAuthStore = defineStore('auth', () => {
    const { toast } = useToast()
    const supabase = useSupabaseClient()
    const user = useSupabaseUser()

    // Legacy role management (kept for backwards compatibility with public routes)
    const role = ref<Role | null>(process.client ? ((localStorage.getItem('role') as Role) || null) : null)
    const initialized = ref(false)

    // New RBAC user profile
    const userProfile = ref<UserProfileWithRelations | null>(null)
    const isLoadingProfile = ref(false)

    async function ensureAnonymousSession () {
        const { data } = await supabase.auth.getSession()
        if (!data.session) {
            await supabase.auth.signInAnonymously()
        }
        initialized.value = true
    }

    function setRole (r: Role | null) {
        role.value = r
        if (process.client) {
            if (r) localStorage.setItem('role', r)
            else localStorage.removeItem('role')
        }
    }

    async function signUp(user: User,profile?:Profile) {
        if (!user?.email || !user?.password) {
            console.error('Email or password is undefined')
            toast({ title: 'Uh oh! Something went wrong.', description: 'There was a problem with your request.', variant: 'destructive' })
            return
        }

        const payload: any = { email: user.email, password: user.password }
        if (profile) payload.options = { data: profile }

        try {
            const { data, error } = await supabase.auth.signUp(payload)
            if (error) {
                console.error('signUp error ', error)
                toast({ title: 'Uh oh! Something went wrong.', description: 'There was a problem with your request.', variant: 'destructive' })
            }
            if (data) return data
        } catch (error) {
            console.error('signUp error ', error)
            toast({ title: 'Uh oh! Something went wrong.', description: 'There was a problem with your request.', variant: 'destructive' })
        }
    }

    async function signIn(user:User) {
        const { data, error } = await supabase.auth.signInWithPassword({ email: user.email, password: user.password })
        if (error) {
            console.error('signIn error ', error)
            toast({ title: 'Uh oh! Something went wrong.', description: 'Please check your email or password or try again later', variant: 'destructive' })
        }
        if (data) return data
    }

    async function logout() {
        const { error } = await supabase.auth.signOut()
        if (error) {
            console.error('logout error ', error)
            toast({ title: 'Uh oh! Something went wrong.', description: 'We could not log you out at the moment. Please try again', variant: 'destructive' })
        } else {
            // Clear user profile and permissions on logout
            clearUserProfile()
            // Clear permissions from permissions store
            const permissionsStore = usePermissionsStore()
            permissionsStore.refreshPermissions()
        }
    }

    function getUserProfile():Profile | undefined {
        if (user) return user.value?.user_metadata as Profile
        return
    }

    // New RBAC functions
    async function loadUserProfile(): Promise<UserProfileWithRelations | null> {
        if (!user.value) return null

        isLoadingProfile.value = true
        try {
            const { data, error } = await useFetch<UserProfileWithRelations>('/api/profile/me', {
                method: 'GET'
            })

            if (error.value) {
                console.error('Load user profile error:', error.value)
                return null
            }

            if (data.value) {
                userProfile.value = data.value

                // Clear old permissions when loading new user profile
                const permissionsStore = usePermissionsStore()
                permissionsStore.refreshPermissions()

                return data.value
            }
            return null
        } catch (error) {
            console.error('loadUserProfile error:', error)
            return null
        } finally {
            isLoadingProfile.value = false
        }
    }

    async function refreshUserProfile() {
        userProfile.value = null
        // Clear permissions when refreshing profile
        const permissionsStore = usePermissionsStore()
        permissionsStore.refreshPermissions()
        return await loadUserProfile()
    }

    function clearUserProfile() {
        userProfile.value = null
    }

    async function updateUserProfile(payload:Partial<UserProfile>) {
        if (!payload) {
            console.error('No payload provided for updateUserProfile')
            return
        }

        try {
            const { data, error } = await useFetch<UserProfile>('/api/profile/me', {
                method: 'PUT',
                body: payload
            })

            if (error.value) {
                toast({ title: 'Uh oh! Something went wrong.', description: 'We could not update your profile at the moment. Please try again', variant: 'destructive' })
                console.error('Update user profile error:', error.value)
                return
            }

            if (data.value) {
                // Update local userProfile store
                if (userProfile.value) {
                    userProfile.value = { ...userProfile.value, ...data.value }
                } else {
                    userProfile.value = data.value as UserProfileWithRelations
                }
                return data.value
            }

        } catch (error) {
            toast({ title: 'Uh oh! Something went wrong.', description: 'We could not update your profile at the moment. Please try again', variant: 'destructive' })
            console.error('updateUserProfile error:', error)
            return
        }
    }

    async function updatePassword(payload:{ currentPassword: string; newPassword: string; confirmPassword: string }) {
        if (!payload) {
            console.error('No payload provided for updatePassword')
            return
        }

        try {
            const { data, error } = await useFetch('/api/profile/password', {
                method: 'POST',
                body: payload
            })

            if (error.value) {
                toast({ title: 'Uh oh! Something went wrong.', description: 'We could not update your password at the moment. Please try again', variant: 'destructive' })
                console.error('Update password error:', error.value)
                return
            }

            if (data.value) {
                toast({ title: 'Success!', description: 'Password updated successfully.' })
                return data.value
            }
        } catch (error) {
            toast({ title: 'Uh oh! Something went wrong.', description: 'We could not update your password at the moment. Please try again', variant: 'destructive' })
            console.error('Update password error:', error)
            return
        }
    }

    const isAuthenticated = computed(() => !!user.value)
    const hasUserProfile = computed(() => !!userProfile.value)

    return {
        // session/role
        role,
        initialized,
        ensureAnonymousSession,
        setRole,
        // auth
        signUp,
        signIn,
        logout,
        getUserProfile,
        user,
        // RBAC
        userProfile,
        isLoadingProfile,
        loadUserProfile,
        refreshUserProfile,
        clearUserProfile,
        updateUserProfile,
        updatePassword,
        isAuthenticated,
        hasUserProfile
    }
})