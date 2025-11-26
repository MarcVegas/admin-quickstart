<script setup lang="ts">
// V3 Components
import HeroV3 from '@/components/home/v3/HeroV3.vue';
import BannerV3 from '@/components/home/v3/BannerV3.vue';
import AboutV3 from '@/components/home/v3/AboutV3.vue';
import FeaturesV3 from '@/components/home/v3/FeaturesV3.vue';
import FeatureCardsV3 from '@/components/home/v3/FeatureCardsV3.vue';
import TestimonialsV3 from '@/components/home/v3/TestimonialsV3.vue';
import StatsV3 from '@/components/home/v3/StatsV3.vue';
import BlogV3 from '@/components/home/v3/BlogV3.vue';
import FAQV3 from '@/components/home/v3/FAQV3.vue';
import ContactV3 from '@/components/home/v3/ContactV3.vue';

// Use HomeV3 layout
definePageMeta({
    layout: 'home-v3'
})

// SEO meta tags and OpenGraph - copied from original
useHead({
  title: 'Home - Saint Paul\'s School of Ormoc Foundation Inc',
  meta: [
    // Basic meta tags
    { name: 'description', content: 'Welcome to Saint Paul\'s School of Ormoc Foundation Inc. Cultivating young learners to be the best version of themselves through academic excellence and holistic education.' },
    { name: 'keywords', content: 'Saint Paul\'s School, Ormoc, education, school, Philippines, academic excellence, student development' },
    { name: 'author', content: 'Saint Paul\'s School of Ormoc Foundation Inc' },

    // OpenGraph meta tags (for Facebook, LinkedIn, etc.)
    { property: 'og:title', content: 'Saint Paul\'s School of Ormoc Foundation Inc' },
    { property: 'og:description', content: 'Welcome to Saint Paul\'s School of Ormoc Foundation Inc. Cultivating young learners to be the best version of themselves through academic excellence and holistic education.' },
    { property: 'og:image', content: '/img/ogimage.png' },
    { property: 'og:url', content: 'https://samsps.vercel.app/' },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Saint Paul\'s School of Ormoc Foundation Inc' },

    // Twitter Card meta tags
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Saint Paul\'s School of Ormoc Foundation Inc' },
    { name: 'twitter:description', content: 'Welcome to Saint Paul\'s School of Ormoc Foundation Inc. Cultivating young learners to be the best version of themselves through academic excellence and holistic education.' },
    { name: 'twitter:image', content: '/img/ogimage.png' },

    // Additional meta tags
    { name: 'robots', content: 'index, follow' },
    { name: 'language', content: 'English' },
  ],
  link: [
    { rel: 'canonical', href: 'https://samsps.vercel.app/' },
    { rel: 'icon', href: '/img/favicons/favicon.ico' }
  ]
})
</script>

<template>
    <div>
        <HeroV3/>
        <BannerV3/>
        <AboutV3/>
        <FeaturesV3/>
        <FeatureCardsV3/>
        <TestimonialsV3/>
        <StatsV3/>
        <BlogV3/>
        <FAQV3/>
        <ContactV3/>
    </div>
</template>
