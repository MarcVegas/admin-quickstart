import { useQuery } from '@tanstack/vue-query'
import { usePageBlockStore } from '@/stores/pageBlock'
import type { PageBlock, PageContent } from '@prisma/client'

type PageBlockWithContents = PageBlock & {
  contents: PageContent[]
}

/**
 * Composable for fetching and using page blocks in components
 *
 * Usage:
 * const { getBlockBySlug, getVisibleBlocks, isLoading } = usePageBlocks()
 * const heroBlock = await getBlockBySlug('hero')
 */
export function usePageBlocks() {
  const pageBlockStore = usePageBlockStore()

  // Fetch all page blocks
  const { isLoading, data: pageBlocks, error, refetch } = useQuery({
    queryKey: ['pageBlocks'],
    queryFn: () => pageBlockStore.getPageBlocks(),
    staleTime: 1000 * 60 * 5 // 5 minutes
  })

  // Get visible blocks only
  const visibleBlocks = computed(() => {
    if (!pageBlocks.value) return []
    return pageBlocks.value
      .filter(block => block.isVisible)
      .sort((a, b) => a.order - b.order)
  })

  // Get block by slug
  function getBlockBySlug(slug: string): PageBlockWithContents | undefined {
    if (!pageBlocks.value) return undefined
    return pageBlocks.value.find(block => block.slug === slug)
  }

  // Get block content
  function getBlockContent(slug: string) {
    const block = getBlockBySlug(slug)
    if (!block || !block.contents) return []
    return block.contents
      .filter(content => content.isVisible)
      .sort((a, b) => a.order - b.order)
  }

  // Get simple block content (first content item)
  function getSimpleBlockContent(slug: string) {
    const contents = getBlockContent(slug)
    return contents.length > 0 ? contents[0] : null
  }

  // Check if block is visible
  function isBlockVisible(slug: string): boolean {
    const block = getBlockBySlug(slug)
    return block?.isVisible ?? false
  }

  return {
    // Data
    pageBlocks,
    visibleBlocks,
    isLoading,
    error,

    // Methods
    getBlockBySlug,
    getBlockContent,
    getSimpleBlockContent,
    isBlockVisible,
    refetch
  }
}
