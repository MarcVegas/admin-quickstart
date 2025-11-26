<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { CloudUpload, FileText, Image as ImageIcon, X, Play } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/components/ui/toast/use-toast'
import { useStorageStore } from '@/stores/storage'
import { useCollectionStore } from '@/stores/collection'
import { formatBytes, getTypeBadgeVariant, isYouTubeUrl, getYouTubeVideoId, removeFileExtension } from '@/utils/asset-library'
import type { Asset } from '@prisma/client'

export interface AssetPickerConfig {
  showTabs?: boolean // Show both tabs or just upload (default: true)
  enableVideoEmbed?: boolean // Show video embed field (default: true)
  allowedTypes?: string[] // Allowed MIME types (default: ['image/*', 'application/pdf'])
  maxFileSize?: number // Max file size in bytes (default: 5MB)
  defaultTab?: 'upload' | 'library' // Default active tab
}

interface Props {
  config?: AssetPickerConfig
}

interface FileSelection {
  type: 'file'
  file: File
  filename: string
  size: number
  preview?: string
}

interface AssetSelection {
  type: 'asset'
  asset: Asset
}

interface VideoSelection {
  type: 'video'
  url: string
  isYouTube: boolean
  embedUrl?: string
}

const props = withDefaults(defineProps<Props>(), {
  config: () => ({
    showTabs: true,
    enableVideoEmbed: true,
    allowedTypes: ['image/*', 'application/pdf'],
    maxFileSize: 5 * 1024 * 1024, // 5MB
    defaultTab: 'upload',
  }),
})

const emit = defineEmits<{
  'file-selected': [selection: FileSelection]
  'asset-selected': [selection: AssetSelection]
  'video-selected': [selection: VideoSelection]
  confirm: [selection: FileSelection | AssetSelection | VideoSelection]
}>()

const { toast } = useToast()
const storageStore = useStorageStore()
const collectionStore = useCollectionStore()

// Component state
const activeTab = ref<'upload' | 'library'>(props.config?.defaultTab || 'upload')
const fileInputRef = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const filePreview = ref<string | null>(null)
const videoUrl = ref('')
const videoPreview = ref<string | null>(null)
const videoPreviewLoading = ref(false)
const selectedAsset = ref<Asset | null>(null)
const searchQuery = ref('')
const selectedCollectionId = ref<number | undefined>(undefined)
const isLoadingAssets = ref(false)

// Library assets with pagination
const displayedAssets = ref<Asset[]>([])
const assetsPage = ref(1)
const assetsPerPage = 20
const hasMoreAssets = ref(true)
const loadingMore = ref(false)
const observerTarget = ref<HTMLElement | null>(null)

// Load collections for filter
const collections = ref<any[]>([])
const loadCollections = async () => {
  collections.value = await collectionStore.getCollections()
}
loadCollections()

// Merged config with defaults
const mergedConfig = computed(() => ({
  showTabs: props.config?.showTabs ?? true,
  enableVideoEmbed: props.config?.enableVideoEmbed ?? true,
  allowedTypes: props.config?.allowedTypes ?? ['image/*', 'application/pdf'],
  maxFileSize: props.config?.maxFileSize ?? 5 * 1024 * 1024,
  defaultTab: props.config?.defaultTab ?? 'upload',
}))

// Current selection state
const currentSelection = computed<FileSelection | AssetSelection | VideoSelection | null>(() => {
  if (selectedFile.value) {
    return {
      type: 'file',
      file: selectedFile.value,
      filename: selectedFile.value.name,
      size: selectedFile.value.size,
      preview: filePreview.value || undefined,
    }
  }

  if (selectedAsset.value) {
    return {
      type: 'asset',
      asset: selectedAsset.value,
    }
  }

  if (videoPreview.value) {
    return {
      type: 'video',
      url: videoUrl.value,
      isYouTube: isYouTubeUrl(videoUrl.value),
      embedUrl: videoPreview.value,
    }
  }

  return null
})

// Can confirm selection
const canConfirm = computed(() => currentSelection.value !== null)

// File type badge info
const fileTypeBadge = computed(() => {
  if (!selectedFile.value) return null

  const type = selectedFile.value.type
  const variant = getTypeBadgeVariant(type)

  return {
    variant,
    icon: variant === 'image' ? ImageIcon : FileText,
    color: variant === 'image' ? 'bg-blue-100' : 'bg-red-100',
  }
})

