import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const { id } = getQuery(event);

    if (!id) {
      return {
        status: 'error',
        message: 'Missing required parameter: id'
      };
    }

    // Delete page content
    const pageContent = await prisma.pageContent.delete({
      where: { id: Number(id) }
    });

    return pageContent;
  } catch (error) {
    return {
      status: 'error',
      message: error
    };
  }
});
