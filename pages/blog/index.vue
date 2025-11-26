<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { usePostStore } from '@/stores/post'
import { Search } from 'lucide-vue-next'
import type { Post } from '@prisma/client'

definePageMeta({
  layout: 'blog-default'
})

const postStore = usePostStore()

// Search query
const searchQuery = ref('')

// Pagination state
const itemsPerPage = 12
const currentPage = ref(1)
const loadMoreTrigger = ref<HTMLElement | null>(null)

// Fetch all posts
const { data: allPosts, isLoading } = useQuery({
  queryKey: ['blogPosts'],
  queryFn: async () => {
    const posts = await postStore.getPosts()
    return posts
      .filter(post => post.published && !post.trashed)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  },
  staleTime: 1000 * 60 * 5 // 5 minutes
})

// Featured posts (first 3 featured posts)
const featuredPosts = computed(() => {
  if (!allPosts.value) return []
  return allPosts.value
    .filter(post => post.featured)
    .slice(0, 3)
})

// Main featured post (largest one)
const mainFeatured = computed(() => featuredPosts.value[0] || null)

// Side featured posts (2 smaller ones)
const sideFeatured = computed(() => featuredPosts.value.slice(1, 3))

// All posts filtered by search
const filteredPosts = computed(() => {
  if (!allPosts.value) return []

  const query = searchQuery.value.toLowerCase().trim()
  if (!query) return allPosts.value

  return allPosts.value.filter(post =>
    post.title.toLowerCase().includes(query) ||
    post.excerpt?.toLowerCase().includes(query) ||
    post.category?.toLowerCase().includes(query)
  )
})

// Paginated posts for display
const paginatedPosts = computed(() => {
  return filteredPosts.value.slice(0, currentPage.value * itemsPerPage)
})

// Check if there are more posts to load
const hasMore = computed(() => {
  return paginatedPosts.value.length < filteredPosts.value.length
})

// Load more posts
function loadMore() {
  if (hasMore.value) {
    currentPage.value++
  }
}

// Setup intersection observer for infinite scroll
onMounted(() => {
  if (!loadMoreTrigger.value) return

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMore.value && !isLoading.value) {
        loadMore()
      }
    },
    {
      rootMargin: '200px'
    }
  )

  observer.observe(loadMoreTrigger.value)

  // Cleanup
  onBeforeUnmount(() => {
    observer.disconnect()
  })
})

// Reset pagination when search changes
watch(searchQuery, () => {
  currentPage.value = 1
})

// Format date
function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Calculate reading time (rough estimate: 200 words per minute)
function getReadingTime(content: string): string {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length
  const minutes = Math.ceil(words / 200)
  return `${minutes} min read`
}

// Get post URL
function getPostUrl(post: Post): string {
  return `/blog/${post.slug || post.id}`
}
</script>

