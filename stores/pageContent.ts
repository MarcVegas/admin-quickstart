import { defineStore } from 'pinia'
import { useToast } from '@/components/ui/toast/use-toast'
import type { PageContent } from '@prisma/client'

const { toast } = useToast()

export const usePageContentStore = defineStore('pageContent', () => {
  // METHODS

  async function getPageContents(pageBlockId?: number): Promise<PageContent[]> {
    try {
      const params: any = {}
      if (pageBlockId) {
        params.pageBlockId = pageBlockId
      }

      const { data, error } = await useFetch('/api/page-content', {
        method: 'GET',
        params
      })

      if (error.value) {
        console.error('Fetch page contents error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return []
      }

      if (data.value) {
        return data.value as PageContent[]
      } else {
        toast({
          description: 'Empty response',
        })
        return []
      }
    } catch (error) {
      console.error("getPageContents error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return []
    }
  }

  async function getPageContentById(id: number): Promise<PageContent | undefined> {
    try {
      const { data, error } = await useFetch('/api/page-content', {
        method: 'GET',
        params: { id }
      })

      if (error.value) {
        console.error('Fetch page content error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        return data.value as PageContent
      }
    } catch (error) {
      console.error("getPageContentById error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  async function addPageContent(payload: Partial<PageContent>): Promise<PageContent | undefined> {
    if (!payload) {
      toast({
        title: 'Form data incomplete',
        description: 'One or more required fields in the form is empty',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/page-content', {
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
          description: 'Page content created successfully'
        })
        return data.value as PageContent
      } else {
        return
      }
    } catch (error) {
      console.error("addPageContent error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  async function updatePageContent(id: number, payload: Partial<PageContent>): Promise<PageContent | undefined> {
    if (!payload) {
      toast({
        title: 'Form data incomplete',
        description: 'One or more required fields in the form is empty',
        variant: 'destructive'
      })
      return
    }

    try {
      const { data, error } = await useFetch('/api/page-content', {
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
          description: 'Page content updated successfully'
        })
        return data.value as PageContent
      } else {
        return
      }
    } catch (error) {
      console.error("updatePageContent error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  async function deletePageContent(id: number) {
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
      const { data, error } = await useFetch('/api/page-content', {
        method: 'DELETE',
        params: { id }
      })

      if (error.value) {
        console.error('Delete page content error:', error.value)
        toast({
          title: 'Uh oh! Something went wrong.',
          description: 'There was a problem with your request.',
          variant: 'destructive'
        })
        return
      }

      if (data.value) {
        console.log("Delete page content ", data.value)
        toast({
          title: 'Success',
          description: 'Page content deleted successfully'
        })
        return data.value
      }
      return
    } catch (error) {
      console.error("deletePageContent error ", error)
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'There was a problem with your request.',
        variant: 'destructive'
      })
      return
    }
  }

  return {
    getPageContents,
    getPageContentById,
    addPageContent,
    updatePageContent,
    deletePageContent
  }
})
