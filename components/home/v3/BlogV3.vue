<script setup lang="ts">
/**
 * Blog V3 Component - Modern Excellence Design
 *
 * Features:
 * - White background with editorial layout
 * - 2x2 grid for latest posts
 * - Cover images with overlay gradients
 * - Lazy loading on images
 * - Same database query (usePostStore().getPosts())
 */

import { useQuery } from '@tanstack/vue-query'
import { usePostStore } from '@/stores/post'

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

function getPostExcerpt(post: any): string {
  if (post.excerpt) return post.excerpt

  // Extract plain text from content and create excerpt
  if (post.content) {
    const plainText = post.content.replace(/<[^>]*>/g, '')
    return plainText.substring(0, 120) + (plainText.length > 120 ? '...' : '')
  }

  return 'No description available'
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
</script>

<template>
    <section id="blog" class="blog-v3 section">
        <div class="container">
            <!-- Section Header -->
            <div class="section-header" data-aos="fade-up">
                <span class="meta-label">LATEST NEWS</span>
                <h2 class="section-title">Stories from Saint Paul's</h2>
                <p class="section-description">
                    Stay updated with the latest news, events, and achievements from our school community
                </p>
            </div>

            <!-- Loading State -->
            <div v-if="isLoading" class="loading-state" data-aos="fade-up">
                <div class="spinner"></div>
                <p>Loading latest posts...</p>
            </div>

            <!-- Blog Grid -->
            <div v-else-if="posts && posts.length > 0" class="blog-grid">
                <NuxtLink
                    v-for="(post, index) in posts"
                    :key="post.id"
                    :to="`/blog/${post.slug || post.id}`"
                    class="blog-card"
                    data-aos="fade-up"
                    :data-aos-delay="(index + 1) * 100"
                >
                    <div class="card-image-wrapper">
                        <img
                            :src="post.coverImage || '/img/spslogo.png'"
                            :alt="post.title"
                            class="card-image"
                            loading="lazy"
                        >
                        <div class="image-overlay"></div>
                        <div class="card-date">
                            <span>{{ formatDate(post.createdAt) }}</span>
                        </div>
                    </div>
                    <div class="card-content">
                        <h3 class="card-title">{{ post.title }}</h3>
                        <p class="card-excerpt">{{ getPostExcerpt(post) }}</p>
                        <div class="read-more">
                            <span>Read Article</span>
                            <i class="bi bi-arrow-right"></i>
                        </div>
                    </div>
                </NuxtLink>
            </div>

            <!-- Empty State -->
            <div v-else class="empty-state" data-aos="fade-up">
                <i class="bi bi-file-text"></i>
                <p>No blog posts available at the moment</p>
            </div>

            <!-- View All Button -->
            <div v-if="posts && posts.length > 0" class="view-all-wrapper" data-aos="fade-up" data-aos-delay="500">
                <NuxtLink to="/blog" class="btn-view-all">
                    View All Articles
                    <i class="bi bi-arrow-right ms-2"></i>
                </NuxtLink>
            </div>
        </div>
    </section>
</template>

<style scoped>
/* Blog V3 Styles */
.blog-v3 {
    padding: 5rem 0;
    background: #FFFFFF;
}

/* Section Header */
.section-header {
    text-align: center;
    margin-bottom: 4rem;
}

.meta-label {
    display: inline-block;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    font-weight: 600;
    color: #1E90FF;
    text-transform: uppercase;
    letter-spacing: 2px;
    margin-bottom: 1rem;
    padding: 0.5rem 1.5rem;
    background: rgba(30, 144, 255, 0.1);
    border-radius: 50px;
}

.section-title {
    font-family: 'Newsreader', serif;
    font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 800;
    line-height: 1.2;
    color: #001F3F;
    margin-bottom: 1rem;
}

.section-description {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.15rem;
    font-weight: 400;
    line-height: 1.7;
    color: #003D7A;
    max-width: 700px;
    margin: 0 auto;
}

/* Loading State */
.loading-state {
    text-align: center;
    padding: 4rem 0;
}

.spinner {
    width: 50px;
    height: 50px;
    border: 4px solid rgba(30, 144, 255, 0.1);
    border-top-color: #1E90FF;
    border-radius: 50%;
    margin: 0 auto 1.5rem;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.loading-state p {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.1rem;
    color: #6C757D;
}

/* Empty State */
.empty-state {
    text-align: center;
    padding: 4rem 0;
}

.empty-state i {
    font-size: 4rem;
    color: #CED4DA;
    margin-bottom: 1rem;
}

.empty-state p {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.1rem;
    color: #6C757D;
}

/* Blog Grid */
.blog-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 2.5rem;
    margin-bottom: 3rem;
}

/* Blog Card */
.blog-card {
    display: block;
    background: #FFFFFF;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0, 31, 63, 0.08);
    transition: all 0.4s ease;
    text-decoration: none;
}

.blog-card:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 60px rgba(0, 31, 63, 0.15);
}

/* Card Image */
.card-image-wrapper {
    position: relative;
    width: 100%;
    height: 300px;
    overflow: hidden;
}

.card-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
}

.blog-card:hover .card-image {
    transform: scale(1.1);
}

.image-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(180deg, transparent 0%, rgba(0, 31, 63, 0.7) 100%);
    opacity: 0.6;
    transition: opacity 0.4s ease;
}

.blog-card:hover .image-overlay {
    opacity: 0.8;
}

/* Card Date */
.card-date {
    position: absolute;
    top: 20px;
    right: 20px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 0.5rem 1rem;
    border-radius: 50px;
    z-index: 1;
}

.card-date span {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    font-weight: 600;
    color: #001F3F;
}

/* Card Content */
.card-content {
    padding: 2rem;
}

.card-title {
    font-family: 'Newsreader', serif;
    font-size: 1.5rem;
    font-weight: 700;
    line-height: 1.3;
    color: #001F3F;
    margin-bottom: 1rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.card-excerpt {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.7;
    color: #6C757D;
    margin-bottom: 1.5rem;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

/* Read More */
.read-more {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    color: #1E90FF;
    transition: gap 0.3s ease;
}

.blog-card:hover .read-more {
    gap: 1rem;
}

.read-more i {
    transition: transform 0.3s ease;
}

.blog-card:hover .read-more i {
    transform: translateX(5px);
}

/* View All Button */
.view-all-wrapper {
    text-align: center;
}

.btn-view-all {
    display: inline-flex;
    align-items: center;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 600;
    font-size: 1.1rem;
    color: #FFFFFF;
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
    padding: 1rem 2.5rem;
    border-radius: 50px;
    text-decoration: none;
    transition: all 0.4s ease;
    box-shadow: 0 8px 25px rgba(30, 144, 255, 0.3);
}

.btn-view-all:hover {
    color: #FFFFFF;
    transform: translateY(-3px);
    box-shadow: 0 12px 35px rgba(30, 144, 255, 0.4);
}

/* Responsive Design */
@media (max-width: 991px) {
    .blog-v3 {
        padding: 4rem 0;
    }

    .blog-grid {
        gap: 2rem;
    }

    .card-image-wrapper {
        height: 250px;
    }
}

@media (max-width: 767px) {
    .blog-grid {
        grid-template-columns: 1fr;
    }

    .card-image-wrapper {
        height: 280px;
    }
}

@media (max-width: 575px) {
    .blog-v3 {
        padding: 3rem 0;
    }

    .card-content {
        padding: 1.5rem;
    }

    .card-title {
        font-size: 1.25rem;
    }
}
</style>
