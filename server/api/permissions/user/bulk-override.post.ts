import prisma from '~/lib/prisma'
import { z } from 'zod'

const bulkOverrideSchema = z.object({
  userId: z.number(),
  overrides: z.array(z.object({
    resource: z.string(),
    action: z.enum(['VIEW', 'CREATE', 'EDIT', 'DELETE', 'EXPORT', 'GENERATE_REPORT']),
    granted: z.boolean()
  }))
})

/**
 * POST /api/permissions/user/bulk-override
 *
 * Bulk update user permission overrides
 * Replaces all existing overrides with the new set
 */
export default defineEventHandler(async (event) => {
  const user = event.context.user

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized - Please log in'
    })
  }

  try {
    const body = await readBody(event)
    const validation = bulkOverrideSchema.safeParse(body)

    if (!validation.success) {
      throw createError({
        statusCode: 400,
        message: 'Validation error',
        data: validation.error.flatten()
      })
    }

    const { userId, overrides } = validation.data

    // Check if target user exists
    const targetUser = await prisma.userProfile.findUnique({
      where: { id: userId }
    })

    if (!targetUser) {
      throw createError({
        statusCode: 404,
        message: 'User not found'
      })
    }

    // Use transaction to ensure atomicity
    await prisma.$transaction(async (tx) => {
      // Delete all existing overrides for this user
      await tx.userPermission.deleteMany({
        where: { userProfileId: userId }
      })

      // Create new overrides if any
      if (overrides.length > 0) {
        await tx.userPermission.createMany({
          data: overrides.map(o => ({
            userProfileId: userId,
            resource: o.resource,
            action: o.action,
            granted: o.granted
          }))
        })
      }
    })

    return {
      success: true,
      message: 'Permission overrides updated successfully'
    }
  } catch (error: any) {
    // If it's already a createError, rethrow it
    if (error.statusCode) {
      throw error
    }

    console.error('Error updating permission overrides:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to update permission overrides'
    })
  }
})
