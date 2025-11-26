import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { id } = getQuery(event);

    if (!id) {
      return {
        status: 'error',
        message: 'Asset ID is required'
      };
    }

    // Check if asset exists
    const existingAsset = await prisma.asset.findUnique({
      where: { id: Number(id) }
    });

    if (!existingAsset) {
      return {
        status: 'error',
        message: 'Asset not found'
      };
    }

    // Update asset metadata
    const updateData: any = {};

    if (body.filename !== undefined) updateData.filename = body.filename;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.type !== undefined) updateData.type = body.type;

    const updatedAsset = await prisma.asset.update({
      where: { id: Number(id) },
      data: updateData
    });

    // Handle collection associations if provided
    if (body.collectionIds !== undefined && Array.isArray(body.collectionIds)) {
      // Remove all existing associations for this asset
      await prisma.assetCollection.deleteMany({
        where: { assetId: Number(id) }
      });

      // Create new associations
      if (body.collectionIds.length > 0) {
        await prisma.assetCollection.createMany({
          data: body.collectionIds.map((collectionId: number) => ({
            assetId: Number(id),
            collectionId
          })),
          skipDuplicates: true
        });
      }
    }

    // Fetch updated asset with collections
    const result = await prisma.asset.findUnique({
      where: { id: Number(id) },
      include: {
        collections: {
          include: {
            collection: true
          }
        }
      }
    });

    return result;
  } catch (error) {
    console.error('Update asset error:', error);
    return {
      status: 'error',
      message: error
    };
  }
});
