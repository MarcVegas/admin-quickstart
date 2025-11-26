import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { id } = getQuery(event);

    if (!id) {
      return {
        status: 'error',
        message: 'Missing required parameter: id'
      };
    }

    // Validate required fields
    const requiredFields = ['name', 'slug', 'title', 'type'];
    const missingFields = requiredFields.filter(field => !body[field]);

    if (missingFields.length > 0) {
      return {
        status: 'error',
        message: `Missing required fields: ${missingFields.join(', ')}`
      };
    }

    // Update page block
    const pageBlock = await prisma.pageBlock.update({
      where: { id: Number(id) },
      data: {
        name: body.name,
        slug: body.slug,
        title: body.title,
        description: body.description || null,
        type: body.type,
        isVisible: body.isVisible !== undefined ? Boolean(body.isVisible) : true,
        order: body.order ? Number(body.order) : 0,
        config: body.config || null
      },
      include: {
        contents: {
          orderBy: { order: 'asc' }
        }
      }
    });

    return pageBlock;
  } catch (error) {
    return {
      status: 'error',
      message: error
    };
  }
});
