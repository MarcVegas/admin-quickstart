<script setup lang="ts">
</script>

<template>
    <footer id="footer" class="footer-v3">
        <div class="container footer-top">
            <div class="row gy-5">
                <!-- Logo & About Column -->
                <div class="col-lg-4 col-md-6 footer-about-v3">
                    <NuxtLink to="/" class="logo-footer d-flex align-items-center mb-4">
                        <picture>
                            <source srcset="/img/spsormoc-logo.png" type="image/png">
                            <img
                                src="/img/spsormoc-logo.png"
                                alt="Saint Paul's School of Ormoc Foundation Inc."
                                class="logo-image-footer-v3"
                                width="auto"
                                height="50"
                                loading="lazy"
                            />
                        </picture>
                    </NuxtLink>
                    <p class="footer-tagline">
                        Cultivating excellence in education for over 43 years. Where tradition meets modern learning.
                    </p>
                    <div class="footer-contact-v3 mt-4">
                        <div class="contact-item">
                            <i class="bi bi-geo-alt-fill"></i>
                            <div>
                                <p>Apitong St., Brgy Punta</p>
                                <p>Ormoc City, Leyte 6541</p>
                            </div>
                        </div>
                        <div class="contact-item">
                            <i class="bi bi-telephone-fill"></i>
                            <p>+1 5589 55488 55</p>
                        </div>
                        <div class="contact-item">
                            <i class="bi bi-envelope-fill"></i>
                            <p>info@spsormoc.com</p>
                        </div>
                    </div>
                    <div class="social-links-v3 d-flex mt-4">
                        <a href="#" aria-label="Visit our Facebook page">
                            <i class="bi bi-facebook"></i>
                        </a>
                    </div>
                </div>

                <!-- Quick Links Column -->
                <div class="col-lg-3 col-md-3 footer-links-v3">
                    <h4>Quick Links</h4>
                    <ul>
                        <li><NuxtLink to="/#hero">Home</NuxtLink></li>
                        <li><NuxtLink to="/#about">About Us</NuxtLink></li>
                        <li><NuxtLink to="/#features">Academic Offerings</NuxtLink></li>
                        <li><NuxtLink to="/#services">Announcements</NuxtLink></li>
                        <li><NuxtLink to="/#contact">Contact</NuxtLink></li>
                    </ul>
                </div>

                <!-- Programs Column -->
                <div class="col-lg-3 col-md-3 footer-links-v3">
                    <h4>Our Programs</h4>
                    <ul>
                        <li><a href="/#features">Playgroup & Kinder</a></li>
                        <li><a href="/#features">Grade School</a></li>
                        <li><a href="/#features">Junior High School</a></li>
                        <li><a href="/#about">Enrollment Information</a></li>
                    </ul>
                </div>

                <!-- Newsletter Column -->
                <div class="col-lg-2 col-md-12 footer-newsletter-v3">
                    <h4>Stay Connected</h4>
                    <p class="newsletter-desc">Follow us on social media for updates and announcements.</p>
                </div>
            </div>
        </div>

        <div class="container copyright-v3 text-center mt-5 pt-4">
            <div class="copyright-content">
                <p class="mb-2">
                    © <span>Copyright</span> <strong class="px-1">Saint Paul's School of Ormoc Foundation Inc.</strong> <span>All Rights Reserved</span>
                </p>
                <div class="credits">
                    Developed by <a href="#" class="developer-link">Marc Cayam</a>
                </div>
            </div>
        </div>
    </footer>
</template>

<style scoped>
/* V3 Footer Styles */
.footer-v3 {
    background: linear-gradient(135deg, #001F3F 0%, #003D7A 100%);
    color: rgba(255, 255, 255, 0.9);
    padding: 4rem 0 0;
    position: relative;
    overflow: hidden;
}

.footer-v3::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 50%;
    height: 100%;
    background: radial-gradient(circle at top right, rgba(30, 144, 255, 0.1), transparent);
    pointer-events: none;
}

.footer-top {
    position: relative;
    z-index: 1;
}

/* Logo & About Section */
.footer-about-v3 {
    padding-right: 2rem;
}

