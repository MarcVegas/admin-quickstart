import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const { id } = getQuery(event)

    // Get single user level by ID with permissions
    if (id) {
      const userLevel = await prisma.userLevel.findUnique({
        where: { id: Number(id) },
        include: {
          permissions: true,
          users: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              status: true
            }
          }
        }
      })
      return userLevel
    }

    // Get all user levels
    const userLevels = await prisma.userLevel.findMany({
      include: {
        permissions: true,
        _count: {
          select: { users: true }
        }
      },
      orderBy: {
        isSystemLevel: 'desc' // System levels first
      }
    })

    return userLevels
  } catch (error) {
    console.error('Error fetching user levels:', error)
    return {
      status: 'error',
      message: error
    }
  }
})
