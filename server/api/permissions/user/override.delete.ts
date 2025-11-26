import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const { userId, resource, action } = getQuery(event)

    if (!userId || !resource || !action) {
      throw createError({
        statusCode: 400,
        message: 'userId, resource, and action are required'
      })
    }

    // Delete permission override
    await prisma.userPermission.delete({
      where: {
        userProfileId_resource_action: {
          userProfileId: Number(userId),
          resource: String(resource),
          action: String(action) as any
        }
      }
    })

    return {
      status: 'success',
      message: 'Permission override removed successfully'
    }
  } catch (error: any) {
    console.error('Error removing permission override:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to remove permission override'
    }
  }
})
