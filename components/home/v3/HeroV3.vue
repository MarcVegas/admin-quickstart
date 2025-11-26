<script setup lang="ts">
/**
 * Hero V3 Component - Modern Excellence Design
 *
 * Features:
 * - Modern serif typography (Newsreader)
 * - Navy gradient background
 * - Staggered animations
 * - Performance optimized with lazy loading
 * - Same PageBlock CMS integration as V2
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getSimpleBlockContent, isBlockVisible } = usePageBlocks()

// Fetch hero block content
const heroContent = computed(() => getSimpleBlockContent('hero'))
const showHero = computed(() => isBlockVisible('hero'))

// Default fallback content
const defaultTitle = "Your child's bright future starts here - Be a Paulinian Today!"
const defaultDescription = "Pre-registration for S.Y. 2026-2027 is NOW OPEN!"
const defaultImage = "https://placehold.co/600x400"
</script>

<template>
    <section v-if="showHero" id="hero" class="hero-v3">
        <!-- Background Gradient Overlay -->
        <div class="hero-background"></div>

        <div class="container position-relative">
            <div class="row align-items-center min-vh-90">
                <!-- Content Column -->
                <div class="col-lg-6 col-md-12" data-aos="fade-up" data-aos-delay="100">
                    <div class="hero-content-v3">
                        <!-- School Logo -->
                        <!-- <div class="logo-badge" data-aos="fade-down" data-aos-delay="200">
                            <picture>
                                <source srcset="/img/spsormoc-logo.png" type="image/png">
                                <img
                                    src="/img/spsormoc-logo.png"
                                    alt="Saint Paul's School Logo"
                                    class="hero-logo"
                                    width="auto"
                                    height="80"
                                />
                            </picture>
                        </div> -->

                        <!-- Main Headline -->
                        <h1 class="hero-title" data-aos="fade-up" data-aos-delay="300">
                            {{ heroContent?.title || defaultTitle }}
                        </h1>

                        <!-- Description -->
                        <div
                            v-if="heroContent?.description && heroContent.description.includes('<')"
                            class="hero-description"
                            data-aos="fade-up"
                            data-aos-delay="400"
                            v-html="heroContent.description"
                        ></div>
                        <p v-else class="hero-description" data-aos="fade-up" data-aos-delay="400">
                            {{ heroContent?.description || defaultDescription }}
                        </p>

                        <!-- CTA Buttons -->
                        <div class="hero-buttons" data-aos="fade-up" data-aos-delay="500">
                            <a href="/#about" class="btn-primary-v3">
                                Discover More
                                <i class="bi bi-arrow-right ms-2"></i>
                            </a>
                            <a
                                href="https://www.youtube.com/watch?v=RKypEDdCwhA"
                                class="btn-video-v3 glightbox"
                            >
                                <span class="play-icon">
                                    <i class="bi bi-play-fill"></i>
                                </span>
                                <span class="video-text">Watch Our Story</span>
                            </a>
                        </div>

                        <!-- Achievement Badges -->
                        <div class="achievement-badges" data-aos="fade-up" data-aos-delay="600">
                            <div class="badge-item">
                                <i class="bi bi-trophy-fill"></i>
                                <span>Award Winning</span>
                            </div>
                            <div class="badge-item">
                                <i class="bi bi-patch-check-fill"></i>
                                <span>PEAC Certified</span>
                            </div>
                            <div class="badge-item">
                                <i class="bi bi-graph-up-arrow"></i>
                                <span>Growing Community</span>
                            </div>
                            <div class="badge-item">
                                <i class="bi bi-award-fill"></i>
                                <span>Academic Excellence</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Image Column -->
                <div class="col-lg-6 col-md-12" data-aos="fade-left" data-aos-delay="300">
                    <div class="hero-image-wrapper">
                        <div class="image-decoration"></div>
                        <img
                            :src="heroContent?.image || defaultImage"
                            alt="Saint Paul's School"
                            class="hero-image"
                            loading="eager"
                        >
                    </div>
                </div>
            </div>
        </div>

        <!-- Decorative Elements -->
        <div class="hero-decoration-1"></div>
        <div class="hero-decoration-2"></div>
    </section>
</template>

<style scoped>
/* Hero V3 Styles */
.hero-v3 {
    position: relative;
    min-height: 90vh;
    display: flex;
    align-items: center;
    overflow: hidden;
    padding: 120px 0 80px;
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 50%, #0056A3 100%);
}

.hero-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: radial-gradient(circle at 20% 50%, rgba(30, 144, 255, 0.1) 0%, transparent 50%),
                      radial-gradient(circle at 80% 80%, rgba(30, 144, 255, 0.15) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
}

