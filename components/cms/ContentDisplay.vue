<script lang="ts" setup>
import { MoreVertical, Trash2, NotebookPen, Save, BookCheck,FileQuestion, File,Loader2, RotateCcw } from 'lucide-vue-next'
import { computed } from 'vue'
import {format} from 'date-fns'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast/use-toast'
import { POST_MODE } from '~/stores/types'
import { Prisma, type Post } from '@prisma/client'

const { toast } = useToast()
const Editor = defineAsyncComponent(() => import('./Editor.vue'))


interface PostDisplayProps {
  post: Post | undefined
}

const props = defineProps<PostDisplayProps>()

const mailFallbackName = computed(() => {
  return 'AU'
})

const authStore = useAuthStore()
const postStore = usePostStore()

const isPublishing = ref(false)
const isSaveDraftButtonVisible = computed(() => {
  if (postStore.mode == POST_MODE.ADD) {
    return true
  }
  if (postStore.mode == POST_MODE.EDIT && postStore.selectedPost && postStore.selectedPost.published == false) {
    return true
  }
  return false
})

const isSaveDrafButtonDisabled = computed(() => {
  if (isSaveDraftButtonVisible.value) {
    if (postStore.selectedPost.title !== '' || postStore.selectedPost.content !== '' || postStore.selectedPost.type !== '') {
      return false
    }
    return true
  }
  return true
})

function getBadgeVariantFromLabel(label: string) {
  if (['announcement'].includes(label.toLowerCase()))
    return 'default'

  if (['advisory'].includes(label.toLowerCase()))
    return 'outline'

  return 'secondary'
}

function onCancel() {
  if (postStore.mode == POST_MODE.ADD) {
    postStore.selectedPost = {
        id: 0,
        title: '',
        slug:'',
        content:'',
        type: '',
        tags: '',
        thumbnail: '',
        published: false,
        trashed: false,
        author: {},
        createdAt: new Date(),
        updatedAt: new Date()
    }
  }
  postStore.mode = POST_MODE.VIEW
}

async function onSavePost(publishPost:boolean = true) {
  console.log("@__ onPublish ", postStore.selectedPost)
  isPublishing.value = true
  postStore.selectedPost.slug = generateSlug(postStore.selectedPost.title)
  if (postStore.selectedPost.title == '' || postStore.selectedPost.type == '' || postStore.selectedPost.content == '') {
    toast({
        title: 'Uh oh! Something went wrong.',
        description: 'One or more required fields is empty',
        variant: 'destructive'
    })
    isPublishing.value = false
    return
  }
  postStore.selectedPost.published = publishPost
  postStore.selectedPost.slug = generateSlug(postStore.selectedPost.title)
  console.log("@__ selectedPost.published ",publishPost)
  await postStore.addPost(postStore.selectedPost)
  toast({
    title:"Success",
    description: "Successfully published your post!"
  })
  isPublishing.value = false
  postStore.mode = POST_MODE.VIEW
}

async function onSaveAndPublish() {
  console.log("@__ onPublish ", postStore.selectedPost)
  isPublishing.value = true
  if (postStore.selectedPost.title == '' || postStore.selectedPost.type == '' || postStore.selectedPost.content == '') {
    toast({
        title: 'Uh oh! Something went wrong.',
        description: 'One or more required fields is empty',
        variant: 'destructive'
    })
    isPublishing.value = false
    return
  }

  postStore.selectedPost.published = true
  postStore.selectedPost.slug = generateSlug(postStore.selectedPost.title)
  const updatedPost = await postStore.updatePost(postStore.selectedPost)
  if (updatedPost) {
    const index = postStore.allPosts.findIndex(post => post.id === postStore.selectedPost.id)

    if (index != -1) {
      postStore.allPosts[index].title = updatedPost.title
      postStore.allPosts[index].type = updatedPost.type
      postStore.allPosts[index].content = updatedPost.content
    }

    toast({
        title:"Success",
        description: "Successfully saved and published your post!"
    })
    isPublishing.value = false
    postStore.mode = POST_MODE.VIEW
  }else{
    //toast("Failed to update post")
    isPublishing.value = false
  }
}

