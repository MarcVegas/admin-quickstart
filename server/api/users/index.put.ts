import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const {
      id,
      firstName,
      lastName,
      avatar,
      userLevelId,
      studentId,
      facultyId,
      guardianId,
      status,
      preferences
    } = body

    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'User ID is required'
      })
    }

    // Check if user exists
    const existingUser = await prisma.userProfile.findUnique({
      where: { id: Number(id) }
    })

    if (!existingUser) {
      throw createError({
        statusCode: 404,
        message: 'User not found'
      })
    }

    // Build update data object
    const updateData: any = {}

    if (firstName !== undefined) updateData.firstName = firstName
    if (lastName !== undefined) updateData.lastName = lastName
    if (avatar !== undefined) updateData.avatar = avatar
    if (userLevelId !== undefined) updateData.userLevelId = Number(userLevelId)
    if (status !== undefined) updateData.status = status
    if (preferences !== undefined) updateData.preferences = preferences

    // Handle entity links
    if (studentId !== undefined) updateData.studentId = studentId ? Number(studentId) : null
    if (facultyId !== undefined) updateData.facultyId = facultyId ? Number(facultyId) : null
    if (guardianId !== undefined) updateData.guardianId = guardianId ? Number(guardianId) : null

    // Update user profile
    const updatedUser = await prisma.userProfile.update({
      where: { id: Number(id) },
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
      data: updatedUser
    }
  } catch (error: any) {
    console.error('Error updating user:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to update user'
    }
  }
})