.min-vh-90 {
    min-height: 90vh;
}

/* Content Styling */
.hero-content-v3 {
    position: relative;
    z-index: 2;
}

.logo-badge {
    margin-bottom: 2rem;
    animation: float 6s ease-in-out infinite;
}

.hero-logo {
    height: 80px;
    width: auto;
    filter: brightness(0) invert(1);
    opacity: 0.95;
}

@keyframes float {
    0%, 100% {
        transform: translateY(0px);
    }
    50% {
        transform: translateY(-10px);
    }
}

/* Typography */
.hero-title {
    font-family: 'Newsreader', serif;
    font-size: clamp(2.5rem, 5vw, 4rem);
    font-weight: 700;
    line-height: 1.15;
    color: #FFFFFF;
    margin-bottom: 1.5rem;
    letter-spacing: -0.02em;
}

.hero-description {
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(1.1rem, 2vw, 1.35rem);
    font-weight: 400;
    line-height: 1.7;
    color: rgba(255, 255, 255, 0.9);
    margin-bottom: 2.5rem;
    max-width: 600px;
}

/* Buttons */
.hero-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin-bottom: 3rem;
}

.btn-primary-v3 {
    display: inline-flex;
    align-items: center;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 600;
    font-size: 1.1rem;
    color: #001F3F;
    background: #FFFFFF;
    padding: 1rem 2.5rem;
    border-radius: 50px;
    text-decoration: none;
    transition: all 0.4s ease;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
    position: relative;
    overflow: hidden;
}

.btn-primary-v3::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #F0F4F8 0%, #E9ECEF 100%);
    transition: left 0.4s ease;
    z-index: -1;
}

.btn-primary-v3:hover {
    color: #001F3F;
    transform: translateY(-3px);
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.4);
}

.btn-primary-v3:hover::before {
    left: 0;
}

.btn-video-v3 {
    display: inline-flex;
    align-items: center;
    gap: 1rem;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 500;
    font-size: 1rem;
    color: #FFFFFF;
    text-decoration: none;
    transition: all 0.3s ease;
}

.play-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 50px;
    height: 50px;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.3);
    transition: all 0.3s ease;
}

.play-icon i {
    font-size: 1.5rem;
    margin-left: 3px;
}

.btn-video-v3:hover .play-icon {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.1);
}

.btn-video-v3:hover {
    color: #FFFFFF;
}

/* Achievement Badges */
.achievement-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
}

.badge-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1.5rem;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border-radius: 50px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.9rem;
    font-weight: 500;
    color: #FFFFFF;
    transition: all 0.3s ease;
}

.badge-item i {
    font-size: 1.2rem;
    color: #1E90FF;
}

.badge-item:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
}

/* Hero Image */
.hero-image-wrapper {
    position: relative;
    z-index: 1;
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

.hero-image {
    width: 100%;
    height: auto;
    border-radius: 20px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
    transition: transform 0.5s ease;
}

.hero-image:hover {
    transform: scale(1.02);
}

/* Decorative Elements */
.hero-decoration-1,
.hero-decoration-2 {
    position: absolute;
    border-radius: 50%;
    opacity: 0.03;
    pointer-events: none;
}

.hero-decoration-1 {
    width: 600px;
    height: 600px;
    background: #FFFFFF;
    top: -200px;
    left: -200px;
}

.hero-decoration-2 {
    width: 400px;
    height: 400px;
    background: #1E90FF;
    bottom: -100px;
    right: -100px;
}

/* Responsive Design */
@media (max-width: 991px) {
    .hero-v3 {
        padding: 100px 0 60px;
        min-height: auto;
    }

    .min-vh-90 {
        min-height: auto;
    }

    .hero-title {
        font-size: clamp(2rem, 5vw, 3rem);
        margin-bottom: 1rem;
    }

    .hero-description {
        font-size: 1.1rem;
        margin-bottom: 2rem;
    }

    .hero-buttons {
        flex-direction: column;
        gap: 1rem;
        margin-bottom: 2rem;
    }

    .btn-primary-v3 {
        width: 100%;
        justify-content: center;
    }

    .achievement-badges {
        gap: 1rem;
    }

    .badge-item {
        font-size: 0.85rem;
        padding: 0.65rem 1.2rem;
    }

    .hero-image-wrapper {
        margin-top: 3rem;
    }
}

@media (max-width: 575px) {
    .hero-logo {
        height: 60px;
    }

    .achievement-badges {
        gap: 0.75rem;
    }

    .badge-item {
        font-size: 0.8rem;
        padding: 0.6rem 1rem;
    }

    .badge-item i {
        font-size: 1rem;
    }
}
</style>
