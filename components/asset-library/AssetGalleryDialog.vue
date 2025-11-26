<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { X, Play, Download, ExternalLink } from 'lucide-vue-next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import type { CollectionWithStats } from '@/stores/collection'
import { getTypeBadgeVariant, formatBytes, isYouTubeUrl, getYouTubeVideoId } from '@/utils/asset-library'

interface Props {
  open: boolean
  collection: CollectionWithStats
}

interface Emits {
  (e: 'update:open', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Track which video is being played
const playingVideoId = ref<number | null>(null)

// Track loaded images - using a Record instead of Set for better reactivity
const loadedImages = ref<Record<number, boolean>>({})

// Get assets from collection
const assets = computed(() => {
  if (!props.collection?.assets) return []
  return props.collection.assets.map((ac: any) => ac.asset)
})

// Check if collection has only images
const isImageOnlyCollection = computed(() => {
  return assets.value.length > 0 && assets.value.every(asset =>
    asset.type.startsWith('image/')
  )
})

// Handle image load
const handleImageLoad = (assetId: number, event?: Event) => {
  loadedImages.value[assetId] = true
}

// Check if image is already loaded (for cached images)
const checkImageLoaded = (assetId: number, event: Event) => {
  const img = event.target as HTMLImageElement
  if (img.complete && img.naturalHeight !== 0) {
    handleImageLoad(assetId)
  }
}

// Handle video play
const handleVideoPlay = (assetId: number) => {
  playingVideoId.value = assetId
}

// Get YouTube embed URL
const getYouTubeEmbedUrl = (url: string): string | null => {
  const videoId = getYouTubeVideoId(url)
  return videoId ? `https://www.youtube.com/embed/${videoId}` : null
}

// Key for forcing re-render
const dialogKey = ref(0)

// Reset state when dialog opens
watch(() => props.open, (isOpen) => {
  if (isOpen) {
    dialogKey.value++
    loadedImages.value = {}
    playingVideoId.value = null
  }
})
</script>

<template>
  <Dialog :open="open" @update:open="(val) => emit('update:open', val)">
    <DialogContent class="max-w-6xl max-h-[90vh]">
      <DialogHeader>
        <DialogTitle class="flex items-center justify-between">
          <span>{{ collection.title }}</span>
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{{ collection.assetCount }} assets</span>
            <span>•</span>
            <span>{{ formatBytes(collection.totalSize) }}</span>
          </div>
        </DialogTitle>
        <DialogDescription v-if="collection.description">
          {{ collection.description }}
        </DialogDescription>
      </DialogHeader>

      <div :key="dialogKey" class="overflow-y-auto max-h-[calc(90vh-120px)]">
        <!-- Masonry Layout for Image-Only Collections -->
        <div
          v-if="isImageOnlyCollection"
          class="masonry-grid"
        >
          <div
            v-for="asset in assets"
            :key="asset.id"
            class="masonry-item relative"
          >
            <!-- Image Skeleton - positioned absolutely on top -->
            <Skeleton
              v-show="!loadedImages[asset.id]"
              class="w-full aspect-video rounded-lg absolute inset-0 z-10"
            />

            <!-- Image - always rendered, visible when loaded -->
            <img
              :src="asset.url"
              :alt="asset.filename"
              class="w-full rounded-lg transition-opacity duration-200"
              :class="loadedImages[asset.id] ? 'opacity-100' : 'opacity-0'"
              @load="() => handleImageLoad(asset.id)"
              @error="() => handleImageLoad(asset.id)"
            />

            <!-- Image Overlay -->
            <div class="absolute inset-0 bg-black/0 hover:bg-black/50 transition-colors rounded-lg flex items-center justify-center opacity-0 hover:opacity-100">
              <div class="flex gap-2">
                <Button
                  size="icon"
                  variant="secondary"
                  as="a"
                  :href="asset.url"
                  target="_blank"
                  title="Open in new tab"
                >
                  <ExternalLink class="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  as="a"
                  :href="asset.url"
                  :download="asset.filename"
                  title="Download"
                >
                  <Download class="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        <!-- Grid Layout for Mixed/Non-Image Collections -->
        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          <div
            v-for="asset in assets"
            :key="asset.id"
            class="group relative rounded-lg border bg-card overflow-hidden"
          >
            <!-- Image Asset -->
            <div v-if="asset.type.startsWith('image/')" class="relative">
              <Skeleton
                v-show="!loadedImages[asset.id]"
                class="w-full aspect-video absolute inset-0 z-10"
              />
              <img
                :src="asset.url"
                :alt="asset.filename"
                class="w-full aspect-video object-cover transition-opacity duration-200"
                :class="loadedImages[asset.id] ? 'opacity-100' : 'opacity-0'"
                @load="() => handleImageLoad(asset.id)"
                @error="() => handleImageLoad(asset.id)"
              />
            </div>

            <!-- Video Asset -->
            <div v-else-if="asset.type === 'video'" class="relative aspect-video bg-muted">
              <!-- Video Thumbnail/Play Button -->
              <div
                v-if="playingVideoId !== asset.id"
                class="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer"
                @click="handleVideoPlay(asset.id)"
              >
                <div class="rounded-full bg-black/50 p-4 hover:bg-black/70 transition-colors">
                  <Play class="h-8 w-8 text-white fill-white" />
                </div>
              </div>

              <!-- Video Player (only when playing) -->
              <iframe
                v-if="playingVideoId === asset.id && isYouTubeUrl(asset.url)"
                :src="getYouTubeEmbedUrl(asset.url) || ''"
                class="w-full h-full"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              />
              <video
                v-else-if="playingVideoId === asset.id"
                :src="asset.url"
                controls
                autoplay
                class="w-full h-full"
              />
            </div>

            <!-- PDF Asset -->
            <div v-else-if="asset.type === 'application/pdf' || asset.type === 'pdf'" class="aspect-video bg-muted flex items-center justify-center">
              <svg class="h-16 w-16 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>

            <!-- Asset Info -->
            <div class="p-3 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <p class="text-sm font-medium truncate flex-1" :title="asset.filename">
                  {{ asset.filename.replace(/\.[^/.]+$/, '') }}
                </p>
                <Badge :variant="getTypeBadgeVariant(asset.type)" class="shrink-0">
                  {{ getTypeBadgeVariant(asset.type).toUpperCase() }}
                </Badge>
              </div>
              <p class="text-xs text-muted-foreground">
                {{ formatBytes(asset.size) }}
              </p>

              <!-- Actions -->
              <div class="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  class="flex-1"
                  as="a"
                  :href="asset.url"
                  target="_blank"
                >
                  <ExternalLink class="h-3 w-3 mr-1" />
                  Open
                </Button>
                <Button
                  v-if="asset.size > 0"
                  size="sm"
                  variant="outline"
                  class="flex-1"
                  as="a"
                  :href="asset.url"
                  :download="asset.filename"
                >
                  <Download class="h-3 w-3 mr-1" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="assets.length === 0" class="flex flex-col items-center justify-center py-12">
          <p class="text-sm text-muted-foreground">No assets in this collection</p>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>

<style scoped>
/* Masonry layout using CSS columns */
.masonry-grid {
  columns: 1;
  column-gap: 1rem;
}

@media (min-width: 640px) {
  .masonry-grid {
    columns: 2;
  }
}

@media (min-width: 1024px) {
  .masonry-grid {
    columns: 3;
  }
}

@media (min-width: 1280px) {
  .masonry-grid {
    columns: 4;
  }
}

.masonry-item {
  break-inside: avoid;
  margin-bottom: 1rem;
  display: inline-block;
  width: 100%;
}
</style>
