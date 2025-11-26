<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { usePostStore } from '@/stores/post'
import { usePermissions } from '@/composables/usePermissions'
import { useToast } from '@/components/ui/toast/use-toast'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import RichTextEditor from '@/components/cms/RichTextEditor.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import AssetPicker from '@/components/asset-library/AssetPicker.vue'
import { ArrowLeft, Save, Loader2, Send } from 'lucide-vue-next'
import type { Post } from '@prisma/client'

definePageMeta({
  layout: 'dashboard-default'
})

const route = useRoute()
const router = useRouter()
const { toast } = useToast()
const queryClient = useQueryClient()

const postStore = usePostStore()
const authStore = useAuthStore()
const { canEdit, canCreate } = usePermissions()

const postId = computed(() => {
  const id = route.params.id as string
  return id === 'new' ? null : Number(id)
})

const isNewPost = computed(() => postId.value === null)
const isViewMode = computed(() => route.query.mode === 'view')

// Fetch post data if editing
const { data: post, isLoading } = useQuery({
  queryKey: ['post', postId],
  queryFn: async () => {
    if (!postId.value) return null
    const posts = await postStore.getPosts()
    return posts.find(p => p.id === postId.value) || null
  },
  enabled: !isNewPost.value
})

// Form validation schema
const formSchema = toTypedSchema(z.object({
  title: z.string().min(1, 'Title is required').max(255),
  slug: z.string().optional(),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(1, 'Content is required'),
  coverImage: z.string().optional(),
  category: z.string().optional(),
  thumbnail: z.string().optional(), // legacy field
  type: z.string().min(1, 'Type is required'),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED']),
  metaTitle: z.string().max(60).optional(),
  metaDescription: z.string().max(160).optional(),
  published: z.boolean(),
  featured: z.boolean(),
  trashed: z.boolean()
}))

const { handleSubmit, values: formValues, setValues } = useForm({
  validationSchema: formSchema,
  initialValues: {
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: '',
    category: '',
    type: 'post',
    status: 'DRAFT',
    metaTitle: '',
    metaDescription: '',
    published: false,
    featured: false,
    trashed: false
  }
})

// Watch for post data and populate form
watch(post, (data) => {
  if (data) {
    setValues({
      title: data.title || '',
      slug: data.slug || '',
      excerpt: data.excerpt || '',
      content: data.content || '',
      coverImage: data.coverImage || '',
      category: data.category || '',
      type: data.type || 'post',
      status: data.status || 'DRAFT',
      metaTitle: data.metaTitle || '',
      thumbnail: data.thumbnail || '',
      metaDescription: data.metaDescription || '',
      published: data.published || false,
      featured: data.featured || false,
      trashed: data.trashed || false
    })
  }
}, { immediate: true })

// Asset picker state
const showCoverImagePicker = ref(false)

// Generate slug from title
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Save post
const isSaving = ref(false)
const onSubmit = handleSubmit(async (values) => {
  if (isNewPost.value && !canCreate('cms')) return
  if (!isNewPost.value && !canEdit('cms')) return

  isSaving.value = true
  try {
    // Generate slug if not provided
    const slug = values.slug || generateSlug(values.title)

    const postData = {
      title: values.title,
      slug,
      excerpt: values.excerpt || null,
      content: values.content,
      coverImage: values.thumbnail || null,
      category: values.category || null,
      type: values.type,
      status: values.status,
      metaTitle: values.metaTitle || null,
      metaDescription: values.metaDescription || null,
      published: values.published,
      featured: values.featured,
      publishedAt: values.published && values.status === 'PUBLISHED' ? new Date() : null,
      trashed: values.trashed,
      author: authStore.user ? {
        id: authStore.user.id,
        email: authStore.user.email,
        name: `${authStore.userProfile?.firstName || ''} ${authStore.userProfile?.lastName || ''}`.trim()
      } : {},
      // Keep legacy fields for backward compatibility
      thumbnail: values.thumbnail || null,
      tags: values.category || null
    }

    if (isNewPost.value) {
      await postStore.addPost(postData as any)
      toast({
        title: 'Success',
        description: 'Post created successfully'
      })
    } else if (postId.value) {
      await postStore.updatePost({ ...postData, id: postId.value } as any)
      toast({
        title: 'Success',
        description: 'Post updated successfully'
      })
    }

    queryClient.invalidateQueries({ queryKey: ['posts'] })
    queryClient.invalidateQueries({ queryKey: ['post', postId] })

    router.push('/admin/dashboard/cms/v2/blog')
  } catch (error) {
    toast({
      title: 'Error',
      description: 'Failed to save post',
      variant: 'destructive'
    })
  } finally {
    isSaving.value = false
  }
})

