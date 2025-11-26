import prisma from "~/lib/prisma"
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const {
      email,
      password,
      firstName,
      lastName,
      avatar,
      userLevelId,
      studentId,
      facultyId,
      guardianId,
      status = 'ACTIVE'
    } = body

    // Validate required fields
    if (!email || !password || !firstName || !lastName || !userLevelId) {
      throw createError({
        statusCode: 400,
        message: 'Missing required fields: email, password, firstName, lastName, userLevelId'
      })
    }

    // Check if email already exists
    const existingUser = await prisma.userProfile.findUnique({
      where: { email }
    })

    if (existingUser) {
      throw createError({
        statusCode: 400,
        message: 'User with this email already exists'
      })
    }

    // Create user in Supabase Auth using Admin API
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

    // Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        firstName,
        lastName
      }
    })

    if (authError || !authData.user) {
      console.error('Supabase auth error:', authError)
      throw createError({
        statusCode: 500,
        message: authError?.message || 'Failed to create auth user'
      })
    }

    // Create UserProfile in database
    const userProfile = await prisma.userProfile.create({
      data: {
        supabaseId: authData.user.id,
        email,
        firstName,
        lastName,
        avatar: avatar || null,
        status,
        userLevelId: Number(userLevelId),
        studentId: studentId ? Number(studentId) : null,
        facultyId: facultyId ? Number(facultyId) : null,
        guardianId: guardianId ? Number(guardianId) : null
      },
      include: {
        userLevel: true,
        student: true,
        faculty: true,
        guardian: true
      }
    })

    return {
      status: 'success',
      data: userProfile
    }
  } catch (error: any) {
    console.error('Error creating user:', error)

    // Return proper error response
    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to create user'
    }
  }
})
