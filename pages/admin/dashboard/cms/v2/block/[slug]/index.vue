<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { usePageBlockStore } from '@/stores/pageBlock'
import { usePageContentStore } from '@/stores/pageContent'
import { usePermissions } from '@/composables/usePermissions'
import { useToast } from '@/components/ui/toast/use-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import RichTextEditor from '@/components/cms/RichTextEditor.vue'
import ColorPicker from '@/components/cms/ColorPicker.vue'
import IconPicker from '@/components/cms/IconPicker.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import AssetPicker from '@/components/asset-library/AssetPicker.vue'
import { ArrowLeft, Save, Loader2, Plus, MoreVertical, Trash2, Eye, EyeOff } from 'lucide-vue-next'

definePageMeta({
  layout: 'dashboard-default'
})

const route = useRoute()
const router = useRouter()
const { toast } = useToast()
const queryClient = useQueryClient()

const pageBlockStore = usePageBlockStore()
const pageContentStore = usePageContentStore()
const { canEdit } = usePermissions()

const slug = computed(() => route.params.slug as string)

// Fetch block data
const { isLoading, data: block } = useQuery({
  queryKey: ['pageBlock', slug],
  queryFn: () => pageBlockStore.getPageBlockBySlug(slug.value)
})

// Check if block is SIMPLE or MULTI_ITEM
const isSimpleBlock = computed(() => block.value?.type === 'SIMPLE')
const isMultiItemBlock = computed(() => block.value?.type === 'MULTI_ITEM')

// For SIMPLE blocks - edit the first content or create new
const simpleContent = computed(() => {
  if (!block.value?.contents || block.value.contents.length === 0) return null
  return block.value.contents[0]
})

// Form state for SIMPLE block
const simpleForm = ref({
  title: '',
  description: '',
  image: ''
})

// Watch for block data and populate form
watch(simpleContent, (content) => {
  if (content) {
    simpleForm.value = {
      title: content.title || '',
      description: content.description || '',
      image: content.image || ''
    }
  }
}, { immediate: true })

// Asset picker state
const showAssetPicker = ref(false)

// Save SIMPLE block content
const isSaving = ref(false)
async function saveSimpleBlock() {
  if (!canEdit('cms') || !block.value) return

  isSaving.value = true
  try {
    if (simpleContent.value) {
      // Update existing content
      await pageContentStore.updatePageContent(simpleContent.value.id, {
        title: simpleForm.value.title,
        description: simpleForm.value.description,
        image: simpleForm.value.image
      })
    } else {
      // Create new content
      await pageContentStore.addPageContent({
        pageBlockId: block.value.id,
        title: simpleForm.value.title,
        description: simpleForm.value.description,
        image: simpleForm.value.image,
        order: 0
      })
    }

    queryClient.invalidateQueries({ queryKey: ['pageBlock', slug] })
    toast({
      title: 'Success',
      description: 'Content saved successfully'
    })
  } catch (error) {
    toast({
      title: 'Error',
      description: 'Failed to save content',
      variant: 'destructive'
    })
  } finally {
    isSaving.value = false
  }
}

// Handle asset selection
function handleAssetSelected(selection: any) {
  if (selection.type === 'asset') {
    simpleForm.value.image = selection.asset.url
  } else if (selection.type === 'file') {
    // Handle file upload if needed
    simpleForm.value.image = selection.preview || ''
  }
  showAssetPicker.value = false
}

// Delete content item
async function deleteContentItem(itemId: number) {
  if (!canEdit('cms')) return

  try {
    await pageContentStore.deletePageContent(itemId)
    queryClient.invalidateQueries({ queryKey: ['pageBlock', slug] })
  } catch (error) {
    toast({
      title: 'Error',
      description: 'Failed to delete item',
      variant: 'destructive'
    })
  }
}
</script>

