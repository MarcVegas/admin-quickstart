<script setup lang="ts">
/**
 * About Section Component - PageBlock Integrated Version
 *
 * This is a SIMPLE block component that fetches about section content from CMS.
 *
 * Features:
 * - Fetches content from PageBlock CMS
 * - Supports dynamic title, description, and image
 * - Falls back to default content if block not found
 * - Maintains all existing styles and layout
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getSimpleBlockContent, isBlockVisible } = usePageBlocks()

// Fetch about block content
const aboutContent = computed(() => getSimpleBlockContent('about'))
const showAbout = computed(() => isBlockVisible('about'))

// Default fallback content
const defaultMeta = "MORE ABOUT US"
const defaultTitle = "Be part of our ever growing Paulinian Community"
const defaultDescription = "Saint Paul's cultivates young learners to be the best version of themselves. Continually providing academic and extracurricular support to our students in both local and international competitions. We boast the following"
const defaultImage = "/img/spsoutreach1.JPG"
</script>

<template>
    <!-- About Section -->
    <section v-if="showAbout" id="about" class="about section">

        <div class="container" data-aos="fade-up" data-aos-delay="100">

            <div class="row gy-4 align-items-center justify-content-between">

                <div class="col-xl-5" data-aos="fade-up" data-aos-delay="200">
                    <span class="about-meta">{{ defaultMeta }}</span>
                    <h2 class="about-title">{{ aboutContent?.title || defaultTitle }}</h2>
                    <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                    <div
                        v-if="aboutContent?.description && aboutContent.description.includes('<')"
                        class="about-description"
                        v-html="aboutContent.description"
                    ></div>
                    <p v-else class="about-description">{{ aboutContent?.description || defaultDescription }}</p>

                    <div class="row feature-list-wrapper">
                        <div class="col-md-6">
                            <ul class="feature-list">
                                <li><i class="bi bi-check-circle-fill"></i> Well equipped and air-conditioned laboratory</li>
                                <li><i class="bi bi-check-circle-fill"></i> Cafeteria</li>
                                <li><i class="bi bi-check-circle-fill"></i> Expansive gymnasium</li>
                            </ul>
                        </div>
                        <div class="col-md-6">
                            <ul class="feature-list">
                                <li><i class="bi bi-check-circle-fill"></i> 24/7 CCTV monitoring</li>
                                <li><i class="bi bi-check-circle-fill"></i> Automated attendance monitoring</li>
                                <li><i class="bi bi-check-circle-fill"></i> AVR Room</li>
                            </ul>
                        </div>
                    </div>

                    <div class="info-wrapper">
                        <div class="row gy-4">
                            <div class="col-lg-5">
                                <div class="profile d-flex align-items-center gap-3">
                                    <i class="bi bi-facebook"></i>
                                    <div>
                                        <h4 class="profile-name">Message us on Facebook</h4>
                                        <p class="profile-position">Official FB Page</p>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-7">
                                <div class="contact-info d-flex align-items-center gap-2">
                                    <i class="bi bi-telephone-fill"></i>
                                    <div>
                                        <p class="contact-label">Call us anytime</p>
                                        <p class="contact-number">+123 456-789</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-xl-6" data-aos="fade-up" data-aos-delay="300">
                    <div class="image-wrapper">
                        <div class="images position-relative" data-aos="zoom-out" data-aos-delay="400">
                            <img
                                :src="aboutContent?.image || defaultImage"
                                alt="Saint Paul's School"
                                class="img-fluid main-image rounded-4"
                            >
                            <!-- <img src="/img/Screenshot 2025-05-12 093711.png" alt="Team Discussion"
                                class="img-fluid small-image rounded-4"> -->
                        </div>
                        <div class="experience-badge floating">
                            <h3>43 <span>Years</span></h3>
                            <p>Of Excellence</p>
                        </div>
                    </div>
                </div>
            </div>

        </div>

    </section><!-- /About Section -->
</template>
