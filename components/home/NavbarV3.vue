<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const isMobileNavOpen = ref(false)

const toggleMobileNav = () => {
    isMobileNavOpen.value = !isMobileNavOpen.value
    document.body.classList.toggle('mobile-nav-active', isMobileNavOpen.value)
}

const closeMobileNav = () => {
    isMobileNavOpen.value = false
    document.body.classList.remove('mobile-nav-active')
}

// Close mobile nav when clicking a link
const handleNavLinkClick = () => {
    closeMobileNav()
}

// Close mobile nav on escape key
const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isMobileNavOpen.value) {
        closeMobileNav()
    }
}

onMounted(() => {
    document.addEventListener('keydown', handleEscape)
})

onUnmounted(() => {
    document.removeEventListener('keydown', handleEscape)
    document.body.classList.remove('mobile-nav-active')
})
</script>

<template>
    <header id="header" class="header-v3 d-flex align-items-center fixed-top">
        <div
            class="header-container container-fluid container-xl position-relative d-flex align-items-center justify-content-between">

            <NuxtLink to="/" class="logo d-flex align-items-center me-auto me-xl-0">
                <img
                    src="/img/spsormoc-logo.png"
                    alt="Saint Paul's School of Ormoc Foundation Inc."
                    class="logo-image-v3"
                />
            </NuxtLink>

            <nav id="navmenu" class="navmenu-v3" :class="{ 'nav-open': isMobileNavOpen }">
                <!-- Close button inside mobile nav -->
                <button class="mobile-nav-close d-xl-none" @click="closeMobileNav" aria-label="Close menu">
                    <i class="bi bi-x-lg"></i>
                </button>

                <ul>
                    <li><NuxtLink to="/#hero" class="active" @click="handleNavLinkClick">Home</NuxtLink></li>
                    <li><NuxtLink to="/#about" @click="handleNavLinkClick">About</NuxtLink></li>
                    <li><NuxtLink to="/#features" @click="handleNavLinkClick">Academic Offerings</NuxtLink></li>
                    <li><NuxtLink to="/#services" @click="handleNavLinkClick">Announcements</NuxtLink></li>
                    <li><NuxtLink to="/#contact" @click="handleNavLinkClick">Contact</NuxtLink></li>
                </ul>

                <!-- Mobile CTA -->
                <NuxtLink class="btn-enroll-mobile d-xl-none" to="/#about" @click="handleNavLinkClick">
                    Enroll Now
                </NuxtLink>
            </nav>

            <NuxtLink class="btn-enroll-v3 d-none d-xl-inline-block" to="/#about">Enroll Now</NuxtLink>

            <!-- Mobile menu toggle -->
            <button class="mobile-nav-toggle d-xl-none" @click="toggleMobileNav" aria-label="Toggle menu">
                <i class="bi bi-list"></i>
            </button>

        </div>

        <!-- Mobile overlay backdrop -->
        <div
            class="mobile-nav-overlay"
            :class="{ 'active': isMobileNavOpen }"
            @click="closeMobileNav"
        ></div>
    </header>
</template>

<style scoped>
/* V3 Navbar Styles */
.header-v3 {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    box-shadow: 0 2px 20px rgba(0, 31, 63, 0.08);
    padding: 15px 0;
    transition: all 0.3s ease;
    z-index: 997;
}

.scrolled .header-v3 {
    background: rgba(255, 255, 255, 0.98);
    box-shadow: 0 4px 25px rgba(0, 31, 63, 0.12);
    padding: 10px 0;
}

.header-container {
    max-width: 1320px;
}

/* Logo Styling */
.logo-image-v3 {
    height: 32px;
    max-width: 480px;
    width: auto;
    object-fit: contain;
    transition: all 0.3s ease;
}

.scrolled .logo-image-v3 {
    height: 28px;
}

.logo:hover .logo-image-v3 {
    transform: scale(1.02);
}

/* Navigation Menu */
.navmenu-v3 ul {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;
    gap: 2rem;
}

.navmenu-v3 a {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 500;
    color: #001F3F;
    text-decoration: none;
    padding: 0.5rem 0;
    position: relative;
    transition: color 0.3s ease;
}

.navmenu-v3 a::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 0;
    height: 2px;
    background: linear-gradient(90deg, #001F3F 0%, #1E90FF 100%);
    transition: width 0.3s ease;
}

.navmenu-v3 a:hover,
.navmenu-v3 a.active {
    color: #003D7A;
}

.navmenu-v3 a:hover::after,
.navmenu-v3 a.active::after {
    width: 100%;
}

/* Enroll Button */
.btn-enroll-v3 {
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 600;
    font-size: 1rem;
    color: white;
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 100%);
    padding: 0.75rem 2rem;
    border-radius: 50px;
    text-decoration: none;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0, 31, 63, 0.2);
    position: relative;
    overflow: hidden;
}