<template>
  <div class="blog-index">
    <!-- Hero Header -->
    <section class="blog-hero">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">News & Updates</h1>
          <p class="hero-subtitle">Stay informed with the latest stories, announcements, and insights from Saint Paul School of Ormoc</p>
        </div>
      </div>
    </section>

    <!-- Featured Articles -->
    <section v-if="featuredPosts.length > 0" class="featured-section">
      <div class="container">
        <div class="featured-grid">
          <!-- Main Featured Article -->
          <NuxtLink
            v-if="mainFeatured"
            :to="getPostUrl(mainFeatured)"
            class="featured-main"
          >
            <div class="featured-image">
              <img
                v-if="mainFeatured.thumbnail"
                :src="mainFeatured.thumbnail"
                :alt="mainFeatured.title"
              />
              <div v-else class="featured-image-placeholder"></div>
              <div class="featured-badge">Featured</div>
            </div>
            <div class="featured-content">
              <div class="featured-meta">
                <span v-if="mainFeatured.category" class="category">{{ mainFeatured.category }}</span>
                <span class="reading-time">{{ getReadingTime(mainFeatured.content) }}</span>
              </div>
              <h2 class="featured-title">{{ mainFeatured.title }}</h2>
              <p v-if="mainFeatured.excerpt" class="featured-excerpt">{{ mainFeatured.excerpt }}</p>
            </div>
          </NuxtLink>

          <!-- Side Featured Articles -->
          <div class="featured-side">
            <NuxtLink
              v-for="post in sideFeatured"
              :key="post.id"
              :to="getPostUrl(post)"
              class="featured-card"
            >
              <div class="featured-card-image">
                <img
                  v-if="post.thumbnail"
                  :src="post.thumbnail"
                  :alt="post.title"
                />
                <div v-else class="featured-card-image-placeholder"></div>
              </div>
              <div class="featured-card-content">
                <div class="featured-meta">
                  <span v-if="post.category" class="category">{{ post.category }}</span>
                  <span class="reading-time">{{ getReadingTime(post.content) }}</span>
                </div>
                <h3 class="featured-card-title">{{ post.title }}</h3>
                <p v-if="post.excerpt" class="featured-card-excerpt">{{ post.excerpt }}</p>
              </div>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Search Bar -->
    <section class="search-section">
      <div class="container">
        <div class="search-bar">
          <Search class="search-icon" :size="20" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search articles by title, category, or keyword..."
            class="search-input"
          />
        </div>
      </div>
    </section>

    <!-- Latest Articles Grid -->
    <section class="articles-section">
      <div class="container">
        <h2 class="section-title">Latest Articles</h2>

        <!-- Loading State -->
        <div v-if="isLoading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading articles...</p>
        </div>

        <!-- No Results -->
        <div v-else-if="filteredPosts.length === 0" class="no-results">
          <p>No articles found matching your search.</p>
        </div>

        <!-- Articles Grid -->
        <div v-else class="articles-grid">
          <NuxtLink
            v-for="post in paginatedPosts"
            :key="post.id"
            :to="getPostUrl(post)"
            class="article-card"
          >
            <div class="article-image">
              <img
                v-if="post.thumbnail"
                :src="post.thumbnail"
                :alt="post.title"
              />
              <div v-else class="article-image-placeholder"></div>
            </div>
            <div class="article-content">
              <div class="article-meta">
                <span v-if="post.category" class="category">{{ post.category }}</span>
                <span class="date">{{ formatDate(post.createdAt) }}</span>
              </div>
              <h3 class="article-title">{{ post.title }}</h3>
              <p v-if="post.excerpt" class="article-excerpt">{{ post.excerpt }}</p>
              <div class="article-footer">
                <span class="reading-time">{{ getReadingTime(post.content) }}</span>
              </div>
            </div>
          </NuxtLink>
        </div>

        <!-- Infinite Scroll Trigger -->
        <div ref="loadMoreTrigger" class="load-more-trigger"></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Color Variables (matching BlogDefault layout) */
.blog-index {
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
}

/* Hero Section */
.blog-hero {
  padding: 80px 0 60px;
  background: linear-gradient(135deg, var(--blog-navy) 0%, var(--blog-navy-light) 100%);
  color: white;
  text-align: center;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-title {
  font-family: 'Fraunces', Georgia, serif;
  font-size: clamp(2.5rem, 5vw, 4rem);
  font-weight: 700;
  margin-bottom: 1.5rem;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: #ffffff;
}

.hero-subtitle {
  font-family: 'Spectral', Georgia, serif;
  font-size: clamp(1.1rem, 2vw, 1.3rem);
  font-weight: 300;
  font-style: italic;
  color: rgba(255, 255, 255, 0.95);
  max-width: 600px;
  margin: 0 auto;
}

/* Featured Section */
.featured-section {
  padding: 80px 0;
  background-color: var(--blog-secondary-bg);
}

.featured-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 30px;
}

@media (max-width: 992px) {
  .featured-grid {
    grid-template-columns: 1fr;
  }
}

/* Main Featured Article */
.featured-main {
  display: block;
  text-decoration: none;
  color: inherit;
  transition: transform 0.3s ease;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  background: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.featured-main:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.featured-image {
  position: relative;
  width: 100%;
  height: 450px;
  overflow: hidden;
}

.featured-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.featured-main:hover .featured-image img {
  transform: scale(1.05);
}

.featured-image-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--blog-navy-light), var(--blog-navy));
}

