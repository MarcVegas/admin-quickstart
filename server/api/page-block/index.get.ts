import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const { id, slug, name, type } = getQuery(event);

    let pageBlocks;

    if (id) {
      pageBlocks = await prisma.pageBlock.findFirst({
        where: { id: Number(id) },
        include: {
          contents: {
            orderBy: { order: 'asc' }
          }
        }
      });
    } else if (slug) {
      pageBlocks = await prisma.pageBlock.findFirst({
        where: { slug: String(slug) },
        include: {
          contents: {
            orderBy: { order: 'asc' }
          }
        }
      });
    } else if (name) {
      pageBlocks = await prisma.pageBlock.findFirst({
        where: { name: String(name) },
        include: {
          contents: {
            orderBy: { order: 'asc' }
          }
        }
      });
    } else {
      const whereConditions: any = {};

      if (type) {
        whereConditions.type = String(type);
      }

      pageBlocks = await prisma.pageBlock.findMany({
        where: whereConditions,
        include: {
          contents: {
            orderBy: { order: 'asc' }
          }
        },
        orderBy: { order: 'asc' }
      });
    }

    if (pageBlocks) {
      return pageBlocks;
    }
  } catch (error) {
    return {
      status: 'error',
      message: error
    };
  }
});
