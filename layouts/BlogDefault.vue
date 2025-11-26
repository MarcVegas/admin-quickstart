<script setup lang="ts">
import { onMounted } from 'vue'
import Navbar from '~/components/home/Navbar.vue';
import NavbarV3 from '~/components/home/NavbarV3.vue';
import Footer from '~/components/home/Footer.vue';

import '@/assets/css/main.css'

onMounted(() => {
    // Toggle scrolled class
    const toggleScrolled = () => {
        const selectBody = document.querySelector('body');
        const selectHeader = document.querySelector('#header');
        if (!selectHeader?.classList.contains('scroll-up-sticky') &&
            !selectHeader?.classList.contains('sticky-top') &&
            !selectHeader?.classList.contains('fixed-top')) return;
        window.scrollY > 100 ? selectBody?.classList.add('scrolled') : selectBody?.classList.remove('scrolled');
    }

    document.addEventListener('scroll', toggleScrolled);
    window.addEventListener('load', toggleScrolled);

    // Mobile nav toggle
    const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

    const mobileNavToogle = () => {
        document.querySelector('body')?.classList.toggle('mobile-nav-active');
        mobileNavToggleBtn?.classList.toggle('bi-list');
        mobileNavToggleBtn?.classList.toggle('bi-x');
    }

    if (mobileNavToggleBtn) {
        mobileNavToggleBtn.addEventListener('click', mobileNavToogle);
    }

    // Hide mobile nav on same-page/hash links
    document.querySelectorAll('#navmenu a').forEach(navmenu => {
        navmenu.addEventListener('click', () => {
            if (document.querySelector('.mobile-nav-active')) {
                mobileNavToogle();
            }
        });
    });

    // Toggle mobile nav dropdowns
    document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
        navmenu.addEventListener('click', function(this: HTMLElement, e: Event) {
            e.preventDefault();
            const parent = this.parentNode as HTMLElement;
            const nextSibling = parent.nextElementSibling as HTMLElement;
            parent.classList.toggle('active');
            nextSibling.classList.toggle('dropdown-active');
            e.stopImmediatePropagation();
        });
    });

    // Scroll top button
    const scrollTop = document.querySelector('.scroll-top');

    const toggleScrollTop = () => {
        if (scrollTop) {
            window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
        }
    }

    scrollTop?.addEventListener('click', (e: Event) => {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    window.addEventListener('load', toggleScrollTop);
    document.addEventListener('scroll', toggleScrollTop);

    // Animation on scroll function and init
    const aosInit = () => {
        // @ts-expect-error AOS is loaded via script
        AOS.init({
            duration: 600,
            easing: 'ease-in-out',
            once: true,
            mirror: false
        });
    }
    window.addEventListener('load', aosInit);

    // Initiate glightbox
    // @ts-expect-error GLightbox is loaded via script
    const glightbox = GLightbox({
        selector: '.glightbox'
    });
})

// Default meta tags (can be overridden by individual pages)
useHead({
    title: 'News & Updates - Saint Paul School of Ormoc',
    meta: [
        { name: 'description', content: 'Stay updated with the latest news, announcements, and stories from Saint Paul School of Ormoc' },
        { property: 'og:title', content: 'News & Updates - Saint Paul School of Ormoc' },
        { property: 'og:description', content: 'Stay updated with the latest news, announcements, and stories from Saint Paul School of Ormoc' },
    ],
    link: [
        { rel: 'icon', href: '/img/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/img/apple-touch-icon.png' },
        // Distinctive serif fonts for editorial aesthetic
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&display=swap' },
        { rel: 'stylesheet', href: '/vendor/bootstrap/css/bootstrap.min.css' },
        { rel: 'stylesheet', href: '/vendor/bootstrap-icons/bootstrap-icons.css' },
        { rel: 'stylesheet', href: '/vendor/glightbox/css/glightbox.min.css' },
    ],
    script: [
        { src: '/vendor/bootstrap/js/bootstrap.bundle.min.js' },
        { src: '/vendor/aos/aos.js' },
        { src: '/vendor/glightbox/js/glightbox.min.js' },
    ]
})
</script>

<template>
    <div class="blog-page">
        <!-- <Navbar class="blog-navbar"/> -->
        <NavbarV3/>
        <main class="blog-main">
            <slot></slot>
        </main>
        <Footer class="blog-footer"/>
    </div>
</template>

<style scoped>
.blog-page {
    /* Warm, editorial color scheme */
    --blog-bg: #fefaf6;
    --blog-secondary-bg: #fdf8f3;
    --blog-navy: #1e3a5f;
    --blog-navy-light: #2c4a6b;
    --blog-navy-dark: #152a45;
    --blog-accent: #d4af37;
    --blog-accent-muted: #c39d2f;
    --blog-text: #2a2a2a;
    --blog-text-muted: #6b6b6b;
    --blog-border: #e8e3de;

    background-color: var(--blog-bg);
    min-height: 100vh;
    font-family: 'Spectral', Georgia, serif;
}

.blog-main {
    background-color: var(--blog-bg);
    color: var(--blog-text);
}

/* Customize navbar for blog */
.blog-navbar :deep(#header) {
    background-color: rgba(254, 250, 246, 0.98);
    border-bottom: 1px solid var(--blog-border);
}

.blog-navbar :deep(.navmenu a) {
    color: var(--blog-navy);
    font-family: 'Spectral', Georgia, serif;
    font-weight: 500;
}

.blog-navbar :deep(.navmenu a:hover),
.blog-navbar :deep(.navmenu .active) {
    color: var(--blog-accent);
}

/* Customize footer for blog */
.blog-footer :deep(.footer) {
    background-color: var(--blog-navy-dark);
    color: #f5f5f5;
}

.blog-footer :deep(.footer h4) {
    font-family: 'Fraunces', Georgia, serif;
    color: var(--blog-accent);
}

.blog-footer :deep(.footer a) {
    color: #d4d4d4;
}

.blog-footer :deep(.footer a:hover) {
    color: var(--blog-accent);
}

/* Scroll to top button customization */
:deep(.scroll-top) {
    background-color: var(--blog-navy);
}

:deep(.scroll-top:hover) {
    background-color: var(--blog-accent);
}

/* Override body background when blog page is active */
:global(body:has(.blog-page)) {
    background-color: #fefaf6 !important;
}
</style>
