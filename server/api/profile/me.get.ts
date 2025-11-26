import prisma from "~/lib/prisma"
import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  try {
    // Get Supabase server client
    const supabaseClient = await serverSupabaseClient(event)

    // Get authenticated user from Supabase
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()

    if (authError || !user) {
      console.error('Authentication error:', authError)
      throw createError({
        statusCode: 401,
        message: 'Not authenticated'
      })
    }

    // Get user profile from database using Supabase ID
    const userProfile = await prisma.userProfile.findUnique({
      where: { supabaseId: user.id },
      include: {
        userLevel: {
          include: {
            permissions: true
          }
        },
        permissions: true,
        student: true,
        faculty: true,
        guardian: true
      }
    })

    if (!userProfile) {
      console.error('User profile not found for Supabase ID:', user.id)
      throw createError({
        statusCode: 404,
        message: 'User profile not found. Please contact administrator.'
      })
    }

    return userProfile
  } catch (error: any) {
    console.error('Error fetching profile:', error)

    if (error.statusCode) {
      throw error
    }

    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to fetch profile'
    })
  }
})
