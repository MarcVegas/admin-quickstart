<script setup lang="ts">
/**
 * Features/Curricular Offerings Component - PageBlock Integrated Version
 *
 * This is a MULTI_ITEM block component with tab navigation.
 * To use this version, replace the static Features section in pages/index.vue
 *
 * Features:
 * - Fetches curricular offering items from PageBlock CMS
 * - Renders items as Bootstrap tabs
 * - First item is active by default
 * - Each item has: title, description, image
 * - Supports dynamic visibility
 * - Falls back to default items if block is empty
 * - Maintains all existing styles and tab functionality
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getBlockContent, isBlockVisible, getBlockBySlug } = usePageBlocks()

// Fetch features block
const featuresBlock = computed(() => getBlockBySlug('features'))
const featureItems = computed(() => getBlockContent('features'))
const showFeatures = computed(() => isBlockVisible('features'))

// Default fallback items (if no items in CMS)
const defaultFeatures = [
  {
    id: 1,
    title: 'Junior High School',
    description: 'Saint Paul\'s provides holistic education from Grade 6 to Grade 10. Our High School program offers comprehensive academic support.',
    image: '/img/features-illustration-1.webp',
    order: 0
  },
  {
    id: 2,
    title: 'Grade School',
    description: 'Building strong foundations in academics and character development for elementary students.',
    image: '/img/features-illustration-2.webp',
    order: 1
  },
  {
    id: 3,
    title: 'Playgroup and Kinder',
    description: 'Early childhood education focusing on play-based learning and social development.',
    image: '/img/features-illustration-3.webp',
    order: 2
  }
]

// Use CMS items if available, otherwise use defaults
const displayItems = computed(() => {
  return featureItems.value.length > 0 ? featureItems.value : defaultFeatures
})

// Generate tab target ID
function getTabTarget(index: number): string {
  return `#features-tab-${index + 1}`
}

// Check if tab is active (first tab is active)
function isActiveTab(index: number): boolean {
  return index === 0
}
</script>

<template>
    <!-- Features Section -->
    <section v-if="showFeatures && displayItems.length > 0" id="features" class="features section">

        <!-- Section Title -->
        <div class="container section-title" data-aos="fade-up">
            <h2>{{ featuresBlock?.title || 'Curricular Offerings' }}</h2>
            <p>{{ featuresBlock?.description || 'Saint Paul\'s School of Ormoc provides education from Playgroup to Junior High School' }}</p>
        </div><!-- End Section Title -->

        <div class="container">

            <div class="d-flex justify-content-center">

                <ul class="nav nav-tabs" data-aos="fade-up" data-aos-delay="100">

                    <li
                        v-for="(item, index) in displayItems"
                        :key="item.id"
                        class="nav-item"
                    >
                        <a
                            class="nav-link"
                            :class="{ 'active show': isActiveTab(index) }"
                            data-bs-toggle="tab"
                            :data-bs-target="getTabTarget(index)"
                        >
                            <h4>{{ item.title }}</h4>
                        </a>
                    </li><!-- End tab nav item -->

                </ul>

            </div>

            <div class="tab-content" data-aos="fade-up" data-aos-delay="200">

                <div
                    v-for="(item, index) in displayItems"
                    :key="item.id"
                    class="tab-pane fade"
                    :class="{ 'active show': isActiveTab(index) }"
                    :id="`features-tab-${index + 1}`"
                >
                    <div class="row">
                        <div
                            class="col-lg-6 order-2 order-lg-1 mt-3 mt-lg-0 d-flex flex-column justify-content-center"
                        >
                            <h3>{{ item.title }}</h3>
                            <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                            <div
                                v-if="item.description && item.description.includes('<')"
                                class="fst-italic"
                                v-html="item.description"
                            ></div>
                            <p v-else-if="item.description" class="fst-italic">
                                {{ item.description }}
                            </p>
                            <!-- Static list - can be made dynamic later if needed -->
                            <!-- <ul>
                                <li><i class="bi bi-check2-all"></i> <span>Comprehensive academic program</span></li>
                                <li><i class="bi bi-check2-all"></i> <span>Extracurricular activities</span></li>
                                <li><i class="bi bi-check2-all"></i> <span>Qualified and dedicated faculty</span></li>
                            </ul> -->
                        </div>
                        <div class="col-lg-6 order-1 order-lg-2 text-center">
                            <img
                                :src="item.image || '/img/features-illustration-1.webp'"
                                alt=""
                                class="img-fluid"
                            >
                        </div>
                    </div>
                </div><!-- End tab content item -->

            </div>

        </div>

    </section><!-- /Features Section -->
</template>
