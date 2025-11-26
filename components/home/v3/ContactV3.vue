<script setup lang="ts">
/**
 * Contact V3 Component - Modern Excellence Design
 *
 * Features:
 * - Split layout: Info cards (left) | Map (right)
 * - White cards with subtle shadows
 * - Bootstrap icons with gradient fills
 * - Google Map lazy loaded
 * - Same PageBlock 'contact' integration as V2
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getBlockContent, isBlockVisible } = usePageBlocks()

// Fetch contact items
const contactItems = computed(() => getBlockContent('contact'))
const showContact = computed(() => isBlockVisible('contact'))

// Default fallback items (if no items in CMS)
const defaultContactItems = [
  {
    id: 1,
    title: 'Our Location',
    description: 'Apitong St., Brgy Punta\nOrmoc City, Leyte 6541',
    icon: 'MapPin'
  },
  {
    id: 2,
    title: 'Phone Number',
    description: '0999-999-9999\n+1 6678 254445 41',
    icon: 'Phone'
  },
  {
    id: 3,
    title: 'Email Address',
    description: 'info@spsormoc.com\ncontact@spsormoc.com',
    icon: 'Mail'
  },
  {
    id: 4,
    title: 'Office Hours',
    description: 'Monday - Friday\n8:00 AM - 5:00 PM',
    icon: 'Clock'
  }
]

// Use CMS items if available, otherwise use defaults
const displayItems = computed(() => {
  return contactItems.value.length > 0 ? contactItems.value : defaultContactItems
})

// Map icon names to Bootstrap icon classes
function getBootstrapIcon(iconName: string | null | undefined): string {
  const iconMap: Record<string, string> = {
    'MapPin': 'bi-geo-alt-fill',
    'Phone': 'bi-telephone-fill',
    'Mail': 'bi-envelope-fill',
    'MessageCircle': 'bi-chat-dots-fill',
    'Clock': 'bi-clock-fill',
    'Globe': 'bi-globe'
  }

  if (!iconName) return 'bi-info-circle-fill'
  return iconMap[iconName] || 'bi-info-circle-fill'
}
</script>

<template>
    <section v-if="showContact" id="contact" class="contact-v3 section">
        <div class="container">
            <!-- Section Header -->
            <div class="section-header" data-aos="fade-up">
                <span class="meta-label">GET IN TOUCH</span>
                <h2 class="section-title">Contact Us</h2>
                <p class="section-description">
                    We'd love to hear from you. Reach out for inquiries, campus tours, or admissions information.
                </p>
            </div>

            <div class="row gy-4 align-items-stretch">
                <!-- Left Column - Contact Info Cards -->
                <div class="col-lg-5" data-aos="fade-right" data-aos-delay="100">
                    <div class="contact-cards">
                        <div
                            v-for="(item, index) in displayItems"
                            :key="item.id"
                            class="contact-card"
                            data-aos="fade-up"
                            :data-aos-delay="(index + 2) * 100"
                        >
                            <div class="card-icon">
                                <i :class="getBootstrapIcon(item.icon)"></i>
                            </div>
                            <div class="card-info">
                                <h4 class="card-title">{{ item.title }}</h4>
                                <!-- Render as HTML if it contains HTML tags, otherwise split by newlines -->
                                <div v-if="item.description && item.description.includes('<')" v-html="item.description"></div>
                                <template v-else>
                                    <p v-for="(line, idx) in item.description?.split('\n') || []" :key="idx" class="card-text">
                                        {{ line }}
                                    </p>
                                </template>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Right Column - Map -->
                <div class="col-lg-7" data-aos="fade-left" data-aos-delay="200">
                    <div class="map-wrapper">
                        <div class="map-header">
                            <h3>Visit Our Campus</h3>
                            <p>Saint Paul's School of Ormoc Foundation Inc. Main Campus</p>
                        </div>
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3916.3543386931765!2d124.59962707586276!3d11.012018854802333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3307f12df94d2913%3A0x789d706ec69b598e!2sSt.%20Paul&#39;s%20School%20of%20Ormoc%20Foundation%20Inc.!5e0!3m2!1sen!2sph!4v1763461465258!5m2!1sen!2sph"
                            title="Google Maps showing Saint Paul's School of Ormoc Foundation Inc. location"
                            class="map-iframe"
                            allowfullscreen
                            loading="lazy"
                            referrerpolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div>
                </div>
            </div>
        </div>

        <!-- Background Elements -->
        <div class="section-background"></div>
    </section>
</template>

<style scoped>
/* Contact V3 Styles */
.contact-v3 {
    position: relative;
    padding: 5rem 0;
    background: #FFFFFF;
    overflow: hidden;
}

.section-background {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 50%;
    background: linear-gradient(180deg, transparent 0%, rgba(240, 244, 248, 0.5) 100%);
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

/* Contact Cards */
.contact-cards {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    height: 100%;
}

.contact-card {
    display: flex;
    align-items: flex-start;
    gap: 1.5rem;
    padding: 2rem;
    background: #FFFFFF;
    border-radius: 15px;
    box-shadow: 0 5px 20px rgba(0, 31, 63, 0.08);
    transition: all 0.3s ease;
}

.contact-card:hover {
    transform: translateX(5px);
    box-shadow: 0 10px 40px rgba(0, 31, 63, 0.12);
}

/* Card Icon */
.card-icon {
    flex-shrink: 0;
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
    border-radius: 15px;
    box-shadow: 0 5px 20px rgba(30, 144, 255, 0.3);
}

.card-icon i {
    font-size: 1.75rem;
    color: #FFFFFF;
}

/* Card Info */
.card-info {
    flex: 1;
}

.card-title {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.15rem;
    font-weight: 700;
    color: #001F3F;
    margin-bottom: 0.5rem;
}

.card-text {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.6;
    color: #6C757D;
    margin: 0.25rem 0;
}

/* Map Wrapper */
.map-wrapper {
    height: 100%;
    background: #FFFFFF;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0, 31, 63, 0.1);
}

.map-header {
    padding: 2rem;
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 100%);
}

.map-header h3 {
    font-family: 'Newsreader', serif;
    font-size: 1.5rem;
    font-weight: 700;
    color: #FFFFFF;
    margin-bottom: 0.5rem;
}

.map-header p {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    color: rgba(255, 255, 255, 0.85);
    margin: 0;
}

.map-iframe {
    width: 100%;
    height: 450px;
    border: 0;
    display: block;
}

/* Responsive Design */
@media (max-width: 991px) {
    .contact-v3 {
        padding: 4rem 0;
    }

    .map-iframe {
        height: 400px;
    }

    .contact-cards {
        margin-bottom: 2rem;
    }
}

@media (max-width: 575px) {
    .contact-v3 {
        padding: 3rem 0;
    }

    .contact-card {
        padding: 1.5rem;
        flex-direction: column;
        text-align: center;
    }

    .card-icon {
        width: 50px;
        height: 50px;
        margin: 0 auto;
    }

    .card-icon i {
        font-size: 1.5rem;
    }

    .map-header {
        padding: 1.5rem;
    }

    .map-iframe {
        height: 350px;
    }
}
</style>
