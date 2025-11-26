<script setup lang="ts">
import { computed } from 'vue'
import {
  MoreVertical,
  Plus,
  FileText,
  Image,
  Clapperboard,
  Folder,
  FolderOpen,
  Files,
  FileImage,
  FileVideo,
  Book,
  Bookmark,
} from 'lucide-vue-next'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { CollectionWithStats } from '@/stores/collection'

interface Props {
  collection?: CollectionWithStats
  isNewButton?: boolean
}

interface Emits {
  (e: 'click'): void
  (e: 'edit'): void
  (e: 'delete'): void
  (e: 'togglePin'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Dynamically select the icon component
const iconComponent = computed(() => {
  if (!props.collection?.icon) return Folder

  // Map icon names to lucide-vue-next components
  const iconMap: Record<string, any> = {
    FileText,
    Image,
    Clapperboard,
    Folder,
    FolderOpen,
    Files,
    FileImage,
    FileVideo,
    Book,
    Bookmark,
  }

  return iconMap[props.collection.icon] || Folder
})

// Format file size
const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`
}

const cardStyle = computed(() => {
  if (!props.collection?.color) return {}
  return {
    backgroundColor: props.collection.color,
  }
})
</script>

<template>
  <!-- New Collection Button -->
  <Card
    v-if="isNewButton"
    class="group relative flex h-48 w-full cursor-pointer flex-col items-center justify-center border-2 border-dashed transition-colors hover:border-primary hover:bg-accent"
    @click="emit('click')"
  >
    <div class="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-primary">
      <Plus class="h-8 w-8" />
      <span class="text-sm font-medium">New Collection</span>
    </div>
  </Card>

  <!-- Collection Card -->
  <Card
    v-else-if="collection"
    class="group relative flex h-48 w-full cursor-pointer flex-col overflow-hidden transition-all hover:shadow-md"
    @click="emit('click')"
  >
    <!-- Icon Container (80% height) -->
    <div
      class="flex h-[80%] items-center justify-center"
      :style="cardStyle"
    >
      <!-- Menu Button -->
      <DropdownMenu>
        <DropdownMenuTrigger
          as-child
          @click.stop
        >
          <Button
            variant="ghost"
            size="icon"
            class="absolute right-2 top-2 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
          >
            <MoreVertical class="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem @click.stop="emit('edit')">
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            v-if="collection.pinned"
            @click.stop="emit('togglePin')"
          >
            Unpin
          </DropdownMenuItem>
          <DropdownMenuItem
            v-else
            @click.stop="emit('togglePin')"
          >
            Pin
          </DropdownMenuItem>
          <DropdownMenuSeparator v-if="!collection.default" />
          <DropdownMenuItem
            v-if="!collection.default"
            class="text-destructive focus:text-destructive"
            @click.stop="emit('delete')"
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <!-- Icon -->
      <component
        :is="iconComponent"
        class="h-16 w-16 text-white opacity-80"
      />
    </div>

    <!-- Info Section (20% height) -->
    <div class="flex h-[20%] items-center justify-between bg-background px-3 py-2">
      <span class="truncate text-sm font-medium">{{ collection.title }}</span>
      <span class="ml-2 whitespace-nowrap text-xs text-muted-foreground">
        {{ collection.assetCount }} Files / {{ formatSize(collection.totalSize) }}
      </span>
    </div>
  </Card>
</template>
