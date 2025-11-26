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

    // Get user with permissions
    const user = await prisma.userProfile.findUnique({
      where: { id: Number(userId) },
      include: {
        userLevel: {
          include: {
            permissions: true
          }
        },
        permissions: true
      }
    })

    if (!user) {
      return { hasPermission: false, reason: 'User not found' }
    }

    // Check if user is active
    if (user.status !== 'ACTIVE') {
      return { hasPermission: false, reason: 'User is not active' }
    }

    // Check user-specific permission overrides first
    const userOverride = user.permissions.find(
      p => p.resource === resource && p.action === action
    )

    if (userOverride) {
      return { hasPermission: userOverride.granted }
    }

    // Check user level permissions
    const levelPermission = user.userLevel.permissions.find(
      p => p.resource === resource && p.action === action
    )

    return { hasPermission: !!levelPermission }
  } catch (error: any) {
    console.error('Error checking permission:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to check permission'
    }
  }
})
