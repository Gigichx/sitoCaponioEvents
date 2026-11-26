// ============================================
// FIX: Previeni apertura automatica link su mobile
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    const externalLinks = document.querySelectorAll('.collaboratore-tags a');

    externalLinks.forEach(link => {
        link.removeAttribute('target');
        link.removeAttribute('rel');

        link.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            const url = this.getAttribute('href');
            if (url) {
                window.open(url, '_blank', 'noopener,noreferrer');
            }
        });
    });

    console.log('✅ Fix mobile auto-open applicato');
});

// Navbar scroll effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Form submission with Formspree
const contactForm = document.querySelector('form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitButton = contactForm.querySelector('.submit-button');
        const originalText = submitButton.textContent;

        // Disable button and show loading state
        submitButton.disabled = true;
        submitButton.textContent = 'Invio in corso...';
        submitButton.style.opacity = '0.7';
        submitButton.style.cursor = 'not-allowed';

        try {
            const formData = new FormData(contactForm);
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                // Show success message
                submitButton.textContent = 'Messaggio inviato! ✓';
                submitButton.style.background = '#28a745';
                submitButton.style.borderColor = '#28a745';

                // Reset form
                contactForm.reset();

                // Reset button after 3 seconds
                setTimeout(() => {
                    submitButton.textContent = originalText;
                    submitButton.style.background = '';
                    submitButton.style.borderColor = '';
                    submitButton.disabled = false;
                    submitButton.style.opacity = '1';
                    submitButton.style.cursor = 'pointer';
                }, 3000);

                // Show success notification
                showNotification('Grazie per averci contattato! Ti risponderemo al più presto.', 'success');
            } else {
                throw new Error('Errore nell\'invio del messaggio');
            }
        } catch (error) {
            // Show error message
            submitButton.textContent = 'Errore - Riprova';
            submitButton.style.background = '#dc3545';
            submitButton.style.borderColor = '#dc3545';

            setTimeout(() => {
                submitButton.textContent = originalText;
                submitButton.style.background = '';
                submitButton.style.borderColor = '';
                submitButton.disabled = false;
                submitButton.style.opacity = '1';
                submitButton.style.cursor = 'pointer';
            }, 3000);

            showNotification('Si è verificato un errore. Per favore, riprova più tardi.', 'error');
        }
    });
}

// Notification function
function showNotification(message, type) {
    // Remove existing notification if any
    const existingNotification = document.querySelector('.form-notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = `form-notification form-notification-${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove after 5 seconds with fade out
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100px)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.8s ease forwards';
        }
    });
}, observerOptions);

document.querySelectorAll('.service-card, .portfolio-item, .contact-item, .strumentazione-card, .collaboratore-card, .album-item, .descrizione-card').forEach(el => {
    observer.observe(el);
});

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
        heroContent.style.opacity = 1 - (scrolled * 0.002);
    }
});

// Add hover effect to portfolio items
document.querySelectorAll('.portfolio-item').forEach(item => {
    item.addEventListener('mouseenter', function () {
        this.style.zIndex = '10';
    });
    item.addEventListener('mouseleave', function () {
        this.style.zIndex = '1';
    });
});

// Animate numbers on scroll (for future stats section)
function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        element.textContent = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Enhanced scroll reveal for sections
const revealSections = () => {
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        const sectionTop = section.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;

        if (sectionTop < windowHeight * 0.75) {
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }
    });
};

// Initialize sections with hidden state
document.querySelectorAll('section').forEach(section => {
    if (!section.classList.contains('hero')) {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    }
});

window.addEventListener('scroll', revealSections);
revealSections(); // Initial check

// Create floating particles effect in hero
const createParticles = () => {
    const hero = document.querySelector('.hero');
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 4 + 2 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = 'rgba(230, 57, 70, 0.3)';
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animation = `float ${Math.random() * 10 + 10}s ease-in-out infinite`;
        particle.style.animationDelay = Math.random() * 5 + 's';
        hero.appendChild(particle);
    }
};

