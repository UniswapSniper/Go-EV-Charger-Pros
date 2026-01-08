/* ============================================
   Go EV Charger Pros - Advanced JavaScript V2
   Particles, Animations & Interactions
   ============================================ */

// ============ EmailJS Configuration ============
// IMPORTANT: Replace these with your actual EmailJS credentials
// Get them from https://www.emailjs.com/ (free account)
const EMAILJS_CONFIG = {
    PUBLIC_KEY: 'YOUR_PUBLIC_KEY_HERE',      // Get from EmailJS Dashboard > Account > API Keys
    SERVICE_ID: 'YOUR_SERVICE_ID_HERE',      // Get from EmailJS Dashboard > Email Services
    TEMPLATE_ID: 'YOUR_TEMPLATE_ID_HERE',    // Get from EmailJS Dashboard > Email Templates
};

// ============ DOM Ready ============
document.addEventListener('DOMContentLoaded', () => {
    initEmailJS();
    initParticles();
    initCursorGlow();
    initFormValidation();
    initScrollAnimations();
    initNavTabs();
    initServiceButtons();
    initPhoneFormatter();
});

// ============ INITIALIZE EMAILJS ============
function initEmailJS() {
    if (typeof emailjs !== 'undefined' && EMAILJS_CONFIG.PUBLIC_KEY !== 'YOUR_PUBLIC_KEY_HERE') {
        emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
        console.log('✅ EmailJS initialized successfully');
    } else if (EMAILJS_CONFIG.PUBLIC_KEY === 'YOUR_PUBLIC_KEY_HERE') {
        console.warn('⚠️ EmailJS not configured. Update EMAILJS_CONFIG in script.js with your credentials.');
        console.log('Get your free API keys at: https://www.emailjs.com/');
    }
}

// ============ PARTICLE SYSTEM ============
function initParticles() {
    const particleContainer = document.getElementById('particles');
    if (!particleContainer) return;

    const particleCount = 30;
    const colors = [
        'rgba(0,212,255,0.6)',
        'rgba(0,255,136,0.5)',
        'rgba(139,92,246,0.4)',
        'rgba(255,107,53,0.3)'
    ];

    for (let i = 0; i < particleCount; i++) {
        createParticle(particleContainer, colors);
    }

    // Continuously add new particles
    setInterval(() => {
        if (particleContainer.children.length < 40) {
            createParticle(particleContainer, colors);
        }
    }, 2000);
}

