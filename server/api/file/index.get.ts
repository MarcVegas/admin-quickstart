import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const { id, type, folder, collectionId, page, limit, search } = getQuery(event);

    let assets;

    if (id) {
      // Get single asset with collections
      assets = await prisma.asset.findFirst({
        where: { id: Number(id) },
        include: {
          collections: {
            include: {
              collection: true
            }
          }
        }
      });
    } else {
      // Build where conditions
      const whereConditions: any = {};

      if (type) {
        whereConditions.type = String(type);
      }

      if (folder) {
        // Filter by folder (first part of path)
        whereConditions.path = {
          startsWith: String(folder)
        };
      }

      if (collectionId) {
        whereConditions.collections = {
          some: {
            collectionId: Number(collectionId)
          }
        };
      }

      if (search) {
        // Search by filename
        whereConditions.filename = {
          contains: String(search),
          mode: 'insensitive'
        };
      }

      // Pagination
      const pageNum = page ? Number(page) : 1;
      const limitNum = limit ? Number(limit) : 100;
      const skip = (pageNum - 1) * limitNum;

      assets = await prisma.asset.findMany({
        where: whereConditions,
        include: {
          collections: {
            include: {
              collection: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limitNum
      });

      // Get total count for pagination
      const total = await prisma.asset.count({
        where: whereConditions
      });

      return {
        data: assets,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      };
    }

    if (assets) {
      return assets;
    }

    return {
      status: 'error',
      message: 'Assets not found'
    };
  } catch (error) {
    console.error('Get asset error:', error);
    return {
      status: 'error',
      message: error
    };
  }
});
