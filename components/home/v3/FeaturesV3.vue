<script setup lang="ts">
/**
 * Features V3 Component - Modern Excellence Design
 *
 * Features:
 * - Navy background with elegant tab navigation
 * - Modern serif headings in white
 * - Underline style tab indicators
 * - Same PageBlock 'features' integration as V2
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getBlockContent, isBlockVisible, getBlockBySlug } = usePageBlocks()

// Fetch features block
const featuresBlock = computed(() => getBlockBySlug('features'))
const featureItems = computed(() => getBlockContent('features'))
const showFeatures = computed(() => isBlockVisible('features'))

// Default fallback items (if no items in CMS)
const defaultFeatures = [
  {
    id: 1,
    title: 'Junior High School',
    description: 'Saint Paul\'s provides holistic education from Grade 6 to Grade 10. Our High School program offers comprehensive academic support.',
    image: '/img/features-illustration-1.webp',
    order: 0
  },
  {
    id: 2,
    title: 'Grade School',
    description: 'Building strong foundations in academics and character development for elementary students.',
    image: '/img/features-illustration-2.webp',
    order: 1
  },
  {
    id: 3,
    title: 'Playgroup and Kinder',
    description: 'Early childhood education focusing on play-based learning and social development.',
    image: '/img/features-illustration-3.webp',
    order: 2
  }
]

// Use CMS items if available, otherwise use defaults
const displayItems = computed(() => {
  return featureItems.value.length > 0 ? featureItems.value : defaultFeatures
})

// Active tab state
const activeTab = ref(0)

// Check if tab is active
function isActiveTab(index: number): boolean {
  return activeTab.value === index
}

// Set active tab
function setActiveTab(index: number) {
  activeTab.value = index
}
</script>

<template>
    <!-- Features V3 Section -->
    <section v-if="showFeatures && displayItems.length > 0" id="features" class="features-v3 section">
        <div class="container">
            <!-- Section Title -->
            <div class="section-header" data-aos="fade-up">
                <span class="meta-label">EDUCATION EXCELLENCE</span>
                <h2 class="section-title">{{ featuresBlock?.title || 'Curricular Offerings' }}</h2>
                <p class="section-description">
                    {{ featuresBlock?.description || 'Saint Paul\'s School of Ormoc provides education from Playgroup to Junior High School' }}
                </p>
            </div>

            <!-- Tab Navigation -->
            <div class="tab-navigation" data-aos="fade-up" data-aos-delay="100">
                <div class="nav-tabs-wrapper">
                    <button
                        v-for="(item, index) in displayItems"
                        :key="item.id"
                        class="tab-button"
                        :class="{ active: isActiveTab(index) }"
                        @click="setActiveTab(index)"
                    >
                        {{ item.title }}
                    </button>
                </div>
            </div>

            <!-- Tab Content -->
            <div class="tab-content-wrapper" data-aos="fade-up" data-aos-delay="200">
                <div
                    v-for="(item, index) in displayItems"
                    :key="item.id"
                    class="tab-pane"
                    :class="{ active: isActiveTab(index) }"
                >
                    <div class="row align-items-center gy-4">
                        <div class="col-lg-6 order-2 order-lg-1">
                            <div class="content-wrapper">
                                <h3 class="content-title">{{ item.title }}</h3>
                                <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                                <div
                                    v-if="item.description && item.description.includes('<')"
                                    class="content-description"
                                    v-html="item.description"
                                ></div>
                                <p v-else-if="item.description" class="content-description">
                                    {{ item.description }}
                                </p>
                            </div>
                        </div>
                        <div class="col-lg-6 order-1 order-lg-2">
                            <div class="image-wrapper">
                                <div class="image-decoration"></div>
                                <img
                                    :src="item.image || '/img/features-illustration-1.webp'"
                                    alt=""
                                    class="feature-image"
                                    loading="lazy"
                                >
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Background Pattern -->
        <div class="section-background"></div>
    </section>
</template>

<style scoped>
/* Features V3 Styles */
.features-v3 {
    position: relative;
    padding: 5rem 0;
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 100%);
    overflow: hidden;
}

