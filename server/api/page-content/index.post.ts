import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);

    // Validate required fields
    const requiredFields = ['pageBlockId'];
    const missingFields = requiredFields.filter(field => !body[field]);

    if (missingFields.length > 0) {
      return {
        status: 'error',
        message: `Missing required fields: ${missingFields.join(', ')}`
      };
    }

    // Create new page content
    const pageContent = await prisma.pageContent.create({
      data: {
        pageBlockId: Number(body.pageBlockId),
        title: body.title || null,
        description: body.description || null,
        content: body.content || null,
        icon: body.icon || null,
        color: body.color || null,
        image: body.image || null,
        isVisible: body.isVisible !== undefined ? Boolean(body.isVisible) : true,
        order: body.order ? Number(body.order) : 0
      },
      include: {
        pageBlock: true
      }
    });

    return pageContent;
  } catch (error) {
    return {
      status: 'error',
      message: error
    };
  }
});
