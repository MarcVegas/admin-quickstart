<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Navbar from '~/components/home/Navbar.vue';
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

    // Init swiper sliders
    const initSwiper = () => {
        document.querySelectorAll(".init-swiper").forEach(function(swiperElement: Element) {
            const configElement = swiperElement.querySelector(".swiper-config");
            if (!configElement) return;
            
            const config = JSON.parse(configElement.innerHTML.trim());

            if (swiperElement.classList.contains("swiper-tab")) {
                // @ts-expect-error Swiper is loaded via script
                initSwiperWithCustomPagination(swiperElement, config);
            } else {
                // @ts-expect-error Swiper is loaded via script
                new Swiper(swiperElement, config);
            }
        });
    }

    window.addEventListener("load", initSwiper);

    // Initiate Pure Counter
    // @ts-expect-error PureCounter is loaded via script
    new PureCounter();

    // Frequently Asked Questions Toggle
    document.querySelectorAll('.faq-item h3, .faq-item .faq-toggle').forEach((faqItem) => {
        faqItem.addEventListener('click', () => {
            (faqItem.parentNode as HTMLElement)?.classList.toggle('faq-active');
        });
    });

    // Correct scrolling position upon page load for URLs containing hash links
    window.addEventListener('load', function() {
        if (window.location.hash) {
            const section = document.querySelector(window.location.hash) as HTMLElement;
            if (section) {
                setTimeout(() => {
                    const scrollMarginTop = getComputedStyle(section).scrollMarginTop;
                    window.scrollTo({
                        top: section.offsetTop - parseInt(scrollMarginTop),
                        behavior: 'smooth'
                    });
                }, 100);
            }
        }
    });

    // Navmenu Scrollspy
    const navmenulinks = document.querySelectorAll<HTMLAnchorElement>('.navmenu a');

    const navmenuScrollspy = () => {
        navmenulinks.forEach(navmenulink => {
            if (!navmenulink.hash) return;
            const section = document.querySelector(navmenulink.hash);
            if (!section) return;
            const position = window.scrollY + 200;
            if (position >= (section as HTMLElement).offsetTop && 
                position <= ((section as HTMLElement).offsetTop + (section as HTMLElement).offsetHeight)) {
                document.querySelectorAll('.navmenu a.active').forEach(link => link.classList.remove('active'));
                navmenulink.classList.add('active');
            } else {
                navmenulink.classList.remove('active');
            }
        });
    }

    window.addEventListener('load', navmenuScrollspy);
    document.addEventListener('scroll', navmenuScrollspy);
})

useHead({
    title: 'Saint Paul School of Ormoc Foundation Inc. ',
    meta: [
        { name: 'description', content: 'Saint Pauls School offers quality and transformative education' },
        { name: 'keywords', content: 'Saint Pauls School, High School Ormoc, Elementary Ormoc, Daycare Ormoc, Junior High School Ormoc' },
        { property: 'og:title', content: 'Ormoc City - CDRRMO' },
        { property: 'og:description', content: 'Saint Pauls School' },
        // { property: 'og:image', content: '/ormocgovlogo.jpg' }, // Preview image
        // { property: 'og:url', content: 'https://cdrrmo.com' }, // Current page URL
        // { property: 'og:type', content: 'website' },
        // { name: 'twitter:card', content: '/ormocgovlogo.jpg' },
        // { name: 'twitter:title', content: 'Ormoc City - CDRRMO' },
        // { name: 'twitter:description', content: 'The City Disaster Risk Reduction and Management Office (CDRRMO) of Ormoc City is dedicated to safeguarding lives and property through comprehensive disaster risk reduction strategies.' },
        // { name: 'twitter:image', content: '/ormocgovlogo.jpg' } // Preview image
    ],
    link: [
        { rel: 'icon', href: '/img/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/img/apple-touch-icon.png' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css?family=Open+Sans:300,300i,400,400i,600,600i,700,700i|Raleway:300,300i,400,400i,500,500i,600,600i,700,700i|Poppins:300,300i,400,400i,500,500i,600,600i,700,700i' },
        { rel: 'stylesheet', href: '/vendor/bootstrap/css/bootstrap.min.css' },
        { rel: 'stylesheet', href: '/vendor/bootstrap-icons/bootstrap-icons.css' },
        { rel: 'stylesheet', href: '/vendor/glightbox/css/glightbox.min.css' },
        { rel: 'stylesheet', href: '/vendor/swiper/swiper-bundle.min.css' }
    ],
    script: [
        { src: '/vendor/bootstrap/js/bootstrap.bundle.min.js' },
        { src: '/vendor/php-email-form/validate.js' },
        { src: '/vendor/aos/aos.js' },
        { src: '/vendor/glightbox/js/glightbox.min.js' },
        { src: '/vendor/swiper/swiper-bundle.min.js' },
        { src: '/vendor/purecounter/purecounter_vanilla.js' },
        // { src: '/js/main.js' }
    ]
})
</script>

<template>
    <div class="index-page">
        <Navbar/>
        <main class="main">
            <slot></slot>
        </main>
        <Footer/>
    </div>
</template>