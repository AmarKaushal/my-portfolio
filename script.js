/* ═══════════════════════════════════════════════════════
   AMAR KAUSHAL — PORTFOLIO  |  script.js
   Executive Obsidian Slate + Refined Cobalt Blue Edition
   Features:
     • Letter-by-letter drop-and-land entrance on AMAR KAUSHAL
     • Dual-ring custom slate/blue glow cursor (disabled on coarse pointers)
     • Scroll-reactive ambient slate/cobalt constellation canvas
     • Smooth rAF scroll-progress bar, hero parallax & scroll-cue fade
     • Interactive card cursor spotlight + subtle 3D tilt on desktop
     • Animated Bento stat counters on scroll
     • Mobile hamburger dropdown toggle + keyboard/outside-click close
     • IntersectionObserver in-place pop-ups, word masks & scramble decode
     • Active navbar link highlighting on scroll + smooth anchor scrolling
     • One-click Copy Email with "Copied! ✓" feedback & toast notification
════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────
   CONFIGURATION
   Replace with your real email before deploying
   (also update data-email on #copyEmailBtn in index.html)
───────────────────────────────────────────── */
const CONTACT_EMAIL = 'amarkaushal@example.com';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_COARSE_POINTER = window.matchMedia('(pointer: coarse)').matches;

/* ═══════════════════════════════════════════
   0. HERO NAME — LETTER-BY-LETTER DROP & LAND
═══════════════════════════════════════════ */
(function initHeroNameDrop() {
  const heroName = document.getElementById('heroName');
  if (!heroName) return;

  const fullText = heroName.textContent.trim().replace(/\s+/g, ' ');
  if (!fullText) return;

  heroName.setAttribute('aria-label', fullText);
  heroName.textContent = '';

  let letterIndex = 0;
  const letterEls = [];

  fullText.split(' ').forEach((word) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'hero-word';
    wordSpan.setAttribute('aria-hidden', 'true');

    Array.from(word).forEach((char) => {
      const letterSpan = document.createElement('span');
      letterSpan.className = 'hero-letter';
      letterSpan.textContent = char;

      if (!REDUCED_MOTION) {
        letterSpan.style.animationDelay = `${100 + letterIndex * 65}ms`;
      } else {
        letterSpan.style.opacity = '1';
        letterSpan.style.transform = 'none';
        letterSpan.style.filter = 'none';
      }

      wordSpan.appendChild(letterSpan);
      letterEls.push(letterSpan);
      letterIndex += 1;
    });

    heroName.appendChild(wordSpan);
  });

  if (REDUCED_MOTION) return;

  // Trigger drop-and-land animation on next frame so initial above-position renders cleanly
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      letterEls.forEach((el) => el.classList.add('drop-in'));
    });
  });
})();

/* ═══════════════════════════════════════════
   1. DUAL-RING CUSTOM GLOW CURSOR
═══════════════════════════════════════════ */
(function initCustomCursor() {
  if (IS_COARSE_POINTER) return;

  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  if (!cursor || !follower) return;

  let mouseX = -100;
  let mouseY = -100;
  let followerX = -100;
  let followerY = -100;
  let isVisible = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursor.style.left = `${mouseX}px`;
    cursor.style.top  = `${mouseY}px`;

    if (!isVisible) {
      isVisible = true;
      cursor.style.opacity = '1';
      follower.style.opacity = '1';
    }
  });

  function renderFollower() {
    followerX += (mouseX - followerX) * 0.16;
    followerY += (mouseY - followerY) * 0.16;

    follower.style.left = `${followerX}px`;
    follower.style.top  = `${followerY}px`;

    requestAnimationFrame(renderFollower);
  }
  requestAnimationFrame(renderFollower);

  const interactiveSelector = [
    'a',
    'button',
    '.project-card',
    '.contrib-card',
    '.skill-card',
    '.beyond-card',
    '.bento-cell'
  ].join(', ');

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.add('cursor-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    const leaving = e.target.closest(interactiveSelector);
    if (leaving && !leaving.contains(e.relatedTarget)) {
      document.body.classList.remove('cursor-hover');
    }
  });

  document.addEventListener('mouseleave', () => {
    isVisible = false;
    cursor.style.opacity = '0';
    follower.style.opacity = '0';
  });
})();

