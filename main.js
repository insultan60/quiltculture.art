/* Quilt Culture home page motion
   GSAP 3 + ScrollTrigger + Lenis. One owner per property:
   GSAP owns `transform` and `opacity`; CSS hover owns `scale` / `rotate` / `translate`. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const root = document.documentElement;

  /* ---------- page-to-page transition ----------
     Leaving: the page sinks and fades while five quilt strips rise in a soft wave.
     Arriving: the strips lift away in the same wave and the new page eases up into place.
     Pages are preloaded on hover, so the swap underneath the strips is near instant. */
  const curtain = document.createElement('div');
  curtain.className = 'curtain';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
  document.body.appendChild(curtain);
  const COVER_MS = 900;
  const isPage = href => /^[a-z-]+\.html(#.*)?$/.test(href || '');
  const here = location.pathname.split('/').pop() || 'index.html';

  if (reduce) root.classList.remove('qc-cover');
  if (sessionStorage.getItem('qc-wipe') && !reduce) {
    sessionStorage.removeItem('qc-wipe');
    curtain.classList.add('is-in', 'no-anim');
    root.classList.add('page-arriving');
    curtain.offsetWidth; // the real strips are in place before the painted stand-in is removed
    root.classList.remove('qc-cover');
    const lift = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      curtain.classList.remove('no-anim', 'is-in');
      curtain.classList.add('is-out');
      root.classList.remove('page-arriving');
      root.classList.add('page-arrived');
      setTimeout(() => root.classList.remove('page-arrived'), 1400);
    }));
    // lift once the fonts are in, so text doesn't jump as the strips pull away
    Promise.race([document.fonts ? Promise.all(['800 1em Unbounded', '700 1em Unbounded', '400 1em "Nunito Sans"', '700 1em "Nunito Sans"'].map(f => document.fonts.load(f))).then(() => document.fonts.ready) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]).then(lift);
  }
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    curtain.classList.remove('is-in');
    root.classList.remove('page-leaving', 'qc-cover');
    leaving = false;
  });

  const preloaded = new Set();
  function preload(href) {
    const url = href.split('#')[0];
    if (preloaded.has(url)) return;
    preloaded.add(url);
    const l = document.createElement('link');
    l.rel = 'prefetch';
    l.href = url;
    document.head.appendChild(l);
  }
  ['pointerenter', 'focusin', 'touchstart'].forEach(ev => document.addEventListener(ev, e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a && isPage(a.getAttribute('href'))) preload(a.getAttribute('href'));
  }, { capture: true, passive: true }));

  let leaving = false;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || reduce || leaving || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!isPage(href) || href.split('#')[0] === here) return;
    e.preventDefault();
    leaving = true;
    preload(href);
    sessionStorage.setItem('qc-wipe', '1');
    if (typeof lenis !== 'undefined' && lenis) lenis.stop();
    root.classList.add('page-leaving');
    curtain.classList.remove('is-out');
    curtain.classList.add('is-in');
    setTimeout(() => (location.href = href), COVER_MS);
  });

  /* ---------- icons ---------- */
  if (window.lucide) lucide.createIcons({ attrs: { 'stroke-width': 2.2 } });

  /* ---------- announcement loop ---------- */
  const annTrack = $('.announce-track');
  if (annTrack) {
    const item = annTrack.firstElementChild;
    for (let i = 0; i < 3; i++) {
      const c = item.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      annTrack.appendChild(c);
    }
  }

  /* ---------- stitched outlines ---------- */
  let uid = 0;
  const HEX_PTS = '43.3,7 80.6,28.5 80.6,71.5 43.3,93 6,71.5 6,28.5';
  function addStitch(host, shape) {
    const id = 'stm' + uid++;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'stitch');
    svg.setAttribute('aria-hidden', 'true');
    if (shape === 'hex') {
      svg.setAttribute('viewBox', '0 0 86.6 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.innerHTML = `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="110" height="120"><polygon class="st-mask" pathLength="1" points="${HEX_PTS}"/></mask></defs><polygon class="st-line" mask="url(#${id})" points="${HEX_PTS}"/>`;
    } else {
      svg.innerHTML = `<defs><mask id="${id}"><rect class="st-mask" pathLength="1"/></mask></defs><rect class="st-line" mask="url(#${id})"/>`;
    }
    host.appendChild(svg);
    return svg.querySelector('.st-mask');
  }
  const heroMasks = $$('.hx-in').map(el => addStitch(el, 'hex'));
  const tileMasks = $$('.tile').map(el => addStitch(el, 'hex'));
  const otherMasks = $$('[data-stitch]').map(el => {
    const hex = el.classList.contains('joy-hex') || el.classList.contains('member-hex');
    return addStitch(el, hex ? 'hex' : 'rect');
  });

  /* ---------- seams at the top of each band ---------- */
  const bands = $$('.band, .books');
  bands.forEach(b => {
    const s = document.createElement('span');
    s.className = 'seam';
    s.setAttribute('aria-hidden', 'true');
    b.prepend(s);
  });

  /* ---------- footer patch letters ---------- */
  const PATCHES = [
    ['#E0218A', '#FFF1B8'], ['#FFC20E', '#3B0B4F'], ['#00838F', '#FFF1B8'], ['#FF6B1A', '#3B0B4F'],
    ['#7CC242', '#3B0B4F'], ['#6A2C9E', '#FFF1B8'], ['#3EC8D6', '#3B0B4F'], ['#D7263D', '#FFF1B8'],
    ['#FF4FA3', '#3B0B4F'], ['#1F5FBF', '#FFF1B8'], ['#B23AEE', '#FFF1B8'], ['#FFF1B8', '#3B0B4F']
  ];
  const footWord = $('.foot-word');
  if (footWord) {
    let k = 0;
    'Quilt Culture'.split(' ').forEach(word => {
      const w = document.createElement('span');
      w.className = 'fw-word';
      w.setAttribute('aria-hidden', 'true');
      [...word].forEach(ch => {
        const l = document.createElement('span');
        const [c, t] = PATCHES[k % PATCHES.length];
        l.className = 'fw-l';
        l.textContent = ch;
        l.style.setProperty('--c', c);
        l.style.setProperty('--t', t);
        l.style.setProperty('--r', ((k * 37) % 15 - 7) + 'deg');
        w.appendChild(l);
        k++;
      });
      footWord.appendChild(w);
    });
  }

  /* ---------- menu ---------- */
  const menu = $('#menu');
  const menuBtn = $('.menu-btn');
  $$('#menu nav a').forEach((a, i) => a.style.setProperty('--i', i));
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) $('.menu-close').focus(); else menuBtn.focus();
  }
  menuBtn.addEventListener('click', () => setMenu(true));
  $('.menu-close').addEventListener('click', () => setMenu(false));

  /* ---------- lightbox ---------- */
  const lb = $('.lightbox');
  const lbBody = $('.lb-body');
  let lastFocus = null;
  function openLB(node) {
    lastFocus = document.activeElement;
    lbBody.replaceChildren(node);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    $('.lb-close').focus();
  }
  function closeLB() {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
    setTimeout(() => lbBody.replaceChildren(), 350);
    if (lastFocus) lastFocus.focus();
  }
  if (lb) $('.lb-close').addEventListener('click', closeLB);
  if (lb) lb.addEventListener('click', e => { if (e.target === lb || e.target === lbBody) closeLB(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (lb && lb.classList.contains('is-open')) closeLB();
    else if (menu.classList.contains('is-open')) setMenu(false);
  });
  document.addEventListener('click', e => {
    const q = e.target.closest('.q');
    if (q) {
      const img = new Image();
      img.src = q.dataset.full;
      img.alt = q.querySelector('img').alt;
      openLB(img);
      return;
    }
    const v = e.target.closest('.vid');
    if (v) {
      const start = v.dataset.start ? '&start=' + v.dataset.start : '';
      // opened from a folder (file://), YouTube refuses embedded players, so play it on YouTube instead
      if (location.protocol === 'file:') {
        window.open(`https://www.youtube.com/watch?v=${v.dataset.yt}${start.replace('&start=', '&t=')}`, '_blank', 'noopener');
        return;
      }
      const f = document.createElement('iframe');
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0${start}`;
      f.title = v.dataset.title || v.querySelector('.vid-title').textContent;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      openLB(f);
    }
  });

  /* ---------- newsletter (front end only) ---------- */
  const form = $('.nl-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (!input.checkValidity()) { input.reportValidity(); return; }
    $('.nl-done').textContent = 'Thank you!';
    form.reset();
  });

  /* ---------- mobile book slides take their own colours ---------- */
  $$('.book-slide').forEach(s => {
    s.style.setProperty('--slide-bg', s.dataset.bg);
    s.style.setProperty('--slide-ink', s.dataset.ink);
    s.style.setProperty('--slide-accent', s.dataset.accent);
  });

  /* ---------- gallery rows: clone for a seamless loop ---------- */
  const rows = $$('.row').map(row => {
    const track = $('.row-track', row);
    [...track.children].forEach(n => {
      const c = n.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.tabIndex = -1;
      track.appendChild(c);
    });
    return { row, track, dir: Number(row.dataset.dir) || -1, x: 0, half: 0, speed: 1, target: 1, active: false };
  });

  /* ---------- nothing below runs without GSAP or with reduced motion ---------- */
  let lenis = null;
  if (!hasGsap || reduce) {
    $$('.hero-inner').forEach(el => (el.style.visibility = 'visible'));
    $$('.scr')[0]?.classList.add('is-on');
    $$('.step').forEach(s => s.classList.add('is-on'));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  // the same script runs on every page: skip any effect whose elements are not on this page
  const missing = sel => typeof sel === 'string' && !document.querySelector(sel);
  const ft = gsap.fromTo.bind(gsap);
  gsap.fromTo = (t, from, to) => (missing(t) || missing(to?.scrollTrigger?.trigger) ? gsap.timeline() : ft(t, from, to));
  const tlOrig = gsap.timeline.bind(gsap);
  gsap.timeline = vars => (vars && missing(vars.scrollTrigger?.trigger) ? tlOrig() : tlOrig(vars));

  /* ---------- smooth scroll ---------- */
  if (window.Lenis) {
    lenis = new Lenis({
      duration: 1.25,
      easing: t => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // glide with a gentle ease-in-out; distance sets the time so short hops stay quick
  function goTo(t) {
    const navH = ($('#nav')?.offsetHeight || 0) + 16;
    if (!lenis) { t.scrollIntoView({ behavior: 'smooth' }); return; }
    const dist = Math.abs(t.getBoundingClientRect().top);
    lenis.scrollTo(t, {
      offset: -navH,
      duration: Math.min(2.2, Math.max(0.9, dist / 1800)),
      easing: x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
    });
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    if (menu.classList.contains('is-open')) setMenu(false);
    goTo(t);
    history.replaceState(null, '', id);
  }));
  // arriving from another page with #section: glide there once the page is laid out
  if (location.hash.length > 1) {
    const t = document.getElementById(location.hash.slice(1));
    if (t) addEventListener('load', () => setTimeout(() => { ScrollTrigger.refresh(); goTo(t); }, 150));
  }

  /* ---------- nav hide / progress ---------- */
  const nav = $('#nav');
  const prog = $('.progress span');
  const annH = $('.announce').offsetHeight;
  let lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-up', y > annH);
    if (y > lastY + 6 && y > 400) nav.classList.add('is-hidden');
    else if (y < lastY - 6) nav.classList.remove('is-hidden');
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.scale = `${max > 0 ? y / max : 0} 1`;
  }
  lenis ? lenis.on('scroll', e => onScroll(e.scroll)) : addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------- magnetic buttons and tiles (CSS translate, not GSAP) ---------- */
  if (finePointer) {
    $$('.btn, .tile').forEach(el => {
      const k = el.classList.contains('tile') ? 0.16 : 0.22;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * k}px ${(e.clientY - r.top - r.height / 2) * k}px`;
      });
      el.addEventListener('pointerleave', () => (el.style.translate = ''));
    });
    const hc = $('.honeycomb');
    if (hc) hc.addEventListener('pointermove', e => {
      const r = hc.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      $$('.swatch', hc).forEach((s, i) => {
        const d = (i % 3 + 1) * 14;
        s.style.translate = `${dx * d}px ${dy * d}px`;
      });
    });
  }

  /* ---------- text helpers ---------- */
  function splitWords(el) {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);
    el.textContent = '';
    const inner = [];
    text.split(' ').forEach((word, i) => {
      if (i) el.append(' ');
      const w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      const wi = document.createElement('span');
      wi.className = 'wi';
      wi.textContent = word;
      w.appendChild(wi);
      el.appendChild(w);
      inner.push(wi);
    });
    return inner;
  }
  function splitLight(el) {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.textContent = '';
    return text.split(' ').map((word, i) => {
      if (i) el.append(' ');
      const s = document.createElement('span');
      s.className = 'lw';
      s.textContent = word;
      el.appendChild(s);
      return s;
    });
  }

  $$('.split-words').forEach(el => {
    const words = splitWords(el);
    gsap.fromTo(words, { yPercent: 115 }, {
      yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.045,
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });
  $$('.lightup').forEach(el => {
    const words = splitLight(el);
    // unlit words stay readable on the textured grounds, and every line is fully lit before it reaches mid-screen
    gsap.fromTo(words, { opacity: 0.35 }, {
      opacity: 1, ease: 'none', stagger: 0.08,
      scrollTrigger: { trigger: el, start: 'top 88%', end: 'bottom 62%', scrub: true }
    });
  });
  $$('.reveal').forEach(el => {
    gsap.fromTo(el, { y: 36, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  /* ---------- seams + stitches draw in ---------- */
  $$('.seam').forEach(s => {
    gsap.fromTo(s, { scaleX: 0 }, {
      scaleX: 1, duration: 1.6, ease: 'power2.inOut',
      scrollTrigger: { trigger: s.parentElement, start: 'top 92%', once: true }
    });
  });
  [...tileMasks, ...otherMasks].forEach(m => {
    gsap.fromTo(m, { strokeDashoffset: 1 }, {
      strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut',
      scrollTrigger: { trigger: m.closest('svg').parentElement, start: 'top 85%', once: true }
    });
  });

  /* =========================================================
     HERO intro (runs once), then the pinned scroll scene
     ========================================================= */
  const mm = gsap.matchMedia();
  const pin = $('.hero-pin');
  const honey = $('.honeycomb');
  const center = $('.hc-center');
  const hxs = $$('.hx');
  const swatches = $$('.swatch');
  const OUT = [[-0.5, -0.75], [0.5, -0.75], [1, 0], [0.5, 0.75], [-0.5, 0.75], [-1, 0]];

  function intro() {
    gsap.set('.hero-inner', { visibility: 'visible' });
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero-title .line > span', { yPercent: 115 }, { yPercent: 0, duration: 1.3, stagger: 0.1 }, 0.1)
      .fromTo(['.hero-lead', '.hero-text', '.hero-btns'], { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08 }, 0.45)
      .fromTo(center, { scale: 0, rotation: -60 }, { scale: 1, rotation: 0, duration: 1.4 }, 0.2)
      .fromTo(hxs, {
        x: i => OUT[i][0] * 420 + gsap.utils.random(-60, 60),
        y: i => OUT[i][1] * 380 + gsap.utils.random(-60, 60),
        rotation: () => gsap.utils.random(-140, 140),
        scale: 0.5, opacity: 0
      }, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.6, stagger: { each: 0.07, from: 'random' } }, 0.3)
      .fromTo(swatches, { scale: 0, rotation: -120 }, { scale: 1, rotation: 0, duration: 1.2, stagger: 0.06 }, 0.9)
      .fromTo(heroMasks, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut', stagger: 0.07 }, 1.1);
    return tl;
  }

  function heroScene() {
    const stage = $('.stage');
    const bind = $('.stage-bind');
    const st = $('.stage-stitch');
    const poly = $('.stage-stitch polygon');
    const scrim = $('.stage-scrim');
    const geom = () => {
      const pr = pin.getBoundingClientRect();
      const hr = honey.getBoundingClientRect();
      return { cx: hr.left - pr.left + hr.width / 2, cy: hr.top - pr.top + hr.height / 2, r: center.offsetHeight / 2 - 7 };
    };
    const cover = () => Math.hypot(pin.offsetWidth, pin.offsetHeight) * 0.62;
    const sync = () => {
      const r = parseFloat(gsap.getProperty(pin, '--r')) - 14;
      const cx = parseFloat(gsap.getProperty(pin, '--cx'));
      const cy = parseFloat(gsap.getProperty(pin, '--cy'));
      if (r <= 0) return;
      const a = r * 0.866, b = r * 0.5;
      poly.setAttribute('points', `${cx},${cy - r} ${cx + a},${cy - b} ${cx + a},${cy + b} ${cx},${cy + r} ${cx - a},${cy + b} ${cx - a},${cy - b}`);
    };
    // the stitch follows the timeline itself, so it never lags behind the scrubbed hexagon
    const tl = gsap.timeline({
      onUpdate: sync,
      scrollTrigger: {
        trigger: pin, start: 'top top', end: '+=230%', pin: true, scrub: 1.4, invalidateOnRefresh: true,
        onRefresh: sync
      }
    });
    // the full-screen layer stays hidden at rest and fades in over the centre patch as the scroll begins
    tl.fromTo([stage, bind, st], { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', duration: 0.04 }, 0);
    tl.fromTo(pin,
      { '--r': () => geom().r + 'px', '--cx': () => geom().cx + 'px', '--cy': () => geom().cy + 'px' },
      { '--r': () => cover() + 'px', '--cx': () => pin.offsetWidth / 2 + 'px', '--cy': () => pin.offsetHeight / 2 + 'px', ease: 'power2.inOut', duration: 0.5 }, 0)
      .fromTo(hxs, { x: 0, y: 0, rotation: 0, scale: 1 }, {
        x: i => OUT[i][0] * 520, y: i => OUT[i][1] * 460, rotation: i => (i % 2 ? 40 : -40), scale: 0.7, ease: 'power2.in', duration: 0.42
      }, 0)
      .fromTo(swatches, { scale: 1 }, { scale: 0, ease: 'power2.in', duration: 0.25 }, 0)
      .fromTo('.hero-copy', { y: 0, opacity: 1 }, { y: -120, opacity: 0, ease: 'power2.in', duration: 0.3 }, 0)
      .fromTo(scrim, { opacity: 0 }, { opacity: 0.5, ease: 'none', duration: 0.25 }, 0.35)
      .fromTo('.stage img', { scale: 1.25 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .fromTo('.hero-statement', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.46)
      .fromTo('.statement-line > span', { yPercent: 115 }, { yPercent: 0, ease: 'expo.out', duration: 0.3, stagger: 0.08 }, 0.47)
      .to({}, { duration: 0.25 });
    sync();
    return () => gsap.set([stage, bind, st], { visibility: 'hidden' });
  }

  /* =========================================================
     BOOKS: pinned horizontal shelf whose colour follows the book
     ========================================================= */
  const booksSec = $('.books');
  const slides = $$('.book-slide');
  function setBookColours(s) {
    booksSec.style.setProperty('--bg', s.dataset.bg);
    booksSec.style.setProperty('--ink', s.dataset.ink);
    booksSec.style.setProperty('--accent', s.dataset.accent);
  }
  if (slides.length) setBookColours(slides[0]);

  function booksScene() {
    const track = $('.books-track');
    const n = slides.length;
    // move by the real slide width (100vw can differ from innerWidth by the scrollbar), so every slide lands exactly
    const step = () => slides[0].offsetWidth;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.books-pin', start: 'top top', end: () => '+=' + (n - 1) * step() * 1.1,
        pin: true, scrub: 1.4, invalidateOnRefresh: true,
        // when the reader stops scrolling, settle on the nearest whole book instead of resting between two
        snap: { snapTo: 1 / (n - 1), inertia: false, duration: { min: 0.3, max: 0.8 }, delay: 0.12, ease: 'power2.inOut' }
      }
    });
    tl.to(track, { x: () => -(n - 1) * step(), ease: 'none', duration: n - 1 }, 0)
      .fromTo('.books-progress span', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: n - 1 }, 0);
    slides.forEach((s, i) => {
      if (!i) return;
      tl.to(booksSec, { '--bg': s.dataset.bg, '--ink': s.dataset.ink, '--accent': s.dataset.accent, ease: 'none', duration: 0.4 }, i - 0.7);
    });
    slides.forEach((s, i) => {
      if (!i) return;
      gsap.fromTo($('.book-art', s), { xPercent: 40, rotation: 10 }, {
        xPercent: 0, rotation: 0, ease: 'none',
        scrollTrigger: { trigger: s, containerAnimation: tl, start: 'left right', end: 'left 20%', scrub: true }
      });
      gsap.fromTo($('.book-info', s), { xPercent: 20, opacity: 0 }, {
        xPercent: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: s, containerAnimation: tl, start: 'left 85%', end: 'left 25%', scrub: true }
      });
    });
    return () => setBookColours(slides[0]);
  }

  /* fan of the five Secret Society covers */
  const FAN = [[0, 0, 0], [-34, -6, 2], [34, 6, 2], [-64, -12, 6], [64, 12, 6]];
  gsap.fromTo('.book-fan .fan', { xPercent: 0, rotation: 0, yPercent: 0 }, {
    xPercent: i => FAN[i][0], rotation: i => FAN[i][1], yPercent: i => FAN[i][2],
    duration: 1.4, ease: 'expo.out', stagger: 0.05,
    scrollTrigger: { trigger: '.books', start: 'top 55%', once: true }
  });

  /* =========================================================
     EXPLORE tiles spin in like patches
     ========================================================= */
  gsap.fromTo('.tile', { scale: 0.2, rotation: -60, opacity: 0 }, {
    scale: 1, rotation: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: { each: 0.06, from: 'center' },
    scrollTrigger: { trigger: '.hexgrid', start: 'top 82%', once: true }
  });

  /* =========================================================
     JOY: polaroids tossed onto the table
     ========================================================= */
  /* ABOUT: the fabric-bolts banner drifts, the story thread sews down, each patch icon pops in */
  gsap.fromTo('.about-banner-img', { yPercent: -6, scale: 1.18 }, {
    yPercent: 6, scale: 1.02, ease: 'none',
    scrollTrigger: { trigger: '.about-banner', start: 'top bottom', end: 'bottom top', scrub: true }
  });
  gsap.fromTo('.about-tex span', { yPercent: -5 }, {
    yPercent: 5, ease: 'none',
    scrollTrigger: { trigger: '.about-body', start: 'top bottom', end: 'bottom top', scrub: true }
  });
  gsap.fromTo('.about-story', { '--thread': 0 }, {
    '--thread': 1, ease: 'none',
    scrollTrigger: { trigger: '.about-story', start: 'top 70%', end: 'bottom 60%', scrub: true }
  });
  $$('.as-icon').forEach(ic => gsap.fromTo(ic, { scale: 0, rotation: -60 }, {
    scale: 1, rotation: 0, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: ic, start: 'top 80%', once: true }
  }));
  /* client textures in the coloured bands drift slower than the page */
  $$('.tex span').forEach(t => gsap.fromTo(t, { yPercent: -6 }, {
    yPercent: 6, ease: 'none',
    scrollTrigger: { trigger: t.parentElement.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
  }));

  const joyTl = gsap.timeline({ scrollTrigger: { trigger: '.joy-media', start: 'top 70%', once: true }, defaults: { ease: 'expo.out' } });
  joyTl.fromTo('.joy-hex', { scale: 0.6, rotation: -30, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.4 })
    .fromTo('.pol-a', { x: 320, y: -240, rotation: 50, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.5 }, 0.25)
    .fromTo('.pol-b', { x: -320, y: 240, rotation: -50, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.5 }, 0.4);

  /* =========================================================
     PATTERNS: blocks piece together into a quilt
     ========================================================= */
  gsap.fromTo('.pat', {
    x: () => gsap.utils.random(-220, 220), y: () => gsap.utils.random(-180, 180),
    rotation: () => gsap.utils.random(-28, 28), scale: 0.7, opacity: 0
  }, {
    x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, ease: 'power3.out', stagger: 0.05,
    scrollTrigger: { trigger: '.pat-wall', start: 'top 92%', end: 'center 60%', scrub: 1 }
  });
  gsap.fromTo('.pat-seams', { opacity: 0 }, { opacity: 1, scrollTrigger: { trigger: '.pat-wall', start: 'center 62%', end: 'center 50%', scrub: true } });
  const countEl = $('.count');
  if (countEl) ScrollTrigger.create({
    trigger: countEl, start: 'top 88%', once: true,
    onEnter: () => {
      const o = { v: 0 };
      gsap.to(o, { v: Number(countEl.dataset.count), duration: 1.8, ease: 'power3.out', onUpdate: () => (countEl.textContent = Math.round(o.v)) });
    }
  });

  /* =========================================================
     GAME: steps swap the screen on the sticky device
     ========================================================= */
  const screens = $$('.scr');
  const sweep = $('.scr-sweep');
  const steps = $$('.step');
  let curScreen = 0;
  function showScreen(i) {
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
    if (i === curScreen) return;
    screens[curScreen].classList.remove('is-on');
    screens[i].classList.add('is-on');
    curScreen = i;
    gsap.fromTo(sweep, { xPercent: -110 }, { xPercent: 110, duration: 0.9, ease: 'power2.inOut' });
  }
  function gameScene() {
    steps.forEach((s, i) => ScrollTrigger.create({
      trigger: s, start: 'top 55%', end: 'bottom 55%',
      onToggle: self => self.isActive && showScreen(i)
    }));
    if (steps[0]) steps[0].classList.add('is-on');
    if ($('.game-grid')) gsap.fromTo('.device', { rotation: -7 }, { rotation: 4, ease: 'none', scrollTrigger: { trigger: '.game-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* =========================================================
     APRONS: the film frame opens to full screen, letterbox bars
     slide in and the caption rises into the bottom bar
     ========================================================= */
  function apronsScene() {
    const tl = gsap.timeline({
      // lowest priority: must refresh after the hero and books pins above it have added their spacers
      scrollTrigger: { trigger: '.ap-pin', start: 'top top', end: '+=190%', pin: true, scrub: 1.4, invalidateOnRefresh: true, refreshPriority: -1 }
    });
    tl.fromTo('.ap-frame', { clipPath: 'inset(42% 16% 6% 16% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 0.55 }, 0)
      .fromTo('.ap-head', { y: 0, opacity: 1 }, { y: -160, opacity: 0, ease: 'power2.in', duration: 0.4 }, 0)
      .fromTo('.ap-img', { scale: 1.3 }, { scale: 1.04, ease: 'none', duration: 1 }, 0)
      .fromTo('.ap-play', { scale: 0.7 }, { scale: 1, ease: 'power2.out', duration: 0.5 }, 0)
      .fromTo('.ap-bar', { scaleY: 0 }, { scaleY: 1, ease: 'power3.out', duration: 0.22 }, 0.45)
      .fromTo('.ap-caption', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, ease: 'expo.out', duration: 0.2 }, 0.6)
      .fromTo('.ap-pip', { xPercent: 130, rotation: 8, opacity: 0 }, { xPercent: 0, rotation: 0, opacity: 1, ease: 'expo.out', duration: 0.25 }, 0.68)
      .to({}, { duration: 0.22 });
  }
  /* =========================================================
     SOCIETY wall, APRONS title, NEWSLETTER patches, FOOTER letters
     ========================================================= */
  gsap.fromTo('.member', { scale: 0.4, rotation: -24, opacity: 0 }, {
    scale: 1, rotation: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.08,
    scrollTrigger: { trigger: '.wall', start: 'top 82%', once: true }
  });
  gsap.fromTo('.aprons-title .line > span', { yPercent: 115 }, {
    yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1,
    scrollTrigger: { trigger: '.aprons-title', start: 'top 85%', once: true }
  });
  gsap.fromTo('.ap-clip', { x: 220, y: 140, rotation: 24, opacity: 0 }, {
    x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.5, ease: 'expo.out',
    scrollTrigger: { trigger: '.ap-story', start: 'top 72%', once: true }
  });
  const nlTl = gsap.timeline({ scrollTrigger: { trigger: '.nl-card', start: 'top 78%', once: true }, defaults: { ease: 'expo.out' } });
  nlTl.fromTo('.nl-patch', { scale: 0, rotation: 180 }, { scale: 1, rotation: 0, duration: 1.3, stagger: 0.08 })
    .fromTo('.nl-joy', { scale: 0, rotation: -40 }, { scale: 1, rotation: 8, duration: 1.4 }, 0.2);
  gsap.fromTo('.fw-l', { yPercent: -260, rotation: () => gsap.utils.random(-120, 120), opacity: 0 }, {
    yPercent: 0, rotation: 0, opacity: 1, duration: 1.4, ease: 'expo.out', stagger: 0.045,
    scrollTrigger: { trigger: '.foot-word', start: 'top 88%', once: true }
  });
  gsap.fromTo('.quote-by img', { rotation: -90, scale: 0 }, { rotation: 0, scale: 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.quote-by', start: 'top 90%', once: true } });

  /* =========================================================
     GALLERY: two drifting rows; scroll speeds them up, hover brakes
     ========================================================= */
  function measureRows() {
    rows.forEach(r => {
      r.half = r.track.scrollWidth / 2;
      if (r.dir > 0 && r.x === 0) r.x = -r.half;
    });
  }
  measureRows();
  addEventListener('load', measureRows);
  addEventListener('resize', measureRows);
  const io = new IntersectionObserver(es => es.forEach(e => {
    const r = rows.find(o => o.row === e.target);
    if (r) r.active = e.isIntersecting;
  }));
  rows.forEach(r => {
    io.observe(r.row);
    r.row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') r.target = 0.12; });
    r.row.addEventListener('pointerleave', () => (r.target = 1));
  });
  gsap.ticker.add((t, dt) => {
    const vel = lenis ? Math.abs(lenis.velocity) : 0;
    const boost = 1 + Math.min(vel / 8, 5);
    const f = dt / 16.67;
    rows.forEach(r => {
      if (!r.active || !r.half) return;
      r.speed += (r.target - r.speed) * 0.08 * f;
      r.x += r.dir * 0.7 * r.speed * boost * f;
      if (r.x <= -r.half) r.x += r.half;
      if (r.x > 0) r.x -= r.half;
      r.track.style.transform = `translate3d(${r.x}px,0,0)`;
    });
  });

  /* =========================================================
     start: wait for fonts, play the intro, then build the pins
     ========================================================= */
  function buildScenes() {
    mm.add('(min-width: 900px)', () => {
      const undoHero = pin ? heroScene() : null;
      const undoBooks = slides.length ? booksScene() : null;
      if (steps.length) gameScene();
      if ($('.ap-pin')) apronsScene();
      return () => { undoHero && undoHero(); undoBooks && undoBooks(); };
    });
    mm.add('(max-width: 899px)', () => {
      steps.forEach(s => s.classList.add('is-on'));
    });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  let started = false;
  function start() {
    if (started) return;
    started = true;
    if (!pin || scrollY > 40) {
      gsap.set('.hero-inner', { visibility: 'visible' });
      buildScenes();
      return;
    }
    // build the pins only after the intro has fully landed: setting them up is a ~130ms task that
    // would otherwise stall the patches mid-flight. Scroll is held for the short intro; trying to
    // scroll speeds the intro up instead of cutting it.
    if (lenis) lenis.stop();
    const tl = intro();
    const hurry = () => tl.timeScale(3);
    const evs = ['wheel', 'touchstart', 'keydown'];
    evs.forEach(ev => addEventListener(ev, hurry, { passive: true }));
    tl.eventCallback('onComplete', () => {
      evs.forEach(ev => removeEventListener(ev, hurry));
      buildScenes();
      if (lenis) lenis.start();
    });
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  setTimeout(start, 1600);
})();