// Asset type badge info
const getAssetBadge = (asset: Asset) => {
  const variant = getTypeBadgeVariant(asset.type)
  return {
    variant,
    icon: variant === 'image' ? ImageIcon : FileText,
    color: variant === 'image' ? 'bg-blue-100' : 'bg-red-100',
  }
}

// File selection handlers
const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  // Validate file type
  const allowed = mergedConfig.value.allowedTypes
  const isAllowed = allowed.some(type => {
    if (type.endsWith('/*')) {
      const category = type.split('/')[0]
      return file.type.startsWith(category + '/')
    }
    return file.type === type
  })

  if (!isAllowed) {
    toast({
      title: 'Invalid file type',
      description: `Only ${allowed.join(', ')} files are allowed`,
      variant: 'destructive',
    })
    return
  }

  // Validate file size
  if (file.size > mergedConfig.value.maxFileSize) {
    toast({
      title: 'File too large',
      description: `File size must not exceed ${formatBytes(mergedConfig.value.maxFileSize)}`,
      variant: 'destructive',
    })
    return
  }

  selectedFile.value = file

  // Generate preview for images
  if (file.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = (e) => {
      filePreview.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  // Emit file-selected event
  emit('file-selected', {
    type: 'file',
    file,
    filename: file.name,
    size: file.size,
    preview: filePreview.value || undefined,
  })
}

const removeFile = () => {
  selectedFile.value = null
  filePreview.value = null
}

// Video URL handlers
const handleVideoPreview = () => {
  if (!videoUrl.value) return

  videoPreviewLoading.value = true

  if (isYouTubeUrl(videoUrl.value)) {
    const videoId = getYouTubeVideoId(videoUrl.value)
    if (videoId) {
      videoPreview.value = `https://www.youtube.com/embed/${videoId}`
    }
  } else {
    // Direct video URL
    videoPreview.value = videoUrl.value
  }

  // Emit video-selected event
  if (videoPreview.value) {
    emit('video-selected', {
      type: 'video',
      url: videoUrl.value,
      isYouTube: isYouTubeUrl(videoUrl.value),
      embedUrl: videoPreview.value,
    })
  }
}

const resetVideo = () => {
  videoUrl.value = ''
  videoPreview.value = null
  videoPreviewLoading.value = false
}

// Asset library handlers
const loadAssets = async (append = false) => {
  if (!append) {
    isLoadingAssets.value = true
    assetsPage.value = 1
    displayedAssets.value = []
  } else {
    loadingMore.value = true
  }

  try {
    const params: any = {
      limit: assetsPerPage,
      offset: (assetsPage.value - 1) * assetsPerPage,
    }

    if (selectedCollectionId.value) {
      params.collectionId = selectedCollectionId.value
    }

    if (searchQuery.value) {
      params.search = searchQuery.value
    }

    const assets = await storageStore.getAssets(params)

    if(assets){
      if (append) {
        displayedAssets.value = [...displayedAssets.value, ...assets]
      } else {
        displayedAssets.value = assets
      }
  
      hasMoreAssets.value = assets.length === assetsPerPage
    }
  } catch (error) {
    console.error('Failed to load assets:', error)
    toast({
      title: 'Error',
      description: 'Failed to load assets',
      variant: 'destructive',
    })
  } finally {
    isLoadingAssets.value = false
    loadingMore.value = false
  }
}

const handleSearch = () => {
  loadAssets(false)
}

const handleAssetClick = (asset: Asset) => {
  selectedAsset.value = asset
  emit('asset-selected', {
    type: 'asset',
    asset,
  })
}

// Scroll container ref
const scrollContainerRef = ref<HTMLElement | null>(null)

// Infinite scroll
const setupIntersectionObserver = () => {
  if (!observerTarget.value) return

  // Find the scrollable container
  const scrollContainer = observerTarget.value.closest('.overflow-y-auto')

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMoreAssets.value && !loadingMore.value) {
        assetsPage.value++
        loadAssets(true)
      }
    },
    {
      root: scrollContainer as Element,
      threshold: 0.1,
      rootMargin: '100px'
    }
  )

  observer.observe(observerTarget.value)

  return () => observer.disconnect()
}

// Confirm selection
const handleConfirm = () => {
  if (!currentSelection.value) return
  emit('confirm', currentSelection.value)
}

