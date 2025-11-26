import { defineStore } from 'pinia'
import { useToast } from '@/components/ui/toast/use-toast'
import type { PageBlock, PageContent } from '@prisma/client'

const { toast } = useToast()

// Type for PageBlock with contents
type PageBlockWithContents = PageBlock & {
  contents: PageContent[]
}

export const usePageBlockStore = defineStore('pageBlock', () => {
  // METHODS

  async function getPageBlocks(filters?: { type?: string }): Promise<PageBlockWithContents[]> {
    try {
      const params: any = {}
      if (filters?.type) {
        params.type = filters.type
      }

      const { data, error } = await useFetch('/api/page-block', {
        method: 'GET',
        params
      })

      if (error.value) {
        console.error('Fetch page blocks error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return []
      }

      if (data.value) {
        return data.value as PageBlockWithContents[]
      } else {
        toast({
          description: 'Empty response',
        })
        return []
      }
    } catch (error) {
      console.error("getPageBlocks error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return []
    }
  }

  async function getPageBlockById(id: number): Promise<PageBlockWithContents | undefined> {
    try {
      const { data, error } = await useFetch('/api/page-block', {
        method: 'GET',
        params: { id }
      })

      if (error.value) {
        console.error('Fetch page block error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        return data.value as PageBlockWithContents
      }
    } catch (error) {
      console.error("getPageBlockById error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  async function getPageBlockBySlug(slug: string): Promise<PageBlockWithContents | undefined> {
    try {
      const { data, error } = await useFetch('/api/page-block', {
        method: 'GET',
        params: { slug }
      })

      if (error.value) {
        console.error('Fetch page block error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        return data.value as PageBlockWithContents
      }
    } catch (error) {
      console.error("getPageBlockBySlug error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  async function addPageBlock(payload: Partial<PageBlock>): Promise<PageBlockWithContents | undefined> {
    if (!payload) {
      toast({
        title: 'Form data incomplete',
        description: 'One or more required fields in the form is empty',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/page-block', {
        method: 'POST',
        body: payload
      })

      if (error.value) {
        console.error('Fetch post error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success',
          description: 'Page block created successfully'
        })
        return data.value as PageBlockWithContents
      } else {
        return
      }
    } catch (error) {
      console.error("addPageBlock error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  async function updatePageBlock(id: number, payload: Partial<PageBlock>): Promise<PageBlockWithContents | undefined> {
    if (!payload) {
      toast({
        title: 'Form data incomplete',
        description: 'One or more required fields in the form is empty',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/page-block', {
        method: 'PUT',
        params: { id },
        body: payload
      })

      if (error.value) {
        console.error('Fetch put error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        toast({
          title: 'Success',
          description: 'Page block updated successfully'
        })
        return data.value as PageBlockWithContents
      } else {
        return
      }
    } catch (error) {
      console.error("updatePageBlock error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  async function deletePageBlock(id: number) {
    if (!id) {
      toast({
        title: 'Id is empty',
        description: 'Please provide an id',
        variant: 'destructive'
      })
      return
    }

    if (typeof id !== 'number') {
      toast({
        title: 'Invalid type',
        description: 'The value passed is not a number',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/page-block', {
        method: 'DELETE',
        params: { id }
      })

      if (error.value) {
        console.error('Delete page block error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        console.log("Delete page block ", data.value)
        toast({
          title: 'Success',
          description: 'Page block deleted successfully'
        })
        return data.value
      }
      return
    } catch (error) {
      console.error("deletePageBlock error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  return {
    getPageBlocks,
    getPageBlockById,
    getPageBlockBySlug,
    addPageBlock,
    updatePageBlock,
    deletePageBlock
  }
})
