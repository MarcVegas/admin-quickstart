import { getResourceForRoute } from '@/lib/permissions/resources'

export default defineNuxtRouteMiddleware(async (to, from) => {
    const supabase = useSupabaseClient()
    const authStore = useAuthStore()
    const permissionsStore = usePermissionsStore()

    // Public routes that don't require authentication (exact matches)
    const publicRoutesExact = [
        '/',
        '/login',
        '/admin/login'
    ]

    // Public route prefixes (for routes with sub-paths)
    const publicRoutePrefixes = [
        '/faculty/scanner',
        '/guardian/register',
        '/guardian/digitalpass',
        '/student/digital'
    ]

    // Check if current route is public
    const isPublicRoute = publicRoutesExact.includes(to.path) ||
                          publicRoutePrefixes.some(prefix => to.path.startsWith(prefix))

    if (isPublicRoute) {
        return
    }

    // Check if route is an admin route
    if (to.path.startsWith('/admin')) {
        // CRITICAL: Use getSession() instead of useSupabaseSession()
        // This ensures we wait for session restoration from storage on page refresh
        const { data: { session } } = await supabase.auth.getSession()

        // Check for authenticated session (not anonymous)
        if (!session || !session.user) {
            console.warn('No authenticated session found. Redirecting to login.', to.path)
            return navigateTo('/admin/login', { replace: true })
        }

        // Check if this is an anonymous session (has user but is_anonymous flag)
        if (session.user.is_anonymous) {
            console.warn('Anonymous session detected. Redirecting to login.', to.path)
            return navigateTo('/admin/login', { replace: true })
        }

        // Additional check: verify session is not expired
        if (session.expires_at && session.expires_at * 1000 < Date.now()) {
            console.warn('Session expired. Redirecting to login.')
            await authStore.logout()
            return navigateTo('/admin/login', { replace: true })
        }

        // Load user profile if not already loaded
        // We know session exists at this point, so we can try to load profile
        if (!authStore.userProfile) {
            const profile = await authStore.loadUserProfile()

            // Check if profile loading failed (not just null/undefined during loading)
            if (!profile) {
                console.error('Failed to load user profile for authenticated user')
                await authStore.logout()
                return navigateTo('/admin/login', { replace: true })
            }
        }

        // At this point, userProfile should be loaded
        // Double-check it exists (this should not happen if loadUserProfile worked)
        if (!authStore.userProfile) {
            console.error('User profile is unexpectedly null after loading')
            await authStore.logout()
            return navigateTo('/admin/login', { replace: true })
        }

        // Check if user is active
        if (authStore.userProfile.status !== 'ACTIVE') {
            console.error('User account is not active:', authStore.userProfile.status)
            await authStore.logout()
            return navigateTo('/admin/login', { replace: true })
        }

        // Load user permissions if not loaded
        if (!permissionsStore.currentUserPermissions) {
            const permissions = await permissionsStore.getCurrentUserPermissions()

            // Permissions are critical - if they fail to load, we should handle it
            if (!permissions) {
                console.error('Failed to load user permissions')
                // Don't logout, but we could redirect to an error page
                // For now, we'll allow navigation to dashboard where they can retry
            }
        }

        // Check route-specific permissions (except for dashboard home and settings)
        const exemptRoutes = [
            '/admin/dashboard',  // Dashboard home
            '/admin/dashboard/setting'  // User can always access their own settings
        ]

        const isExemptRoute = exemptRoutes.some(route => to.path === route)

        if (!isExemptRoute) {
            // Get resource for this route
            const resource = getResourceForRoute(to.path)

            if (resource) {
                // Site Admin has access to everything
                const isSiteAdmin = authStore.userProfile.userLevel.name === 'Site Admin'

                if (!isSiteAdmin) {
                    // Check if user has VIEW permission for this resource
                    const hasAccess = permissionsStore.currentUserPermissions?.effectivePermissions.some(
                        p => p.resource === resource && p.action === 'VIEW' && p.granted
                    )

                    if (!hasAccess) {
                        console.warn(`User does not have access to resource: ${resource}`)
                        // Redirect to dashboard with error message
                        return navigateTo('/admin/dashboard')
                    }
                }
            }
        }
    }
})
  