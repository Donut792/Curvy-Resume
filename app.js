(() => {
    const bubbles = document.querySelectorAll('.job-bubble, .portrait-bubble, .skill-bubble, .journey-bubble');
    if (!bubbles.length) return;

    const PROXIMITY_RADIUS = 140; // px outside card where border starts waking up
    let rafId = null;
    let pointerX = -9999;
    let pointerY = -9999;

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