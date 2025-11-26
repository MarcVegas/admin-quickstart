import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { id } = getQuery(event);

    if (!id) {
      return {
        status: 'error',
        message: 'Collection ID is required'
      };
    }

    // Check if collection exists
    const existingCollection = await prisma.collection.findUnique({
      where: { id: Number(id) }
    });

    if (!existingCollection) {
      return {
        status: 'error',
        message: 'Collection not found'
      };
    }

    // Prevent updating 'default' field for default collections
    if (existingCollection.default && body.default === false) {
      return {
        status: 'error',
        message: 'Cannot change default status of system collections'
      };
    }

    // Update collection
    const updateData: any = {};

    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.thumbnail !== undefined) updateData.thumbnail = body.thumbnail;
    if (body.type !== undefined) updateData.type = body.type;
    if (body.color !== undefined) updateData.color = body.color;
    if (body.icon !== undefined) updateData.icon = body.icon;
    if (body.pinned !== undefined) updateData.pinned = body.pinned;

    const updatedCollection = await prisma.collection.update({
      where: { id: Number(id) },
      data: updateData
    });

    // Handle asset associations if provided
    if (body.assetIds !== undefined && Array.isArray(body.assetIds)) {
      // Remove all existing associations
      await prisma.assetCollection.deleteMany({
        where: { collectionId: Number(id) }
      });

      // Create new associations
      if (body.assetIds.length > 0) {
        await prisma.assetCollection.createMany({
          data: body.assetIds.map((assetId: number) => ({
            assetId,
            collectionId: Number(id)
          })),
          skipDuplicates: true
        });
      }
    }

    // Fetch updated collection with assets
    const result = await prisma.collection.findUnique({
      where: { id: Number(id) },
      include: {
        assets: {
          include: {
            asset: true
          }
        }
      }
    });

    return result;
  } catch (error) {
    console.error('Update collection error:', error);
    return {
      status: 'error',
      message: error
    };
  }
});