<template>
  <div class="hidden h-full flex-1 flex-col space-y-8 p-4 md:p-8 md:flex">
    <!-- Page Header -->
    <div class="flex items-center justify-between space-y-2">
      <div class="flex items-center gap-4">
        <NuxtLink :to="`/admin/dashboard/cms/v2`">
          <Button variant="ghost" size="icon">
            <ArrowLeft class="w-4 h-4" />
          </Button>
        </NuxtLink>
        <div>
          <h2 class="text-2xl font-bold tracking-tight flex items-center gap-2">
            {{ block?.title || 'Loading...' }}
            <Badge variant="secondary" v-if="block">
              {{ isSimpleBlock ? 'Simple Block' : 'Multi-Item Block' }}
            </Badge>
          </h2>
          <p class="text-muted-foreground">
            {{ block?.description || '' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center justify-center py-12">
      <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
    </div>

    <!-- SIMPLE Block Form -->
    <div v-else-if="isSimpleBlock" class="max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Block Content</CardTitle>
          <CardDescription>
            Edit the content displayed in this section
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div :class="simpleForm.image ? 'grid grid-cols-1 lg:grid-cols-2 gap-6' : 'space-y-6'">
            <!-- Left Column: Form Fields -->
            <div class="space-y-6">
              <!-- Title -->
              <div class="space-y-2">
                <Label for="title">Title</Label>
                <Input
                  id="title"
                  v-model="simpleForm.title"
                  placeholder="Enter title"
                />
              </div>

              <!-- Description -->
              <div class="space-y-2">
                <Label for="description">Description</Label>
                <RichTextEditor
                  v-model="simpleForm.description"
                  placeholder="Enter description"
                  :min-height="250"
                />
              </div>

              <!-- Image Selector -->
              <div class="space-y-2">
                <Label>Image</Label>
                <Popover v-model:open="showAssetPicker">
                  <PopoverTrigger as-child>
                    <Button variant="outline" class="w-full justify-start">
                      {{ simpleForm.image ? 'Change Image' : 'Select Image' }}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent class="w-[600px] p-0" align="start" side="bottom">
                    <AssetPicker
                      :config="{ showTabs: true, enableVideoEmbed: false, allowedTypes: ['image/*'], defaultTab: 'library' }"
                      @asset-selected="handleAssetSelected"
                      @file-selected="handleAssetSelected"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <!-- Right Column: Image Preview (only shown when image exists) -->
            <div v-if="simpleForm.image" class="space-y-2">
              <Label>Image Preview</Label>
              <div class="relative">
                <img
                  :src="simpleForm.image"
                  alt="Preview"
                  class="w-full h-auto max-h-96 object-cover rounded border"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  class="absolute top-2 right-2"
                  @click="simpleForm.image = ''"
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter class="flex justify-end gap-2">
          <NuxtLink :to="`/admin/dashboard/cms/v2`">
            <Button variant="outline">
              Cancel
            </Button>
          </NuxtLink>
          <Button @click="saveSimpleBlock" :disabled="isSaving || !canEdit('cms')">
            <Loader2 v-if="isSaving" class="w-4 h-4 mr-2 animate-spin" />
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </Button>
        </CardFooter>
      </Card>
    </div>

    <!-- MULTI-ITEM Block Grid -->
    <div v-else-if="isMultiItemBlock" class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-medium">Block Items</h3>
          <p class="text-sm text-muted-foreground">
            Manage the items displayed in this block
          </p>
        </div>
        <NuxtLink v-if="canEdit('cms')" :to="`/admin/dashboard/cms/v2/block/${slug}/item/new`">
          <Button>
            <Plus class="w-4 h-4 mr-2" />
            Add Item
          </Button>
        </NuxtLink>
      </div>

      <!-- Items Grid -->
      <div v-if="block?.contents && block.contents.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <NuxtLink
          v-for="item in block.contents"
          :key="item.id"
          :to="`/admin/dashboard/cms/v2/block/${slug}/item/${item.id}`"
          class="block"
        >
          <Card class="cursor-pointer transition-all hover:shadow-md group">
          <CardHeader class="pb-3">
            <div class="flex items-start justify-between">
              <CardTitle class="text-base line-clamp-1">
                {{ item.title || 'Untitled' }}
              </CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger as-child @click.stop>
                  <Button variant="ghost" size="icon" class="h-8 w-8 opacity-0 group-hover:opacity-100">
                    <MoreVertical class="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @click.stop="deleteContentItem(item.id)" class="text-destructive">
                    <Trash2 class="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground line-clamp-2">
              {{ item.description || 'No description' }}
            </p>
          </CardContent>
        </Card>
        </NuxtLink>
      </div>

      <!-- Empty State -->
      <Card v-else>
        <CardContent class="flex flex-col items-center justify-center py-12">
          <p class="text-muted-foreground">No items yet</p>
          <p class="text-sm text-muted-foreground mt-2">
            Click "Add Item" to create your first item
          </p>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
