<script setup lang="ts">
/**
 * FAQ V3 Component - Modern Excellence Design
 *
 * Features:
 * - Light gradient background
 * - Minimal accordion (no heavy borders)
 * - Question in serif bold, answer in sans-serif
 * - Smooth animations
 * - Same PageBlock 'faq' integration as V2
 */

import { usePageBlocks } from '@/composables/usePageBlocks'

const { getBlockContent, isBlockVisible } = usePageBlocks()

// Fetch FAQ items
const faqItems = computed(() => getBlockContent('faq'))
const showFaq = computed(() => isBlockVisible('faq'))

// Default fallback items (if no items in CMS)
const defaultFaqItems = [
  {
    id: 1,
    title: 'Requirements for New Students',
    description: 'Our admission requirements include birth certificate, report card, and recommendation letters. Please contact our admissions office for detailed information.'
  },
  {
    id: 2,
    title: 'Requirements for Transferees',
    description: 'Transfer students need to provide credentials from previous school, transfer certificate, and other required documents.'
  },
  {
    id: 3,
    title: 'What are the school hours?',
    description: 'Our regular school hours are from 7:30 AM to 4:00 PM, Monday through Friday. Extended care is available for families who need it.'
  },
  {
    id: 4,
    title: 'How do I schedule a campus tour?',
    description: 'You can schedule a campus tour by contacting our admissions office directly through phone or email. We offer tours throughout the year.'
  }
]

// Use CMS items if available, otherwise use defaults
const displayItems = computed(() => {
  return faqItems.value.length > 0 ? faqItems.value : defaultFaqItems
})

// Active FAQ state
const activeFaq = ref<number | null>(0)

// Toggle FAQ
function toggleFaq(index: number) {
  activeFaq.value = activeFaq.value === index ? null : index
}

// Check if FAQ is active
function isFaqActive(index: number): boolean {
  return activeFaq.value === index
}
</script>

<template>
    <section v-if="showFaq && displayItems.length > 0" class="faq-v3 section" id="faq">
        <div class="container">
            <div class="row gy-5">
                <!-- Left Column - Header -->
                <div class="col-lg-5" data-aos="fade-right">
                    <div class="faq-header">
                        <span class="meta-label">FAQ</span>
                        <h2 class="section-title">Frequently Asked Questions</h2>
                        <p class="section-description">
                            Find answers to common questions about Saint Paul's School admission, programs, and facilities.
                        </p>
                        <div class="contact-cta">
                            <p class="cta-text">Still have questions?</p>
                            <NuxtLink to="/#contact" class="btn-contact">
                                Contact Us
                                <i class="bi bi-arrow-right ms-2"></i>
                            </NuxtLink>
                        </div>
                    </div>
                </div>

                <!-- Right Column - FAQ Accordion -->
                <div class="col-lg-7" data-aos="fade-left" data-aos-delay="200">
                    <div class="faq-accordion">
                        <div
                            v-for="(item, index) in displayItems"
                            :key="item.id"
                            class="faq-item"
                            :class="{ active: isFaqActive(index) }"
                        >
                            <button
                                class="faq-question"
                                @click="toggleFaq(index)"
                            >
                                <span class="question-text">{{ item.title }}</span>
                                <span class="faq-icon">
                                    <i class="bi bi-chevron-down"></i>
                                </span>
                            </button>
                            <div
                                class="faq-answer"
                                :style="{
                                    maxHeight: isFaqActive(index) ? '500px' : '0',
                                    opacity: isFaqActive(index) ? '1' : '0'
                                }"
                            >
                                <div class="answer-content">
                                    <!-- Render as HTML if it contains HTML tags, otherwise plain text -->
                                    <div v-if="item.description && item.description.includes('<')" v-html="item.description"></div>
                                    <p v-else>{{ item.description }}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Background Gradient -->
        <div class="section-background"></div>
    </section>
</template>