async function onUnpublish() {
  console.log("@__ onUnpublish ", postStore.selectedPost)
  postStore.selectedPost.published = false
  const updatedPost = await postStore.updatePost(postStore.selectedPost)
  console.log("@__ updatedPost ",updatedPost)
  if (updatedPost) {
    const index = postStore.allPosts.findIndex(post => post.id === postStore.selectedPost.id)
    if (index != -1) {
      postStore.allPosts[index] = updatedPost
    }
    toast({
        title:"Success",
        description: "Post unpublished and moved to drafts"
    })
  }else{
    postStore.selectedPost.published = true
    toast({
        title: 'Uh oh! Something went wrong.',
        description: 'Failed to unpublish post',
        variant: 'destructive'
    })
  }
}

async function onToggleTrash(isTrashed:boolean = true) {
  console.log("@__ onMoveToTrash ", postStore.selectedPost)
  postStore.selectedPost.published = false
  postStore.selectedPost.trashed = isTrashed
  const updatedPost = await postStore.updatePost(postStore.selectedPost)
  console.log("@__ updatedPost ",updatedPost)
  if (updatedPost) {
    const index = postStore.allPosts.findIndex(post => post.id === postStore.selectedPost.id)
    if (index != -1) {
      postStore.allPosts[index] = updatedPost
    }
    toast({
        title:"Success",
        description: "Post unpublished and moved to trash"
    })
  }else{
    postStore.selectedPost.trashed = !isTrashed
    toast({
        title: 'Uh oh! Something went wrong.',
        description: 'Failed to move post to trash',
        variant: 'destructive'
    })
  }
}

