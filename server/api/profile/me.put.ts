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

    const body = await readBody(event)
    const { firstName, lastName, avatar, preferences } = body

    // Build update data
    const updateData: any = {}
    if (firstName !== undefined) updateData.firstName = firstName
    if (lastName !== undefined) updateData.lastName = lastName
    if (avatar !== undefined) updateData.avatar = avatar
    if (preferences !== undefined) updateData.preferences = preferences

    // Update user profile
    const updatedProfile = await prisma.userProfile.update({
      where: { supabaseId: user.id },
      data: updateData,
      include: {
        userLevel: true,
        student: true,
        faculty: true,
        guardian: true
      }
    })

    return {
      status: 'success',
      data: updatedProfile
    }
  } catch (error: any) {
    console.error('Error updating profile:', error)

    if (error.statusCode) {
      throw error
    }

    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to update profile'
    })
  }
})
