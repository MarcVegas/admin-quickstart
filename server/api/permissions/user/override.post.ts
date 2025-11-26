import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { userId, resource, action, granted } = body

    if (!userId || !resource || !action || granted === undefined) {
      throw createError({
        statusCode: 400,
        message: 'userId, resource, action, and granted are required'
      })
    }

    // Check if user exists
    const user = await prisma.userProfile.findUnique({
      where: { id: Number(userId) }
    })

    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'User not found'
      })
    }

    // Upsert permission override
    const override = await prisma.userPermission.upsert({
      where: {
        userProfileId_resource_action: {
          userProfileId: Number(userId),
          resource,
          action
        }
      },
      create: {
        userProfileId: Number(userId),
        resource,
        action,
        granted
      },
      update: {
        granted
      }
    })

    return {
      status: 'success',
      data: override
    }
  } catch (error: any) {
    console.error('Error creating permission override:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to create permission override'
    }
  }
})