// Add float animation
const style = document.createElement('style');
style.textContent = `
            @keyframes float {
                0%, 100% { transform: translateY(0) translateX(0); }
                33% { transform: translateY(-30px) translateX(20px); }
                66% { transform: translateY(-10px) translateX(-20px); }
            }
        `;
document.head.appendChild(style);

createParticles();

// Add ripple effect on CTA button click
document.querySelectorAll('.cta-button, .submit-button').forEach(button => {
    button.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.5)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s ease-out';
        ripple.style.pointerEvents = 'none';

        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    });
});

// Add ripple animation
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
document.head.appendChild(rippleStyle);

// Portfolio mobile tap/click functionality
document.querySelectorAll('.portfolio-item').forEach(item => {
    // Hover effect per desktop
    item.addEventListener('mouseenter', function () {
        this.style.zIndex = '10';
    });

    item.addEventListener('mouseleave', function () {
        this.style.zIndex = '1';
    });

    // Click/tap functionality
    item.addEventListener('click', function (e) {
        // Se il click è sul link "Vedi di più", non fare nulla (lascia che il link funzioni)
        if (e.target.closest('.portfolio-link')) {
            return;
        }

        // Altrimenti mostra/nascondi le info
        document.querySelectorAll('.portfolio-item').forEach(otherItem => {
            if (otherItem !== this) {
                otherItem.classList.remove('active');
            }
        });

        this.classList.toggle('active');
    });
});

// ============================================
// EVENTI IN PROGRAMMA - MODAL FUNCTIONALITY
// Aggiungi questo codice alla fine del tuo file script.js
// ============================================

const eventoModal = document.getElementById('eventoModal');
const eventoItems = document.querySelectorAll('.evento-item');
const modalClose = document.querySelector('.evento-modal-close');
const modalPosterContainer = document.querySelector('.evento-modal-poster');

