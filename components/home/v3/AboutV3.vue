<script setup lang="ts">
/**
 * About V3 Component - Elegant About Section
 *
 * Features:
 * - Modern serif typography with gradient overlays
 * - Image with elegant border treatment
 * - Custom checkmarks with gradient accents
 * - Animated "43 Years" badge
 * - Same PageBlock CMS integration as V2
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
    <section v-if="showAbout" id="about" class="about-v3 section">
        <div class="container" data-aos="fade-up" data-aos-delay="100">
            <div class="row gy-5 align-items-center">
                <!-- Content Column -->
                <div class="col-xl-6 col-lg-6 order-2 order-lg-1" data-aos="fade-right" data-aos-delay="200">
                    <div class="about-content">
                        <span class="meta-label">{{ defaultMeta }}</span>
                        <h2 class="section-title">{{ aboutContent?.title || defaultTitle }}</h2>

                        <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                        <div
                            v-if="aboutContent?.description && aboutContent.description.includes('<')"
                            class="section-description"
                            v-html="aboutContent.description"
                        ></div>
                        <p v-else class="section-description">{{ aboutContent?.description || defaultDescription }}</p>

                        <!-- Feature List -->
                        <div class="feature-grid">
                            <div class="feature-item" data-aos="fade-up" data-aos-delay="300">
                                <div class="feature-icon">
                                    <i class="bi bi-check2-circle"></i>
                                </div>
                                <span>Well equipped and air-conditioned laboratory</span>
                            </div>
                            <div class="feature-item" data-aos="fade-up" data-aos-delay="350">
                                <div class="feature-icon">
                                    <i class="bi bi-check2-circle"></i>
                                </div>
                                <span>Cafeteria</span>
                            </div>
                            <div class="feature-item" data-aos="fade-up" data-aos-delay="400">
                                <div class="feature-icon">
                                    <i class="bi bi-check2-circle"></i>
                                </div>
                                <span>Expansive gymnasium</span>
                            </div>
                            <div class="feature-item" data-aos="fade-up" data-aos-delay="450">
                                <div class="feature-icon">
                                    <i class="bi bi-check2-circle"></i>
                                </div>
                                <span>24/7 CCTV monitoring</span>
                            </div>
                            <div class="feature-item" data-aos="fade-up" data-aos-delay="500">
                                <div class="feature-icon">
                                    <i class="bi bi-check2-circle"></i>
                                </div>
                                <span>Automated attendance monitoring</span>
                            </div>
                            <div class="feature-item" data-aos="fade-up" data-aos-delay="550">
                                <div class="feature-icon">
                                    <i class="bi bi-check2-circle"></i>
                                </div>
                                <span>AVR Room</span>
                            </div>
                        </div>

                        <!-- Contact Info -->
                        <div class="contact-cards" data-aos="fade-up" data-aos-delay="600">
                            <div class="contact-card">
                                <div class="contact-icon">
                                    <i class="bi bi-facebook"></i>
                                </div>
                                <div class="contact-info">
                                    <h4>Message us on Facebook</h4>
                                    <p>Official FB Page</p>
                                </div>
                            </div>
                            <div class="contact-card">
                                <div class="contact-icon">
                                    <i class="bi bi-telephone-fill"></i>
                                </div>
                                <div class="contact-info">
                                    <h4>Call us anytime</h4>
                                    <p>+123 456-789</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Image Column -->
                <div class="col-xl-6 col-lg-6 order-1 order-lg-2" data-aos="fade-left" data-aos-delay="300">
                    <div class="image-wrapper">
                        <div class="image-decoration"></div>
                        <img
                            :src="aboutContent?.image || defaultImage"
                            alt="Saint Paul's School"
                            class="main-image"
                            loading="lazy"
                        >
                        <div class="experience-badge" data-aos="zoom-in" data-aos-delay="500">
                            <h3>
                                <span class="purecounter" data-purecounter-start="0" data-purecounter-end="43" data-purecounter-duration="2">43</span>
                                <span class="years-label">Years</span>
                            </h3>
                            <p>Of Excellence</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Gradient Background Element -->
        <div class="section-background"></div>
    </section>
</template>

<style scoped>
/* About V3 Styles */
.about-v3 {
    position: relative;
    padding: 5rem 0;
    background: #FFFFFF;
    overflow: hidden;
}

