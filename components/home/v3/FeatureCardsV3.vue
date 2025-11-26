<script setup lang="ts">
/**
 * Feature Cards V3 Component - Modern Excellence Design
 *
 * Features:
 * - White background with gradient card backgrounds
 * - Enlarged Lucide icons with gradient fills
 * - Modern card design with hover effects
 * - Same PageBlock 'feature-cards' integration as V2
 */

import { usePageBlocks } from '@/composables/usePageBlocks'
import * as LucideIcons from 'lucide-vue-next'

const { getBlockContent, isBlockVisible } = usePageBlocks()

// Fetch feature card items
const featureItems = computed(() => getBlockContent('feature-cards'))
const showFeatureCards = computed(() => isBlockVisible('feature-cards'))

// Helper to get icon component
function getIconComponent(iconName: string | null | undefined) {
  if (!iconName) return LucideIcons.Award
  const icon = (LucideIcons as any)[iconName]
  return icon || LucideIcons.Award
}

// Gradient color schemes for cards
const gradientSchemes = [
  { from: '#667eea', to: '#764ba2' }, // Purple
  { from: '#f093fb', to: '#f5576c' }, // Pink
  { from: '#4facfe', to: '#00f2fe' }, // Blue
  { from: '#43e97b', to: '#38f9d7' }, // Green
  { from: '#fa709a', to: '#fee140' }, // Sunset
  { from: '#30cfd0', to: '#330867' }, // Ocean
]

// Get gradient for card
function getCardGradient(index: number): string {
  const scheme = gradientSchemes[index % gradientSchemes.length]
  return `linear-gradient(135deg, ${scheme.from} 0%, ${scheme.to} 100%)`
}
</script>

<template>
    <!-- Feature Cards V3 Section -->
    <section v-if="showFeatureCards && featureItems.length > 0" id="feature-cards" class="feature-cards-v3 section">
        <div class="container">
            <!-- Section Header -->
            <div class="section-header" data-aos="fade-up">
                <span class="meta-label">WHY CHOOSE US</span>
                <h2 class="section-title">Exceptional Learning Environment</h2>
                <p class="section-description">
                    Discover what makes Saint Paul's School a premier choice for education
                </p>
            </div>

            <!-- Cards Grid -->
            <div class="cards-grid">
                <div
                    v-for="(item, index) in featureItems"
                    :key="item.id"
                    class="feature-card"
                    data-aos="fade-up"
                    :data-aos-delay="(index + 1) * 100"
                >
                    <div
                        class="card-gradient"
                        :style="{ background: getCardGradient(index) }"
                    ></div>
                    <div class="card-content">
                        <div class="icon-wrapper">
                            <component :is="getIconComponent(item.icon)" :size="48" stroke-width="2" />
                        </div>
                        <h3 class="card-title">{{ item.title }}</h3>
                        <p class="card-description">{{ item.description }}</p>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
/* Feature Cards V3 Styles */
.feature-cards-v3 {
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

/* Cards Grid */
.cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 2rem;
}

/* Feature Card */
.feature-card {
    position: relative;
    background: #FFFFFF;
    border-radius: 20px;
    padding: 2.5rem 2rem;
    box-shadow: 0 10px 40px rgba(0, 31, 63, 0.08);
    overflow: hidden;
    transition: all 0.4s ease;
    cursor: pointer;
}

.card-gradient {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 0.4s ease;
    z-index: 0;
}

.feature-card:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 60px rgba(0, 31, 63, 0.15);
}

.feature-card:hover .card-gradient {
    opacity: 1;
}

.feature-card:hover .card-content {
    position: relative;
    z-index: 1;
}

.feature-card:hover .icon-wrapper {
    background: rgba(255, 255, 255, 0.95);
    transform: scale(1.1) rotate(5deg);
}

.feature-card:hover .icon-wrapper :deep(svg) {
    color: #001F3F;
}

.feature-card:hover .card-title,
.feature-card:hover .card-description {
    color: #FFFFFF;
}

/* Card Content */
.card-content {
    position: relative;
    z-index: 1;
}

/* Icon Wrapper */
.icon-wrapper {
    width: 80px;
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, rgba(30, 144, 255, 0.1) 0%, rgba(0, 86, 163, 0.1) 100%);
    border-radius: 20px;
    margin-bottom: 1.5rem;
    transition: all 0.4s ease;
}

.icon-wrapper :deep(svg) {
    color: #1E90FF;
    transition: all 0.4s ease;
}

/* Card Typography */
.card-title {
    font-family: 'Newsreader', serif;
    font-size: 1.5rem;
    font-weight: 700;
    color: #001F3F;
    margin-bottom: 1rem;
    transition: color 0.4s ease;
}

.card-description {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.7;
    color: #6C757D;
    transition: color 0.4s ease;
}

/* Responsive Design */
@media (max-width: 991px) {
    .feature-cards-v3 {
        padding: 4rem 0;
    }

    .cards-grid {
        gap: 1.5rem;
    }
}

@media (max-width: 575px) {
    .feature-cards-v3 {
        padding: 3rem 0;
    }

    .cards-grid {
        grid-template-columns: 1fr;
    }

    .feature-card {
        padding: 2rem 1.5rem;
    }
}
</style>
