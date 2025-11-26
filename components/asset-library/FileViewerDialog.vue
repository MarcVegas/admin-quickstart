<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { getTypeBadgeVariant, formatBytes, removeFileExtension, isYouTubeUrl, getYouTubeVideoId } from '@/utils/asset-library'
import type { Asset } from '@prisma/client'

interface Props {
  open: boolean
  asset: Asset | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const isImageLoading = ref(true)
const isPdfLoading = ref(true)
const isVideoLoading = ref(true)

const fileType = computed(() => {
  if (!props.asset) return 'unknown'
  return getTypeBadgeVariant(props.asset.type)
})

const isImage = computed(() => fileType.value === 'image')
const isPdf = computed(() => fileType.value === 'pdf')
const isVideo = computed(() => fileType.value === 'video')

// Convert YouTube URLs to embed format
const videoEmbedUrl = computed(() => {
  if (!props.asset?.url) return ''

  if (isYouTubeUrl(props.asset.url)) {
    const videoId = getYouTubeVideoId(props.asset.url)
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`
    }
  }

  return props.asset.url
})

// Reset loading states when asset changes
const resetLoadingStates = () => {
  isImageLoading.value = true
  isPdfLoading.value = true
  isVideoLoading.value = true
}

// Watch for asset changes
watch(() => props.asset, () => {
  resetLoadingStates()
})

</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-4xl max-h-[90vh]">
      <DialogHeader>
        <div class="flex items-start justify-between gap-4">
          <div class="flex-1 min-w-0">
            <DialogTitle class="text-xl">
              {{ asset ? removeFileExtension(asset.filename) : 'View Asset' }}
            </DialogTitle>
            <div v-if="asset" class="flex items-center gap-2 mt-2">
              <Badge :variant="fileType">
                {{ fileType.toUpperCase() }}
              </Badge>
              <span class="text-sm text-muted-foreground">
                {{ formatBytes(asset.size) }}
              </span>
            </div>
          </div>
        </div>
      </DialogHeader>

      <ScrollArea class="w-full max-h-[calc(90vh-8rem)]">
        <div v-if="asset" class="p-4">
          <!-- Image Viewer -->
          <div v-if="isImage" class="flex items-center justify-center bg-muted rounded-lg p-4 relative">
            <Skeleton v-if="isImageLoading" class="absolute inset-4 h-[60vh]" />
            <img
              :src="asset.url"
              :alt="asset.filename"
              class="max-w-full max-h-[60vh] object-contain rounded"
              :class="{ 'opacity-0': isImageLoading }"
              @load="isImageLoading = false"
              @error="isImageLoading = false"
            />
          </div>

          <!-- PDF Viewer -->
          <div v-else-if="isPdf" class="w-full h-[60vh] bg-muted rounded-lg relative">
            <Skeleton v-if="isPdfLoading" class="absolute inset-0 rounded-lg" />
            <iframe
              :src="asset.url"
              class="w-full h-full rounded-lg"
              :class="{ 'opacity-0': isPdfLoading }"
              frameborder="0"
              @load="isPdfLoading = false"
            />
          </div>

          <!-- Video Embed Viewer -->
          <div v-else-if="isVideo" class="w-full aspect-video bg-muted rounded-lg relative">
            <Skeleton v-if="isVideoLoading" class="absolute inset-0 rounded-lg" />
            <iframe
              :src="videoEmbedUrl"
              class="w-full h-full rounded-lg"
              :class="{ 'opacity-0': isVideoLoading }"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              @load="isVideoLoading = false"
            />
          </div>

          <!-- Unknown Type -->
          <div v-else class="flex items-center justify-center bg-muted rounded-lg p-8">
            <div class="text-center">
              <p class="text-muted-foreground mb-4">Preview not available</p>
              <Button as="a" :href="asset.url" target="_blank" variant="outline">
                Open in New Tab
              </Button>
            </div>
          </div>

          <!-- Description -->
          <div v-if="asset.description" class="mt-4 p-4 bg-muted rounded-lg">
            <h4 class="text-sm font-medium mb-2">Description</h4>
            <p class="text-sm text-muted-foreground">{{ asset.description }}</p>
          </div>
        </div>
      </ScrollArea>
    </DialogContent>
  </Dialog>
</template>
