import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { userId, status } = body

    if (!userId || !status) {
      throw createError({
        statusCode: 400,
        message: 'User ID and status are required'
      })
    }

    // Validate status
    const validStatuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING']
    if (!validStatuses.includes(status)) {
      throw createError({
        statusCode: 400,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      })
    }

    // Update user status
    const updatedUser = await prisma.userProfile.update({
      where: { id: Number(userId) },
      data: { status }
    })

    return {
      status: 'success',
      message: 'User status updated successfully',
      data: updatedUser
    }
  } catch (error: any) {
    console.error('Error updating user status:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to update user status'
    }
  }
})
