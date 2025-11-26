<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { usePostStore } from '@/stores/post'
import { Calendar, Clock, User, ArrowLeft } from 'lucide-vue-next'
import type { Post } from '@prisma/client'

definePageMeta({
  layout: 'blog-default'
})

const route = useRoute()
const router = useRouter()
const postStore = usePostStore()

const slug = computed(() => route.params.slug as string)

// Fetch the article
const { data: post, isLoading, error } = useQuery({
  queryKey: ['post', slug],
  queryFn: async () => {
    const posts = await postStore.getPosts()
    const post = posts.find(p =>
      (p.slug === slug.value || String(p.id) === slug.value) &&
      p.published &&
      !p.trashed
    )
    if (!post) throw new Error('Article not found')
    return post
  },
  staleTime: 1000 * 60 * 5 // 5 minutes
})

// Format date
function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Calculate reading time
function getReadingTime(content: string): string {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length
  const minutes = Math.ceil(words / 200)
  return `${minutes} minute read`
}

// Get author name
function getAuthorName(author: any): string {
  if (typeof author === 'string') return author
  if (author?.name) return author.name
  return 'Anonymous'
}

// Dynamic meta tags for SEO and OpenGraph
useHead(() => {
  if (!post.value) {
    return {
      title: 'Loading... - Saint Paul School of Ormoc',
      meta: []
    }
  }

  const title = post.value.metaTitle || post.value.title
  const description = post.value.metaDescription || post.value.excerpt || 'Read this article from Saint Paul School of Ormoc'
  const image = post.value.coverImage || '/img/default-og-image.png'
  const url = `https://samsps.vercel.app/blog/${post.value.slug || post.value.id}`
  const publishedTime = post.value.publishedAt || post.value.createdAt

  return {
    title: `${title} - Saint Paul School of Ormoc`,
    meta: [
      // Basic meta tags
      { name: 'description', content: description },
      { name: 'keywords', content: post.value.category || 'news, updates' },
      { name: 'author', content: getAuthorName(post.value.author) },

      // OpenGraph meta tags (for Facebook, LinkedIn, etc.)
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image },
      { property: 'og:url', content: url },
      { property: 'og:type', content: 'article' },
      { property: 'og:site_name', content: 'Saint Paul School of Ormoc' },
      { property: 'article:published_time', content: new Date(publishedTime).toISOString() },
      { property: 'article:author', content: getAuthorName(post.value.author) },
      { property: 'article:section', content: post.value.category || 'News' },

      // Twitter Card meta tags
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },

      // Additional meta tags
      { name: 'robots', content: 'index, follow' },
      { name: 'language', content: 'English' },
    ],
    link: [
      { rel: 'canonical', href: url }
    ]
  }
})
</script>

<template>
  <div class="article-page">
    <!-- Loading State -->
    <div v-if="isLoading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading article...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error || !post" class="error-container">
      <h1>Article Not Found</h1>
      <p>The article you're looking for doesn't exist or has been removed.</p>
      <button @click="router.push('/blog')" class="back-button">
        <ArrowLeft :size="20" />
        Back to Blog
      </button>
    </div>

    <!-- Article Content -->
    <article v-else class="article-container">
      <!-- Back Button -->
      <div class="container">
        <button @click="router.back()" class="back-link">
          <ArrowLeft :size="18" />
          Back
        </button>
      </div>

      <!-- Article Header -->
      <header class="article-header">
        <div class="container-narrow">
          <!-- Category Badge -->
          <div v-if="post.category" class="category-badge">{{ post.category }}</div>

          <!-- Title -->
          <h1 class="article-title">{{ post.title }}</h1>

          <!-- Excerpt/Subtitle -->
          <p v-if="post.excerpt" class="article-subtitle">{{ post.excerpt }}</p>

          <!-- Meta Information -->
          <div class="article-meta">
            <div class="meta-item">
              <User :size="16" />
              <span>{{ getAuthorName(post.author) }}</span>
            </div>
            <div class="meta-item">
              <Calendar :size="16" />
              <span>{{ formatDate(post.createdAt) }}</span>
            </div>
            <div class="meta-item">
              <Clock :size="16" />
              <span>{{ getReadingTime(post.content) }}</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Cover Image -->
      <div v-if="post.thumbnail" class="cover-image-wrapper">
        <img
          :src="post.thumbnail"
          :alt="post.title"
          class="cover-image"
        />
      </div>

      <!-- Article Content -->
      <div class="container-narrow">
        <div class="article-content" v-html="post.content"></div>
      </div>

      <!-- Article Footer -->
      <footer class="article-footer">
        <div class="container-narrow">
          <div class="footer-divider"></div>
          <div class="footer-meta">
            <div class="author-info">
              <div class="author-avatar">
                {{ getAuthorName(post.author).charAt(0).toUpperCase() }}
              </div>
              <div class="author-details">
                <div class="author-name">{{ getAuthorName(post.author) }}</div>
                <div class="publish-date">Published {{ formatDate(post.createdAt) }}</div>
              </div>
            </div>
            <button @click="router.push('/blog')" class="view-all-button">
              View All Articles
            </button>
          </div>
        </div>
      </footer>
    </article>
  </div>
</template>

<style scoped>
.article-page {
  --blog-bg: #fefaf6;
  --blog-secondary-bg: #fdf8f3;
  --blog-navy: #1e3a5f;
  --blog-navy-light: #2c4a6b;
  --blog-navy-dark: #152a45;
  --blog-accent: #d4af37;
  --blog-accent-muted: #c39d2f;
  --blog-text: #2a2a2a;
  --blog-text-muted: #6b6b6b;
  --blog-border: #e8e3de;

  background-color: var(--blog-bg);
  min-height: 100vh;
  padding-bottom: 80px;
}

