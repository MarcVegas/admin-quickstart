import { PrismaClient } from '@prisma/client'
import { defineEventHandler, getQuery } from 'h3'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const { id, slug } = query

    if (id) {
      const post = await prisma.post.findUnique({
        where: {
          id: Number(id)
        }
      })
      return post
    }

    if (slug) {
      const post = await prisma.post.findFirst({
        where: {
          slug: String(slug)
        }
      })
      return post
    }

    // If no query parameters, return all posts
    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })
    return posts
  } catch (error) {
    console.error('Error in GET /api/post:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error'
    })
  }
})
