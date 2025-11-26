<script setup lang="ts">

</script>

<template>
    <header id="header" class="header d-flex align-items-center fixed-top">
        <div
            class="header-container container-fluid container-xl position-relative d-flex align-items-center justify-content-between">

            <NuxtLink to="/" class="logo d-flex align-items-center me-auto me-xl-0">
                <img
                    src="/img/spsormoc-logo.png"
                    alt="Saint Paul's School of Ormoc Foundation Inc."
                    class="logo-image"
                />
            </NuxtLink>

            <nav id="navmenu" class="navmenu">
                <ul>
                    <li><NuxtLink to="/#hero" class="active">Home</NuxtLink></li>
                    <li><NuxtLink to="/#about">About</NuxtLink></li>
                    <li><NuxtLink to="/#features">Academic Offerings</NuxtLink></li>
                    <li><NuxtLink to="/#services">Announcements</NuxtLink></li>
                    <!-- <li class="dropdown"><a href="#"><span>Dropdown</span> <i
                                class="bi bi-chevron-down toggle-dropdown"></i></a>
                        <ul>
                            <li><a href="#">Dropdown 1</a></li>
                            <li class="dropdown"><a href="#"><span>Deep Dropdown</span> <i
                                        class="bi bi-chevron-down toggle-dropdown"></i></a>
                                <ul>
                                    <li><a href="#">Deep Dropdown 1</a></li>
                                    <li><a href="#">Deep Dropdown 2</a></li>
                                    <li><a href="#">Deep Dropdown 3</a></li>
                                    <li><a href="#">Deep Dropdown 4</a></li>
                                    <li><a href="#">Deep Dropdown 5</a></li>
                                </ul>
                            </li>
                            <li><a href="#">Dropdown 2</a></li>
                            <li><a href="#">Dropdown 3</a></li>
                            <li><a href="#">Dropdown 4</a></li>
                        </ul>
                    </li> -->
                    <li><NuxtLink to="/#contact">Contact</NuxtLink></li>
                </ul>
                <i class="mobile-nav-toggle d-xl-none bi bi-list"></i>
            </nav>

            <NuxtLink class="btn-getstarted" to="/#about">Enroll Now</NuxtLink>

        </div>
    </header>
</template>