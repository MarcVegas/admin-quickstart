import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const userId = getRouterParam(event, 'userId')

    if (!userId) {
      throw createError({
        statusCode: 400,
        message: 'User ID is required'
      })
    }

    // Get user with all permissions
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
      throw createError({
        statusCode: 404,
        message: 'User not found'
      })
    }

    // Calculate effective permissions (level permissions + user overrides)
    const levelPermissions = user.userLevel.permissions
    const userOverrides = user.permissions

    // Build effective permissions map
    const effectiveMap = new Map()

    // Add all level permissions
    levelPermissions.forEach(p => {
      const key = `${p.resource}:${p.action}`
      effectiveMap.set(key, {
        resource: p.resource,
        action: p.action,
        granted: true,
        source: 'level'
      })
    })

    // Apply user overrides
    userOverrides.forEach(p => {
      const key = `${p.resource}:${p.action}`
      effectiveMap.set(key, {
        resource: p.resource,
        action: p.action,
        granted: p.granted,
        source: 'override'
      })
    })

    // Convert map to array, filter only granted permissions
    const effectivePermissions = Array.from(effectiveMap.values())
      .filter(p => p.granted)

    return {
      userLevel: {
        id: user.userLevel.id,
        name: user.userLevel.name
      },
      levelPermissions: user.userLevel.permissions,
      userOverrides: user.permissions,
      effectivePermissions
    }
  } catch (error: any) {
    console.error('Error fetching user permissions:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to fetch user permissions'
    }
  }
})
