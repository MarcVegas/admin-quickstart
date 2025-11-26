<script setup lang="ts">
/**
 * Feature Cards Component - PageBlock Integrated Version
 *
 * This demonstrates how to integrate MULTI_ITEM PageBlock data with icons and colors.
 * To use this version, add <FeatureCardsV2/> to pages/index.vue
 *
 * Features:
 * - Fetches feature card items from PageBlock CMS
 * - Supports dynamic icons and colors
 * - Falls back to default items if block is empty
 * - Maintains grid layout and animations
 */

import { usePageBlocks } from '@/composables/usePageBlocks'
import * as LucideIcons from 'lucide-vue-next'

const { getBlockContent, isBlockVisible } = usePageBlocks()

// Fetch feature card items
const featureItems = computed(() => getBlockContent('feature-cards'))
const showFeatureCards = computed(() => isBlockVisible('feature-cards'))

// Helper to get icon component
function getIconComponent(iconName: string | null | undefined) {
  if (!iconName) return LucideIcons.Award
  const icon = (LucideIcons as any)[iconName]
  return icon || LucideIcons.Award
}

// Helper to extract color name from Tailwind class (e.g., 'bg-blue-500' -> 'blue')
function extractColorName(tailwindClass: string | null | undefined): string {
  if (!tailwindClass) return ''

  // Extract color name from Tailwind class like 'bg-blue-500'
  const match = tailwindClass.match(/bg-(\w+)-/)
  if (match && match[1]) {
    return match[1]
  }
  return ''
}

// Helper to get default color class
function getDefaultColorClass(index: number): string {
  const colors = ['orange', 'blue', 'green', 'red']
  return colors[index % colors.length]
}

// Helper to get the final color class for a feature card
function getFeatureBoxColor(item: any, index: number): string {
  // If item has a color from CMS, extract and use it
  if (item.color) {
    const colorName = extractColorName(item.color)
    if (colorName) return colorName
  }
  // Otherwise use default rotation
  return getDefaultColorClass(index)
}
</script>

<template>
    <!-- Features Cards Section -->
    <section v-if="showFeatureCards && featureItems.length > 0" id="features-cards" class="features-cards section">

        <div class="container">

            <div class="row gy-4">
                <div
                    v-for="(item, index) in featureItems"
                    :key="item.id"
                    class="col-xl-3 col-md-6"
                    data-aos="zoom-in"
                    :data-aos-delay="(index + 1) * 100"
                >
                    <div class="feature-box" :class="getFeatureBoxColor(item, index)">
                        <component :is="getIconComponent(item.icon)" :size="40" />
                        <h4>{{ item.title }}</h4>
                        <p>{{ item.description }}</p>
                    </div>
                </div>

            </div>

        </div>

    </section><!-- /Features Cards Section -->
</template>