// Apri modal quando si clicca su un evento
eventoItems.forEach(item => {
    item.addEventListener('click', function () {
        // Trova l'immagine o il placeholder nell'evento cliccato
        const posterImg = this.querySelector('.evento-poster img');
        const posterPlaceholder = this.querySelector('.placeholder-poster');

        // Pulisci il contenuto del modal
        modalPosterContainer.innerHTML = '';

        if (posterImg) {
            // Se c'è un'immagine reale, clonala e mostrala nel modal
            const modalImg = document.createElement('img');
            modalImg.src = posterImg.src;
            modalImg.alt = posterImg.alt;
            modalPosterContainer.appendChild(modalImg);
        } else if (posterPlaceholder) {
            // Se c'è solo il placeholder, clonalo
            const clonedPlaceholder = posterPlaceholder.cloneNode(true);
            clonedPlaceholder.classList.remove('placeholder-poster');
            clonedPlaceholder.classList.add('placeholder-poster-large');
            modalPosterContainer.appendChild(clonedPlaceholder);
        }

        // Mostra il modal
        eventoModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
});

// Chiudi modal cliccando sulla X
if (modalClose) {
    modalClose.addEventListener('click', function (e) {
        e.stopPropagation();
        eventoModal.classList.remove('active');
        document.body.style.overflow = '';
    });
}

// Chiudi modal cliccando fuori dall'immagine
if (eventoModal) eventoModal.addEventListener('click', function (e) {
    if (e.target === eventoModal) {
        eventoModal.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Chiudi modal con tasto ESC
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && eventoModal && eventoModal.classList.contains('active')) {
        eventoModal.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// ============================================
// SERVIZI STACK CAROUSEL
// ============================================

class ServiziStackCarousel {
    constructor() {
        this.container = document.querySelector('.servizi-stack');
        if (!this.container) return;

        this.cards = Array.from(document.querySelectorAll('.servizio-stack-card'));
        this.currentIndex = 0;
        this.totalCards = this.cards.length;
        this.isAnimating = false;

        this.init();
    }

    init() {
        // Imposta posizioni iniziali
        this.updateCardPositions();

        // Event listeners controlli
        document.querySelector('.stack-control.prev')?.addEventListener('click', () => this.prev());
        document.querySelector('.stack-control.next')?.addEventListener('click', () => this.next());

        // Event listeners indicatori
        document.querySelectorAll('.indicator').forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // Swipe support per mobile
        this.initSwipeSupport();

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prev();
            if (e.key === 'ArrowRight') this.next();
        });

        console.log('✅ Stack Carousel inizializzato');
    }

    updateCardPositions() {
        this.cards.forEach((card, index) => {
            // Rimuovi tutte le classi
            card.classList.remove('active', 'behind-1', 'behind-2', 'behind-3', 'exit-left', 'exit-right');

            const position = (index - this.currentIndex + this.totalCards) % this.totalCards;

            if (position === 0) {
                card.classList.add('active');
            } else if (position === 1) {
                card.classList.add('behind-1');
            } else if (position === 2) {
                card.classList.add('behind-2');
            } else if (position === 3) {
                card.classList.add('behind-3');
            }
        });

        // Aggiorna indicatori
        document.querySelectorAll('.indicator').forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentIndex);
        });
    }

    next() {
        if (this.isAnimating) return;

        this.isAnimating = true;

        // Animazione exit per la card corrente
        const currentCard = this.cards[this.currentIndex];
        currentCard.classList.add('exit-left');

        // Aspetta l'animazione prima di aggiornare
        setTimeout(() => {
            this.currentIndex = (this.currentIndex + 1) % this.totalCards;
            this.updateCardPositions();
            this.isAnimating = false;
        }, 300);
    }

    prev() {
        if (this.isAnimating) return;

        this.isAnimating = true;

        const currentCard = this.cards[this.currentIndex];
        currentCard.classList.add('exit-right');

        setTimeout(() => {
            this.currentIndex = (this.currentIndex - 1 + this.totalCards) % this.totalCards;
            this.updateCardPositions();
            this.isAnimating = false;
        }, 300);
    }

    goToSlide(index) {
        if (this.isAnimating || index === this.currentIndex) return;

        this.isAnimating = true;

        const direction = index > this.currentIndex ? 'exit-left' : 'exit-right';
        const currentCard = this.cards[this.currentIndex];
        currentCard.classList.add(direction);

        setTimeout(() => {
            this.currentIndex = index;
            this.updateCardPositions();
            this.isAnimating = false;
        }, 300);
    }

    initSwipeSupport() {
        let touchStartX = 0;
        let touchEndX = 0;

        this.container.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        this.container.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe();
        }, { passive: true });

        const handleSwipe = () => {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    this.next(); // Swipe left
                } else {
                    this.prev(); // Swipe right
                }
            }
        };

        this.handleSwipe = handleSwipe;
    }
}

// Inizializza al caricamento
document.addEventListener('DOMContentLoaded', () => {
    new ServiziStackCarousel();
});

// ============================================
// ALBUM MODAL FUNCTIONALITY
// ============================================

const albumModal = document.getElementById('albumModal');
const albumItems = document.querySelectorAll('.album-preview-item');
const albumModalClose = document.querySelector('.album-modal-close');
const albumModalImg = document.querySelector('.album-modal-img');

// Apri modal quando si clicca su una foto
albumItems.forEach(item => {
    item.addEventListener('click', function () {
        const img = this.querySelector('img');
        if (img) {
            albumModalImg.src = img.dataset.full || img.src;
            albumModalImg.alt = img.alt;
            albumModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    });
});

// Chiudi modal cliccando sulla X
if (albumModalClose) {
    albumModalClose.addEventListener('click', function (e) {
        e.stopPropagation();
        albumModal.classList.remove('active');
        document.body.style.overflow = '';
    });
}

// Chiudi modal cliccando fuori dall'immagine
albumModal?.addEventListener('click', function (e) {
    if (e.target === albumModal) {
        albumModal.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Chiudi modal con tasto ESC
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && albumModal?.classList.contains('active')) {
        albumModal.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Previeni click destro sulle immagini album e galleria
document.querySelectorAll('.album-preview-item img, .galleria-item img, .album-modal-img').forEach(img => {
    img.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        return false;
    });

    // Previeni drag
    img.addEventListener('dragstart', function (e) {
        e.preventDefault();
        return false;
    });
});

// Gestione portfolio icon - click manuale
document.querySelectorAll('.portfolio-link-icon').forEach(icon => {
    icon.style.cursor = 'pointer';

    icon.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();

        const url = this.getAttribute('data-url');
        if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    });
});

