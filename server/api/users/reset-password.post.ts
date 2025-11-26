import prisma from "~/lib/prisma"
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { userId, newPassword } = body

    if (!userId || !newPassword) {
      throw createError({
        statusCode: 400,
        message: 'User ID and new password are required'
      })
    }

    // Get user profile
    const userProfile = await prisma.userProfile.findUnique({
      where: { id: Number(userId) }
    })

    if (!userProfile) {
      throw createError({
        statusCode: 404,
        message: 'User not found'
      })
    }

    // Update password in Supabase
    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      throw createError({
        statusCode: 500,
        message: 'Supabase configuration missing'
      })
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    const { error } = await supabaseAdmin.auth.admin.updateUserById(
      userProfile.supabaseId,
      { password: newPassword }
    )

    if (error) {
      console.error('Supabase password reset error:', error)
      throw createError({
        statusCode: 500,
        message: error.message || 'Failed to reset password'
      })
    }

    return {
      status: 'success',
      message: 'Password reset successfully'
    }
  } catch (error: any) {
    console.error('Error resetting password:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to reset password'
    }
  }
})
