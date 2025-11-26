<script setup lang="ts">
/**
 * Stats Component - PageBlock Integrated Version
 *
 * This component fetches stats data from the PageBlock CMS.
 * To use this version, replace the hardcoded stats section with <StatsV2/> in pages/index.vue
 *
 * Features:
 * - Fetches stat items from PageBlock CMS
 * - Supports dynamic values, labels, and ordering
 * - Falls back to default stats if block is empty
 * - Maintains all existing styles and animations
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getBlockContent, isBlockVisible } = usePageBlocks()

// Fetch stats items
const statsItems = computed(() => getBlockContent('stats'))
const showStats = computed(() => isBlockVisible('stats'))

// Default fallback stats
const defaultStats = [
  { value: 850, label: 'Students', order: 1 },
  { value: 60, label: 'Faculty and Staff', order: 2 },
  { value: 43, label: 'Years of Excellence', order: 3 },
  { value: 2, label: 'Campus', order: 4 }
]

// Computed stats - uses CMS data if available, otherwise defaults
const displayStats = computed(() => {
  if (statsItems.value && statsItems.value.length > 0) {
    return statsItems.value.map(item => ({
      value: parseInt(item.description!) || 0, // Use title field for numeric value
      label: item.title || '',
      order: item.order
    }))
  }
  return defaultStats
})
</script>

<template>
    <!-- Stats Section -->
    <section v-if="showStats" id="stats" class="stats section">

        <div class="container" data-aos="fade-up" data-aos-delay="100">

            <div class="row gy-4">

                <div
                    v-for="(stat, index) in displayStats"
                    :key="index"
                    class="col-lg-3 col-md-6"
                >
                    <div class="stats-item text-center w-100 h-100">
                        <span
                            data-purecounter-start="0"
                            :data-purecounter-end="stat.value"
                            data-purecounter-duration="1"
                            class="purecounter"
                        ></span>
                        <p>{{ stat.label }}</p>
                    </div>
                </div><!-- End Stats Item -->

            </div>

        </div>

    </section><!-- /Stats Section -->
</template>