.featured-badge {
  position: absolute;
  top: 20px;
  left: 20px;
  background-color: var(--blog-accent);
  color: white;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.featured-content {
  padding: 30px;
}

.featured-meta {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.category {
  color: var(--blog-accent);
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.reading-time {
  color: var(--blog-text-muted);
  font-size: 0.9rem;
}

.featured-title {
  font-family: 'Fraunces', Georgia, serif;
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 15px;
  color: var(--blog-navy);
}

.featured-excerpt {
  font-family: 'Spectral', Georgia, serif;
  font-size: 1.1rem;
  line-height: 1.7;
  color: var(--blog-text-muted);
}

/* Side Featured Articles */
.featured-side {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.featured-card {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 20px;
  text-decoration: none;
  color: inherit;
  background: white;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
}

.featured-card:hover {
  transform: translateX(8px);
  box-shadow: 0 6px 25px rgba(0, 0, 0, 0.12);
}

.featured-card-image {
  width: 140px;
  height: 140px;
  overflow: hidden;
}

.featured-card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.featured-card:hover .featured-card-image img {
  transform: scale(1.1);
}

.featured-card-image-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--blog-navy-light), var(--blog-navy));
}

.featured-card-content {
  padding: 15px 15px 15px 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.featured-card-title {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.2rem;
  font-weight: 600;
  line-height: 1.3;
  margin-bottom: 8px;
  color: var(--blog-navy);
}

.featured-card-excerpt {
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--blog-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Search Section */
.search-section {
  padding: 50px 0;
  background-color: var(--blog-bg);
  border-bottom: 1px solid var(--blog-border);
}

.search-bar {
  position: relative;
  max-width: 700px;
  margin: 0 auto;
}

.search-icon {
  position: absolute;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--blog-text-muted);
}

.search-input {
  width: 100%;
  padding: 16px 20px 16px 55px;
  font-family: 'Spectral', Georgia, serif;
  font-size: 1.05rem;
  border: 2px solid var(--blog-border);
  border-radius: 50px;
  background-color: white;
  color: var(--blog-text);
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: var(--blog-navy);
  box-shadow: 0 4px 20px rgba(30, 58, 95, 0.1);
}

.search-input::placeholder {
  color: var(--blog-text-muted);
  font-style: italic;
}

/* Articles Section */
.articles-section {
  padding: 80px 0;
  background-color: var(--blog-bg);
}

.section-title {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--blog-navy);
  margin-bottom: 50px;
  text-align: center;
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 40px;
}

@media (max-width: 768px) {
  .articles-grid {
    grid-template-columns: 1fr;
  }
}

/* Article Card */
.article-card {
  display: block;
  text-decoration: none;
  color: inherit;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.article-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.15);
}

.article-image {
  width: 100%;
  height: 220px;
  overflow: hidden;
}

.article-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.article-card:hover .article-image img {
  transform: scale(1.08);
}

.article-image-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--blog-navy-light), var(--blog-navy));
}

.article-content {
  padding: 25px;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.date {
  color: var(--blog-text-muted);
  font-size: 0.85rem;
}

.article-title {
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1.3;
  margin-bottom: 12px;
  color: var(--blog-navy);
}

.article-excerpt {
  font-family: 'Spectral', Georgia, serif;
  font-size: 1rem;
  line-height: 1.6;
  color: var(--blog-text-muted);
  margin-bottom: 15px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-footer {
  border-top: 1px solid var(--blog-border);
  padding-top: 12px;
}

/* Loading and Empty States */
.loading-state,
.no-results {
  text-align: center;
  padding: 60px 20px;
}

.spinner {
  width: 50px;
  height: 50px;
  margin: 0 auto 20px;
  border: 4px solid var(--blog-border);
  border-top-color: var(--blog-navy);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.no-results p {
  font-family: 'Spectral', Georgia, serif;
  font-size: 1.2rem;
  color: var(--blog-text-muted);
  font-style: italic;
}

/* Infinite Scroll Trigger */
.load-more-trigger {
  height: 20px;
  margin-top: 40px;
}
</style>
