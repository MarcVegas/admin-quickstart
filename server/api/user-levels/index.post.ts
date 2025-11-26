import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { name, description, permissions = [] } = body

    if (!name) {
      throw createError({
        statusCode: 400,
        message: 'User level name is required'
      })
    }

    // Check if name already exists
    const existing = await prisma.userLevel.findUnique({
      where: { name }
    })

    if (existing) {
      throw createError({
        statusCode: 400,
        message: 'User level with this name already exists'
      })
    }

    // Create user level with permissions
    const userLevel = await prisma.userLevel.create({
      data: {
        name,
        description: description || null,
        isSystemLevel: false,
        permissions: {
          create: permissions.map((p: any) => ({
            resource: p.resource,
            action: p.action
          }))
        }
      },
      include: {
        permissions: true
      }
    })

    return {
      status: 'success',
      data: userLevel
    }
  } catch (error: any) {
    console.error('Error creating user level:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to create user level'
    }
  }
})
