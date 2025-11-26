<script setup lang="ts">
/**
 * Hero Component - PageBlock Integrated Version
 *
 * This is an example of how to integrate PageBlock data into components.
 * To use this version, replace <Hero/> with <HeroV2/> in pages/index.vue
 *
 * Features:
 * - Fetches content from PageBlock CMS
 * - Supports dynamic visibility
 * - Falls back to default content if block not found
 * - Maintains all existing styles and functionality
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
    <!-- Hero Section -->
    <section v-if="showHero" id="hero" class="hero section">

        <div class="container" data-aos="fade-up" data-aos-delay="100">

            <div class="row align-items-center">
                <div class="col-lg-6">
                    <div class="hero-content" data-aos="fade-up" data-aos-delay="200">
                        <!-- <div class="company-badge mb-4">
                            <i class="bi bi-mortarboard-fill me-2"></i>
                            Enrollment is ongoing!
                        </div> -->

                        <h1 class="mb-4">
                            {{ heroContent?.title || defaultTitle }}
                        </h1>

                        <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                        <div
                            v-if="heroContent?.description && heroContent.description.includes('<')"
                            class="mb-4 mb-md-5"
                            v-html="heroContent.description"
                        ></div>
                        <p v-else class="mb-4 mb-md-5">
                            {{ heroContent?.description || defaultDescription }}
                        </p>

                        <div class="hero-buttons">
                            <a href="#about" class="btn btn-primary me-0 me-sm-2 mx-1">Know more</a>
                            <a href="https://www.youtube.com/watch?v=RKypEDdCwhA"
                                class="btn btn-link mt-2 mt-sm-0 glightbox">
                                <i class="bi bi-play-circle me-1"></i>
                                Watch our Founding Anniversary
                            </a>
                        </div>
                    </div>
                </div>

                <div class="col-lg-6">
                    <div class="hero-image" data-aos="zoom-out" data-aos-delay="300">
                        <img
                            :src="heroContent?.image || defaultImage"
                            alt="Saint Paul's School"
                            class="img-fluid"
                        >
                    </div>
                </div>
            </div>

            <div class="row stats-row gy-4 mt-5" data-aos="fade-up" data-aos-delay="500">
                <div class="col-lg-3 col-md-6">
                    <div class="stat-item">
                        <div class="stat-icon">
                            <i class="bi bi-trophy"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Award Winning</h4>
                        </div>
                    </div>
                </div>
                <div class="col-lg-3 col-md-6">
                    <div class="stat-item">
                        <div class="stat-icon">
                            <i class="bi bi-patch-check"></i>
                        </div>
                        <div class="stat-content">
                            <h4>PEAC Certified</h4>
                        </div>
                    </div>
                </div>
                <div class="col-lg-3 col-md-6">
                    <div class="stat-item">
                        <div class="stat-icon">
                            <i class="bi bi-graph-up"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Growing Community</h4>
                        </div>
                    </div>
                </div>
                <div class="col-lg-3 col-md-6">
                    <div class="stat-item">
                        <div class="stat-icon">
                            <i class="bi bi-award"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Academic Excellence</h4>
                        </div>
                    </div>
                </div>
            </div>

        </div>

    </section><!-- /Hero Section -->
</template>
