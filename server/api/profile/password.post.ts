import { passwordChangeSchema } from '@/lib/validations/user'
import { createClient } from '@supabase/supabase-js'

/**
 * POST /api/profile/password
 *
 * Change current user's password
 * Requires authentication
 */
export default defineEventHandler(async (event) => {
  const user = event.context.user

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized - Please log in'
    })
  }

  // Parse and validate request body
  const body = await readBody(event)
  const validation = passwordChangeSchema.safeParse(body)

  if (!validation.success) {
    throw createError({
      statusCode: 400,
      message: 'Validation error',
      data: validation.error.flatten()
    })
  }

  const { currentPassword, newPassword } = validation.data

  // Get Supabase configuration from runtime config
  const config = useRuntimeConfig()
  const supabaseUrl = config.public.supabase.url
  const supabaseServiceKey = config.supabase.serviceKey

  if (!supabaseUrl || !supabaseServiceKey) {
    throw createError({
      statusCode: 500,
      message: 'Server configuration error'
    })
  }

  // Create Supabase client with service role key
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })

  try {
    // First, verify the current password by attempting to sign in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword
    })

    if (signInError) {
      throw createError({
        statusCode: 400,
        message: 'Current password is incorrect'
      })
    }

    // Update the password using admin API
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      user.id,
      { password: newPassword }
    )

    if (updateError) {
      console.error('Password update error:', updateError)
      throw createError({
        statusCode: 500,
        message: 'Failed to update password'
      })
    }

    return {
      success: true,
      message: 'Password updated successfully'
    }
  } catch (error: any) {
    // If it's already a createError, rethrow it
    if (error.statusCode) {
      throw error
    }

    console.error('Password change error:', error)
    throw createError({
      statusCode: 500,
      message: 'An error occurred while changing password'
    })
  }
})
