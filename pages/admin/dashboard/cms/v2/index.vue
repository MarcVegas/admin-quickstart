<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { usePageBlockStore } from '@/stores/pageBlock'
import { usePostStore } from '@/stores/post'
import { usePermissions } from '@/composables/usePermissions'
import { useToast } from '@/components/ui/toast/use-toast'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import BlockCard from '@/components/cms/BlockCard.vue'
import DataTable from '~/components/datatable/DataTable.vue'
import { createColumns } from '~/components/datatable/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Plus, Loader2 } from 'lucide-vue-next'
import type { Post } from '@prisma/client'
import { format } from 'date-fns'

definePageMeta({
  layout: 'dashboard-default'
})

const router = useRouter()
const { toast } = useToast()
const pageBlockStore = usePageBlockStore()
const postStore = usePostStore()
const { canCreate, canEdit, canDelete } = usePermissions()

const activeTab = ref('page-blocks')

// Fetch page blocks
const { isLoading: isLoadingBlocks, data: pageBlocks, refetch: refetchBlocks } = useQuery({
  queryKey: ['pageBlocks'],
  queryFn: () => pageBlockStore.getPageBlocks()
})

// Fetch posts
const { isLoading: isLoadingPosts, data: posts, refetch: refetchPosts } = useQuery({
  queryKey: ['posts'],
  queryFn: () => postStore.getPosts()
})

// Sort blocks by order
const sortedBlocks = computed(() => {
  if (!pageBlocks.value) return []
  return [...pageBlocks.value].sort((a, b) => a.order - b.order)
})

// Blog: Delete confirmation
const showDeleteDialog = ref(false)
const postToDelete = ref<Post | null>(null)
const isDeleting = ref(false)

// Blog: Columns configuration
const blogColumns = computed(() => {
  if (posts.value && posts.value.length > 0) {
    return createColumns<Post>(
      posts.value[0],
      {
        excludeFields: ['id', 'content', 'author', 'tags', 'createdAt', 'updatedAt','coverImage','publishedAt', 'thumbnail', 'metaTitle', 'metaDescription', 'authorId', 'slug'],
        fieldOptions: {
          title: {
            header: 'Title',
            enableSorting: true,
            cell: ({ row }: any) => {
              const post = row.original
              return h('div', { class: 'max-w-[300px]' }, [
                h('div', { class: 'font-medium truncate' }, post.title),
                post.excerpt
                  ? h('div', { class: 'text-sm text-muted-foreground truncate' }, post.excerpt)
                  : null
              ])
            }
          },
          type: {
            header: 'Type',
            enableSorting: true,
            cell: ({ row }: any) => {
              const type = row.original.type
              return h(Badge, { variant: 'secondary' }, () => type || 'Post')
            }
          },
          category: {
            header: 'Category',
            enableSorting: true,
            cell: ({ row }: any) => {
              const category = row.original.category
              return category
                ? h(Badge, { variant: 'outline' }, () => category)
                : h('span', { class: 'text-muted-foreground text-sm' }, '—')
            }
          },
          status: {
            header: 'Status',
            enableSorting: true,
            cell: ({ row }: any) => {
              const status = row.original.status || 'DRAFT'
              const variant = status === 'PUBLISHED' ? 'default' : status === 'DRAFT' ? 'secondary' : 'outline'
              return h(Badge, { variant }, () => status)
            }
          },
          published: {
            header: 'Published',
            enableSorting: true,
            cell: ({ row }: any) => {
              const published = row.original.published
              return h(Badge, {
                variant: published ? 'default' : 'secondary'
              }, () => published ? 'Yes' : 'No')
            }
          },
          publishedAt: {
            header: 'Published Date',
            enableSorting: true,
            cell: ({ row }: any) => {
              const date = row.original.publishedAt
              return date
                ? h('span', { class: 'text-sm' }, format(new Date(date), 'MMM dd, yyyy'))
                : h('span', { class: 'text-muted-foreground text-sm' }, '—')
            }
          },
          trashed: {
            header: 'Trashed',
            enableSorting: true,
            cell: ({ row }: any) => {
              const trashed = row.original.trashed
              return trashed
                ? h(Badge, { variant: 'destructive' }, () => 'Yes')
                : h('span', { class: 'text-muted-foreground text-sm' }, '—')
            }
          }
        }
      }
    )
  }
  return []
})

// Blog: Filter options
const filterOptions = computed(() => ({
  status: [
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Published', value: 'PUBLISHED' },
    { label: 'Scheduled', value: 'SCHEDULED' }
  ],
  published: [
    { label: 'Yes', value: 'true' },
    { label: 'No', value: 'false' }
  ],
  trashed: [
    { label: 'Yes', value: 'true' },
    { label: 'No', value: 'false' }
  ],
  type: [
    { label: 'Post', value: 'post' },
    { label: 'Announcement', value: 'announcement' },
    { label: 'Advisory', value: 'advisory' }
  ]
}))

