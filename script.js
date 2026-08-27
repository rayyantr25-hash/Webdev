(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const nav = document.querySelector('.navbar');
  const menu = document.querySelector('#mobile-menu');
  const links = document.querySelector('#nav-links');
  const progress = document.querySelector('.scroll-progress span');
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');

  // Mobile navigation
  const setMenu = (open) => {
    links.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  };
  menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) setMenu(false);
  });

  // Scroll progress + compact navbar
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    nav.classList.toggle('scrolled', scrollY > 40);
  };
  addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Contact form simulation preserved from original functionality.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.querySelector('#name').value.trim();
    const btn = form.querySelector('.submit-btn');
    const label = btn.querySelector('span');
    label.textContent = 'Sending...';
    btn.disabled = true;
    btn.style.opacity = '.65';
    status.textContent = '';
    setTimeout(() => {
      status.textContent = `Thank you, ${name}! Your message has been sent successfully.`;
      form.reset();
      label.textContent = 'Send Message';
      btn.disabled = false;
      btn.style.opacity = '1';
    }, 1200);
  });

  if (reduceMotion) {
    document.querySelectorAll('.reveal').forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    return;
  }

  // GSAP + ScrollTrigger + Lenis
  const startMotion = () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    let lenis;
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false, wheelMultiplier: .9 });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(1000, 16);
    }

    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro.from('.navbar', { y: -30, opacity: 0, duration: .7 })
      .to('.hero .eyebrow', { opacity: 1, y: 0, duration: .55 }, '-=.25')
      .to('.hero-title .line > span', { yPercent: 0, opacity: 1, duration: .9, stagger: .1 }, '-=.2')
      .to('.hero-copy', { opacity: 1, y: 0, duration: .55 }, '-=.45')
      .to('.hero-actions', { opacity: 1, y: 0, duration: .55 }, '-=.35')
      .from('.hero-visual', { opacity: 0, scale: .82, rotate: -7, duration: 1.1 }, '-=.7')
      .from('.hero-footer', { opacity: 0, y: 12, duration: .45 }, '-=.55');

    // Section reveals
    gsap.utils.toArray('.reveal').forEach((el) => {
      if (el.closest('.hero')) return;
      gsap.fromTo(el, { opacity: 0, y: 35 }, {
        opacity: 1, y: 0, duration: .8, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });

    // Connected section motion
    gsap.to('.hero-visual', {
      y: 100, rotate: 3, scale: .9,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
    gsap.to('.hero-title', {
      y: 75, opacity: .25,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
    gsap.utils.toArray('.feature-card').forEach((card, i) => {
      gsap.fromTo(card, { y: 55, rotateZ: i === 1 ? 0 : (i === 0 ? -1.5 : 1.5) }, {
        y: 0, rotateZ: 0, duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 88%', once: true }
      });
    });
    gsap.to('.contact-grid-bg', {
      x: 90,
      scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: 1.5 }
    });

    // Desktop mouse depth
    if (!isTouch && innerWidth >= 900) {
      const visual = document.querySelector('.hero-visual');
      const bg = document.querySelector('.depth-bg');
      const mid = document.querySelector('.depth-mid');
      const front = document.querySelector('.depth-front');
      let tx = 0, ty = 0, cx = 0, cy = 0;
      addEventListener('mousemove', (e) => {
        tx = (e.clientX / innerWidth - .5) * 2;
        ty = (e.clientY / innerHeight - .5) * 2;
      }, { passive: true });
      const raf = () => {
        cx += (tx - cx) * .045; cy += (ty - cy) * .045;
        bg.style.transform = `rotate(11deg) translate3d(${cx * 10}px,${cy * 10}px,-100px)`;
        mid.style.transform = `rotate(-8deg) translate3d(${cx * 18}px,${cy * 18}px,-30px)`;
        front.style.transform = `rotateX(${-cy * 2.5}deg) rotateY(${cx * 3.5}deg) translate3d(${cx * 28}px,${cy * 28}px,70px)`;
        requestAnimationFrame(raf);
      };
      raf();
      gsap.to('.floating-chip', { y: -10, duration: 2.4, stagger: .5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }

    // Reusable 3D card tilt
    if (!isTouch && innerWidth >= 900) {
      document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', e => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - .5;
          const y = (e.clientY - r.top) / r.height - .5;
          gsap.to(card, { rotateY: x * 7, rotateX: -y * 7, transformPerspective: 900, duration: .35, overwrite: true });
        });
        card.addEventListener('mouseleave', () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: .6, ease: 'power3.out' }));
      });

      // Minimal custom cursor
      const dot = document.querySelector('.cursor-dot');
      const ring = document.querySelector('.cursor-ring');
      let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
      addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.left = mx + 'px'; dot.style.top = my + 'px'; }, { passive: true });
      const cursorLoop = () => {
        rx += (mx - rx) * .16; ry += (my - ry) * .16;
        ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
        requestAnimationFrame(cursorLoop);
      };
      cursorLoop();
      document.querySelectorAll('a,button,.tilt-card,input,textarea').forEach(el => {
        el.addEventListener('mouseenter', () => ring.classList.add('hover'));
        el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
      });
    }

    // Magnetic controls
    if (!isTouch && innerWidth >= 900) {
      document.querySelectorAll('.magnetic').forEach(el => {
        el.addEventListener('mousemove', e => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - (r.left + r.width / 2);
          const y = e.clientY - (r.top + r.height / 2);
          gsap.to(el, { x: x * .12, y: y * .12, duration: .25, ease: 'power2.out' });
        });
        el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.5)' }));
      });
    }
    ScrollTrigger.refresh();
  };

  if (window.gsap) startMotion();
  else window.addEventListener('load', startMotion, { once: true });
})();
