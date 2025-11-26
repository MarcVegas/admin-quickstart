import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const { id, pinned, type } = getQuery(event);

    let collections;

    if (id) {
      // Get single collection with asset count and total size
      const collection = await prisma.collection.findFirst({
        where: { id: Number(id) },
        include: {
          assets: {
            include: {
              asset: true
            }
          }
        }
      });

      if (!collection) {
        return {
          status: 'error',
          message: 'Collection not found'
        };
      }

      // Calculate stats
      const assetCount = collection.assets.length;
      const totalSize = collection.assets.reduce((sum, ac) => sum + ac.asset.size, 0);

      return {
        ...collection,
        assetCount,
        totalSize
      };
    } else {
      // Get all collections with optional filters
      const whereConditions: any = {};

      if (pinned !== undefined) {
        whereConditions.pinned = pinned === 'true' || pinned === true;
      }

      if (type) {
        whereConditions.type = String(type);
      }

      collections = await prisma.collection.findMany({
        where: whereConditions,
        include: {
          assets: {
            include: {
              asset: true
            }
          }
        },
        orderBy: [
          { pinned: 'desc' },
          { createdAt: 'desc' }
        ]
      });

      // Add stats to each collection
      const collectionsWithStats = collections.map(collection => ({
        ...collection,
        assetCount: collection.assets.length,
        totalSize: collection.assets.reduce((sum, ac) => sum + ac.asset.size, 0)
      }));

      return collectionsWithStats;
    }
  } catch (error) {
    console.error('Get collection error:', error);
    return {
      status: 'error',
      message: error
    };
  }
});
