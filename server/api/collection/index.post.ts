import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);

    // Validate required fields
    const requiredFields = ['title'];
    const missingFields = requiredFields.filter(field => !body[field]);

    if (missingFields.length > 0) {
      return {
        status: 'error',
        message: `Missing required fields: ${missingFields.join(', ')}`
      };
    }

    // Create collection
    const collection = await prisma.collection.create({
      data: {
        title: body.title,
        description: body.description || null,
        thumbnail: body.thumbnail || null,
        type: body.type || 'any',
        color: body.color || null,
        icon: body.icon || null,
        pinned: body.pinned || false,
        default: body.default || false,
      }
    });

    // If assetIds are provided, create the associations
    if (body.assetIds && Array.isArray(body.assetIds) && body.assetIds.length > 0) {
      await prisma.assetCollection.createMany({
        data: body.assetIds.map((assetId: number) => ({
          assetId,
          collectionId: collection.id
        })),
        skipDuplicates: true
      });
    }

    // Fetch the created collection with assets
    const createdCollection = await prisma.collection.findUnique({
      where: { id: collection.id },
      include: {
        assets: {
          include: {
            asset: true
          }
        }
      }
    });

    return createdCollection;
  } catch (error) {
    console.error('Create collection error:', error);
    return {
      status: 'error',
      message: error
    };
  }
});
