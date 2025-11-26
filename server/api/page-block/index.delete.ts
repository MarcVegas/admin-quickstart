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

    // Delete page block (will cascade delete contents)
    const pageBlock = await prisma.pageBlock.delete({
      where: { id: Number(id) }
    });

    return pageBlock;
  } catch (error) {
    return {
      status: 'error',
      message: error
    };
  }
});