/* ═══════════════════════════════════════════
   2. SCROLL-REACTIVE AMBIENT MOTION CANVAS
      Blue & Cyan energy nodes + velocity drift
═══════════════════════════════════════════ */
(function initAmbientCanvas() {
  if (REDUCED_MOTION) return;

  const canvas = document.getElementById('ambientCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let rafId = null;

  let scrollBoost = 0;
  let lastScrollY = window.scrollY;
  const pointer = { x: -9999, y: -9999, active: false };

  function createParticles() {
    const count = width < 768 ? 26 : 52;
    particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32 - 0.08,
      radius: Math.random() * 1.8 + 0.9,
      isCyan: idx % 3 !== 0,
      alpha: Math.random() * 0.45 + 0.25
    }));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();

  window.addEventListener('scroll', () => {
    const delta = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    // Clamp velocity boost so fast flicks stay silky
    scrollBoost = Math.max(-14, Math.min(14, scrollBoost + delta * 0.14));
  }, { passive: true });

  if (!IS_COARSE_POINTER) {
    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      pointer.active = false;
    });
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    scrollBoost *= 0.92;
    const linkDist = width < 768 ? 105 : 140;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy - scrollBoost * 0.32;

      if (pointer.active) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 18000 && distSq > 4) {
          const force = (1 - distSq / 18000) * 0.025;
          p.x -= dx * force;
          p.y -= dy * force;
        }
      }

      // Wrap around viewport edges
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      // Connect nearby nodes
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);

        if (dist < linkDist) {
          const lineAlpha = (1 - dist / linkDist) * 0.12;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(148, 163, 184, ${lineAlpha.toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }

      // Draw subtle studio node
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.isCyan
        ? `rgba(96, 165, 250, ${(p.alpha * 0.75).toFixed(3)})`
        : `rgba(148, 163, 184, ${(p.alpha * 0.65).toFixed(3)})`;
      ctx.fill();

      // Subtle vertical streak during fast scroll
      if (Math.abs(scrollBoost) > 1.2) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + scrollBoost * 2.0);
        ctx.strokeStyle = p.isCyan
          ? 'rgba(96, 165, 250, 0.18)'
          : 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = p.radius * 0.85;
        ctx.stroke();
      }
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && rafId === null) {
      rafId = requestAnimationFrame(drawFrame);
    }
  });

  rafId = requestAnimationFrame(drawFrame);
})();

/* ═══════════════════════════════════════════
   3. SCROLL-DRIVEN VISUAL FX & HERO PARALLAX
      Progress bar, hero depth, header glass
═══════════════════════════════════════════ */
(function initScrollFX() {
  const root      = document.documentElement;
  const header    = document.getElementById('header');
  const scrollCue = document.getElementById('heroScrollCue');

  let ticking = false;

  function updateScrollDrivenStyles() {
    ticking = false;
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

    root.style.setProperty('--scroll-p', progress.toFixed(4));
    root.style.setProperty('--scroll-y', `${scrollY}px`);

    if (header) {
      header.classList.toggle('scrolled', scrollY > 40);
    }

    if (scrollCue) {
      scrollCue.classList.toggle('hidden', scrollY > 90);
    }

    if (!REDUCED_MOTION) {
      const heroFactor = Math.min(scrollY, window.innerHeight * 1.1);
      const orbY   = heroFactor * 0.16;
      const orbS   = 1 + (heroFactor / Math.max(1, window.innerHeight)) * 0.14;
      const imgY   = heroFactor * 0.11;
      const nameY  = heroFactor * -0.05;

      root.style.setProperty('--hero-orb-y',  `${orbY.toFixed(1)}px`);
      root.style.setProperty('--hero-orb-s',  orbS.toFixed(3));
      root.style.setProperty('--hero-img-y',  `${imgY.toFixed(1)}px`);
      root.style.setProperty('--hero-name-y', `${nameY.toFixed(1)}px`);
    }
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollDrivenStyles);
    }
  }, { passive: true });

  updateScrollDrivenStyles();
})();

