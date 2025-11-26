import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);

    // Validate required fields
    const requiredFields = ['filename', 'fullPath', 'path', 'type', 'url', 'size'];
    const missingFields = requiredFields.filter(field => !body[field] && body[field] !== 0);

    if (missingFields.length > 0) {
      return {
        status: 'error',
        message: `Missing required fields: ${missingFields.join(', ')}`
      };
    }

    // Validate file size (max 5MB, except for video embeds which have size = 0)
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
    if (body.size > MAX_FILE_SIZE) {
      return {
        status: 'error',
        message: 'File size exceeds 5MB limit'
      };
    }

    // Create asset
    const asset = await prisma.asset.create({
      data: {
        filename: body.filename,
        description: body.description || null,
        fullPath: body.fullPath,
        path: body.path,
        type: body.type,
        size: Number(body.size),
        url: body.url,
      }
    });

    // If collectionIds are provided, create the associations
    if (body.collectionIds && Array.isArray(body.collectionIds) && body.collectionIds.length > 0) {
      await prisma.assetCollection.createMany({
        data: body.collectionIds.map((collectionId: number) => ({
          assetId: asset.id,
          collectionId
        })),
        skipDuplicates: true
      });
    }

    // Fetch the created asset with collections
    const createdAsset = await prisma.asset.findUnique({
      where: { id: asset.id },
      include: {
        collections: {
          include: {
            collection: true
          }
        }
      }
    });

    return createdAsset;
  } catch (error) {
    console.error('Create asset error:', error);
    return {
      status: 'error',
      message: error
    };
  }
});