function createParticle(container, colors) {
    const particle = document.createElement('div');
    particle.className = 'particle';

    // Random properties
    const size = Math.random() * 4 + 2;
    const left = Math.random() * 100;
    const duration = Math.random() * 10 + 10;
    const delay = Math.random() * 5;
    const color = colors[Math.floor(Math.random() * colors.length)];

    particle.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${left}%;
        background: ${color};
        box-shadow: 0 0 ${size * 3}px ${color};
        animation-duration: ${duration}s;
        animation-delay: ${delay}s;
    `;

    container.appendChild(particle);

    // Remove particle after animation
    setTimeout(() => {
        if (particle.parentElement) {
            particle.remove();
        }
    }, (duration + delay) * 1000);
}

// ============ CURSOR GLOW EFFECT ============
function initCursorGlow() {
    const cursorGlow = document.getElementById('cursor-glow');
    if (!cursorGlow) return;

    let mouseX = 0, mouseY = 0;
    let glowX = 0, glowY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Smooth follow animation
    function animateGlow() {
        const speed = 0.08;
        glowX += (mouseX - glowX) * speed;
        glowY += (mouseY - glowY) * speed;

        cursorGlow.style.left = glowX + 'px';
        cursorGlow.style.top = glowY + 'px';

        requestAnimationFrame(animateGlow);
    }

    animateGlow();
}

// ============ FORM VALIDATION ============
function initFormValidation() {
    const form = document.getElementById('quote-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Validate
        if (!validateFormData(data)) return;

        // Show loading state
        const submitBtn = form.querySelector('.submit-btn');
        const btnText = submitBtn.querySelector('.btn-text');
        const originalText = btnText.textContent;

        btnText.innerHTML = '<span class="loading-spinner"></span>';
        submitBtn.disabled = true;
        submitBtn.style.pointerEvents = 'none';

        // Send email via EmailJS
        let emailSent = false;

        if (typeof emailjs !== 'undefined' && EMAILJS_CONFIG.PUBLIC_KEY !== 'YOUR_PUBLIC_KEY_HERE') {
            try {
                // Prepare template parameters
                const templateParams = {
                    from_name: data.name,
                    from_email: data.email,
                    phone: data.phone,
                    service: getServiceLabel(data.service),
                    to_email: 'your-email@gmail.com', // Will be set in EmailJS template
                };

                // Send email
                const response = await emailjs.send(
                    EMAILJS_CONFIG.SERVICE_ID,
                    EMAILJS_CONFIG.TEMPLATE_ID,
                    templateParams
                );

                console.log('✅ Email sent successfully:', response);
                emailSent = true;
                showToast('Quote request sent!', 'success');

            } catch (error) {
                console.error('❌ EmailJS Error:', error);
                showToast('Email service error. Please try again.', 'error');

                // Reset button on error
                btnText.textContent = originalText;
                submitBtn.disabled = false;
                submitBtn.style.pointerEvents = '';
                return;
            }
        } else {
            // EmailJS not configured - simulate success for demo
            console.warn('EmailJS not configured - simulating email send');
            await new Promise(resolve => setTimeout(resolve, 1500));
            emailSent = true;
        }

        // Success
        btnText.textContent = '✓ SENT!';
        submitBtn.style.background = 'linear-gradient(135deg, #00FF88, #00D4FF)';

        // Show modal
        showSuccessModal();

        // Reset form
        setTimeout(() => {
            form.reset();
            btnText.textContent = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
            submitBtn.style.pointerEvents = '';
        }, 3000);
    });

    // Add focus effects
    form.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');
        });
    });
}

function validateFormData(data) {
    const errors = [];

    // Name
    if (!data.name || data.name.trim().length < 2) {
        errors.push({ field: 'name', message: 'Please enter your name' });
    }

    // Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailRegex.test(data.email)) {
        errors.push({ field: 'email', message: 'Please enter a valid email' });
    }

    // Phone
    const phoneDigits = (data.phone || '').replace(/\D/g, '');
    if (phoneDigits.length < 10) {
        errors.push({ field: 'phone', message: 'Please enter a valid phone number' });
    }

    // Service
    if (!data.service) {
        errors.push({ field: 'service', message: 'Please select a service' });
    }

    if (errors.length > 0) {
        // Highlight first error
        const field = document.getElementById(errors[0].field);
        if (field) {
            field.style.borderColor = '#FF6B35';
            field.focus();

            // Show error toast
            showToast(errors[0].message, 'error');

            // Reset border on input
            field.addEventListener('input', () => {
                field.style.borderColor = '';
            }, { once: true });
        }
        return false;
    }

    return true;
}

// Helper function to get readable service label
function getServiceLabel(serviceCode) {
    const labels = {
        'residential': 'Residential Installation',
        'commercial': 'Commercial Installation',
        'upgrade': 'Panel Upgrade',
        'consultation': 'Free Consultation'
    };
    return labels[serviceCode] || serviceCode;
}

// ============ TOAST NOTIFICATIONS ============
function showToast(message, type = 'info') {
    // Remove existing toasts
    document.querySelectorAll('.toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    const bgColors = {
        error: 'linear-gradient(135deg, #FF6B35, #E55A28)',
        success: 'linear-gradient(135deg, #00FF88, #00D4FF)',
        info: 'linear-gradient(135deg, #00D4FF, #8B5CF6)'
    };

    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${bgColors[type]};
        color: white;
        font-weight: 600;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: toastSlide 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        font-family: 'Poppins', sans-serif;
        font-size: 0.9rem;
    `;

    // Add animation keyframes if not exists
    if (!document.getElementById('toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes toastSlide {
                from { transform: translateX(120%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes toastSlideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(120%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.style.animation = 'toastSlideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ============ SUCCESS MODAL ============
function showSuccessModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
}

// Close modal on backdrop click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        closeModal();
    }
});

// Close modal on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// Make closeModal available globally
window.closeModal = closeModal;

// ============ SCROLL ANIMATIONS ============
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('[data-aos]').forEach(el => {
        observer.observe(el);
    });

    // Trigger animations for elements already in view
    setTimeout(() => {
        document.querySelectorAll('[data-aos]').forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('aos-animate');
            }
        });
    }, 100);
}