.section-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image:
        radial-gradient(circle at 20% 20%, rgba(30, 144, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 80% 80%, rgba(30, 144, 255, 0.08) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
}

.container {
    position: relative;
    z-index: 1;
}

/* Section Header */
.section-header {
    text-align: center;
    margin-bottom: 3rem;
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
    background: rgba(30, 144, 255, 0.15);
    border-radius: 50px;
}

.section-title {
    font-family: 'Newsreader', serif;
    font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 800;
    line-height: 1.2;
    color: #FFFFFF;
    margin-bottom: 1rem;
}

.section-description {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.15rem;
    font-weight: 400;
    line-height: 1.7;
    color: rgba(255, 255, 255, 0.85);
    max-width: 700px;
    margin: 0 auto;
}

/* Tab Navigation */
.tab-navigation {
    display: flex;
    justify-content: center;
    margin-bottom: 3rem;
}

.nav-tabs-wrapper {
    display: flex;
    gap: 2rem;
    flex-wrap: wrap;
    justify-content: center;
    border-bottom: 2px solid rgba(255, 255, 255, 0.1);
    padding-bottom: 0.5rem;
}

.tab-button {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.1rem;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.6);
    background: transparent;
    border: none;
    padding: 1rem 1.5rem;
    cursor: pointer;
    position: relative;
    transition: all 0.3s ease;
}

.tab-button::after {
    content: '';
    position: absolute;
    bottom: -0.5rem;
    left: 0;
    width: 0;
    height: 3px;
    background: linear-gradient(90deg, #1E90FF 0%, #00BFFF 100%);
    transition: width 0.3s ease;
}

.tab-button:hover {
    color: rgba(255, 255, 255, 0.9);
}

.tab-button.active {
    color: #FFFFFF;
}

.tab-button.active::after {
    width: 100%;
}

/* Tab Content */
.tab-content-wrapper {
    position: relative;
}

.tab-pane {
    display: none;
    animation: fadeIn 0.5s ease;
}

.tab-pane.active {
    display: block;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* Content Styling */
.content-wrapper {
    padding: 2rem 0;
}

.content-title {
    font-family: 'Newsreader', serif;
    font-size: clamp(1.75rem, 3vw, 2.5rem);
    font-weight: 800;
    color: #FFFFFF;
    margin-bottom: 1.5rem;
}

.content-description {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.1rem;
    font-weight: 400;
    line-height: 1.8;
    color: rgba(255, 255, 255, 0.85);
}

/* Image Styling */
.image-wrapper {
    position: relative;
}

.image-decoration {
    position: absolute;
    top: -20px;
    right: -20px;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, rgba(30, 144, 255, 0.2) 0%, transparent 100%);
    border-radius: 20px;
    z-index: -1;
}

.feature-image {
    width: 100%;
    height: auto;
    border-radius: 20px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}

/* Responsive Design */
@media (max-width: 991px) {
    .features-v3 {
        padding: 4rem 0;
    }

    .nav-tabs-wrapper {
        gap: 1rem;
    }

    .tab-button {
        font-size: 1rem;
        padding: 0.75rem 1rem;
    }

    .image-wrapper {
        margin-bottom: 2rem;
    }
}

@media (max-width: 575px) {
    .features-v3 {
        padding: 3rem 0;
    }

    .nav-tabs-wrapper {
        flex-direction: column;
        gap: 0.5rem;
        border-bottom: none;
    }

    .tab-button {
        text-align: left;
        padding: 1rem;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.05);
    }

    .tab-button.active {
        background: rgba(30, 144, 255, 0.2);
    }

    .tab-button::after {
        display: none;
    }
}
</style>
