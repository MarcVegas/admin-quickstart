<script setup lang="ts">
/**
 * Testimonials V3 Component - Modern Excellence Design
 *
 * Features:
 * - Soft gradient background
 * - Large serif quotes
 * - Circular avatar images with gradient borders
 * - Same PageBlock 'testimonials' integration as V2
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getBlockContent, isBlockVisible } = usePageBlocks()

// Fetch testimonial items
const testimonialItems = computed(() => getBlockContent('testimonials'))
const showTestimonials = computed(() => isBlockVisible('testimonials'))

// Default fallback items (if no items in CMS)
const defaultTestimonials = [
  {
    id: 1,
    title: 'Alumni 1',
    description: 'Saint Paul\'s School shaped me into who I am today. The education I received was exceptional, and the values instilled in me continue to guide my life.',
    image: '/img/testimonials/testimonials-1.jpg',
    icon: 'Business Owner'
  },
  {
    id: 2,
    title: 'Alumni 2',
    description: 'The teachers at Saint Paul\'s went above and beyond to ensure every student succeeded. I am grateful for the strong foundation they provided.',
    image: '/img/testimonials/testimonials-2.jpg',
    icon: 'Designer'
  },
  {
    id: 3,
    title: 'Alumni 3',
    description: 'My years at Saint Paul\'s were transformative. The school fostered not just academic excellence, but also character development and leadership skills.',
    image: '/img/testimonials/testimonials-3.jpg',
    icon: 'Engineer'
  }
]

// Use CMS items if available, otherwise use defaults
const displayItems = computed(() => {
  return testimonialItems.value.length > 0 ? testimonialItems.value : defaultTestimonials
})
</script>

<template>
    <!-- Testimonials V3 Section -->
    <section v-if="showTestimonials && displayItems.length > 0" id="testimonials" class="testimonials-v3 section">
        <div class="container">
            <!-- Section Header -->
            <div class="section-header" data-aos="fade-up">
                <span class="meta-label">TESTIMONIALS</span>
                <h2 class="section-title">What Our Alumni Say</h2>
                <p class="section-description">
                    Hear from those who have walked the halls of Saint Paul's School
                </p>
            </div>

            <!-- Testimonials Grid -->
            <div class="testimonials-grid">
                <div
                    v-for="(item, index) in displayItems"
                    :key="item.id"
                    class="testimonial-card"
                    data-aos="fade-up"
                    :data-aos-delay="(index + 1) * 100"
                >
                    <!-- Quote Icon -->
                    <div class="quote-icon">
                        <i class="bi bi-quote"></i>
                    </div>

                    <!-- Testimonial Content -->
                    <div class="testimonial-content">
                        <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                        <p v-if="item.description && item.description.includes('<')" v-html="item.description"></p>
                        <p v-else class="testimonial-text">{{ item.description }}</p>
                    </div>

                    <!-- Author Info -->
                    <div class="author-info">
                        <div class="avatar-wrapper">
                            <div class="avatar-gradient"></div>
                            <img
                                :src="item.image || '/img/testimonials/testimonials-1.jpg'"
                                :alt="item.title"
                                class="author-avatar"
                                loading="lazy"
                            >
                        </div>
                        <div class="author-details">
                            <h4 class="author-name">{{ item.title }}</h4>
                            <p class="author-role">{{ item.icon || 'Alumni' }}</p>
                        </div>
                    </div>

                    <!-- Star Rating -->
                    <div class="star-rating">
                        <i class="bi bi-star-fill"></i>
                        <i class="bi bi-star-fill"></i>
                        <i class="bi bi-star-fill"></i>
                        <i class="bi bi-star-fill"></i>
                        <i class="bi bi-star-fill"></i>
                    </div>
                </div>
            </div>
        </div>

        <!-- Background Gradient -->
        <div class="section-background"></div>
    </section>
</template>

<style scoped>
/* Testimonials V3 Styles */
.testimonials-v3 {
    position: relative;
    padding: 5rem 0;
    background: linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%);
    overflow: hidden;
}

.section-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image:
        radial-gradient(circle at 10% 20%, rgba(30, 144, 255, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 90% 80%, rgba(0, 86, 163, 0.05) 0%, transparent 50%);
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

/* Testimonials Grid */
.testimonials-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
    gap: 2.5rem;
}

/* Testimonial Card */
.testimonial-card {
    position: relative;
    background: #FFFFFF;
    border-radius: 20px;
    padding: 2.5rem;
    box-shadow: 0 10px 40px rgba(0, 31, 63, 0.08);
    transition: all 0.4s ease;
}

.testimonial-card:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 60px rgba(0, 31, 63, 0.12);
}

/* Quote Icon */
.quote-icon {
    position: absolute;
    top: -20px;
    left: 30px;
    width: 60px;
    height: 60px;
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 25px rgba(30, 144, 255, 0.3);
}

.quote-icon i {
    font-size: 2rem;
    color: #FFFFFF;
}

/* Testimonial Content */
.testimonial-content {
    margin: 2rem 0 1.5rem 0;
}

.testimonial-text {
    font-family: 'Newsreader', serif;
    font-size: 1.15rem;
    font-weight: 400;
    font-style: italic;
    line-height: 1.8;
    color: #001F3F;
    margin: 0;
}

/* Author Info */
.author-info {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    margin-bottom: 1.5rem;
}

.avatar-wrapper {
    position: relative;
    flex-shrink: 0;
}

.avatar-gradient {
    position: absolute;
    top: -5px;
    left: -5px;
    width: calc(100% + 10px);
    height: calc(100% + 10px);
    background: linear-gradient(135deg, #1E90FF 0%, #00BFFF 100%);
    border-radius: 50%;
    z-index: 0;
}

.author-avatar {
    position: relative;
    width: 70px;
    height: 70px;
    border-radius: 50%;
    border: 4px solid #FFFFFF;
    object-fit: cover;
    z-index: 1;
}

.author-details {
    flex: 1;
}

.author-name {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.15rem;
    font-weight: 700;
    color: #001F3F;
    margin-bottom: 0.25rem;
}

.author-role {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.95rem;
    font-weight: 500;
    color: #6C757D;
    margin: 0;
}

/* Star Rating */
.star-rating {
    display: flex;
    gap: 0.35rem;
}

.star-rating i {
    font-size: 1rem;
    color: #FFD700;
}

/* Responsive Design */
@media (max-width: 991px) {
    .testimonials-v3 {
        padding: 4rem 0;
    }

    .testimonials-grid {
        gap: 2rem;
    }
}

@media (max-width: 575px) {
    .testimonials-v3 {
        padding: 3rem 0;
    }

    .testimonials-grid {
        grid-template-columns: 1fr;
    }

    .testimonial-card {
        padding: 2rem 1.5rem;
    }

    .testimonial-text {
        font-size: 1.05rem;
    }

    .author-avatar {
        width: 60px;
        height: 60px;
    }
}
</style>
