<script setup lang="ts">
import { computed } from 'vue'
import { MoreVertical, Eye, EyeOff } from 'lucide-vue-next'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { PageBlock, PageContent } from '@prisma/client'
import { formatDate } from 'date-fns'

type PageBlockWithContents = PageBlock & {
  contents: PageContent[]
}

interface Props {
  block: PageBlockWithContents
  href?: string // Optional NuxtLink href
}

const props = defineProps<Props>()

const emit = defineEmits<{
  click: []
  toggleVisibility: []
}>()

const contentCount = computed(() => {
  return props.block.contents?.length || 0
})

const truncatedDescription = computed(() => {
  if (!props.block.description) return 'No description'
  if (props.block.description.length > 100) {
    return props.block.description.substring(0, 100) + '...'
  }
  return props.block.description
})

const blockTypeLabel = computed(() => {
  return props.block.type === 'SIMPLE' ? 'Simple Block' : 'Multi-Item Block'
})

function handleCardClick(event: MouseEvent) {
  // Don't trigger if clicking on dropdown menu or if using NuxtLink
  const target = event.target as HTMLElement
  if (target.closest('[data-radix-collection-item]') || target.closest('button')) {
    return
  }

  // Only emit click if not using href (NuxtLink will handle navigation)
  if (!props.href) {
    emit('click')
  }
}
</script>

<template>
    <Card
      class="relative cursor-pointer transition-all hover:shadow-md hover:scale-[1.02] group  bg-amber-200"
      :class="{
        'opacity-60': !block.isVisible
      }"
      @click="handleCardClick"
    >
      <CardHeader class="pb-3">
        <div class="flex items-start justify-between">
          <div class="flex-1 min-w-0">
            <CardTitle class="text-lg flex items-center gap-2">
              {{ block.title }}
              <EyeOff v-if="!block.isVisible" class="w-4 h-4 text-muted-foreground" />
            </CardTitle>
            <CardDescription class="text-xs mt-1">
              {{ blockTypeLabel }}
            </CardDescription>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger as-child @click.stop>
              <Button
                variant="ghost"
                size="icon"
                class="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical class="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem @click.stop="emit('toggleVisibility')">
                <Eye v-if="!block.isVisible" class="mr-2 h-4 w-4" />
                <EyeOff v-else class="mr-2 h-4 w-4" />
                {{ block.isVisible ? 'Hide Block' : 'Show Block' }}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent class="pb-3">
        <p class="text-sm text-muted-foreground line-clamp-2">
          {{ truncatedDescription }}
        </p>
      </CardContent>

      <CardFooter class="flex justify-between items-center pt-0">
        <div class="text-xs text-muted-foreground">
          Updated at: {{ formatDate(new Date(block.createdAt), 'PPP') }}
        </div>

        <Badge
          v-if="block.type === 'MULTI_ITEM'"
          variant="secondary"
          class="text-xs"
        >
          {{ contentCount }} {{ contentCount === 1 ? 'item' : 'items' }}
        </Badge>
      </CardFooter>
    </Card>
</template>
