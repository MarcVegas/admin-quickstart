import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { userLevelId, permissions } = body

    if (!userLevelId || !Array.isArray(permissions)) {
      throw createError({
        statusCode: 400,
        message: 'User level ID and permissions array are required'
      })
    }

    // Allow empty permissions array (to clear all permissions)
    if (permissions.length === 0) {
      // Delete all existing permissions
      await prisma.permission.deleteMany({
        where: { userLevelId: Number(userLevelId) }
      })

      const updatedUserLevel = await prisma.userLevel.findUnique({
        where: { id: Number(userLevelId) },
        include: {
          permissions: true
        }
      })

      return {
        status: 'success',
        message: 'All permissions cleared',
        data: updatedUserLevel
      }
    }

    // Check if user level exists
    const userLevel = await prisma.userLevel.findUnique({
      where: { id: Number(userLevelId) }
    })

    if (!userLevel) {
      throw createError({
        statusCode: 404,
        message: 'User level not found'
      })
    }

    // Delete existing permissions
    await prisma.permission.deleteMany({
      where: { userLevelId: Number(userLevelId) }
    })

    // Create new permissions
    const newPermissions = await prisma.permission.createMany({
      data: permissions.map((p: any) => ({
        userLevelId: Number(userLevelId),
        resource: p.resource,
        action: p.action
      })),
      skipDuplicates: true
    })

    // Fetch updated user level with permissions
    const updatedUserLevel = await prisma.userLevel.findUnique({
      where: { id: Number(userLevelId) },
      include: {
        permissions: true
      }
    })

    return {
      status: 'success',
      message: `Updated ${newPermissions.count} permissions`,
      data: updatedUserLevel
    }
  } catch (error: any) {
    console.error('Error updating permissions:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to update permissions'
    }
  }
})