.btn-enroll-v3::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #003D7A 0%, #1E90FF 100%);
    transition: left 0.4s ease;
    z-index: -1;
}

.btn-enroll-v3:hover {
    color: white;
    box-shadow: 0 6px 20px rgba(0, 31, 63, 0.3);
    transform: translateY(-2px);
}

.btn-enroll-v3:hover::before {
    left: 0;
}

/* Mobile Navigation Toggle */
.mobile-nav-toggle {
    font-size: 28px;
    cursor: pointer;
    color: #001F3F;
    display: none;
    line-height: 1;
    transition: all 0.3s ease;
    background: none;
    border: none;
    padding: 0;
    z-index: 9999;
}

.mobile-nav-toggle:hover {
    color: #1E90FF;
}

/* Mobile Nav Close Button */
.mobile-nav-close {
    position: absolute;
    top: 25px;
    right: 25px;
    font-size: 24px;
    cursor: pointer;
    color: #001F3F;
    background: none;
    border: none;
    padding: 10px;
    line-height: 1;
    transition: all 0.3s ease;
    border-radius: 50%;
}

.mobile-nav-close:hover {
    color: #1E90FF;
    background: rgba(30, 144, 255, 0.1);
    transform: rotate(90deg);
}

/* Mobile Overlay Backdrop */
.mobile-nav-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    background: rgba(0, 31, 63, 0.5);
    backdrop-filter: blur(5px);
    -webkit-backdrop-filter: blur(5px);
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    z-index: 9997;
}

.mobile-nav-overlay.active {
    opacity: 1;
    visibility: visible;
}

/* Mobile Enroll Button */
.btn-enroll-mobile {
    display: block;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 600;
    font-size: 1rem;
    color: #FFFFFF !important;
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 100%);
    padding: 1rem 2rem;
    border-radius: 50px;
    text-decoration: none;
    text-align: center;
    margin-top: 2rem;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0, 31, 63, 0.2);
}

.btn-enroll-mobile:hover,
.btn-enroll-mobile:focus,
.btn-enroll-mobile:active {
    color: #FFFFFF !important;
    background: linear-gradient(135deg, #003D7A 0%, #1E90FF 100%);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 31, 63, 0.3);
}

@media (max-width: 1199px) {
    .mobile-nav-toggle {
        display: block;
    }

    .navmenu-v3 {
        position: fixed;
        top: 0;
        right: -100%;
        width: 100%;
        max-width: 400px;
        height: 100vh;
        background: rgba(255, 255, 255, 0.98);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        box-shadow: -10px 0 40px rgba(0, 31, 63, 0.15);
        padding: 80px 30px 30px;
        transition: right 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        z-index: 9998;
        overflow-y: auto;
    }

    .navmenu-v3.nav-open {
        right: 0;
    }

    .navmenu-v3 ul {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        list-style: none;
        margin: 0;
        padding: 0;
    }

    .navmenu-v3 li {
        opacity: 0;
        transform: translateX(20px);
        transition: all 0.3s ease;
    }

    .navmenu-v3.nav-open li {
        opacity: 1;
        transform: translateX(0);
    }

    /* Staggered animation for menu items */
    .navmenu-v3.nav-open li:nth-child(1) { transition-delay: 0.1s; }
    .navmenu-v3.nav-open li:nth-child(2) { transition-delay: 0.15s; }
    .navmenu-v3.nav-open li:nth-child(3) { transition-delay: 0.2s; }
    .navmenu-v3.nav-open li:nth-child(4) { transition-delay: 0.25s; }
    .navmenu-v3.nav-open li:nth-child(5) { transition-delay: 0.3s; }

    .navmenu-v3 a {
        display: block;
        padding: 1rem 1.25rem;
        border-radius: 10px;
        font-size: 1.1rem;
    }

    .navmenu-v3 a::after {
        display: none;
    }

    .navmenu-v3 a:hover,
    .navmenu-v3 a.active {
        background: linear-gradient(135deg, rgba(0, 31, 63, 0.05) 0%, rgba(30, 144, 255, 0.05) 100%);
    }

    .logo-image-v3 {
        height: 28px;
        max-width: 240px;
    }

    .scrolled .logo-image-v3 {
        height: 26px;
    }
}

@media (max-width: 992px) {
    .logo-image-v3 {
        height: 26px;
        max-width: 220px;
    }
}

@media (max-width: 768px) {
    .logo-image-v3 {
        height: 24px;
        max-width: 200px;
    }
}

@media (max-width: 575px) {
    .logo-image-v3 {
        height: 22px;
        max-width: 180px;
    }

    .navmenu-v3 {
        max-width: 100%;
    }
}
</style>
