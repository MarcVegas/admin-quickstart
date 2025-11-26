import { defineStore } from 'pinia'
import type { Asset } from '@prisma/client'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from '@/components/ui/toast/use-toast'

const { toast } = useToast()

export const useStorageStore = defineStore('storage', () => {
    const supabase = useSupabaseClient()
    const bucketName = 'sps'
    const allAssets = ref<Asset[]>([])

    async function getPublicUrl(filename:string,quality:number = 80) {
        console.log("getPublicUrl()")
        const { data } = supabase.storage.from(bucketName).getPublicUrl(filename)

        return data.publicUrl         
    }

    async function uploadFile(file:File,folder:string = 'public'):Promise<{id:string,path:string,fullPath:string,size:number} | undefined> {
        const filename = `${file.name}_${new Date().toDateString()}`
        const { data, error } = await supabase.storage.from(bucketName).upload(`${folder}/${file.name}`, file)
        if (error) {
          toast({
            title: 'Upload failed',
            description: 'Failed to upload file',
            variant: 'destructive'
          })
          console.error("Failed to upload file ",error)
          //@ts-expect-error
          if (error.statusCode == '409') {
            toast({
              title: 'File already exists',
              description: 'One or more selected file already exists!',
              variant: 'destructive'
            })
          }
          return
        } else {
          return {
            ...data,
            size: file.size
          }
        }
      }

    async function deleteObject(paths:Array<string> | string):Promise<boolean> {
        console.log("deleteObject() ",paths)
        let filesForRemoval:Array<string> = []
        if (!paths || paths.length <= 0) {
            console.error("Paths parameter is empty or undefined")
            return false
        }

        if (!Array.isArray(paths)) {
            filesForRemoval = [paths]
        }

        try {
            await supabase.storage.from(bucketName).remove(filesForRemoval)
            return true
        } catch (error) {
            console.log("deleteObject error ", error)
            return false
        }
    }

    async function getAssets(params?: {
        id?: number
        type?: string
        folder?: string
        collectionId?: number
        page?: number
        limit?: number
        offset?: number
        search?: string
    }):Promise<AssetWithCollections[] | undefined> {
        try {
            // Build query params dynamically
            const queryParams: any = {}

            if (params) {
                if (params.id) queryParams.id = params.id
                if (params.type) queryParams.type = params.type
                if (params.folder) queryParams.folder = params.folder
                if (params.collectionId) queryParams.collectionId = params.collectionId
                if (params.search) queryParams.search = params.search

                // Handle pagination - support both page-based and offset-based
                if (params.page) {
                    queryParams.page = params.page
                } else if (params.offset !== undefined && params.limit) {
                    // Convert offset to page number
                    queryParams.page = Math.floor(params.offset / params.limit) + 1
                }

                if (params.limit) {
                    queryParams.limit = params.limit
                }
            }

            const { data, error } = await useFetch('/api/file', {
                method: 'GET',
                params: queryParams
            })

            if (error.value) {
                console.error('Fetch asset error:', error.value)
                toast({
                    title: 'Fetch failed',
                    description: 'Fetch asset error',
                    variant: 'destructive'
                })
                return
            }

            //@ts-expect-error
            if (data.value && data.value.data) {
                // Only update allAssets when not paginated (backwards compatibility)
                if (!params || (!params.page && !params.offset)) {
                    //@ts-expect-error
                    allAssets.value = data.value.data
                }
                //@ts-expect-error
                return data.value.data as Asset[]
            } else {
                toast({
                    description: 'Asset data empty',
                    variant: 'default'
                })
                return
            }
        } catch (error) {
            console.error("getAssets error ", error)
            toast({
                title: 'Error',
                description: 'Error fetching assets',
                variant: 'destructive'
            })
        }
    }

    async function deleteAsset(id:number) {
        if (!id) {
            toast({
                title: 'Invalid ID',
                description: 'Asset id is undefined',
                variant: 'destructive'
            })
            return
        }

        if (typeof id !== 'number') {
            toast({
                title: 'Invalid type',
                description: 'Post id must be a number',
                variant: 'destructive'
            })
            return
        }

        try {
            const { data, error } = await useFetch('/api/file', {
                method: 'DELETE',
                params:{
                    id
                }
            })

            if (error.value) {
                console.error('Delete asset error:', error.value)
                toast({
                    title: 'Delete failed',
                    description: 'Error deleting asset',
                    variant: 'destructive'
                })
                return 'fail'
            }

            if (data.value && (data.value as any).status) {
                console.log("Delete asset ", data.value)
                return (data.value as any).status
            } else {
                console.error("Asset delete status is undefined")
                toast({
                    title: 'Status error',
                    description: 'Asset post status error',
                    variant: 'destructive'
                })
                return 'fail'
            }
        } catch (error) {
            console.error("deleteAsset error ", error)
            toast({
                title: 'Error',
                description: 'Error deleting asset',
                variant: 'destructive'
            })
            return 'fail'
        }
    }

    async function addAsset(payload: Asset): Promise<Asset | undefined> {
        if (!payload) {
            toast({
                title: 'Form data incomplete',
                description: 'One or more required fields in the form is empty',
                variant: 'destructive'
            })
            return
        }
        try {
            const { data, error } = await useFetch('/api/file', {
                method: 'POST',
                body: payload
            })
            if (error.value) {
                console.error('Add asset error:', error.value)
                toast({
                    title: 'Uh oh! Something went wrong.',
                    description: 'There was a problem with your request.',
                    variant: 'destructive'
                })
                return
            }
            if (data.value) {
                //@ts-expect-error
                return data.value
            } else {
                return
            }
        } catch (error) {
            console.error('addAsset error', error)
            toast({
                title: 'Uh oh! Something went wrong.',
                description: 'There was a problem with your request.',
                variant: 'destructive'
            })
            return
        }
    }

    async function updateAsset(id: number, payload: {
        filename?: string
        description?: string
        type?: string
        collectionIds?: number[]
    }): Promise<Asset | undefined> {
        if (!id || !payload) {
            toast({
                title: 'Invalid parameters',
                description: 'Asset ID and update data are required',
                variant: 'destructive'
            })
            return
        }
        try {
            const { data, error } = await useFetch('/api/file', {
                method: 'PUT',
                params: { id },
                body: payload
            })
            if (error.value) {
                console.error('Update asset error:', error.value)
                toast({
                    title: 'Uh oh! Something went wrong.',
                    description: 'There was a problem updating the asset.',
                    variant: 'destructive'
                })
                return
            }
            if (data.value) {
                //@ts-expect-error
                return data.value
            } else {
                return
            }
        } catch (error) {
            console.error('updateAsset error', error)
            toast({
                title: 'Uh oh! Something went wrong.',
                description: 'There was a problem updating the asset.',
                variant: 'destructive'
            })
            return
        }
    }

    return {
        getPublicUrl,
        uploadFile,
        deleteObject,
        getAssets,
        deleteAsset,
        addAsset,
        updateAsset,
        allAssets
    }
})