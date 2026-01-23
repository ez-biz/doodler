/**
 * Animation Manager - Handles all animations using Anime.js
 */
class AnimationManager {
    constructor() {
        this.particles = [];
    }

    /**
     * Animate and dismiss loading screen
     */
    dismissLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (!loadingScreen) return;

        // Animate dots bouncing
        anime({
            targets: '.loading-dot',
            translateY: [-15, 0],
            duration: 400,
            delay: anime.stagger(100),
            loop: 2,
            direction: 'alternate',
            easing: 'easeInOutQuad'
        });

        // Animate logo letters
        anime({
            targets: '#loading-logo',
            scale: [1, 1.05, 1],
            duration: 600,
            easing: 'easeInOutQuad'
        });

        // Fade out after a short delay
        setTimeout(() => {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }, 1500);
    }

    /**
     * Initialize landing page animations
     */
    initLandingAnimations() {
        // Dismiss loading screen first
        this.dismissLoadingScreen();

        // Animate logo
        anime({
            targets: '#landing-page h1',
            translateY: [-30, 0],
            opacity: [0, 1],
            duration: 1000,
            easing: 'easeOutExpo'
        });

        // Animate tagline
        anime({
            targets: '#landing-page p',
            translateY: [20, 0],
            opacity: [0, 1],
            duration: 800,
            delay: 300,
            easing: 'easeOutExpo'
        });

        // Animate card
        anime({
            targets: '.glass-card',
            translateY: [40, 0],
            opacity: [0, 1],
            duration: 800,
            delay: 500,
            easing: 'easeOutExpo'
        });

        // Create floating particles
        this.createParticles();
    }

    /**
     * Create animated background particles
     */
    createParticles() {
        const container = document.getElementById('particles');
        if (!container) return;

        container.innerHTML = '';
        const colors = ['#8b5cf6', '#ec4899', '#06b6d4', '#22c55e'];

        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];
            particle.style.animationDelay = `${Math.random() * 5}s`;
            particle.style.animationDuration = `${3 + Math.random() * 4}s`;
            container.appendChild(particle);

            // Animate each particle
            anime({
                targets: particle,
                translateX: () => anime.random(-100, 100),
                translateY: () => anime.random(-100, 100),
                scale: [0.5, 1, 0.5],
                opacity: [0.3, 0.7, 0.3],
                duration: () => anime.random(3000, 6000),
                loop: true,
                easing: 'easeInOutSine'
            });
        }
    }

    /**
     * Page transition animation
     */
    pageTransition(hideElement, showElement, callback) {
        // Fade out current page
        anime({
            targets: hideElement,
            opacity: 0,
            translateY: -20,
            duration: 300,
            easing: 'easeInExpo',
            complete: () => {
                hideElement.classList.add('hidden');
                showElement.classList.remove('hidden');

                // Fade in new page
                anime({
                    targets: showElement,
                    opacity: [0, 1],
                    translateY: [20, 0],
                    duration: 400,
                    easing: 'easeOutExpo',
                    complete: callback
                });
            }
        });
    }

    /**
     * Button click animation
     */
    buttonPulse(element) {
        anime({
            targets: element,
            scale: [1, 0.95, 1],
            duration: 200,
            easing: 'easeInOutQuad'
        });
    }

    /**
     * Score popup animation
     */
    scorePopup(element, points) {
        const popup = document.createElement('div');
        popup.className = 'absolute text-2xl font-bold text-neon-green pointer-events-none';
        popup.textContent = `+${points}`;
        popup.style.left = '50%';
        popup.style.top = '50%';
        element.appendChild(popup);

        anime({
            targets: popup,
            translateY: -50,
            translateX: '-50%',
            opacity: [1, 0],
            scale: [1, 1.5],
            duration: 1000,
            easing: 'easeOutExpo',
            complete: () => popup.remove()
        });
    }

    /**
     * Correct guess celebration
     */
    correctGuessAnimation(playerElement) {
        anime({
            targets: playerElement,
            backgroundColor: ['rgba(34, 197, 94, 0.3)', 'rgba(34, 197, 94, 0.1)'],
            scale: [1, 1.05, 1],
            duration: 500,
            easing: 'easeOutElastic(1, .5)'
        });
    }

    /**
     * Floating emoji animation
     */
    floatingEmoji(emoji, x, y) {
        const container = document.getElementById('floating-reactions');
        if (!container) return;

        const el = document.createElement('div');
        el.className = 'floating-emoji';
        el.textContent = emoji;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        container.appendChild(el);

        anime({
            targets: el,
            translateY: -150,
            opacity: [1, 0],
            scale: [1, 1.5],
            rotate: anime.random(-30, 30),
            duration: 2000,
            easing: 'easeOutExpo',
            complete: () => el.remove()
        });
    }

    /**
     * Confetti explosion
     */
    confetti(x, y, count = 50) {
        const container = document.getElementById('floating-reactions');
        if (!container) return;

        const colors = ['#ff00ff', '#00ffff', '#8b5cf6', '#22c55e', '#fbbf24', '#ef4444'];

        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
            `;
            container.appendChild(particle);

            anime({
                targets: particle,
                translateX: anime.random(-200, 200),
                translateY: anime.random(-200, 400),
                rotate: anime.random(0, 720),
                scale: [1, 0],
                opacity: [1, 0],
                duration: anime.random(1000, 2000),
                easing: 'easeOutExpo',
                complete: () => particle.remove()
            });
        }
    }

    /**
     * Timer warning pulse
     */
    timerWarning(element) {
        anime({
            targets: element,
            scale: [1, 1.1, 1],
            duration: 500,
            loop: true,
            easing: 'easeInOutQuad'
        });
    }

    /**
     * Podium animation for game over
     */
    animatePodium() {
        anime({
            targets: '.podium-item',
            translateY: [100, 0],
            opacity: [0, 1],
            delay: anime.stagger(200, { from: 'center' }),
            duration: 800,
            easing: 'easeOutElastic(1, .6)'
        });
    }

    /**
     * Staggered list animation
     */
    staggerList(selector) {
        anime({
            targets: selector,
            translateX: [-20, 0],
            opacity: [0, 1],
            delay: anime.stagger(100),
            duration: 400,
            easing: 'easeOutExpo'
        });
    }

    /**
     * Shake animation (for errors)
     */
    shake(element) {
        anime({
            targets: element,
            translateX: [-10, 10, -10, 10, 0],
            duration: 400,
            easing: 'easeInOutQuad'
        });
    }

    /**
     * Typewriter effect for word reveal
     */
    typeWriter(element, text, speed = 50) {
        element.textContent = '';
        let i = 0;

        const type = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            }
        };

        type();
    }
}

// Global animation manager instance
window.animationManager = new AnimationManager();
