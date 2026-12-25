/**
 * Portfolio Interactive Scroll Choreography
 * Uses GSAP + ScrollTrigger with matchMedia for responsive & reduced-motion support.
 */
(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = ['hero', 'about', 'experience', 'skills', 'projects', 'creative', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  // Header scroll state & active nav highlight
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);

    const scrollPos = window.scrollY + window.innerHeight * 0.35;
    let activeId = 'hero';

    for (const sec of sections) {
      const sectionTop = sec.getBoundingClientRect().top + window.scrollY;
      if (sectionTop <= scrollPos) {
        activeId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute('data-nav');
      link.classList.toggle('is-active', target === activeId);
    });
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  const cursorGlow = document.querySelector('.cursor-glow');
  if (cursorGlow && window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    window.addEventListener('pointermove', (event) => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
      cursorGlow.classList.add('is-visible');
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => {
      cursorGlow.classList.remove('is-visible');
    });
  }

  const cinematicMotion = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  const cinematicAvailable = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const updatePortraitMode = () => {
    document.documentElement.classList.toggle('static-portrait', !cinematicMotion.matches || !cinematicAvailable);
  };
  cinematicMotion.addEventListener('change', updatePortraitMode);
  updatePortraitMode();

  // Guard if GSAP failed to load
  if (!cinematicAvailable) {
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  /**
   * Calculates horizontal distance from viewport center to the center
   * of the left 40% column in Section 2, keeping the portrait centered there.
   */
  function getLeftAnchorOffset() {
    const leftCol = document.querySelector('.about-left-column');
    if (!leftCol) return -window.innerWidth * 0.25;
    const rect = leftCol.getBoundingClientRect();
    const targetCenterX = rect.left + rect.width / 2;
    const viewportCenterX = window.innerWidth / 2;
    return targetCenterX - viewportCenterX;
  }

  const mm = gsap.matchMedia();

  // =========================================================================
  // Desktop (>= 1024px) & Motion Allowed: Full Cinematic Scroll Transition
  // =========================================================================
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    // Subtle initial entrance for Hero elements
    gsap.from('#hero-copy > *', {
      y: 22,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.from('#portrait-rig', {
      y: 28,
      opacity: 0,
      duration: 1.05,
      delay: 0.15,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.from('.orbit-node, .orbit-pill', {
      scale: 0.85,
      opacity: 0,
      duration: 0.85,
      stagger: 0.05,
      delay: 0.25,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      immediateRender: false,
    });

    // Main Hero -> About Scroll-Driven Portrait & Orbital Transition
    const transitionTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#about',
        start: 'top bottom',
        end: 'top 12%',
        scrub: 0.9,
        invalidateOnRefresh: true,
      },
    });

    // 1. Portrait smoothly flies to the left 40% column, scales down slightly, with 3D depth
    transitionTl
      .to(
        '#portrait-rig',
        {
          x: () => getLeftAnchorOffset(),
          y: () => -window.innerHeight * 0.08,
          scale: 0.96,
          rotateY: 3,
          ease: 'power2.inOut',
        },
        0
      )
      .to(
        '#portrait-rig',
        {
          rotateY: 0,
          ease: 'power1.out',
        },
        0.55
      )
      // 2. Soft radial studio aura follows portrait to left column
      .to(
        '#portrait-aura',
        {
          x: () => getLeftAnchorOffset(),
          y: () => -window.innerHeight * 0.06,
          scale: 0.88,
          ease: 'power2.inOut',
        },
        0
      )
      // 3. Hero copy & scroll indicator lift and fade out
      .to(
        '#hero-copy',
        {
          y: -48,
          opacity: 0,
          ease: 'power2.in',
        },
        0
      )
      .to(
        '#scroll-indicator',
        {
          y: 20,
          opacity: 0,
          ease: 'power2.in',
        },
        0
      )
      // 4. Orbital rings rotate, contract, and fade out
      .to(
        '#hero-orbits',
        {
          rotation: 10,
          scale: 0.75,
          opacity: 0,
          ease: 'power2.inOut',
        },
        0
      );

    // Individual orbital icons glide along tangential paths while fading
    const orbitNodes = gsap.utils.toArray('.orbit-node');
    orbitNodes.forEach((node, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      transitionTl.to(
        node,
        {
          x: dir * 42,
          y: -36 + idx * 4,
          scale: 0.55,
          opacity: 0,
          ease: 'power2.in',
        },
        0
      );
    });

    gsap.fromTo(
      '#portrait-rig, #portrait-aura',
      { autoAlpha: 1 },
      {
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#experience',
          start: 'top bottom',
          end: 'top 96%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      }
    );

    // 5. Reveal small floating tech satellites & anchor tag around left-anchored portrait
    transitionTl
      .to(
        '#about-satellites',
        {
          opacity: 1,
          ease: 'power2.out',
        },
        0.55
      )
      .to(
        '#about-anchor-meta',
        {
          opacity: 1,
          y: 0,
          ease: 'power2.out',
        },
        0.65
      );

    // 6. Subtle background parallax across the entire cinematic wrapper
    gsap.to('.bg-circle--1', {
      y: -90,
      scrollTrigger: {
        trigger: '#cinematic-wrapper',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
      },
    });

    gsap.to('.bg-circle--2', {
      y: -130,
      scrollTrigger: {
        trigger: '#cinematic-wrapper',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
      },
    });

    gsap.to('.bg-glow--about', {
      y: -70,
      x: -30,
      scrollTrigger: {
        trigger: '#about',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2,
      },
    });

    return () => {
      transitionTl.kill();
    };
  });

  // =========================================================================
  // All Viewports (Motion Allowed): Editorial Text, Timeline & Skill Reveals
  // =========================================================================
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Staggered reveal items in Section 2
    const revealItems = gsap.utils.toArray('.reveal-item');
    revealItems.forEach((item) => {
      gsap.from(item, {
        y: 24,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: item,
          start: 'top 86%',
          once: true,
        },
      });
    });

    // Vertical timeline line draw + staggered items
    const timelineLine = document.querySelector('.timeline-line');
    if (timelineLine) {
      gsap.from(timelineLine, {
        scaleY: 0,
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#experience-timeline',
          start: 'top 82%',
          once: true,
        },
      });
    }

    const timelineItems = gsap.utils.toArray('.timeline-item');
    if (timelineItems.length) {
      gsap.from(timelineItems, {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.16,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#experience-timeline',
          start: 'top 82%',
          once: true,
        },
      });
    }

    // Skill chips subtle staggered entrance per group
    const skillGroups = gsap.utils.toArray('.skill-chips');
    skillGroups.forEach((group) => {
      const chips = group.querySelectorAll('.skill-chip');
      gsap.from(chips, {
        y: 14,
        opacity: 0,
        duration: 0.55,
        stagger: 0.045,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 88%',
          once: true,
        },
      });
    });
  });

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    mm.revert();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  });
})();
