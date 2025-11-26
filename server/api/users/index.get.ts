import prisma from "~/lib/prisma"

export default defineEventHandler(async (event) => {
  try {
    const { id, supabaseId, email, status, userLevelId } = getQuery(event)

    // Get single user by ID
    if (id) {
      const user = await prisma.userProfile.findFirst({
        where: { id: Number(id) },
        include: {
          userLevel: {
            include: {
              permissions: true
            }
          },
          permissions: true,
          student: true,
          faculty: true,
          guardian: true
        }
      })
      return user
    }

    // Get user by Supabase ID
    if (supabaseId) {
      const user = await prisma.userProfile.findUnique({
        where: { supabaseId: String(supabaseId) },
        include: {
          userLevel: {
            include: {
              permissions: true
            }
          },
          permissions: true,
          student: true,
          faculty: true,
          guardian: true
        }
      })
      return user
    }

    // Get user by email
    if (email) {
      const user = await prisma.userProfile.findUnique({
        where: { email: String(email) },
        include: {
          userLevel: {
            include: {
              permissions: true
            }
          },
          permissions: true,
          student: true,
          faculty: true,
          guardian: true
        }
      })
      return user
    }

    // Get all users with optional filters
    const where: any = {}
    if (status) {
      where.status = String(status)
    }
    if (userLevelId) {
      where.userLevelId = Number(userLevelId)
    }

    const users = await prisma.userProfile.findMany({
      where,
      include: {
        userLevel: true,
        student: true,
        faculty: true,
        guardian: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return users
  } catch (error) {
    console.error('Error fetching users:', error)
    return {
      status: 'error',
      message: error
    }
  }
})
