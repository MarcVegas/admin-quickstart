import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  try {
    const { id } = getQuery(event);

    if (!id) {
      return {
        status: 'error',
        message: 'Asset ID is required'
      };
    }

    // Get asset details before deletion
    const asset = await prisma.asset.findUnique({
      where: { id: Number(id) }
    });

    if (!asset) {
      return {
        status: 'error',
        message: 'Asset not found'
      };
    }

    // Delete from database (cascade will handle AssetCollection entries)
    const deletedAsset = await prisma.asset.delete({
      where: { id: Number(id) }
    });

    // Delete from Supabase storage (only if not a video embed)
    // Video embeds have size = 0 and don't have actual files
    if (asset.size > 0 && asset.fullPath) {
      try {
        const supabase = await serverSupabaseClient(event);
        const { error } = await supabase.storage
          .from('sps')
          .remove([asset.fullPath]);

        if (error) {
          console.error('Error deleting file from storage:', error);
          // Don't fail the request if storage deletion fails
          // Asset is already deleted from database
        }
      } catch (storageError) {
        console.error('Storage deletion error:', storageError);
        // Continue even if storage deletion fails
      }
    }

    return {
      status: 'success',
      data: deletedAsset
    };
  } catch (error) {
    console.error('Delete asset error:', error);
    return {
      status: 'error',
      message: error
    };
  }
});