.logo-footer .logo-image-footer-v3 {
    height: 50px;
    width: auto;
    filter: brightness(0) invert(1);
    object-fit: contain;
    transition: transform 0.3s ease;
}

.logo-footer:hover .logo-image-footer-v3 {
    transform: scale(1.05);
}

.footer-tagline {
    font-family: 'Newsreader', serif;
    font-size: 1.05rem;
    line-height: 1.7;
    color: rgba(255, 255, 255, 0.85);
    margin-bottom: 0;
}

/* Contact Items */
.footer-contact-v3 {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.contact-item {
    display: flex;
    align-items: start;
    gap: 0.75rem;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.95rem;
}

.contact-item i {
    font-size: 1.1rem;
    color: #1E90FF;
    margin-top: 0.2rem;
    flex-shrink: 0;
}

.contact-item p {
    margin: 0;
    color: rgba(255, 255, 255, 0.85);
    line-height: 1.5;
}

/* Social Links */
.social-links-v3 {
    gap: 1rem;
}

.social-links-v3 a {
    width: 45px;
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
    color: white;
    font-size: 1.3rem;
    transition: all 0.3s ease;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
}

.social-links-v3 a:hover {
    background: linear-gradient(135deg, #1E90FF 0%, #0056A3 100%);
    transform: translateY(-3px);
    box-shadow: 0 5px 20px rgba(30, 144, 255, 0.4);
}

/* Footer Links */
.footer-links-v3 h4 {
    font-family: 'Newsreader', serif;
    font-size: 1.2rem;
    font-weight: 700;
    color: white;
    margin-bottom: 1.5rem;
    position: relative;
    padding-bottom: 0.75rem;
}

.footer-links-v3 h4::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 50px;
    height: 2px;
    background: linear-gradient(90deg, #1E90FF 0%, transparent 100%);
}

.footer-links-v3 ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

.footer-links-v3 ul li {
    margin-bottom: 0.75rem;
}

.footer-links-v3 ul li a {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.95rem;
    color: rgba(255, 255, 255, 0.8);
    text-decoration: none;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
}

.footer-links-v3 ul li a::before {
    content: '›';
    font-size: 1.2rem;
    color: #1E90FF;
    transition: transform 0.3s ease;
}

.footer-links-v3 ul li a:hover {
    color: white;
    padding-left: 0.5rem;
}

.footer-links-v3 ul li a:hover::before {
    transform: translateX(5px);
}

/* Newsletter Section */
.footer-newsletter-v3 h4 {
    font-family: 'Newsreader', serif;
    font-size: 1.2rem;
    font-weight: 700;
    color: white;
    margin-bottom: 1.5rem;
    position: relative;
    padding-bottom: 0.75rem;
}

.footer-newsletter-v3 h4::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 50px;
    height: 2px;
    background: linear-gradient(90deg, #1E90FF 0%, transparent 100%);
}

.newsletter-desc {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.75);
    line-height: 1.6;
}

/* Copyright Section */
.copyright-v3 {
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding: 2rem 0;
    margin-top: 3rem;
}

.copyright-content p {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.7);
    margin: 0;
}

.copyright-content strong {
    color: white;
    font-weight: 600;
}

.credits {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    color: rgba(255, 255, 255, 0.6);
}

.developer-link {
    color: #1E90FF;
    text-decoration: none;
    transition: color 0.3s ease;
    font-weight: 500;
}

.developer-link:hover {
    color: white;
    text-decoration: underline;
}

/* Responsive Design */
@media (max-width: 991px) {
    .footer-about-v3 {
        padding-right: 0;
        margin-bottom: 2rem;
    }

    .footer-links-v3,
    .footer-newsletter-v3 {
        margin-bottom: 2rem;
    }
}

@media (max-width: 575px) {
    .footer-v3 {
        padding: 3rem 0 0;
    }

    .footer-tagline {
        font-size: 1rem;
    }

    .social-links-v3 a {
        width: 40px;
        height: 40px;
        font-size: 1.1rem;
    }

    .contact-item {
        font-size: 0.9rem;
    }

    .copyright-v3 {
        padding: 1.5rem 0;
    }
}
</style>
