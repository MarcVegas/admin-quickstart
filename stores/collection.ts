import { defineStore } from 'pinia'
import type { Collection } from '@prisma/client'
import { useToast } from '@/components/ui/toast/use-toast'

const { toast } = useToast()

export interface CollectionWithStats extends Collection {
  assetCount: number
  totalSize: number
  assets?: any[]
}

export const useCollectionStore = defineStore('collection', () => {
    const allCollections = ref<CollectionWithStats[]>()
    const currentCollection = ref<CollectionWithStats>()

    async function getCollections(filters?: {
        pinned?: boolean
        type?: string
        forceRefresh?: boolean
    }): Promise<CollectionWithStats[]> {
        try {
            // Try to get from cache first (unless filters are applied or force refresh)
            if (!filters?.forceRefresh && !filters?.pinned && !filters?.type && allCollections.value) {
                return allCollections.value
            }

            const params: any = {}
            if (filters?.pinned !== undefined) params.pinned = filters.pinned
            if (filters?.type) params.type = filters.type

            const { data, error } = await useFetch('/api/collection', {
                method: 'GET',
                params
            })

            if (error.value) {
                console.error('Fetch collections error:', error.value)
                toast({
                    title: 'Fetch failed',
                    description: 'Failed to fetch collections',
                    variant: 'destructive'
                })
                return []
            }

            if (data.value) {
                const collections = data.value as CollectionWithStats[]
                if (!filters?.pinned && !filters?.type) {
                    allCollections.value = collections
                }
                return collections
            } else {
                return []
            }
        } catch (error) {
            console.error("getCollections error ", error)
            toast({
                title: 'Error',
                description: 'Error fetching collections',
                variant: 'destructive'
            })
            return []
        }
    }

    async function getCollectionById(id: number): Promise<CollectionWithStats | null> {
        if (!id) {
            toast({
                title: 'Invalid ID',
                description: 'Collection ID is required',
                variant: 'destructive'
            })
            return null
        }

        try {
            const { data, error } = await useFetch('/api/collection', {
                method: 'GET',
                params: { id }
            })

            if (error.value) {
                console.error('Fetch collection error:', error.value)
                toast({
                    title: 'Fetch failed',
                    description: 'Failed to fetch collection',
                    variant: 'destructive'
                })
                return null
            }

            if (data.value) {
                const collection = data.value as CollectionWithStats
                currentCollection.value = collection
                return collection
            } else {
                return null
            }
        } catch (error) {
            console.error("getCollectionById error ", error)
            toast({
                title: 'Error',
                description: 'Error fetching collection',
                variant: 'destructive'
            })
            return null
        }
    }

    async function addCollection(payload: {
        title: string
        description?: string
        thumbnail?: string
        type?: string
        color?: string
        icon?: string
        pinned?: boolean
        assetIds?: number[]
    }): Promise<CollectionWithStats | null> {
        if (!payload || !payload.title) {
            toast({
                title: 'Form data incomplete',
                description: 'Title is required',
                variant: 'destructive'
            })
            return null
        }

        try {
            const { data, error } = await useFetch('/api/collection', {
                method: 'POST',
                body: payload
            })

            if (error.value) {
                console.error('Add collection error:', error.value)
                toast({
                    title: 'Error',
                    description: 'Failed to create collection',
                    variant: 'destructive'
                })
                return null
            }

            if (data.value) {
                const newCollection = data.value as CollectionWithStats
                // Update cache
                if (allCollections.value) {
                    allCollections.value.push(newCollection)
                }
                toast({
                    title: 'Success',
                    description: 'Collection created successfully'
                })
                return newCollection
            } else {
                return null
            }
        } catch (error) {
            console.error("addCollection error ", error)
            toast({
                title: 'Error',
                description: 'Failed to create collection',
                variant: 'destructive'
            })
            return null
        }
    }

    async function updateCollection(id: number, payload: {
        title?: string
        description?: string
        thumbnail?: string
        type?: string
        color?: string
        icon?: string
        pinned?: boolean
        assetIds?: number[]
    }): Promise<CollectionWithStats | null> {
        if (!id || !payload) {
            toast({
                title: 'Invalid parameters',
                description: 'Collection ID and update data are required',
                variant: 'destructive'
            })
            return null
        }

        try {
            const { data, error } = await useFetch('/api/collection', {
                method: 'PUT',
                params: { id },
                body: payload
            })

            if (error.value) {
                console.error('Update collection error:', error.value)
                toast({
                    title: 'Error',
                    description: 'Failed to update collection',
                    variant: 'destructive'
                })
                return null
            }

            if (data.value) {
                const updatedCollection = data.value as CollectionWithStats
                // Update cache
                if (allCollections.value) {
                    const index = allCollections.value.findIndex(c => c.id === id)
                    if (index !== -1) {
                        allCollections.value[index] = updatedCollection
                    }
                }
                currentCollection.value = updatedCollection
                toast({
                    title: 'Success',
                    description: 'Collection updated successfully'
                })
                return updatedCollection
            } else {
                return null
            }
        } catch (error) {
            console.error("updateCollection error ", error)
            toast({
                title: 'Error',
                description: 'Failed to update collection',
                variant: 'destructive'
            })
            return null
        }
    }

    async function deleteCollection(id: number): Promise<'success' | 'fail'> {
        if (!id) {
            toast({
                title: 'Invalid ID',
                description: 'Collection ID is required',
                variant: 'destructive'
            })
            return 'fail'
        }

        try {
            const { data, error } = await useFetch('/api/collection', {
                method: 'DELETE',
                params: { id }
            })

            if (error.value) {
                console.error('Delete collection error:', error.value)
                toast({
                    title: 'Error',
                    description: 'Failed to delete collection',
                    variant: 'destructive'
                })
                return 'fail'
            }

            if (data.value && (data.value as any).status === 'success') {
                // Update cache
                if (allCollections.value) {
                    allCollections.value = allCollections.value.filter(c => c.id !== id)
                }
                if (currentCollection.value?.id === id) {
                    currentCollection.value = undefined
                }
                toast({
                    title: 'Success',
                    description: 'Collection deleted successfully'
                })
                return 'success'
            } else if (data.value && (data.value as any).status === 'error') {
                toast({
                    title: 'Delete failed',
                    description: (data.value as any).message || 'Failed to delete collection',
                    variant: 'destructive'
                })
                return 'fail'
            } else {
                return 'fail'
            }
        } catch (error) {
            console.error("deleteCollection error ", error)
            toast({
                title: 'Error',
                description: 'Failed to delete collection',
                variant: 'destructive'
            })
            return 'fail'
        }
    }

    return {
        allCollections,
        currentCollection,
        getCollections,
        getCollectionById,
        addCollection,
        updateCollection,
        deleteCollection
    }
})
