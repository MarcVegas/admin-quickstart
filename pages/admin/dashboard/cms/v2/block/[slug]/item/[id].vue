<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { usePageBlockStore } from '@/stores/pageBlock'
import { usePageContentStore } from '@/stores/pageContent'
import { usePermissions } from '@/composables/usePermissions'
import { useToast } from '@/components/ui/toast/use-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import ColorPicker from '@/components/cms/ColorPicker.vue'
import IconPicker from '@/components/cms/IconPicker.vue'
import RichTextEditor from '@/components/cms/RichTextEditor.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import AssetPicker from '@/components/asset-library/AssetPicker.vue'
import { ArrowLeft, Save, Loader2 } from 'lucide-vue-next'

definePageMeta({
  layout: 'dashboard-default'
})

const route = useRoute()
const router = useRouter()
const { toast } = useToast()
const queryClient = useQueryClient()

const pageBlockStore = usePageBlockStore()
const pageContentStore = usePageContentStore()
const { canEdit, canCreate } = usePermissions()

const slug = computed(() => route.params.slug as string)
const itemId = computed(() => {
  const id = route.params.id as string
  return id === 'new' ? null : Number(id)
})

const isNewItem = computed(() => itemId.value === null)

// Fetch block data
const { data: block } = useQuery({
  queryKey: ['pageBlock', slug],
  queryFn: () => pageBlockStore.getPageBlockBySlug(slug.value)
})

// Fetch item data if editing
const { data: item, isLoading } = useQuery({
  queryKey: ['pageContent', itemId],
  queryFn: () => itemId.value ? pageContentStore.getPageContentById(itemId.value) : null,
  enabled: !isNewItem.value
})

// Form state
const form = ref({
  title: '',
  description: '',
  icon: 'BookOpen',
  color: '#3B82F6',
  image: '',
  isVisible: true
})

// Watch for item data and populate form
watch(item, (data) => {
  if (data) {
    form.value = {
      title: data.title || '',
      description: data.description || '',
      icon: data.icon || 'BookOpen',
      color: data.color || '#3B82F6',
      image: data.image || '',
      isVisible: data.isVisible
    }
  }
}, { immediate: true })

// Asset picker state
const showAssetPicker = ref(false)

// Save item
const isSaving = ref(false)
async function saveItem() {
  if (!block.value) return
  if (isNewItem.value && !canCreate('cms')) return
  if (!isNewItem.value && !canEdit('cms')) return

  if (!form.value.title) {
    toast({
      title: 'Validation Error',
      description: 'Title is required',
      variant: 'destructive'
    })
    return
  }

  isSaving.value = true
  try {
    if (isNewItem.value) {
      // Create new item
      await pageContentStore.addPageContent({
        pageBlockId: block.value.id,
        title: form.value.title,
        description: form.value.description,
        icon: form.value.icon,
        color: form.value.color,
        image: form.value.image || null,
        isVisible: form.value.isVisible,
        order: block.value.contents?.length || 0
      })
    } else if (itemId.value) {
      // Update existing item
      await pageContentStore.updatePageContent(itemId.value, {
        title: form.value.title,
        description: form.value.description,
        icon: form.value.icon,
        color: form.value.color,
        image: form.value.image || null,
        isVisible: form.value.isVisible
      })
    }

    queryClient.invalidateQueries({ queryKey: ['pageBlock', slug] })
    queryClient.invalidateQueries({ queryKey: ['pageContent', itemId] })

    router.push(`/admin/dashboard/cms/v2/block/${slug.value}`)
  } catch (error) {
    toast({
      title: 'Error',
      description: 'Failed to save item',
      variant: 'destructive'
    })
  } finally {
    isSaving.value = false
  }
}

// Handle asset selection
function handleAssetSelected(selection: any) {
  if (selection.type === 'asset') {
    form.value.image = selection.asset.url
  } else if (selection.type === 'file') {
    form.value.image = selection.preview || ''
  }
  showAssetPicker.value = false
}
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
            {{ isNewItem ? 'Add New Item' : 'Edit Item' }}
          </h2>
          <p class="text-muted-foreground">
            {{ block?.title || '' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading && !isNewItem" class="flex items-center justify-center py-12">
      <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
    </div>

    <!-- Item Form -->
    <div v-else class="max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Item Details</CardTitle>
          <CardDescription>
            Fill in the details for this content item
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div :class="form.image ? 'grid grid-cols-1 lg:grid-cols-2 gap-6' : 'space-y-6'">
            <!-- Left Column: Form Fields -->
            <div class="space-y-6">
              <!-- Title -->
              <div class="space-y-2">
                <Label for="title">Title *</Label>
                <Input
                  id="title"
                  v-model="form.title"
                  placeholder="Enter title"
                  required
                />
              </div>

              <!-- Description -->
              <div class="space-y-2">
                <Label for="description">Description</Label>
                <!-- Use RichTextEditor for all blocks except stats and feature-cards -->
                <RichTextEditor
                  v-if="slug !== 'stats' && slug !== 'feature-cards'"
                  v-model="form.description"
                  placeholder="Enter description"
                  :min-height="250"
                />
                <Textarea
                  v-else
                  id="description"
                  v-model="form.description"
                  placeholder="Enter description"
                  rows="4"
                />
              </div>

              <!-- Icon and Color in same row -->
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>Icon</Label>
                  <IconPicker v-model="form.icon" />
                </div>

                <div class="space-y-2">
                  <Label>Color</Label>
                  <ColorPicker v-model="form.color" />
                </div>
              </div>

              <!-- Image Selector -->
              <div class="space-y-2">
                <Label>Image (Optional)</Label>
                <Popover v-model:open="showAssetPicker">
                  <PopoverTrigger as-child>
                    <Button variant="outline" class="w-full justify-start">
                      {{ form.image ? 'Change Image' : 'Select Image' }}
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

              <!-- Visibility -->
              <div class="flex items-center justify-between rounded-lg border p-4">
                <div class="space-y-0.5">
                  <Label>Visibility</Label>
                  <p class="text-sm text-muted-foreground">
                    Show this item on the website
                  </p>
                </div>
                <Switch
                  v-model:checked="form.isVisible"
                />
              </div>
            </div>

            <!-- Right Column: Image Preview (only shown when image exists) -->
            <div v-if="form.image" class="space-y-2">
              <Label>Image Preview</Label>
              <div class="relative">
                <img
                  :src="form.image"
                  alt="Preview"
                  class="w-full h-auto max-h-96 object-cover rounded border"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  class="absolute top-2 right-2"
                  @click="form.image = ''"
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter class="flex justify-end gap-2">
          <Button variant="outline" @click="router.back()">
            Cancel
          </Button>
          <Button
            @click="saveItem"
            :disabled="isSaving || (!canCreate('cms') && isNewItem) || (!canEdit('cms') && !isNewItem)"
          >
            <Loader2 v-if="isSaving" class="w-4 h-4 mr-2 animate-spin" />
            {{ isSaving ? 'Saving...' : isNewItem ? 'Create Item' : 'Save Changes' }}
          </Button>
        </CardFooter>
      </Card>
    </div>
  </div>
</template>