<style scoped>
/* FAQ V3 Styles */
.faq-v3 {
    position: relative;
    padding: 5rem 0;
    background: linear-gradient(135deg, #F8F9FA 0%, #FFFFFF 100%);
    overflow: hidden;
}

.section-background {
    position: absolute;
    top: 0;
    right: 0;
    width: 50%;
    height: 100%;
    background: linear-gradient(135deg, transparent 0%, rgba(30, 144, 255, 0.03) 100%);
    pointer-events: none;
    z-index: 0;
}

.container {
    position: relative;
    z-index: 1;
}

/* FAQ Header */
.faq-header {
    position: sticky;
    top: 100px;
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
    margin-bottom: 1.5rem;
}

.section-description {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.1rem;
    font-weight: 400;
    line-height: 1.7;
    color: #003D7A;
    margin-bottom: 2.5rem;
}

/* Contact CTA */
.contact-cta {
    padding: 2rem;
    background: rgba(30, 144, 255, 0.05);
    border-radius: 15px;
    border-left: 4px solid #1E90FF;
}

.cta-text {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    color: #001F3F;
    margin-bottom: 1rem;
}

.btn-contact {
    display: inline-flex;
    align-items: center;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 600;
    font-size: 1rem;
    color: #FFFFFF;
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
    padding: 0.75rem 1.75rem;
    border-radius: 50px;
    text-decoration: none;
    transition: all 0.3s ease;
}

.btn-contact:hover {
    color: #FFFFFF;
    transform: translateX(5px);
    box-shadow: 0 5px 20px rgba(30, 144, 255, 0.3);
}

/* FAQ Accordion */
.faq-accordion {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

/* FAQ Item */
.faq-item {
    background: #FFFFFF;
    border-radius: 15px;
    overflow: hidden;
    box-shadow: 0 5px 20px rgba(0, 31, 63, 0.06);
    transition: all 0.3s ease;
}

.faq-item:hover {
    box-shadow: 0 8px 30px rgba(0, 31, 63, 0.1);
}

.faq-item.active {
    box-shadow: 0 10px 40px rgba(30, 144, 255, 0.15);
}

/* FAQ Question */
.faq-question {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    padding: 1.75rem 2rem;
    background: transparent;
    border: none;
    cursor: pointer;
    text-align: left;
    transition: all 0.3s ease;
}

.question-text {
    flex: 1;
    font-family: 'Newsreader', serif;
    font-size: 1.25rem;
    font-weight: 700;
    color: #001F3F;
    line-height: 1.4;
}

.faq-icon {
    flex-shrink: 0;
    width: 35px;
    height: 35px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, rgba(30, 144, 255, 0.1) 0%, rgba(0, 86, 163, 0.1) 100%);
    border-radius: 50%;
    transition: all 0.3s ease;
}

.faq-icon i {
    font-size: 1.1rem;
    color: #1E90FF;
    transition: transform 0.3s ease;
}

.faq-item.active .faq-icon {
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
}

.faq-item.active .faq-icon i {
    color: #FFFFFF;
    transform: rotate(180deg);
}

/* FAQ Answer */
.faq-answer {
    max-height: 0;
    opacity: 0;
    overflow: hidden;
    transition: max-height 0.4s ease, opacity 0.4s ease;
}

.answer-content {
    padding: 0 2rem 2rem 2rem;
}

.answer-content p,
.answer-content div {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.05rem;
    font-weight: 400;
    line-height: 1.8;
    color: #6C757D;
    margin: 0;
}

/* Responsive Design */
@media (max-width: 991px) {
    .faq-v3 {
        padding: 4rem 0;
    }

    .faq-header {
        position: static;
        margin-bottom: 3rem;
    }
}

@media (max-width: 575px) {
    .faq-v3 {
        padding: 3rem 0;
    }

    .faq-question {
        padding: 1.25rem 1.5rem;
    }

    .question-text {
        font-size: 1.1rem;
    }

    .answer-content {
        padding: 0 1.5rem 1.5rem 1.5rem;
    }

    .answer-content p,
    .answer-content div {
        font-size: 1rem;
    }
}
</style>
