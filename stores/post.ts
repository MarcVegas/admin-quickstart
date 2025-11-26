import { defineStore } from 'pinia'
import { useToast } from '@/components/ui/toast/use-toast'
import type { Post } from '@prisma/client'
import { generateSlug } from '@/utils/slug'

const { toast } = useToast()


export const usePostStore = defineStore('post', () => {
    const authStore = useAuthStore()
    const user = useSupabaseUser()
    const selectedPost = ref<Post>({
        id: 0,
        title: '',
        slug: '',
        content:'',
        type: '',
        tags: '',
        thumbnail: '',
        published: false,
        trashed: false,
        author: {},
        createdAt: new Date(),
        updatedAt: new Date()
    })
    const allPosts = ref<Post[]>([])
    const isEditing = ref(false)
    const mode = ref(POST_MODE.VIEW)
    const listMode = ref(POST_LIST.PUBLISHED)

    async function getPosts(id?: number, slug?: string): Promise<Post[]> {
        try {
            const { data, error } = await useFetch('/api/post', {
                method: 'GET',
                params: {
                    ...(id && { id }),
                    ...(slug && { slug })
                }
            })

            if (error.value) {
                console.error('Fetch post error:', error.value)
                toast({
                    title: 'Uh oh! Something went wrong.',
                    description: 'There was a problem with your request.',
                    variant: 'destructive'
                })
                return []
            }

            if (data.value) {
                const res = Array.isArray(data.value) ? data.value : [data.value]
                //@ts-expect-error
                allPosts.value = res
                //@ts-expect-error
                return res
            } else {
                toast({
                    description: 'Empty response',
                })
                return []
            }
        } catch (error) {
            console.error("getPosts error ", error)
            toast({
                title: 'Uh oh! Something went wrong.',
                description: 'There was a problem with your request.',
                variant: 'destructive'
            })
            return []
        }
    }

    async function addPost(payload: Post): Promise<Post | undefined> {
        if (!payload) {
            toast({
                title: 'Form data incomplete',
                description: 'One or more required fields in the form is empty',
                variant: 'destructive'
            })
            return
        }

        // Generate slug from title if not provided
        const postData = {
            ...payload,
            slug: payload.slug || generateSlug(payload.title),
            author:{
                id: user.value?.id,
                email: user.value?.email
            }
        }

        try {
            const { data, error } = await useFetch('/api/post', {
                method: 'POST',
                body: postData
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
                //@ts-expect-error
                return data.value
            } else {
                return
            }
        } catch (error) {
            console.error("addPost error ", error)
            toast({
                title: 'Uh oh! Something went wrong.',
                description: 'There was a problem with your request.',
                variant: 'destructive'
            })
            return
        }
    }

    async function updatePost(payload: Post): Promise<Post | undefined> {
        if (!payload) {
            toast({
                title: 'Form data incomplete',
                description: 'One or more required fields in the form is empty',
                variant: 'destructive'
            })
            return
        }

        try {
            const { data, error } = await useFetch('/api/post', {
                method: 'PUT',
                params: {
                    id: payload.id
                },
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
                //@ts-expect-error
                return data.value
            } else {
                return
            }
        } catch (error) {
            console.error("updatePost error ", error)
            toast({
                title: 'Uh oh! Something went wrong.',
                description: 'There was a problem with your request.',
                variant: 'destructive'
            })
            return
        }
    }

    async function deletePost(id: number) {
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
                description: 'The value passed must be a number',
                variant: 'destructive'
            })
            return
        }

        try {
            const { data, error } = await useFetch('/api/post', {
                method: 'DELETE',
                params: {
                    id
                }
            })

            if (error.value) {
                console.error('Delete post error:', error.value)
                toast({
                    title: 'Uh oh! Something went wrong.',
                    description: 'There was a problem with your request.',
                    variant: 'destructive'
                })
                return
            }

            if (data.value) {
                console.log("Delete post ", data.value)
                return data.value
            }
            return
        } catch (error) {
            console.error("deletePost error ", error)
            toast({
                title: 'Uh oh! Something went wrong.',
                description: 'There was a problem with your request.',
                variant: 'destructive'
            })
            return
        }
    }

    return {
        selectedPost,
        allPosts,
        isEditing,
        mode,
        listMode,
        getPosts,
        addPost,
        updatePost,
        deletePost
    }
})
