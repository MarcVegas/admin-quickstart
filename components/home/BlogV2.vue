<script setup lang="ts">
/**
 * Blog Component - Dynamic Version
 *
 * This component fetches the latest 4 published blog posts from the database.
 *
 * Features:
 * - Fetches latest 4 published posts
 * - Displays post title, excerpt, and cover image
 * - Links to individual post pages
 * - Supports dynamic Lucide icons from CMS
 * - Maintains all existing styles and layout
 */

import { useQuery } from '@tanstack/vue-query'
import { usePostStore } from '@/stores/post'
import * as LucideIcons from 'lucide-vue-next'

const postStore = usePostStore()

// Fetch latest published posts
const { data: posts, isLoading } = useQuery({
  queryKey: ['latestPosts'],
  queryFn: async () => {
    const allPosts = await postStore.getPosts()
    // Filter published posts and get latest 4
    return allPosts
      .filter(post => post.published && !post.trashed)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4)
  },
  staleTime: 1000 * 60 * 5 // 5 minutes
})

// Default Lucide icon components for blog posts
const defaultIconComponents = [
  LucideIcons.Activity,
  LucideIcons.Network,
  LucideIcons.Presentation,
  LucideIcons.ClipboardList
]

// Helper to get icon component from post data or defaults
function getIconComponent(post: any, index: number) {
  // Check if post has icon data in tags (assuming it might be stored there)
  if (post.tags && typeof post.tags === 'object') {
    const iconName = post.tags.icon || (Array.isArray(post.tags) && post.tags.find((t: any) => t.icon)?.icon)
    if (iconName) {
      const icon = (LucideIcons as any)[iconName]
      if (icon) return icon
    }
  }

  // Check if icon is stored directly in a property
  if (post.icon) {
    const icon = (LucideIcons as any)[post.icon]
    if (icon) return icon
  }

  // Fall back to default icon based on index
  return defaultIconComponents[index % defaultIconComponents.length]
}

function getPostExcerpt(post: any): string {
  if (post.excerpt) return post.excerpt

  // Extract plain text from content and create excerpt
  if (post.content) {
    const plainText = post.content.replace(/<[^>]*>/g, '')
    return plainText.substring(0, 150) + (plainText.length > 150 ? '...' : '')
  }

  return 'No description available'
}
</script>

<template>
    <section id="services" class="services section light-background">

        <!-- Section Title -->
        <div class="container section-title" data-aos="fade-up">
            <h2>Blog</h2>
            <p>Latest news and updates from Saint Paul's School</p>
        </div><!-- End Section Title -->

        <div class="container" data-aos="fade-up" data-aos-delay="100">

            <div v-if="isLoading" class="row g-4">
                <div class="col-12 text-center">
                    <p>Loading blog posts...</p>
                </div>
            </div>

            <div v-else-if="posts && posts.length > 0" class="row g-4">

                <div
                    v-for="(post, index) in posts"
                    :key="post.id"
                    class="col-lg-6"
                    data-aos="fade-up"
                    :data-aos-delay="(index + 1) * 100"
                >
                    <div class="service-card d-flex">
                        <!-- <div class="icon flex-shrink-0">
                            <component :is="getIconComponent(post, index)" :size="32" />
                        </div> -->
                        <img class=" rounded-md w-20 h-20 mr-4 bg-cover" :src="post.coverImage || '/img/spslogo.png'" alt="Blog Cover" srcset="">
                        <div>
                            <h3>{{ post.title }}</h3>
                            <p>{{ getPostExcerpt(post) }}</p>
                            <NuxtLink :to="`/blog/${post.slug || post.id}`" class="read-more">
                                Read More <i class="bi bi-arrow-right"></i>
                            </NuxtLink>
                        </div>
                    </div>
                </div><!-- End Service Card -->

            </div>

            <div v-else class="row g-4">
                <div class="col-12 text-center">
                    <p>No blog posts available</p>
                </div>
            </div>

            <!-- View All Link -->
            <div class="row mt-5">
                <div class="col-12 text-center">
                    <NuxtLink to="/blog" class="btn-view-all">
                        View All Articles <i class="bi bi-arrow-right"></i>
                    </NuxtLink>
                </div>
            </div>

        </div>

    </section>
</template>

<style scoped>
.btn-view-all {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 30px;
    background-color: var(--accent-color);
    color: white;
    text-decoration: none;
    border-radius: 6px;
    font-weight: 600;
    transition: all 0.3s ease;
}

.btn-view-all:hover {
    background-color: var(--contrast-color);
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
}

.btn-view-all i {
    transition: transform 0.3s ease;
}

.btn-view-all:hover i {
    transform: translateX(4px);
}
</style>
