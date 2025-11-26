import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const { id } = getQuery(event)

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

    // Soft delete: set status to INACTIVE instead of hard delete
    const deletedUser = await prisma.userProfile.update({
      where: { id: Number(id) },
      data: {
        status: 'INACTIVE'
      }
    })

    return {
      status: 'success',
      message: 'User deactivated successfully',
      data: deletedUser
    }
  } catch (error: any) {
    console.error('Error deleting user:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to delete user'
    }
  }
})
