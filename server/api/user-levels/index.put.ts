import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { id, name, description } = body

    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'User level ID is required'
      })
    }

    // Check if user level exists
    const existing = await prisma.userLevel.findUnique({
      where: { id: Number(id) }
    })

    if (!existing) {
      throw createError({
        statusCode: 404,
        message: 'User level not found'
      })
    }

    // Prevent editing system levels' core properties
    if (existing.isSystemLevel && name && name !== existing.name) {
      throw createError({
        statusCode: 403,
        message: 'Cannot change the name of a system-level user level'
      })
    }

    // Build update data
    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description

    // Update user level
    const updatedUserLevel = await prisma.userLevel.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        permissions: true
      }
    })

    return {
      status: 'success',
      data: updatedUserLevel
    }
  } catch (error: any) {
    console.error('Error updating user level:', error)

    if (error.statusCode) {
      throw error
    }

    return {
      status: 'error',
      message: error.message || 'Failed to update user level'
    }
  }
})