async function onDeletePost() {
  console.log("@__ onDeletePost ", postStore.selectedPost)
  const res = await postStore.deletePost(postStore.selectedPost.id)
  console.log("@__ Delete status ", res)
  if(res){
    const index = postStore.allPosts.findIndex(post => post.id === postStore.selectedPost.id)
    if (index != -1) {
      postStore.allPosts.slice(index,1)
      postStore.selectedPost = {
        id: 0,
        title: '',
        slug: '',
        content:'',
        type: '',
        tags: '',
        thumbnail: '',
        published: false,
        trashed: false,
        author: {},
        createdAt: new Date(),
        updatedAt: new Date()
    }
        toast({
            title:"Success",
            description: "Post permanently deleted"
        })
    }
    return
  }
  toast({
        title: 'Uh oh! Something went wrong.',
        description: 'Failed to delete post',
        variant: 'destructive'
    })
  return
}
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="flex items-center p-2">
      <div class="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="icon" @click="() => onToggleTrash(true)" v-if="postStore.selectedPost.trashed == false" :disabled="postStore.selectedPost.id == 0">
              <Trash2 class="size-4" />
              <span class="sr-only">Move to trash</span>
            </Button>
            <Button variant="ghost" size="icon" @click="() => onToggleTrash(false)" v-else>
              <RotateCcw class="size-4"/>
              <span class="sr-only">Restore post</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Move to trash</TooltipContent>
        </Tooltip>
      </div>
      <div class="ml-auto flex items-center gap-2">
        <AlertDialog>
          <AlertDialogTrigger as-child>
            <Button variant="destructive" v-if="postStore.listMode == POST_LIST.TRASHED && postStore.selectedPost.trashed">
              Delete permanently
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                post and remove your data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction @click="onDeletePost">Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button variant="outline" v-if="postStore.mode !== POST_MODE.VIEW" @click="onCancel">
          Cancel
        </Button>
        <Button variant="outline" v-if="postStore.mode == POST_MODE.VIEW && postStore.selectedPost.id !== 0 && postStore.selectedPost.trashed == false" @click="postStore.mode = POST_MODE.EDIT">
          <NotebookPen class="w-4 h-4 mr-2" />
          Edit
        </Button>
        <Button
          v-if="postStore.mode == POST_MODE.EDIT"
          type="button"
          size="sm"
          class="ml-auto"
          :disabled="isPublishing"
          @click="onSaveAndPublish">
          <Loader2 class="w-4 h-4 mr-2 animate-spin" v-if="isPublishing"/>
          <Save class="w-4 h-4 mr-2" v-else/>
          Save and Publish
        </Button>
        <Button
          v-if="postStore.mode == POST_MODE.ADD"
          type="button"
          size="sm"
          class="ml-auto"
          :disabled="isPublishing"
          @click="() => onSavePost(true)">
          <Loader2 class="w-4 h-4 mr-2 animate-spin" v-if="isPublishing"/>
          <BookCheck class="w-4 h-4 mr-2" v-else/>
          Publish
        </Button>
      </div>
      <Separator orientation="vertical" class="mx-2 h-6" />
      <DropdownMenu v-if="postStore.selectedPost.id !== 0 || postStore.mode === POST_MODE.ADD">
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon" :disabled="!post">
            <MoreVertical class="size-4" />
            <span class="sr-only">More</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem v-if="postStore.listMode === POST_LIST.PUBLISHED" @click="onUnpublish">Unpublish</DropdownMenuItem>
          <DropdownMenuItem v-if="isSaveDraftButtonVisible" :disabled="isSaveDrafButtonDisabled" @click="() => onSavePost(false)">Save to draft</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <Separator />
    <div class="flex flex-1 flex-col">
      <div class="flex items-start p-4" v-if="postStore.mode !== POST_MODE.ADD && postStore.selectedPost && postStore.selectedPost.id !== 0">
        <div class="flex items-start gap-4 text-sm">
          <Avatar>
            <AvatarFallback>
              {{ mailFallbackName }}
            </AvatarFallback>
          </Avatar>
          <div class="grid gap-1">
            <div class="font-semibold">
              <!-- @vue-expect-error -->
              Author: {{ postStore.selectedPost.author.name }}
            </div>
            <div class="line-clamp-1 text-xs">
              <Badge :variant="getBadgeVariantFromLabel(postStore.selectedPost.type)">{{ postStore.selectedPost.type }}</Badge>
            </div>
          </div>
        </div>
        <div v-if="postStore.selectedPost.createdAt" class="ml-auto text-xs text-muted-foreground">
          Created at {{ format(new Date(postStore.selectedPost.createdAt), "PPpp") }}
        </div>
      </div>
      <Separator />
      <ScrollArea class="max-h-screen flex">
        <div class="p-2" v-if="postStore.mode !== POST_MODE.VIEW">
          <div class="grid w-full max-w-sm items-center gap-1.5 mb-6">
            <Label for="title">Title</Label>
            <Input id="title" type="text" placeholder="Enter title" v-model="postStore.selectedPost.title"/>
            <Label for="title">Type</Label>
            <Select v-model="postStore.selectedPost.type">
              <SelectTrigger>
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Announcement">
                    Announcement
                  </SelectItem>
                  <SelectItem value="Bulletin">
                    Bulletin
                  </SelectItem>
                  <SelectItem value="Advisory">
                    Advisory
                  </SelectItem>
                  <SelectItem value="News">
                    News
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <ClientOnly>
            <Editor/>
          </ClientOnly>
        </div>
        <div class="p-2" v-else>
          <div v-if="postStore.selectedPost && postStore.selectedPost.id !== 0">
            <h2 class="font-bold mb-2 text-center text-4xl">
              {{ postStore.selectedPost.title }}
            </h2>
            <div v-html="postStore.selectedPost.content">
            </div>
          </div>
          <div class=" w-full h-56 flex justify-center items-center" v-else>
            <div class="flex flex-col items-center">
              <FileQuestion class=" w-14 h-14"/>
              <h2 class=" text-xl">No post to show</h2>
            </div>
          </div>
        </div>
      </ScrollArea>
      <Separator class="mt-auto" />
      <div class="p-4">
      </div>
    </div>
    <!-- <div v-else class="p-8 text-center text-muted-foreground">
      No message selected
    </div> -->
  </div>
</template>