<script setup lang="ts">
/**
 * Contact Component - PageBlock Integrated Version
 *
 * This is a MULTI_ITEM block component that fetches contact information items from CMS.
 *
 * Features:
 * - Fetches contact info items from PageBlock CMS
 * - Each item has: title (heading), description (details), and icon
 * - Contact form remains static (functional element)
 * - Falls back to default items if block is empty
 * - Maintains all existing styles and layout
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
  }
]

// Use CMS items if available, otherwise use defaults
const displayItems = computed(() => {
  return contactItems.value.length > 0 ? contactItems.value : defaultContactItems
})

// Map icon names to Bootstrap icon classes
function getBootstrapIcon(iconName: string | null | undefined): string {
  const iconMap: Record<string, string> = {
    'MapPin': 'bi-geo-alt',
    'Phone': 'bi-telephone',
    'Mail': 'bi-envelope',
    'MessageCircle': 'bi-chat-dots',
    'Clock': 'bi-clock',
    'Globe': 'bi-globe'
  }

  if (!iconName) return 'bi-info-circle'
  return iconMap[iconName] || 'bi-info-circle'
}
</script>

<template>
    <section v-if="showContact" id="contact" class="contact section light-background">

        <!-- Section Title -->
        <div class="container section-title" data-aos="fade-up">
            <h2>Contact</h2>
            <p>Get in touch with us for inquiries and information</p>
        </div><!-- End Section Title -->

        <div class="container" data-aos="fade-up" data-aos-delay="100">

            <div class="row g-4 g-lg-5">
                <div class="col-lg-5">
                    <div class="info-box" data-aos="fade-up" data-aos-delay="200">
                        <h3>Contact Info</h3>

                        <div
                            v-for="(item, index) in displayItems"
                            :key="item.id"
                            class="info-item"
                            data-aos="fade-up"
                            :data-aos-delay="(index + 3) * 100"
                        >
                            <div class="icon-box">
                                <i :class="getBootstrapIcon(item.icon)"></i>
                            </div>
                            <div class="content">
                                <h4>{{ item.title }}</h4>
                                <!-- Render as HTML if it contains HTML tags, otherwise split by newlines -->
                                <div v-if="item.description && item.description.includes('<')" v-html="item.description"></div>
                                <template v-else>
                                    <p v-for="(line, idx) in item.description?.split('\n') || []" :key="idx">
                                        {{ line }}
                                    </p>
                                </template>
                            </div>
                        </div>

                    </div>
                </div>

                <div class="col-lg-7">
                    <div class="contact-form" data-aos="fade-up" data-aos-delay="300">
                        <h3>Visit Us</h3>
                        <p>Saint Paul's School of Ormoc Foundation Inc. Main Campus is located at Apitong St., Brgy. Punta, Ormoc City, Leyte</p>

                    <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3916.3543386931765!2d124.59962707586276!3d11.012018854802333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3307f12df94d2913%3A0x789d706ec69b598e!2sSt.%20Paul&#39;s%20School%20of%20Ormoc%20Foundation%20Inc.!5e0!3m2!1sen!2sph!4v1763461465258!5m2!1sen!2sph" width="600" height="450" style="border:0;" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>

                    </div>
                </div>

            </div>

        </div>

    </section>
</template>
