(() => {
    const bubbles = document.querySelectorAll('.job-bubble, .portrait-bubble, .skill-bubble, .journey-bubble, .download-bubble');
    if (!bubbles.length) return;

    const PROXIMITY_RADIUS = 140; // px outside card where border starts waking up
    let rafId = null;
    let pointerX = -9999;
    let pointerY = -9999;

    // Smooth behind-everything scroll parallax for the showcase window
    // Unified scroll parallax across Found Me, Work History, and How I Got Here
    const foundLayer = document.querySelector('.found-me .site-parallax-bg');
    const workSection = document.querySelector('.work-history');
    const workBackdrop = workSection?.querySelector('.work-parallax-backdrop');
    const showcase = document.querySelector('.parallax-showcase');
    const backdrop = showcase?.querySelector('.parallax-backdrop');
    // Collapsible descriptions inside skill bubbles (container resizes automatically)
    const skillBubbles = document.querySelectorAll('.skill-bubble');
    const redSection = document.querySelector('section.red');
    const skillGrid = redSection?.querySelector('.skill-grid');
    // Auto-scrolling single-item carousel inside .portrait-bubble (3s hold, 0.5s slide)
    const portraitBubble = document.querySelector('.portrait-bubble');
    const portraitTrack = portraitBubble?.querySelector('.portrait-track');
    const portraitSlides = portraitTrack ? Array.from(portraitTrack.querySelectorAll('img')) : [];

    if (portraitBubble && portraitTrack && portraitSlides.length > 1) {
        let slideIndex = 0;
        let carouselTimer = null;
        const HOLD_MS = 3000;

        const goToSlide = (nextIndex) => {
            slideIndex = ((nextIndex % portraitSlides.length) + portraitSlides.length) % portraitSlides.length;
            portraitTrack.style.transform = `translate3d(-${slideIndex * 100}%, 0, 0)`;
        };

        const scheduleNextSlide = () => {
            clearTimeout(carouselTimer);
            carouselTimer = setTimeout(() => {
                goToSlide(slideIndex + 1);
                scheduleNextSlide();
            }, HOLD_MS);
        };

        portraitBubble.addEventListener('pointerenter', () => clearTimeout(carouselTimer));
        portraitBubble.addEventListener('pointerleave', scheduleNextSlide);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearTimeout(carouselTimer);
            } else {
                scheduleNextSlide();
            }
        });

        scheduleNextSlide();
    }

    if (redSection && skillGrid && skillBubbles.length) {
        let heightRaf = null;
        let currentHeight = null;
        let targetHeight = null;

        const stepRedHeight = () => {
            if (currentHeight === null || targetHeight === null) {
                heightRaf = null;
                return;
            }

            currentHeight += (targetHeight - currentHeight) * 0.2;

            if (Math.abs(targetHeight - currentHeight) < 0.5) {
                currentHeight = null;
                targetHeight = null;
                redSection.style.minHeight = '';
                heightRaf = null;
                return;
            }

            redSection.style.minHeight = `${currentHeight.toFixed(1)}px`;
            heightRaf = requestAnimationFrame(stepRedHeight);
        };

            const scheduleRedHeight = () => {
            const startHeight = currentHeight ?? redSection.getBoundingClientRect().height;
            // Temporarily clear minHeight to read true natural layout height after state toggle
            const prevMin = redSection.style.minHeight;
            redSection.style.minHeight = '';
            const naturalHeight = redSection.getBoundingClientRect().height;
            redSection.style.minHeight = prevMin;

            currentHeight = startHeight;
            targetHeight = naturalHeight;

            if (!heightRaf) {
                heightRaf = requestAnimationFrame(stepRedHeight);
            }
        };

        skillBubbles.forEach((bubble) => {
            bubble.addEventListener('click', () => requestAnimationFrame(scheduleRedHeight));
            bubble.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    requestAnimationFrame(scheduleRedHeight);
                }
            });
        });
    }
    
    if (typeof KUTE !== 'undefined' && document.querySelector('#blob1') && document.querySelector('#blob2')) {
        const tween = KUTE.fromTo(
            '#blob1',
            { path: '#blob1' },
            { path: '#blob2' },
            { repeat: 999, duration: 3000, yoyo: true }
        );
        tween.start();
    }

    skillBubbles.forEach((bubble) => {
        const toggleDropdown = () => {
            const willOpen = !bubble.classList.contains('is-open');
            bubble.classList.toggle('is-open', willOpen);
            bubble.setAttribute('aria-expanded', String(willOpen));
        };

        bubble.addEventListener('click', toggleDropdown);
        bubble.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleDropdown();
            }
        });
    });

    if (foundLayer || (workSection && workBackdrop) || (showcase && backdrop)) {
        let scrollRaf = null;
        const PARALLAX_SPEED = 0.22;

        const updateAllParallax = () => {
            const scrollY = window.scrollY || window.pageYOffset || 0;
            const viewportH = window.innerHeight || document.documentElement.clientHeight;

            if (foundLayer) {
                const foundOffset = -(scrollY * PARALLAX_SPEED);
                foundLayer.style.setProperty('--page-py', `${foundOffset.toFixed(1)}px`);
            }

            if (workSection && workBackdrop) {
                const rect = workSection.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < viewportH) {
                    const progress = (rect.top + rect.height * 0.5 - viewportH * 0.5) / viewportH;
                    const workOffset = Math.max(-140, Math.min(140, -progress * 120));
                    workBackdrop.style.setProperty('--work-py', `${workOffset.toFixed(1)}px`);
                }
            }

            if (showcase && backdrop) {
                const rect = showcase.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < viewportH) {
                    const progress = (rect.top + rect.height * 0.5 - viewportH * 0.5) / viewportH;
                    const showcaseOffset = Math.max(-120, Math.min(120, -progress * 110));
                    backdrop.style.setProperty('--py', `${showcaseOffset.toFixed(1)}px`);
                }
            }

            scrollRaf = null;
        };

        window.addEventListener(
            'scroll',
            () => {
                if (!scrollRaf) {
                    scrollRaf = requestAnimationFrame(updateAllParallax);
                }
            },
            { passive: true }
        );

        window.addEventListener('resize', updateAllParallax, { passive: true });
        updateAllParallax();
    }

    const updateBubbles = () => {
        bubbles.forEach((bubble) => {
            const rect = bubble.getBoundingClientRect();
            const localX = pointerX - rect.left;
            const localY = pointerY - rect.top;

            // Distance from pointer to nearest edge of the bubble (0 when inside)
            const dx = Math.max(rect.left - pointerX, 0, pointerX - rect.right);
            const dy = Math.max(rect.top - pointerY, 0, pointerY - rect.bottom);
            const distance = Math.hypot(dx, dy);

            if (distance < PROXIMITY_RADIUS) {
                const intensity = 1 - distance / PROXIMITY_RADIUS;
                bubble.style.setProperty('--mx', `${localX}px`);
                bubble.style.setProperty('--my', `${localY}px`);
                bubble.style.setProperty('--glow-opacity', intensity.toFixed(3));
            } else {
                bubble.style.setProperty('--glow-opacity', '0');
            }
        });

        rafId = null;
    };

    window.addEventListener('pointermove', (e) => {
        pointerX = e.clientX;
        pointerY = e.clientY;

        if (!rafId) {
            rafId = requestAnimationFrame(updateBubbles);
        }
    });

    window.addEventListener('pointerleave', () => {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        bubbles.forEach((bubble) => bubble.style.setProperty('--glow-opacity', '0'));
    });

    // Vertical health-bar proficiency levels (clamped 0-100)
    const bars = document.querySelectorAll('.health-bar-col[data-level]');
    bars.forEach((bar) => {
        const raw = Number(bar.getAttribute('data-level'));
        const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 0;
        bar.style.setProperty('--fill', `${clamped}%`);
        const valueEl = bar.querySelector('.health-value');
        if (valueEl) {
            valueEl.textContent = String(clamped);
        }
    });
})();