// Save as draft
async function saveAsDraft() {
  setValues({ published: false, status: 'DRAFT' })
  await onSubmit()
}

// Publish post
async function publishPost() {
  setValues({ published: true, status: 'PUBLISHED' })
  await onSubmit()
}

// Handle asset selection
function handleAssetSelected(selection: any) {
  if (selection.type === 'asset') {
    setValues({ thumbnail: selection.asset.url, coverImage: selection.asset.url })
  } else if (selection.type === 'file') {
    setValues({ thumbnail: selection.preview || '', coverImage: selection.preview || '' })
  }
  showCoverImagePicker.value = false
}

const pageTitle = computed(() => {
  if (isViewMode.value) return 'View Post'
  if (isNewPost.value) return 'Create New Post'
  return 'Edit Post'
})
</script>

<template>
  <div class="hidden h-full flex-1 flex-col space-y-8 p-4 md:p-8 md:flex">
    <!-- Page Header -->
    <div class="flex items-center justify-between space-y-2">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" @click="router.back()">
          <ArrowLeft class="w-4 h-4" />
        </Button>
        <div>
          <h2 class="text-2xl font-bold tracking-tight">
            {{ pageTitle }}
          </h2>
          <p class="text-muted-foreground" v-if="post">
            {{ isViewMode ? 'View post details' : 'Edit post content and settings' }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2" v-if="!isViewMode">
        <Button
          variant="outline"
          @click="saveAsDraft"
          :disabled="isSaving || (!canCreate('cms') && isNewPost) || (!canEdit('cms') && !isNewPost)"
        >
          <Save class="w-4 h-4 mr-2" />
          Save Draft
        </Button>
        <Button
          @click="publishPost"
          :disabled="isSaving || (!canCreate('cms') && isNewPost) || (!canEdit('cms') && !isNewPost)"
        >
          <Loader2 v-if="isSaving" class="w-4 h-4 mr-2 animate-spin" />
          <Send v-else class="w-4 h-4 mr-2" />
          {{ isSaving ? 'Publishing...' : 'Publish' }}
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading && !isNewPost" class="flex items-center justify-center py-12">
      <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
    </div>

    <!-- Post Form -->
    <form v-else @submit.prevent="onSubmit" class="space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Main Content Column -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Title -->
          <Card>
            <CardHeader>
              <CardTitle>Post Details</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <FormField v-slot="{ componentField }" name="title">
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input
                      v-bind="componentField"
                      placeholder="Enter post title"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>

              <FormField v-slot="{ componentField }" name="slug">
                <FormItem>
                  <FormLabel>Slug</FormLabel>
                  <FormControl>
                    <Input
                      v-bind="componentField"
                      placeholder="auto-generated-from-title"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>

              <FormField v-slot="{ componentField }" name="excerpt">
                <FormItem>
                  <FormLabel>Excerpt</FormLabel>
                  <FormControl>
                    <Textarea
                      v-bind="componentField"
                      placeholder="Short summary of the post"
                      rows="3"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
            </CardContent>
          </Card>

          <!-- Content -->
          <Card>
            <CardHeader>
              <CardTitle>Content *</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField v-slot="{ value, handleChange }" name="content">
                <FormItem>
                  <FormControl>
                    <RichTextEditor
                      :model-value="value"
                      @update:model-value="handleChange"
                      placeholder="Write your post content here..."
                      min-height="400px"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
            </CardContent>
          </Card>

          <!-- SEO Settings -->
          <Card>
            <CardHeader>
              <CardTitle>SEO Settings</CardTitle>
              <CardDescription>Optimize your post for search engines</CardDescription>
            </CardHeader>
            <CardContent class="space-y-4">
              <FormField v-slot="{ componentField }" name="metaTitle">
                <FormItem>
                  <FormLabel>Meta Title</FormLabel>
                  <FormControl>
                    <Input
                      v-bind="componentField"
                      placeholder="SEO title (max 60 characters)"
                      maxlength="60"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>

              <FormField v-slot="{ componentField }" name="metaDescription">
                <FormItem>
                  <FormLabel>Meta Description</FormLabel>
                  <FormControl>
                    <Textarea
                      v-bind="componentField"
                      placeholder="SEO description (max 160 characters)"
                      rows="3"
                      maxlength="160"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
            </CardContent>
          </Card>
        </div>

        <!-- Sidebar Column -->
        <div class="space-y-6">
          <!-- Status & Visibility (Only in Edit Mode) -->
          <Card v-if="!isNewPost">
            <CardHeader>
              <CardTitle>Status & Visibility</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <FormField v-slot="{ componentField }" name="status">
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select v-bind="componentField" :disabled="isViewMode">
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="DRAFT">Draft</SelectItem>
                        <SelectItem value="PUBLISHED">Published</SelectItem>
                        <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              </FormField>

              <FormField v-slot="{ value, handleChange }" name="published">
                <FormItem class="flex items-center justify-between rounded-lg border p-3">
                  <div class="space-y-0.5">
                    <FormLabel>Published</FormLabel>
                    <div class="text-sm text-muted-foreground">
                      Make this post publicly visible
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      :checked="value"
                      @update:checked="handleChange"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                </FormItem>
              </FormField>
            </CardContent>
          </Card>

          <!-- Featured -->
          <Card>
            <CardHeader>
              <CardTitle>Featured Article</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField v-slot="{ value, handleChange }" name="featured">
                <FormItem class="flex items-center justify-between rounded-lg border p-3">
                  <div class="space-y-0.5">
                    <FormLabel>Featured</FormLabel>
                    <div class="text-sm text-muted-foreground">
                      Show in featured section on blog homepage
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      :checked="value"
                      @update:checked="handleChange"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                </FormItem>
              </FormField>
            </CardContent>
          </Card>

          <!-- Categories & Type -->
          <Card>
            <CardHeader>
              <CardTitle>Categories & Type</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <FormField v-slot="{ componentField }" name="type">
                <FormItem>
                  <FormLabel>Type *</FormLabel>
                  <Select v-bind="componentField" :disabled="isViewMode">
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="post">Post</SelectItem>
                        <SelectItem value="announcement">Announcement</SelectItem>
                        <SelectItem value="advisory">Advisory</SelectItem>
                        <SelectItem value="news">News</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              </FormField>

              <FormField v-slot="{ componentField }" name="category">
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input
                      v-bind="componentField"
                      placeholder="e.g., Events, Academic"
                      :disabled="isViewMode"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
            </CardContent>
          </Card>

          <!-- Cover Image -->
          <Card>
            <CardHeader>
              <CardTitle>Cover Image</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <FormField v-slot="{ value }" name="thumbnail">
                <FormItem>
                  <FormLabel>Image</FormLabel>
                  <Popover v-model:open="showCoverImagePicker" v-if="!isViewMode">
                    <PopoverTrigger as-child>
                      <Button variant="outline" class="w-full justify-start">
                        {{ value ? 'Change Image' : 'Select Image' }}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent class="w-[600px] p-0" align="start">
                      <AssetPicker
                        :config="{ showTabs: true, enableVideoEmbed: false, allowedTypes: ['image/*'], defaultTab: 'library' }"
                        @asset-selected="handleAssetSelected"
                        @file-selected="handleAssetSelected"
                      />
                    </PopoverContent>
                  </Popover>

                  <!-- Image Preview -->
                  <div v-if="value" class="mt-2 relative">
                    <img
                      :src="value"
                      alt="Cover"
                      class="w-full h-48 object-cover rounded border"
                    />
                    <Button
                      v-if="!isViewMode"
                      variant="destructive"
                      size="sm"
                      class="absolute top-2 right-2"
                      @click="setValues({ thumbnail: '', coverImage: '' })"
                    >
                      Remove
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              </FormField>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  </div>
</template>
