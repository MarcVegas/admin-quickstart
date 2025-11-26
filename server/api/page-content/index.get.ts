import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const { id, pageBlockId } = getQuery(event);

    let pageContents;

    if (id) {
      pageContents = await prisma.pageContent.findFirst({
        where: { id: Number(id) },
        include: {
          pageBlock: true
        }
      });
    } else if (pageBlockId) {
      pageContents = await prisma.pageContent.findMany({
        where: { pageBlockId: Number(pageBlockId) },
        orderBy: { order: 'asc' }
      });
    } else {
      pageContents = await prisma.pageContent.findMany({
        include: {
          pageBlock: true
        },
        orderBy: { order: 'asc' }
      });
    }

    if (pageContents) {
      return pageContents;
    }
  } catch (error) {
    return {
      status: 'error',
      message: error
    };
  }
});
