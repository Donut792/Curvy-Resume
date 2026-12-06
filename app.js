(() => {
    const bubbles = document.querySelectorAll('.job-bubble, .portrait-bubble, .skill-bubble, .journey-bubble');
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