/* ═══════════════════════════════════════════
   4. CARD SPOTLIGHT & SUBTLE 3D TILT
═══════════════════════════════════════════ */
(function initCardEffects() {
  if (IS_COARSE_POINTER || REDUCED_MOTION) return;

  const spotlightCards = document.querySelectorAll('.glass-card, .project-card, .contrib-card, .bento-cell');
  const tiltCards      = document.querySelectorAll('.project-card, .beyond-card');

  spotlightCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
    });
  });

  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const tiltX = (-py * 4.5).toFixed(2);
      const tiltY = (px * 4.5).toFixed(2);
      card.style.transform = `perspective(900px) translateY(-5px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ═══════════════════════════════════════════
   5. MOBILE HAMBURGER MENU
═══════════════════════════════════════════ */
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');
  if (!hamburger || !navMenu) return;

  function setMenuState(open) {
    hamburger.classList.toggle('open', open);
    navMenu.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  }

  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.contains('open');
    setMenuState(!isOpen);
  });

  navMenu.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('click', (e) => {
    if (
      navMenu.classList.contains('open') &&
      !navMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      setMenuState(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      setMenuState(false);
    }
  });
})();

/* ═══════════════════════════════════════════
   6. ACTIVE NAVBAR HIGHLIGHTING & SMOOTH SCROLL
═══════════════════════════════════════════ */
(function initNavigation() {
  const header   = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = document.querySelectorAll('section[id]');

  function updateActiveNav() {
    const scrollMarker = window.scrollY + window.innerHeight * 0.35;
    let activeId = '';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollMarker >= top && scrollMarker < bottom) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const targetId = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', targetId === activeId);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const offsetTop = target.getBoundingClientRect().top + window.scrollY - (headerHeight * 0.6);

      window.scrollTo({
        top: Math.max(0, offsetTop),
        behavior: REDUCED_MOTION ? 'auto' : 'smooth'
      });
    });
  });
})();

/* ═══════════════════════════════════════════
   7. KINETIC TEXT POP-UP & SCROLL REVEAL
      In-place spring pops, word masks & scramble
═══════════════════════════════════════════ */
(function initKineticScrollReveal() {
  const revealItems = document.querySelectorAll('.reveal');
  if (!revealItems.length) return;

  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('visible'));
    return;
  }

  // 7a. Wrap section & contact heading words in kinetic clip masks
  document.querySelectorAll('.section__title, .contact__title').forEach((heading) => {
    const rawText = heading.textContent.trim();
    if (!rawText) return;
    heading.setAttribute('aria-label', rawText);
    heading.textContent = '';

    rawText.split(/\s+/).forEach((word, index, arr) => {
      const mask = document.createElement('span');
      mask.className = 'word-mask';
      mask.setAttribute('aria-hidden', 'true');

      const inner = document.createElement('span');
      inner.className = 'word-inner';
      inner.textContent = word;
      inner.style.animationDelay = `${index * 85}ms`;

      mask.appendChild(inner);
      heading.appendChild(mask);
      if (index < arr.length - 1) {
        heading.appendChild(document.createTextNode(' '));
      }
    });
  });

  // 7b. Prepare eyebrows for cyber-scramble decode + pop-up
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#◇';
  document.querySelectorAll('.eyebrow').forEach((eyebrow) => {
    eyebrow.dataset.original = eyebrow.textContent.trim();
    eyebrow.classList.add('pop-item');
  });

  function scrambleDecode(el) {
    const target = el.dataset.original;
    if (!target || el.dataset.decoded === '1') return;
    el.dataset.decoded = '1';
    el.classList.add('is-scrambling');

    const totalFrames = 18;
    let frame = 0;

    function tick() {
      frame += 1;
      const lockedCount = Math.floor((frame / totalFrames) * target.length);
      let output = '';

      for (let i = 0; i < target.length; i++) {
        if (target[i] === ' ') {
          output += ' ';
        } else if (i < lockedCount) {
          output += target[i];
        } else {
          output += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      el.textContent = output;

      if (frame < totalFrames) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target;
        el.classList.remove('is-scrambling');
      }
    }

    requestAnimationFrame(tick);
  }

  // 7c. Prepare inner card elements for staggered in-place pop-ups
  const cardContainers = document.querySelectorAll(
    '.skill-card, .project-card, .contrib-card, .beyond-card, .bento-cell, .contact__box'
  );

  const innerSelector = [
    '.skill-card__icon',
    '.skill-card__title',
    '.project-card__index',
    '.project-card__badge',
    '.project-card__title',
    '.project-card__sub',
    '.project-card__desc',
    '.project-card__link',
    '.contrib-card__top',
    '.contrib-card__title',
    '.contrib-card__desc',
    '.contrib-card__link',
    '.beyond-card__icon',
    '.beyond-card__title',
    '.beyond-card__desc',
    '.bento-num',
    '.bento-label',
    '.contact__sub',
    '#copyEmailBtn',
    '.contact__links',
    '.tag'
  ].join(', ');

  cardContainers.forEach((card) => {
    const baseDelay = Number(card.dataset.delay || 0);
    const items = card.querySelectorAll(innerSelector);
    let nonTagIdx = 0;
    let tagIdx = 0;

    items.forEach((item) => {
      item.classList.add('pop-item');
      if (item.classList.contains('tag')) {
        const delay = Math.min(480, baseDelay * 0.4 + 170 + tagIdx * 38);
        item.style.animationDelay = `${Math.round(delay)}ms`;
        tagIdx += 1;
      } else {
        const delay = Math.min(360, baseDelay * 0.4 + nonTagIdx * 62);
        item.style.animationDelay = `${Math.round(delay)}ms`;
        nonTagIdx += 1;
      }
    });
  });

  // 7d. Prepare individual tall-block text lines for independent scroll pop-ups
  const lineTargets = document.querySelectorAll(
    '.about__text, .about__meta li, .about__avail, .section__sub, .eyebrow'
  );

  lineTargets.forEach((el) => {
    el.classList.add('pop-item');
  });

  // Apply transition delays to .reveal containers
  revealItems.forEach((el) => {
    const delay = Number(el.dataset.delay || 0);
    if (delay > 0) {
      el.style.transitionDelay = `${delay}ms`;
    }
  });

  function triggerReveal(el) {
    el.classList.add('visible');

    // Pop masked heading words if present
    el.querySelectorAll('.word-inner').forEach((word) => {
      word.classList.add('word-in');
    });

    // Decode eyebrow if inside header/contact
    el.querySelectorAll('.eyebrow').forEach((eyebrow) => {
      eyebrow.classList.add('pop-in');
      scrambleDecode(eyebrow);
    });

    // Cascade pop-in for card children
    if (el.matches('.skill-card, .project-card, .contrib-card, .beyond-card, .bento-cell, .contact__box')) {
      el.querySelectorAll('.pop-item').forEach((child) => {
        child.classList.add('pop-in');
      });
    }
  }

  // Observe outer .reveal blocks
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        triggerReveal(entry.target);
        revealObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -48px 0px'
    }
  );

  revealItems.forEach((el) => revealObserver.observe(el));

  // Observe individual lines & eyebrows so they pop at their exact scroll position
  const lineObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.classList.add('pop-in');
        if (target.classList.contains('eyebrow')) {
          scrambleDecode(target);
        }
        lineObserver.unobserve(target);
      });
    },
    {
      threshold: 0.22,
      rootMargin: '0px 0px -36px 0px'
    }
  );

  lineTargets.forEach((el, idx) => {
    // Small stagger for adjacent meta list bullets
    if (el.matches('.about__meta li')) {
      const listIdx = Array.from(el.parentElement?.children || []).indexOf(el);
      el.style.animationDelay = `${Math.max(0, listIdx) * 75}ms`;
    } else if (el.classList.contains('section__sub')) {
      el.style.animationDelay = '140ms';
    } else if (el.classList.contains('about__avail')) {
      el.style.animationDelay = '100ms';
    } else {
      el.style.animationDelay = `${(idx % 2) * 50}ms`;
    }
    lineObserver.observe(el);
  });
})();

/* ═══════════════════════════════════════════
   8. BENTO STAT COUNTERS ON SCROLL
═══════════════════════════════════════════ */
(function initStatCounters() {
  const counters = document.querySelectorAll('.bento-num[data-count]');
  if (!counters.length || REDUCED_MOTION || !('IntersectionObserver' in window)) return;

  function animateCounter(el) {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
})();

/* ═══════════════════════════════════════════
   9. TOAST NOTIFICATION
═══════════════════════════════════════════ */
function showToast(message) {
  const toast    = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.add('show');

  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

/* ═══════════════════════════════════════════
   10. ONE-CLICK COPY EMAIL
═══════════════════════════════════════════ */
(function initCopyEmail() {
  const copyBtn  = document.getElementById('copyEmailBtn');
  const copyIcon = document.getElementById('copyIcon');
  const copyText = document.getElementById('copyText');
  if (!copyBtn || !copyText) return;

  let resetTimer = null;

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
  }

  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || CONTACT_EMAIL;

    try {
      await copyToClipboard(email);
      copyBtn.classList.add('copied');
      copyText.textContent = 'Copied! ✓';
      if (copyIcon) copyIcon.className = 'ri-check-line';
      showToast(`Copied ${email}`);

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyText.textContent = 'Copy Email';
        if (copyIcon) copyIcon.className = 'ri-mail-send-line';
      }, 2000);
    } catch {
      showToast(`Email: ${email}`);
    }
  });
})();
