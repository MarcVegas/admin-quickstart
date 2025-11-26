<script lang="ts" setup>
import { formatDistanceToNow } from 'date-fns'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import type { Post } from '@prisma/client'

interface PostListProps {
  items: Post[]
}

const postStore = usePostStore()

defineProps<PostListProps>()
const selectedPost = defineModel<number>('selectedPost', { required: false })

function getBadgeVariantFromLabel(label: string) {
  if (['announcement'].includes(label.toLowerCase()))
    return 'default'

  if (['advisory'].includes(label.toLowerCase()))
    return 'outline'

  return 'secondary'
}

function setSelectedPost(id:number) {
  selectedPost.value = id
  const target = postStore.allPosts.find(post => post.id === id)
  if (target) {
    postStore.selectedPost = target
  }
}
</script>

<template>
  <ScrollArea class="h-screen flex">
    <div class="flex-1 flex flex-col gap-2 p-4 pt-0">
      <TransitionGroup name="list" appear>
        <button
          v-for="item of items"
          :key="item.id"
          :class="cn(
            'flex flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent',
            selectedPost === item.id && 'bg-muted',
          )"
          @click="() => setSelectedPost(item.id)"
        >
          <div class="flex w-full flex-col gap-1">
            <div class="flex items-center">
              <div class="flex items-center gap-2">
                <div class="font-semibold">
                  {{ item.title }}
                </div>
              </div>
              <div
                :class="cn(
                  'ml-auto text-xs',
                  selectedPost === item.id
                    ? 'text-foreground'
                    : 'text-muted-foreground',
                )"
              >
                {{ formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }) }}
              </div>
            </div>
<!-- 
            <div class="text-xs font-medium">
              {{ item.subject }}
            </div> -->
          </div>
          <div class="line-clamp-2 text-xs text-muted-foreground" v-html="item.content">
          </div>
          <div class="flex items-center gap-2">
            <Badge :variant="getBadgeVariantFromLabel(item.type)">
              {{ item.type }}
            </Badge>
            <!-- <Badge v-for="label of item.labels" :key="label" :variant="getBadgeVariantFromLabel(label)">
              {{ label }}
            </Badge> -->
          </div>
        </button>
      </TransitionGroup>
    </div>
  </ScrollArea>
</template>

<style scoped>
.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(15px);
}

.list-leave-active {
  position: absolute;
}
</style>