// Watch for tab changes
watch(activeTab, async (newTab) => {
  // Clean up previous observer when switching tabs
  if (observerCleanup) {
    observerCleanup()
    observerCleanup = undefined
  }

  if (newTab === 'library') {
    await loadAssets(false)
    // Setup observer after assets are loaded
    setTimeout(() => {
      observerCleanup = setupIntersectionObserver()
    }, 100)
  }
})

// Watch for collection filter changes
watch(selectedCollectionId, () => {
  loadAssets(false)
})

// Cleanup observer
let observerCleanup: (() => void) | undefined

// Setup intersection observer when component mounts
onMounted(async () => {
  if (activeTab.value === 'library') {
    // Load assets first if library tab is default
    await loadAssets(false)
    // Then setup observer
    setTimeout(() => {
      observerCleanup = setupIntersectionObserver()
    }, 100)
  }
})

onBeforeUnmount(() => {
  if (observerCleanup) {
    observerCleanup()
  }
})
</script>

<template>
  <div class="w-full max-w-[600px] flex flex-col p-4">
    <!-- Header -->
    <div class="flex items-start gap-3 mb-4">
      <div class="p-2 rounded-lg bg-muted">
        <CloudUpload class="h-5 w-5 text-muted-foreground" />
      </div>
      <div class="flex-1">
        <h3 class="font-semibold">Upload files</h3>
        <p class="text-sm text-muted-foreground">Upload or select assets from library</p>
      </div>
    </div>

    <!-- Tabs -->
    <Tabs v-model="activeTab" class="w-full">
      <TabsList v-if="mergedConfig.showTabs" class="grid w-full grid-cols-2 mb-4">
        <TabsTrigger value="upload">Upload a file</TabsTrigger>
        <TabsTrigger value="library">Select from library</TabsTrigger>
      </TabsList>

      <!-- Upload Tab -->
      <TabsContent value="upload" class="flex flex-col gap-3 mt-0">
        <!-- File dropzone or selected file -->
        <div v-if="!selectedFile && !videoPreview" class="space-y-3">
          <!-- Dropzone -->
          <label
            class="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent transition-colors"
            :class="{ 'opacity-50 pointer-events-none': videoPreview }"
          >
            <CloudUpload class="h-8 w-8 text-muted-foreground mb-2" />
            <p class="text-sm font-medium">Choose a file or drag and drop here</p>
            <p class="text-xs text-muted-foreground">JPG, PNG, or PDFs. 5MB max size</p>
            <input
              ref="fileInputRef"
              type="file"
              class="hidden"
              :accept="mergedConfig.allowedTypes.join(',')"
              @change="handleFileChange"
            />
          </label>
          <Button variant="outline" size="sm" class="w-full" @click="fileInputRef?.click()">
            Browse File
          </Button>

          <!-- Video embed field -->
          <div v-if="mergedConfig.enableVideoEmbed" class="space-y-3">
            <div class="relative">
              <div class="absolute inset-0 flex items-center">
                <span class="w-full border-t" />
              </div>
              <div class="relative flex justify-center text-xs uppercase">
                <span class="bg-background px-2 text-muted-foreground">or</span>
              </div>
            </div>

            <div class="flex gap-2">
              <Input
                v-model="videoUrl"
                placeholder="Paste a youtube or video link..."
                class="flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                :disabled="!videoUrl"
                @click="handleVideoPreview"
              >
                Preview
              </Button>
            </div>
          </div>
        </div>

        <!-- Selected file preview -->
        <div v-else-if="selectedFile" class="space-y-3">
          <!-- Disabled dropzone -->
          <div class="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg bg-muted/50 opacity-50">
            <CloudUpload class="h-8 w-8 text-muted-foreground mb-2" />
            <p class="text-sm font-medium text-muted-foreground">Choose a file or drag and drop here</p>
            <p class="text-xs text-muted-foreground">JPG, PNG, or PDFs. 5MB max size</p>
          </div>

          <!-- File info card -->
          <div class="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
            <div :class="['p-2 rounded', fileTypeBadge?.color]">
              <component :is="fileTypeBadge?.icon" class="h-5 w-5" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium truncate">{{ removeFileExtension(selectedFile.name) }}</p>
              <p class="text-xs text-muted-foreground">{{ formatBytes(selectedFile.size) }}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              class="h-6 w-6 rounded-full"
              @click="removeFile"
            >
              <X class="h-4 w-4" />
            </Button>
          </div>
        </div>

        <!-- Video preview -->
        <div v-else-if="videoPreview" class="space-y-3">
          <!-- Video player -->
          <div class="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
            <Skeleton v-if="videoPreviewLoading" class="absolute inset-0 rounded-lg" />
            <iframe
              v-if="isYouTubeUrl(videoUrl)"
              :src="videoPreview"
              class="w-full h-full"
              :class="{ 'opacity-0': videoPreviewLoading }"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              @load="videoPreviewLoading = false"
            />
            <video
              v-else
              :src="videoPreview"
              controls
              class="w-full h-full"
              :class="{ 'opacity-0': videoPreviewLoading }"
              @loadeddata="videoPreviewLoading = false"
            />
          </div>

          <!-- URL input -->
          <div class="flex gap-2">
            <Input
              v-model="videoUrl"
              placeholder="Paste a youtube or video link..."
              class="flex-1"
              readonly
            />
            <Button
              variant="outline"
              size="sm"
              disabled
            >
              Preview
            </Button>
          </div>

          <!-- Reset button -->
          <Button
            variant="outline"
            size="sm"
            class="w-full"
            @click="resetVideo"
          >
            Reset
          </Button>
        </div>
      </TabsContent>

      <!-- Library Tab -->
      <TabsContent value="library" class="flex flex-col gap-3 mt-0">
        <!-- Search and filter -->
        <div class="flex gap-2 shrink-0">
          <Input
            v-model="searchQuery"
            placeholder="Search an asset name..."
            class="flex-1"
            @keyup.enter="handleSearch"
          />
          <Button size="sm" @click="handleSearch">Search</Button>
        </div>

        <div class="shrink-0">
          <Select v-model="selectedCollectionId">
            <SelectTrigger>
              <SelectValue placeholder="Filter by collection" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="undefined">All collections</SelectItem>
              <SelectItem
                v-for="collection in collections"
                :key="collection.id"
                :value="collection.id"
              >
                {{ collection.title }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <!-- Assets grid with scroll -->
        <div class="border rounded-lg overflow-hidden" style="height: 300px;">
          <div class="h-full overflow-y-auto p-2">
            <div v-if="isLoadingAssets" class="grid grid-cols-4 gap-2">
              <Skeleton v-for="i in 8" :key="i" class="aspect-square rounded" />
            </div>

            <div v-else-if="displayedAssets.length === 0" class="flex items-center justify-center h-full min-h-[200px]">
              <p class="text-sm text-muted-foreground">No assets found</p>
            </div>

            <TooltipProvider v-else>
              <div class="grid grid-cols-4 gap-2">
                <Tooltip v-for="asset in displayedAssets" :key="asset.id">
                  <TooltipTrigger as-child>
                    <button
                      type="button"
                      class="group relative aspect-square rounded border-2 overflow-hidden transition-all hover:border-primary"
                      :class="{
                        'border-primary ring-2 ring-primary ring-offset-2': selectedAsset?.id === asset.id,
                        'border-border': selectedAsset?.id !== asset.id,
                      }"
                      @click="handleAssetClick(asset)"
                    >
                      <!-- Image preview -->
                      <img
                        v-if="getTypeBadgeVariant(asset.type) === 'image'"
                        :src="asset.url"
                        :alt="asset.filename"
                        class="w-full h-full object-cover"
                        loading="lazy"
                      />

                      <!-- Icon for non-images -->
                      <div
                        v-else
                        :class="['w-full h-full flex items-center justify-center', getAssetBadge(asset).color]"
                      >
                        <component :is="getAssetBadge(asset).icon" class="h-8 w-8" />
                      </div>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p class="text-xs">{{ removeFileExtension(asset.filename) }}</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              <!-- Loading more indicator -->
              <div v-if="loadingMore" class="grid grid-cols-4 gap-2 mt-2">
                <Skeleton v-for="i in 4" :key="i" class="aspect-square rounded" />
              </div>

              <!-- Intersection observer target -->
              <div ref="observerTarget" class="w-full h-4" />
            </TooltipProvider>
          </div>
        </div>
      </TabsContent>
    </Tabs>

    <!-- Confirm button -->
    <Button
      class="w-full mt-4"
      :disabled="!canConfirm"
      @click="handleConfirm"
    >
      Confirm selection
    </Button>
  </div>
</template>
