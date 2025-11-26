import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const { id } = getQuery(event);

    if (!id) {
      return {
        status: 'error',
        message: 'Collection ID is required'
      };
    }

    // Check if collection exists
    const collection = await prisma.collection.findUnique({
      where: { id: Number(id) }
    });

    if (!collection) {
      return {
        status: 'error',
        message: 'Collection not found'
      };
    }

    // Prevent deletion of default collections
    if (collection.default) {
      return {
        status: 'error',
        message: 'Cannot delete system default collections'
      };
    }

    // Delete collection (cascade will handle AssetCollection entries)
    await prisma.collection.delete({
      where: { id: Number(id) }
    });

    return {
      status: 'success',
      message: 'Collection deleted successfully'
    };
  } catch (error) {
    console.error('Delete collection error:', error);
    return {
      status: 'error',
      message: error
    };
  }
});
