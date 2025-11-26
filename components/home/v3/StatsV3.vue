<script setup lang="ts">
/**
 * Stats V3 Component - Modern Excellence Design
 *
 * Features:
 * - Navy background with subtle pattern
 * - Huge numbers in Space Grotesk 900
 * - Gradient text effect on numbers
 * - PureCounter animation preserved
 * - Same PageBlock 'stats' integration as V2
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getBlockContent, isBlockVisible } = usePageBlocks()

// Fetch stats items
const statsItems = computed(() => getBlockContent('stats'))
const showStats = computed(() => isBlockVisible('stats'))

// Default fallback stats
const defaultStats = [
  { value: 850, label: 'Students', order: 1 },
  { value: 60, label: 'Faculty and Staff', order: 2 },
  { value: 43, label: 'Years of Excellence', order: 3 },
  { value: 2, label: 'Campus', order: 4 }
]

// Computed stats - uses CMS data if available, otherwise defaults
const displayStats = computed(() => {
  if (statsItems.value && statsItems.value.length > 0) {
    return statsItems.value.map(item => ({
      value: parseInt(item.description!) || 0,
      label: item.title || '',
      order: item.order
    }))
  }
  return defaultStats
})
</script>

<template>
    <!-- Stats V3 Section -->
    <section v-if="showStats" id="stats" class="stats-v3 section">
        <div class="container" data-aos="fade-up" data-aos-delay="100">
            <!-- Section Header -->
            <div class="section-header" data-aos="fade-up">
                <span class="meta-label">BY THE NUMBERS</span>
                <h2 class="section-title">Our Impact in Numbers</h2>
            </div>

            <!-- Stats Grid -->
            <div class="stats-grid">
                <div
                    v-for="(stat, index) in displayStats"
                    :key="index"
                    class="stat-item"
                    data-aos="fade-up"
                    :data-aos-delay="(index + 1) * 100"
                >
                    <div class="stat-content">
                        <span
                            class="stat-number purecounter"
                            data-purecounter-start="0"
                            :data-purecounter-end="stat.value"
                            data-purecounter-duration="2"
                        >{{ stat.value }}</span>
                        <p class="stat-label">{{ stat.label }}</p>
                    </div>
                    <div class="stat-decoration"></div>
                </div>
            </div>
        </div>

        <!-- Background Pattern -->
        <div class="section-background"></div>
        <div class="pattern-overlay"></div>
    </section>
</template>

<style scoped>
/* Stats V3 Styles */
.stats-v3 {
    position: relative;
    padding: 5rem 0;
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 50%, #001F3F 100%);
    overflow: hidden;
}

.section-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image:
        radial-gradient(circle at 20% 50%, rgba(30, 144, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 80% 50%, rgba(0, 191, 255, 0.08) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
}

.pattern-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image:
        repeating-linear-gradient(
            45deg,
            transparent,
            transparent 50px,
            rgba(255, 255, 255, 0.02) 50px,
            rgba(255, 255, 255, 0.02) 100px
        );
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
    background: rgba(30, 144, 255, 0.15);
    border-radius: 50px;
}

.section-title {
    font-family: 'Newsreader', serif;
    font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 800;
    line-height: 1.2;
    color: #FFFFFF;
    margin: 0;
}

/* Stats Grid */
.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 3rem;
}

/* Stat Item */
.stat-item {
    position: relative;
    text-align: center;
    padding: 2.5rem 1.5rem;
    background: rgba(255, 255, 255, 0.03);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    transition: all 0.4s ease;
    overflow: hidden;
}

.stat-item::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, rgba(30, 144, 255, 0.1) 0%, rgba(0, 191, 255, 0.05) 100%);
    opacity: 0;
    transition: opacity 0.4s ease;
}

.stat-item:hover {
    transform: translateY(-10px);
    background: rgba(255, 255, 255, 0.05);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.stat-item:hover::before {
    opacity: 1;
}

.stat-content {
    position: relative;
    z-index: 1;
}

/* Stat Number */
.stat-number {
    display: block;
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(3rem, 6vw, 5rem);
    font-weight: 900;
    line-height: 1;
    background: linear-gradient(135deg, #FFFFFF 0%, #1E90FF 50%, #00BFFF 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 1rem;
    text-shadow: 0 0 40px rgba(30, 144, 255, 0.3);
}

/* Stat Label */
.stat-label {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.1rem;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.9);
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 1px;
}

/* Stat Decoration */
.stat-decoration {
    position: absolute;
    bottom: -30px;
    right: -30px;
    width: 100px;
    height: 100px;
    background: radial-gradient(circle, rgba(30, 144, 255, 0.2) 0%, transparent 70%);
    border-radius: 50%;
    pointer-events: none;
}

/* Responsive Design */
@media (max-width: 991px) {
    .stats-v3 {
        padding: 4rem 0;
    }

    .stats-grid {
        gap: 2rem;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    }

    .stat-item {
        padding: 2rem 1rem;
    }
}

@media (max-width: 575px) {
    .stats-v3 {
        padding: 3rem 0;
    }

    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 1.5rem;
    }

    .stat-number {
        font-size: 2.5rem;
    }

    .stat-label {
        font-size: 0.9rem;
    }
}
</style>