.section-background {
    position: absolute;
    top: 0;
    right: 0;
    width: 60%;
    height: 100%;
    background: linear-gradient(135deg, transparent 0%, rgba(240, 244, 248, 0.5) 100%);
    border-radius: 50% 0 0 50%;
    pointer-events: none;
    z-index: 0;
}

.about-content {
    position: relative;
    z-index: 1;
}

/* Meta Label */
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

/* Typography */
.section-title {
    font-family: 'Newsreader', serif;
    font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 800;
    line-height: 1.2;
    color: #001F3F;
    margin-bottom: 1.5rem;
}

.section-description {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.1rem;
    font-weight: 400;
    line-height: 1.8;
    color: #003D7A;
    margin-bottom: 2.5rem;
}

/* Feature Grid */
.feature-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.25rem;
    margin-bottom: 2.5rem;
}

.feature-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: rgba(240, 244, 248, 0.5);
    border-radius: 12px;
    transition: all 0.3s ease;
}

.feature-item:hover {
    background: rgba(240, 244, 248, 0.8);
    transform: translateX(5px);
}

.feature-icon {
    flex-shrink: 0;
    width: 35px;
    height: 35px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
    border-radius: 50%;
}

.feature-icon i {
    font-size: 1.1rem;
    color: #FFFFFF;
}

.feature-item span {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.95rem;
    font-weight: 500;
    color: #001F3F;
}

/* Contact Cards */
.contact-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1.5rem;
}

.contact-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem;
    background: rgba(0, 31, 63, 0.03);
    border-radius: 12px;
    border-left: 4px solid #1E90FF;
    transition: all 0.3s ease;
}

.contact-card:hover {
    background: rgba(0, 31, 63, 0.05);
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(0, 31, 63, 0.1);
}

.contact-icon {
    flex-shrink: 0;
    width: 50px;
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
    border-radius: 50%;
}

.contact-icon i {
    font-size: 1.5rem;
    color: #FFFFFF;
}

.contact-info h4 {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    color: #001F3F;
    margin-bottom: 0.25rem;
}

.contact-info p {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.9rem;
    color: #6C757D;
    margin: 0;
}

/* Image Wrapper */
.image-wrapper {
    position: relative;
    z-index: 1;
}

.image-decoration {
    position: absolute;
    top: -30px;
    left: -30px;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, rgba(30, 144, 255, 0.1) 0%, rgba(0, 86, 163, 0.1) 100%);
    border-radius: 20px;
    z-index: -1;
}

.main-image {
    width: 100%;
    height: auto;
    border-radius: 20px;
    box-shadow: 0 20px 60px rgba(0, 31, 63, 0.15);
}

/* Experience Badge */
.experience-badge {
    position: absolute;
    bottom: -30px;
    right: -30px;
    width: 180px;
    height: 180px;
    background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    box-shadow: 0 15px 40px rgba(255, 165, 0, 0.4);
    border: 6px solid #FFFFFF;
    animation: pulse 3s ease-in-out infinite;
}

@keyframes pulse {
    0%, 100% {
        box-shadow: 0 15px 40px rgba(255, 165, 0, 0.4);
    }
    50% {
        box-shadow: 0 20px 50px rgba(255, 165, 0, 0.6);
    }
}

.experience-badge h3 {
    font-family: 'Newsreader', serif;
    font-size: 3rem;
    font-weight: 900;
    color: #001F3F;
    margin: 0;
    line-height: 1;
}

.years-label {
    font-size: 1.2rem;
    font-weight: 700;
    display: block;
    margin-top: 0.25rem;
}

.experience-badge p {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    color: #003D7A;
    margin: 0.5rem 0 0 0;
    text-align: center;
}

/* Responsive Design */
@media (max-width: 1199px) {
    .experience-badge {
        width: 150px;
        height: 150px;
        bottom: -20px;
        right: -20px;
    }

    .experience-badge h3 {
        font-size: 2.5rem;
    }

    .years-label {
        font-size: 1rem;
    }

    .experience-badge p {
        font-size: 0.9rem;
    }
}

@media (max-width: 991px) {
    .about-v3 {
        padding: 4rem 0;
    }

    .image-wrapper {
        margin-bottom: 3rem;
    }

    .feature-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 575px) {
    .about-v3 {
        padding: 3rem 0;
    }

    .experience-badge {
        width: 120px;
        height: 120px;
        bottom: -15px;
        right: -15px;
    }

    .experience-badge h3 {
        font-size: 2rem;
    }

    .years-label {
        font-size: 0.9rem;
    }

    .contact-cards {
        grid-template-columns: 1fr;
    }
}
</style>
