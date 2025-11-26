<script setup lang="ts">
import { usePostStore } from '@/stores/post'
import { useQuery, useMutation } from '@tanstack/vue-query'
import { ref, computed } from 'vue'
import ContentBoard from '~/components/cms/ContentBoard.vue'
import type { Post } from '@prisma/client'

definePageMeta({
  layout: 'dashboard-default'
})

const postStore = usePostStore()
const searchQuery = ref('')
const activeTab = ref('all')
const selectedPost = ref<Post | null>(null)
const isEditing = ref(false)
const editorContent = ref('')

// Queries
const { data: posts, refetch: refetchPosts } = useQuery({
  queryKey: ['posts', activeTab, searchQuery],
  // queryFn: async () => {
  //   const allPosts = await postStore.getPosts()
  //   return allPosts.filter(post => {
  //     const matchesSearch = post.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
  //                         post.content.toLowerCase().includes(searchQuery.value.toLowerCase())
      
  //     // if (activeTab.value === 'all') return matchesSearch && !post.trashed
  //     // if (activeTab.value === 'drafts') return matchesSearch && !post.published && !post.trashed
  //     // if (activeTab.value === 'deleted') return matchesSearch && post.trashed
  //     return matchesSearch && !post.published
  //   })
  // }
  queryFn: () =>  postStore.getPosts()
})

// Mutations
const updatePostMutation = useMutation({
  mutationFn: (post: Post) => postStore.updatePost(post),
  onSuccess: () => {
    refetchPosts()
    isEditing.value = false
  }
})

const deletePostMutation = useMutation({
  mutationFn: (id: number) => postStore.deletePost(id),
  onSuccess: () => {
    refetchPosts()
    selectedPost.value = null
  }
})
</script>

<template>
  <!-- @vue-expect-error-->
  <ContentBoard
      :posts="posts"
      :nav-collapsed-size="4"
    />
</template>