// Blog: Menu items
const menuItems = computed<MenuItem[]>(() => {
  const items:MenuItem[] = [
    {
      label: 'View',
      value: 'view',
      url: (row: Post) => `/admin/dashboard/cms/v2/blog/${row.id}?mode=view`
    }
  ]

  if (canEdit('cms')) {
    items.push({
      label: 'Edit',
      value: 'edit',
      url: (row: Post) => `/admin/dashboard/cms/v2/blog/${row.id}`
    })
  }

  if (canDelete('cms')) {
    //@ts-expect-error
    items.push({ separator: true })
    items.push({ label: 'Delete', value: 'delete', shortcut: '⌘⌫' })
  }

  return items
})

async function handleToggleVisibility(block: any) {
  if (!canEdit('cms')) return

  await pageBlockStore.updatePageBlock(block.id, {
    isVisible: !block.isVisible
  })

  refetchBlocks()
}

// Blog: Handle actions (only delete action now, view/edit use NuxtLink)
function handleBlogAction({ action, row }: { action: string; row: any }) {
  const post = row.original as Post

  if (action === 'delete') {
    postToDelete.value = post
    showDeleteDialog.value = true
  }
}

// Blog: Delete post
async function confirmDelete() {
  if (!postToDelete.value || !canDelete('cms')) return

  isDeleting.value = true
  try {
    await postStore.deletePost(postToDelete.value.id)
    await refetchPosts()
    toast({
      title: 'Success',
      description: 'Post deleted successfully'
    })
    showDeleteDialog.value = false
    postToDelete.value = null
  } catch (error) {
    toast({
      title: 'Error',
      description: 'Failed to delete post',
      variant: 'destructive'
    })
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <div class="hidden h-full flex-1 flex-col space-y-8 p-4 md:p-8 md:flex">
    <!-- Page Header -->
    <div class="flex items-center justify-between space-y-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">
          Content Management
        </h2>
        <p class="text-muted-foreground">
          Manage your website content and blog posts
        </p>
      </div>
    </div>

    <!-- Tabs -->
    <Tabs v-model="activeTab" class="space-y-4">
      <TabsList>
        <TabsTrigger value="page-blocks">
          Page Blocks
        </TabsTrigger>
        <TabsTrigger value="blog">
          Blog Posts
        </TabsTrigger>
      </TabsList>

      <!-- Page Blocks Tab -->
      <TabsContent value="page-blocks" class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-medium">Page Blocks</h3>
            <p class="text-sm text-muted-foreground">
              Manage sections and content blocks on your home page
            </p>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoadingBlocks" class="flex items-center justify-center py-12">
          <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
        </div>

        <!-- Blocks Grid -->
        <div v-else-if="sortedBlocks && sortedBlocks.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <NuxtLink v-for="block in sortedBlocks" :to="`/admin/dashboard/cms/v2/block/${block.slug}`">
            <BlockCard
              :key="block.id"
              :block="block"
              @toggle-visibility="handleToggleVisibility(block)"
            />
          </NuxtLink>
        </div>

        <!-- Empty State -->
        <div v-else class="flex flex-col items-center justify-center py-12 text-center">
          <p class="text-muted-foreground">No page blocks found</p>
          <p class="text-sm text-muted-foreground mt-2">
            Page blocks will appear here once they are created
          </p>
        </div>
      </TabsContent>

      <!-- Blog Tab -->
      <TabsContent value="blog" class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-medium">Blog Posts</h3>
            <p class="text-sm text-muted-foreground">
              Manage your blog posts and announcements
            </p>
          </div>
          <div class="flex items-center space-x-2">
            <NuxtLink v-if="canCreate('cms')" to="/admin/dashboard/cms/v2/blog/new">
              <Button>
                <Plus class="w-4 h-4 mr-2" />
                New Post
              </Button>
            </NuxtLink>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoadingPosts" class="flex items-center justify-center py-12">
          <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
        </div>

        <!-- DataTable -->
        <DataTable
          v-else-if="posts && posts.length > 0 && blogColumns && blogColumns.length > 0"
          :columns="blogColumns"
          :data="posts"
          :faceted-filter-columns="['status', 'published', 'type', 'trashed']"
          :view-options-columns="['title', 'type', 'category', 'status', 'published', 'publishedAt']"
          :filter-options="filterOptions"
          :search-columns="['title']"
          search-placeholder="Search posts..."
          :menu-items="menuItems"
          @action="handleBlogAction"
        />

        <!-- Empty State -->
        <div v-else class="flex flex-col items-center justify-center py-12 text-center">
          <p class="text-muted-foreground">No blog posts found</p>
          <p class="text-sm text-muted-foreground mt-2">
            Create your first blog post to get started
          </p>
          <NuxtLink v-if="canCreate('cms')" to="/admin/dashboard/cms/v2/blog/new" class="mt-4">
            <Button>
              <Plus class="w-4 h-4 mr-2" />
              New Post
            </Button>
          </NuxtLink>
        </div>
      </TabsContent>
    </Tabs>

    <!-- Delete Confirmation Dialog -->
    <AlertDialog v-model:open="showDeleteDialog">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the post
            "{{ postToDelete?.title }}".
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel :disabled="isDeleting">Cancel</AlertDialogCancel>
          <AlertDialogAction
            @click="confirmDelete"
            :disabled="isDeleting"
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            <Loader2 v-if="isDeleting" class="w-4 h-4 mr-2 animate-spin" />
            {{ isDeleting ? 'Deleting...' : 'Delete' }}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