// ============ NAV TABS ============
function initNavTabs() {
    const tabs = document.querySelectorAll('.nav-tab');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();

            // Remove active from all
            tabs.forEach(t => t.classList.remove('active'));

            // Add active to clicked
            tab.classList.add('active');

            // Add ripple effect
            createRipple(e, tab);
        });
    });
}

// ============ SERVICE BUTTONS ============
function initServiceButtons() {
    const buttons = document.querySelectorAll('.service-btn');

    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Create ripple effect
            createRipple(e, btn);

            // Toggle active state
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Scroll to form
            const form = document.getElementById('quote-form');
            if (form) {
                form.scrollIntoView({ behavior: 'smooth', block: 'center' });

                // Pre-select service in form
                const serviceSelect = document.getElementById('service');
                if (serviceSelect) {
                    const serviceType = btn.dataset.service;
                    if (serviceType === 'residential') {
                        serviceSelect.value = 'residential';
                    } else if (serviceType === 'commercial') {
                        serviceSelect.value = 'commercial';
                    }

                    // Trigger focus effect
                    serviceSelect.focus();
                }
            }
        });
    });
}

// ============ RIPPLE EFFECT ============
function createRipple(event, element) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);

    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${event.clientX - rect.left - size / 2}px;
        top: ${event.clientY - rect.top - size / 2}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    `;

    // Add animation keyframes if not exists
    if (!document.getElementById('ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            @keyframes ripple {
                to { transform: scale(2.5); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
}

// ============ PHONE FORMATTER ============
function initPhoneFormatter() {
    const phoneInput = document.getElementById('phone');
    if (!phoneInput) return;

    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');

        if (value.length > 10) {
            value = value.slice(0, 10);
        }

        if (value.length >= 6) {
            e.target.value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6)}`;
        } else if (value.length >= 3) {
            e.target.value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
        } else {
            e.target.value = value;
        }
    });
}

// ============ FEATURE CARDS TILT EFFECT ============
document.querySelectorAll('.feature-item').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 10;
        const rotateY = (x - centerX) / 10;

        card.style.transform = `perspective(1000px) rotateX(${-rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

// ============ HERO PARALLAX ============
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero');
    const scrolled = window.pageYOffset;

    if (hero && scrolled < hero.offsetHeight) {
        const heroContent = hero.querySelector('.hero-content');
        const heroBadges = hero.querySelectorAll('.floating-badge');

        if (heroContent) {
            heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
            heroContent.style.opacity = 1 - (scrolled / hero.offsetHeight) * 0.5;
        }

        heroBadges.forEach((badge, i) => {
            badge.style.transform = `translateY(${scrolled * (0.2 + i * 0.1)}px)`;
        });
    }
});

// ============ CONSOLE BRANDING ============
console.log(
    '%c⚡ Go EV Charger Pros',
    'font-size: 24px; font-weight: 900; color: #00D4FF; text-shadow: 0 0 10px rgba(0,212,255,0.5);'
);
console.log(
    '%cProfessional EV Charger Installation',
    'font-size: 14px; color: #FF6B35;'
);
console.log(
    '%cBuilt with ❤️ by Antigravity AI',
    'font-size: 12px; color: #6B7280;'
);
