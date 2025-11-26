import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const { id } = getQuery(event)

    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'User level ID is required'
      })
    }

    // Check if user level exists
    const userLevel = await prisma.userLevel.findUnique({
      where: { id: Number(id) },
      include: {
        _count: {
          select: { users: true }
        }
      }
    })

    if (!userLevel) {
      throw createError({
        statusCode: 404,
        message: 'User level not found'
      })
    }

    // Prevent deletion of system levels
    if (userLevel.isSystemLevel) {
      throw createError({
        statusCode: 403,
        message: 'Cannot delete system-level user levels'
      })
    }

    // Prevent deletion if users are assigned to this level
    if (userLevel._count.users > 0) {
      throw createError({
        statusCode: 400,
        message: `Cannot delete user level. ${userLevel._count.users} user(s) are assigned to this level.`
      })
    }

    // Delete user level (permissions will cascade delete)
    await prisma.userLevel.delete({
      where: { id: Number(id) }
    })

    return {
      status: 'success',
      message: 'User level deleted successfully'
    }
  } catch (error: any) {
    console.error('Error deleting user level:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to delete user level'
    }
  }
})
