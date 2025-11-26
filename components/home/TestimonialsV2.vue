<script setup lang="ts">
/**
 * Testimonials Component - PageBlock Integrated Version
 *
 * This is a MULTI_ITEM block component that fetches testimonial items from CMS.
 *
 * Features:
 * - Fetches testimonial items from PageBlock CMS
 * - Each item has: title (name), description (quote), and optional image
 * - Supports dynamic visibility
 * - Falls back to default items if block is empty
 * - Maintains all existing styles and layout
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
    description: 'Proin iaculis purus consequat sem cure digni ssim donec porttitora entum suscipit rhoncus. Accusantium quam, ultricies eget id, aliquam eget nibh et. Maecen aliquam, risus at semper.',
    image: '/img/testimonials/testimonials-1.jpg',
    icon: 'Business Owner'
  },
  {
    id: 2,
    title: 'Alumni 2',
    description: 'Export tempor illum tamen malis malis eram quae irure esse labore quem cillum quid cillum eram malis quorum velit fore eram velit sunt aliqua noster fugiat irure amet legam anim culpa.',
    image: '/img/testimonials/testimonials-2.jpg',
    icon: 'Designer'
  },
  {
    id: 3,
    title: 'Alumni 3',
    description: 'Enim nisi quem export duis labore cillum quae magna enim sint quorum nulla quem veniam duis minim tempor labore quem eram duis noster aute amet eram fore quis sint minim.',
    image: '/img/testimonials/testimonials-3.jpg',
    icon: 'Engineer'
  },
  {
    id: 4,
    title: 'Alumni 4',
    description: 'Fugiat enim eram quae cillum dolore dolor amet nulla culpa multos export minim fugiat minim velit minim dolor enim duis veniam ipsum anim magna sunt elit fore quem dolore labore illum veniam.',
    image: '/img/testimonials/testimonials-4.jpg',
    icon: 'Lawyer'
  }
]

// Use CMS items if available, otherwise use defaults
const displayItems = computed(() => {
  return testimonialItems.value.length > 0 ? testimonialItems.value : defaultTestimonials
})
</script>

<template>
    <!-- Testimonials Section -->
    <section v-if="showTestimonials && displayItems.length > 0" id="testimonials" class="testimonials section light-background">

        <!-- Section Title -->
        <div class="container section-title" data-aos="fade-up">
            <h2>Alumni Testimonials</h2>
            <p>See what our alumni says about us</p>
        </div><!-- End Section Title -->

        <div class="container">

            <div class="row g-5">

                <div
                    v-for="(item, index) in displayItems"
                    :key="item.id"
                    class="col-lg-6"
                    data-aos="fade-up"
                    :data-aos-delay="(index + 1) * 100"
                >
                    <div class="testimonial-item">
                        <img
                            :src="item.image || '/img/testimonials/testimonials-1.jpg'"
                            class="testimonial-img"
                            :alt="item.title"
                        >
                        <h3>{{ item.title }}</h3>
                        <h4>{{ item.icon || 'Alumni' }}</h4>
                        <div class="stars">
                            <i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i
                                class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i
                                class="bi bi-star-fill"></i>
                        </div>
                        <p>
                            <i class="bi bi-quote quote-icon-left"></i>
                            <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                            <span v-if="item.description && item.description.includes('<')" v-html="item.description"></span>
                            <span v-else>{{ item.description }}</span>
                            <i class="bi bi-quote quote-icon-right"></i>
                        </p>
                    </div>
                </div><!-- End testimonial item -->

            </div>

        </div>

    </section><!-- /Testimonials Section -->
</template>