/* Container Variations */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.container-narrow {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Loading and Error States */
.loading-container,
.error-container {
  text-align: center;
  padding: 100px 20px;
}

.spinner {
  width: 60px;
  height: 60px;
  margin: 0 auto 20px;
  border: 5px solid var(--blog-border);
  border-top-color: var(--blog-navy);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-container h1 {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 2.5rem;
  color: var(--blog-navy);
  margin-bottom: 20px;
}

.error-container p {
  font-family: 'Spectral', Georgia, serif;
  font-size: 1.2rem;
  color: var(--blog-text-muted);
  margin-bottom: 30px;
}

/* Back Navigation */
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 40px 0 20px;
  font-family: 'Spectral', Georgia, serif;
  font-size: 1rem;
  color: var(--blog-navy);
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.3s ease;
}

.back-link:hover {
  color: var(--blog-accent);
}

.back-button {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 30px;
  font-family: 'Spectral', Georgia, serif;
  font-size: 1.05rem;
  color: white;
  background-color: var(--blog-navy);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-button:hover {
  background-color: var(--blog-accent);
  transform: translateY(-2px);
}

/* Article Header */
.article-header {
  padding: 40px 0 60px;
  text-align: center;
}

.category-badge {
  display: inline-block;
  padding: 6px 18px;
  background-color: var(--blog-accent);
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-radius: 20px;
  margin-bottom: 25px;
}

.article-title {
  font-family: 'Fraunces', Georgia, serif;
  font-size: clamp(2.2rem, 5vw, 3.5rem);
  font-weight: 700;
  line-height: 1.15;
  color: var(--blog-navy);
  margin-bottom: 25px;
  letter-spacing: -0.02em;
}

.article-subtitle {
  font-family: 'Spectral', Georgia, serif;
  font-size: clamp(1.15rem, 2.5vw, 1.4rem);
  font-weight: 400;
  font-style: italic;
  line-height: 1.6;
  color: var(--blog-text-muted);
  margin-bottom: 35px;
  max-width: 700px;
  margin-left: auto;
  margin-right: auto;
}

.article-meta {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 25px;
  font-family: 'Spectral', Georgia, serif;
  color: var(--blog-text-muted);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.95rem;
}

/* Cover Image */
.cover-image-wrapper {
  max-width: 1200px;
  margin: 0 auto 60px;
  padding: 0 20px;
}

.cover-image {
  width: 100%;
  max-height: 600px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
}

/* Article Content */
.article-content {
  font-family: 'Spectral', Georgia, serif;
  font-size: 1.2rem;
  line-height: 1.8;
  color: var(--blog-text);
  margin: 60px 0;
}

.article-content :deep(h1),
.article-content :deep(h2),
.article-content :deep(h3),
.article-content :deep(h4),
.article-content :deep(h5),
.article-content :deep(h6) {
  font-family: 'Fraunces', Georgia, serif;
  color: var(--blog-navy);
  margin-top: 2em;
  margin-bottom: 0.8em;
  line-height: 1.3;
  font-weight: 700;
}

.article-content :deep(h2) {
  font-size: 2rem;
  margin-top: 2.5em;
}

.article-content :deep(h3) {
  font-size: 1.6rem;
}

.article-content :deep(p) {
  margin-bottom: 1.5em;
}

.article-content :deep(a) {
  color: var(--blog-navy);
  text-decoration: underline;
  text-decoration-color: var(--blog-accent);
  text-underline-offset: 3px;
  transition: color 0.3s ease;
}

.article-content :deep(a:hover) {
  color: var(--blog-accent);
}

.article-content :deep(blockquote) {
  border-left: 4px solid var(--blog-accent);
  padding-left: 30px;
  margin: 2em 0;
  font-style: italic;
  color: var(--blog-navy-light);
  font-size: 1.25rem;
}

.article-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 2em 0;
}

.article-content :deep(ul),
.article-content :deep(ol) {
  margin: 1.5em 0;
  padding-left: 30px;
}

.article-content :deep(li) {
  margin-bottom: 0.8em;
}

.article-content :deep(code) {
  background-color: var(--blog-secondary-bg);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Monaco', 'Courier New', monospace;
  font-size: 0.9em;
  color: var(--blog-navy-dark);
}

.article-content :deep(pre) {
  background-color: var(--blog-navy-dark);
  color: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 2em 0;
}

.article-content :deep(pre code) {
  background: none;
  padding: 0;
  color: inherit;
}

/* Article Footer */
.article-footer {
  margin-top: 80px;
  padding-top: 40px;
}

.footer-divider {
  height: 2px;
  background: linear-gradient(to right, transparent, var(--blog-border), transparent);
  margin-bottom: 40px;
}

.footer-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 30px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.author-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--blog-navy), var(--blog-navy-light));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.5rem;
  font-weight: 700;
}

.author-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.author-name {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--blog-navy);
}

.publish-date {
  font-family: 'Spectral', Georgia, serif;
  font-size: 0.95rem;
  color: var(--blog-text-muted);
}

.view-all-button {
  padding: 12px 28px;
  font-family: 'Spectral', Georgia, serif;
  font-size: 1rem;
  color: white;
  background-color: var(--blog-navy);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.view-all-button:hover {
  background-color: var(--blog-accent);
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* Responsive Design */
@media (max-width: 768px) {
  .article-meta {
    gap: 15px;
  }

  .footer-meta {
    flex-direction: column;
    align-items: flex-start;
  }

  .view-all-button {
    width: 100%;
  }
}
</style>
