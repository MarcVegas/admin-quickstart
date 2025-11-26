import { PrismaClient } from '@prisma/client'
import { defineEventHandler, readBody, getQuery } from 'h3'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const { id } = query
    const body = await readBody(event)

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Post ID is required'
      })
    }

    if (!body) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Request body is required'
      })
    }

    const post = await prisma.post.update({
      where: {
        id: Number(id)
      },
      data: {
        title: body.title,
        slug: body.slug,
        excerpt: body.excerpt || null,
        content: body.content,
        coverImage: body.coverImage || body.thumbnail || null,
        category: body.category || null,
        type: body.type,
        status: body.status || 'DRAFT',
        metaTitle: body.metaTitle || null,
        metaDescription: body.metaDescription || null,
        published: body.published,
        publishedAt: body.publishedAt || null,
        featured: body.featured || false,
        trashed: body.trashed,
        authorId: body.authorId || null,
        author: body.author || {},
        // Legacy fields for backward compatibility
        tags: body.tags || null,
        thumbnail: body.thumbnail || body.coverImage || null
      }
    })

    return post
  } catch (error) {
    console.error('Error in PUT /api/post:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error'
    })
  }
})
