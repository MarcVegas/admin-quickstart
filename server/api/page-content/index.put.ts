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

    // Update page content
    const pageContent = await prisma.pageContent.update({
      where: { id: Number(id) },
      data: {
        pageBlockId: body.pageBlockId ? Number(body.pageBlockId) : undefined,
        title: body.title !== undefined ? body.title : undefined,
        description: body.description !== undefined ? body.description : undefined,
        content: body.content !== undefined ? body.content : undefined,
        icon: body.icon !== undefined ? body.icon : undefined,
        color: body.color !== undefined ? body.color : undefined,
        image: body.image !== undefined ? body.image : undefined,
        isVisible: body.isVisible !== undefined ? Boolean(body.isVisible) : undefined,
        order: body.order !== undefined ? Number(body.order) : undefined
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
