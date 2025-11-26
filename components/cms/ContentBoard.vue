<script lang="ts" setup>
import {
  Search,
} from 'lucide-vue-next'

import { computed, ref } from 'vue'
import { refDebounced } from '@vueuse/core'
import ContentList from '@/components/cms/ContentList.vue'
import ContentDisplay from '@/components/cms/ContentDisplay.vue'
import SideNav, { type LinkProp } from '@/components/cms/SideNav.vue'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Prisma } from '@prisma/client'
import type { Post } from '@prisma/client'
import { POST_LIST } from '~/stores/types'


definePageMeta({
  layout: 'dashboard-default'
})

interface PostProps {
  accounts: {
    label: string
    email: string
    icon: string
  }[]
  posts: Post[]
  defaultLayout?: number[]
  defaultCollapsed?: boolean
  navCollapsedSize: number
}

const props = withDefaults(defineProps<PostProps>(), {
  defaultCollapsed: false,
  defaultLayout: () => [265, 440, 655],
})

const authStore = useAuthStore()
const postStore = usePostStore()

const user = useSupabaseUser()

const isCollapsed = ref(props.defaultCollapsed)
const activePost = ref<number | undefined>(props.posts && props.posts.length > 0 ? props.posts[0]?.id : undefined)
const searchValue = ref('')
const debouncedSearch = refDebounced(searchValue, 250)

const filteredPostList = computed(() => {
  let output: Post[] = []
  const searchValue = debouncedSearch.value?.trim()
  if (!searchValue) {
    output = props.posts
  }

  else {
    output = props.posts.filter((item) => {
      return item.title.includes(debouncedSearch.value)
        || item.type.includes(debouncedSearch.value)
    })
  }

  return output
})

const myPosts = computed(() => {
  if (user.value && user.value != null && user.value.id) {
    //@ts-expect-error
    return filteredPostList.value.filter(item => item.author && item.author.id == user.value.id)
  }
  return []
})

const drafts = computed(() => {
  if (postStore.allPosts && postStore.allPosts.length > 0) {
    return postStore.allPosts.filter(post => post.published == false && post.trashed == false)
  }
  return []
})

const trashed = computed(() => {
  if (postStore.allPosts && postStore.allPosts.length > 0) {
    return postStore.allPosts.filter(post => post.trashed)
  }
  return []
})

const activePostData = computed(() => {
  if (props.posts && props.posts.length > 0) {
    return props.posts.find(item => item.id === activePost.value)
  }
})

const publishedCount = computed(() => {
  if (postStore.allPosts) {
    return postStore.allPosts.filter(post => post.published).length
  }
  return 0
})

const trashCount = computed(() => {
  if (postStore.allPosts) {
    return postStore.allPosts.filter(post => post.trashed).length
  }
  return 0
})

const draftCount = computed(() => {
  if (postStore.allPosts) {
    return postStore.allPosts.filter(post => post.published == false && post.trashed == false).length
  }
  return 0
})

const links = computed<LinkProp[]>(() => {
  return [
  {
    title: 'Published',
    label: publishedCount.value,
    icon: 'lucide:inbox',
    variant: postStore.listMode === POST_LIST.PUBLISHED ? 'default' : 'ghost',
  },
  {
    title: 'Drafts',
    label: draftCount.value,
    icon: 'lucide:file',
    variant: postStore.listMode === POST_LIST.DRAFT ? 'default' : 'ghost',
  },
  {
    title: 'Trash',
    label: trashCount.value,
    icon: 'lucide:trash',
    variant: postStore.listMode === POST_LIST.TRASHED ? 'default' : 'ghost',
  },
]
})

const links2: LinkProp[] = [
  {
    title: 'Organizations',
    label: 0,
    icon: 'lucide:building',
    variant: 'ghost',
  },
]

function onCollapse() {
  isCollapsed.value = true
}

function onExpand() {
  isCollapsed.value = false
}

