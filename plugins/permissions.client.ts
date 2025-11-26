/**
 * Permissions initialization plugin
 *
 * This plugin eagerly loads user permissions on app initialization
 * to ensure they're available before any components try to use them.
 *
 * This prevents the issue where permissions are null when components mount,
 * causing action buttons to not be properly filtered.
 */
export default defineNuxtPlugin({
  name: 'permissions-init',
  dependsOn: ['pinia'], // Ensure Pinia is initialized first
  async setup() {
    const authStore = useAuthStore()
    const permissionsStore = usePermissionsStore()
    const supabase = useSupabaseClient()

    // Only load permissions if user is authenticated
    const { data: { session } } = await supabase.auth.getSession()

    if (session && !session.user.is_anonymous) {
      try {
        // Ensure user profile is loaded
        if (!authStore.userProfile) {
          await authStore.loadUserProfile()
        }

        // Load permissions if user profile exists
        if (authStore.userProfile) {
          console.log('[Permissions Plugin] Loading user permissions on app init...')
          await permissionsStore.getCurrentUserPermissions()
          console.log('[Permissions Plugin] Permissions loaded successfully')
        }
      } catch (error) {
        console.error('[Permissions Plugin] Failed to load permissions on init:', error)
        // Don't block app initialization if permissions fail to load
      }
    }
  }
})
