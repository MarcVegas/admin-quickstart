<script setup lang="ts">
/**
 * Banner V3 Component - Elegant Announcement Banner
 *
 * Features:
 * - Slim, elegant design
 * - Gradient background with shimmer effect
 * - Modern typography
 * - CSS-only animations
 * - Same PageBlock CMS integration as V2
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getSimpleBlockContent, isBlockVisible } = usePageBlocks()

// Fetch banner block content
const bannerContent = computed(() => getSimpleBlockContent('banner-announcement'))
const showBanner = computed(() => isBlockVisible('banner-announcement'))

// Default fallback content
const defaultTitle = "Banner Announcement"
const defaultDescription = "Short description of an announcement here"
</script>

<template>
    <section v-if="showBanner" id="services" class="banner-v3">
        <div class="banner-background"></div>

        <div class="container" data-aos="fade-up" data-aos-delay="100">
            <div class="row justify-content-center align-items-center">
                <div class="col-lg-10 text-center">
                    <div class="banner-content">
                        <div class="banner-icon" data-aos="zoom-in" data-aos-delay="200">
                            <i class="bi bi-megaphone-fill"></i>
                        </div>

                        <h2 class="banner-title" data-aos="fade-up" data-aos-delay="300">
                            {{ bannerContent?.title || defaultTitle }}
                        </h2>

                        <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                        <div
                            v-if="bannerContent?.description && bannerContent.description.includes('<')"
                            class="banner-description"
                            data-aos="fade-up"
                            data-aos-delay="400"
                            v-html="bannerContent.description"
                        ></div>
                        <p v-else class="banner-description" data-aos="fade-up" data-aos-delay="400">
                            {{ bannerContent?.description || defaultDescription }}
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Decorative Elements -->
        <div class="banner-decoration-1"></div>
        <div class="banner-decoration-2"></div>
        <div class="banner-shimmer"></div>
    </section>
</template>

<style scoped>
/* Banner V3 Styles */
.banner-v3 {
    position: relative;
    padding: 4rem 0;
    background: linear-gradient(135deg, #F0F4F8 0%, #FFFFFF 50%, #F0F4F8 100%);
    overflow: hidden;
}

.banner-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: radial-gradient(circle at 50% 50%, rgba(0, 86, 163, 0.03) 0%, transparent 70%);
    pointer-events: none;
}

/* Banner Content */
.banner-content {
    position: relative;
    z-index: 2;
}

.banner-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 70px;
    height: 70px;
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 100%);
    border-radius: 50%;
    margin-bottom: 1.5rem;
    box-shadow: 0 8px 25px rgba(0, 31, 63, 0.2);
}

.banner-icon i {
    font-size: 2rem;
    color: #FFFFFF;
}

/* Typography */
.banner-title {
    font-family: 'Newsreader', serif;
    font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 800;
    line-height: 1.2;
    color: #001F3F;
    margin-bottom: 1rem;
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.banner-description {
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(1rem, 2vw, 1.25rem);
    font-weight: 400;
    line-height: 1.7;
    color: #003D7A;
    max-width: 800px;
    margin: 0 auto;
}

/* Decorative Elements */
.banner-decoration-1,
.banner-decoration-2 {
    position: absolute;
    border-radius: 50%;
    opacity: 0.05;
    pointer-events: none;
}

.banner-decoration-1 {
    width: 300px;
    height: 300px;
    background: linear-gradient(135deg, #001F3F 0%, #1E90FF 100%);
    top: -150px;
    left: -150px;
}

.banner-decoration-2 {
    width: 200px;
    height: 200px;
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
    bottom: -100px;
    right: -100px;
}

/* Shimmer Effect */
.banner-shimmer {
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
    animation: shimmer 8s ease-in-out infinite;
    pointer-events: none;
}

@keyframes shimmer {
    0% {
        left: -100%;
    }
    50% {
        left: 100%;
    }
    100% {
        left: 100%;
    }
}

/* Responsive Design */
@media (max-width: 991px) {
    .banner-v3 {
        padding: 3rem 0;
    }

    .banner-icon {
        width: 60px;
        height: 60px;
        margin-bottom: 1.25rem;
    }

    .banner-icon i {
        font-size: 1.75rem;
    }

    .banner-title {
        font-size: clamp(1.75rem, 4vw, 2.5rem);
    }

    .banner-description {
        font-size: 1.1rem;
    }
}

@media (max-width: 575px) {
    .banner-v3 {
        padding: 2.5rem 0;
    }

    .banner-icon {
        width: 50px;
        height: 50px;
    }

    .banner-icon i {
        font-size: 1.5rem;
    }
}
</style>