// ============================================
// CAROUSEL EVENTI MOBILE ADAPTATION
// ============================================
document.addEventListener("DOMContentLoaded", () => {
    const carousel = document.querySelector("#eventiCarousel");
    if (!carousel) return;

    const inner = carousel.querySelector(".carousel-inner");
    const indicatorsContainer = carousel.querySelector(".carousel-indicators");
    if (!inner) return;

    const isMobile = () => window.matchMedia("(max-width: 767.98px)").matches;

    // Salviamo l'HTML originale per ripristino
    const originalHTML = inner.innerHTML;
    const originalIndicatorsHTML = indicatorsContainer ? indicatorsContainer.innerHTML : "";

    const rebuildIndicators = (count) => {
        if (!indicatorsContainer) return;
        indicatorsContainer.innerHTML = "";
        for (let i = 0; i < count; i++) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.setAttribute("data-bs-target", "#eventiCarousel");
            btn.setAttribute("data-bs-slide-to", i);
            btn.ariaLabel = `Slide ${i + 1}`;
            if (i === 0) {
                btn.className = "active";
                btn.setAttribute("aria-current", "true");
            }
            indicatorsContainer.appendChild(btn);
        }
    };

    const buildMobileSlides = () => {
        const cols = Array.from(inner.querySelectorAll(".evento-col"));
        if (cols.length === 0) return;

        inner.innerHTML = "";
        cols.forEach((col, index) => {
            const slide = document.createElement("div");
            slide.className = "carousel-item" + (index === 0 ? " active" : "");

            const row = document.createElement("div");
            row.className = "row g-4 justify-content-center";

            const colClone = col.cloneNode(true);
            colClone.className = "col-12 evento-col"; // Forza col-12 su mobile

            row.appendChild(colClone);
            slide.appendChild(row);
            inner.appendChild(slide);
        });

        rebuildIndicators(cols.length);
        reinitCarousel();
        reinitModalListeners();
    };

    const reinitCarousel = () => {
        // Reinizializza l'istanza di Bootstrap
        if (typeof bootstrap !== 'undefined' && bootstrap.Carousel) {
            const bsCarousel = bootstrap.Carousel.getOrCreateInstance(carousel);
            bsCarousel.dispose();
            new bootstrap.Carousel(carousel, {
                ride: 'carousel',
                interval: 5000
            });
        }
    };

    const reinitModalListeners = () => {
        const newEventoItems = inner.querySelectorAll('.evento-item');
        const eventoModal = document.getElementById('eventoModal');
        const modalPosterContainer = document.querySelector('.evento-modal-poster');

        newEventoItems.forEach(item => {
            item.addEventListener('click', function () {
                const posterImg = this.querySelector('.evento-poster img');
                const posterPlaceholder = this.querySelector('.placeholder-poster');
                modalPosterContainer.innerHTML = '';

                if (posterImg) {
                    const modalImg = document.createElement('img');
                    modalImg.src = posterImg.src;
                    modalImg.alt = posterImg.alt;
                    modalPosterContainer.appendChild(modalImg);
                } else if (posterPlaceholder) {
                    const clonedPlaceholder = posterPlaceholder.cloneNode(true);
                    clonedPlaceholder.classList.remove('placeholder-poster');
                    clonedPlaceholder.classList.add('placeholder-poster-large');
                    modalPosterContainer.appendChild(clonedPlaceholder);
                }
                eventoModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });
    };

    const apply = () => {
        if (isMobile()) {
            // Se siamo già in modalità mobile e abbiamo già splitato, non rifare tutto
            if (inner.querySelectorAll('.carousel-item').length > 4) return;
            buildMobileSlides();
        } else {
            // Se siamo in modalità desktop e abbiamo gli indicatori mobile, ripristina
            if (indicatorsContainer && indicatorsContainer.querySelectorAll('button').length > 4) {
                inner.innerHTML = originalHTML;
                indicatorsContainer.innerHTML = originalIndicatorsHTML;
                reinitCarousel();
                reinitModalListeners();
            }
        }
    };

    // Prima applicazione
    apply();

    // Ricalcolo al resize (con debounce leggero)
    let t;
    window.addEventListener("resize", () => {
        clearTimeout(t);
        t = setTimeout(apply, 200);
    });
});

// ============================================
// GENERIC CAROUSEL MOBILE ADAPTATION (Collaboratori, Artisti)
// ============================================
(function () {
    function setupResponsiveCarousel({ carouselId, cardSelector, targetSelectorForIndicators, colClassMobile = 'col-12' }) {
        const carousel = document.getElementById(carouselId);
        if (!carousel) return;
        const inner = carousel.querySelector('.carousel-inner');
        const indicatorsContainer = carousel.querySelector('.carousel-indicators');
        if (!inner) return;

        const isMobile = () => window.matchMedia('(max-width: 767.98px)').matches;

        const state = {
            originalHTML: inner.innerHTML,
            originalIndicators: indicatorsContainer ? indicatorsContainer.innerHTML : '',
            applied: false
        };

        const rebuildIndicators = (count) => {
            if (!indicatorsContainer) return;
            indicatorsContainer.innerHTML = '';
            for (let i = 0; i < count; i++) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.setAttribute('data-bs-target', `#${carouselId}`);
                btn.setAttribute('data-bs-slide-to', i);
                btn.ariaLabel = `Slide ${i + 1}`;
                if (i === 0) {
                    btn.className = 'active';
                    btn.setAttribute('aria-current', 'true');
                }
                indicatorsContainer.appendChild(btn);
            }
        };

        const reinitCarousel = () => {
            if (typeof bootstrap !== 'undefined' && bootstrap.Carousel) {
                const instance = bootstrap.Carousel.getOrCreateInstance(carousel);
                instance.dispose();
                new bootstrap.Carousel(carousel, {
                    ride: 'carousel',
                    interval: 5000
                });
            }
        };

        const buildMobileSlides = () => {
            const cards = Array.from(inner.querySelectorAll(cardSelector));
            if (cards.length === 0) return;

            inner.innerHTML = '';
            cards.forEach((card, index) => {
                const col = card.parentElement ? card.parentElement.cloneNode(true) : card.cloneNode(true);
                // Forza la colonna mobile a tutta larghezza
                if (col.classList) {
                    col.className = colClassMobile;
                }

                const row = document.createElement('div');
                row.className = 'row g-4 justify-content-center';
                row.appendChild(col);

                const slide = document.createElement('div');
                slide.className = 'carousel-item' + (index === 0 ? ' active' : '');
                slide.appendChild(row);

                inner.appendChild(slide);
            });

            rebuildIndicators(cards.length);
            reinitCarousel();
        };

        const apply = () => {
            if (isMobile()) {
                if (!state.applied) {
                    buildMobileSlides();
                    state.applied = true;
                }
            } else {
                if (state.applied) {
                    inner.innerHTML = state.originalHTML;
                    if (indicatorsContainer) indicatorsContainer.innerHTML = state.originalIndicators;
                    reinitCarousel();
                    state.applied = false;
                }
            }
        };

        // First run
        apply();
        // Debounced resize
        let timer;
        window.addEventListener('resize', () => {
            clearTimeout(timer);
            timer = setTimeout(apply, 200);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        setupResponsiveCarousel({
            carouselId: 'collaboratoriCarousel',
            cardSelector: '.collaboratore-card',
            colClassMobile: 'col-12'
        });
        setupResponsiveCarousel({
            carouselId: 'artistiCarousel',
            cardSelector: '.artista-card',
            colClassMobile: 'col-12'
        });
    });
})();