function onCreatePost() {
  postStore.mode = POST_MODE.ADD
  postStore.selectedPost = {
        id: 0,
        title: '',
        content:'',
        type: '',
        tags: '',
        slug: '',
        thumbnail: '',
        published: false,
        trashed: false,
        author: {},
        createdAt: new Date(),
        updatedAt: new Date()
    }
}
</script>

<template>
  <TooltipProvider :delay-duration="0">
    <ResizablePanelGroup
      id="resize-panel-group-1"
      direction="horizontal"
      class="h-full max-h-[800px] items-stretch"
    >
      <ResizablePanel
        id="resize-panel-1"
        :default-size="defaultLayout[0]"
        :collapsed-size="navCollapsedSize"
        collapsible
        :min-size="15"
        :max-size="20"
        :class="cn(isCollapsed && 'min-w-[50px] transition-all duration-300 ease-in-out')"
        @expand="onExpand"
        @collapse="onCollapse"
      >
        <Separator />
        <SideNav
          :is-collapsed="isCollapsed"
          :links="links"
        />
        <Separator />
        <Button class="w-full mt-2" v-if="postStore.mode !== POST_MODE.ADD" @click="onCreatePost">
          <Plus/>
          Create Post
        </Button>
      </ResizablePanel>
      <ResizableHandle id="resize-handle-1" with-handle />
      <ResizablePanel id="resize-panel-2" :default-size="defaultLayout[1]" :min-size="30">
        <Tabs default-value="all" v-if="postStore.listMode === POST_LIST.PUBLISHED">
          <div class="flex items-center px-4 py-2">
            <h1 class="text-xl font-bold">
              Articles
            </h1>
            <TabsList class="ml-auto">
              <TabsTrigger value="all" class="text-zinc-600 dark:text-zinc-200">
                All articles
              </TabsTrigger>
              <TabsTrigger value="unread" class="text-zinc-600 dark:text-zinc-200">
                Your Articles
              </TabsTrigger>
            </TabsList>
          </div>
          <Separator />
          <div class="bg-background/95 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <form>
              <div class="relative">
                <Search class="absolute left-2 top-2.5 size-4 text-muted-foreground" />
                <Input v-model="searchValue" placeholder="Search" class="pl-8" />
              </div>
            </form>
          </div>
          <TabsContent value="all" class="m-0">
            <ContentList v-model:selected-post="activePost" :items="filteredPostList" />
          </TabsContent>
          <TabsContent value="unread" class="m-0">
            <ContentList v-model:selected-post="activePost" :items="myPosts" />
          </TabsContent>
        </Tabs>
        <div v-else-if="postStore.listMode === POST_LIST.DRAFT">
          <div class="flex items-center px-4 py-2">
            <h1 class="text-xl font-bold">
              Drafts
            </h1>
          </div>
          <Separator />
          <div class="bg-background/95 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <form>
              <div class="relative">
                <Search class="absolute left-2 top-2.5 size-4 text-muted-foreground" />
                <Input v-model="searchValue" placeholder="Search" class="pl-8" />
              </div>
            </form>
          </div>
          <ContentList v-model:selected-post="activePost" :items="drafts" />
        </div>
        <div v-else-if="postStore.listMode === POST_LIST.TRASHED">
          <div class="flex items-center px-4 py-2">
            <h1 class="text-xl font-bold">
              Trashed
            </h1>
          </div>
          <Separator />
          <div class="bg-background/95 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <form>
              <div class="relative">
                <Search class="absolute left-2 top-2.5 size-4 text-muted-foreground" />
                <Input v-model="searchValue" placeholder="Search" class="pl-8" />
              </div>
            </form>
          </div>
          <ContentList v-model:selected-post="activePost" :items="trashed" />
        </div>
      </ResizablePanel>
      <ResizableHandle id="resiz-handle-2" with-handle />
      <ResizablePanel id="resize-panel-3" :default-size="defaultLayout[2]">
        <ContentDisplay :post="activePostData" />
      </ResizablePanel>
    </ResizablePanelGroup>
  </TooltipProvider>
</template>