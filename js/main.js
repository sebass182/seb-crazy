/* Sébastien Lemyre : HTML + CSS + JavaScript + GSAP (ScrollTrigger, Draggable, Inertia, Flip) + Lenis */
(() => {
  const D = window.SEB_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const dims = (s) => s.split(' ').map(Number);
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce) root.classList.add('reduce');
  try { history.scrollRestoration = 'manual'; } catch (e) { /* cadre isolé */ }
  if (!location.hash) scrollTo(0, 0);

  let seed = 11;
  const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + ((seed - 1) / 2147483646) * (b - a); };
  const imgReady = (img) => (!img || img.complete ? Promise.resolve() : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }));

  let lenis = null;
  let wallMoved = false;
  const groups = { web: [], design: [], photos: [] };

  /* =========================================================
     1. Contenu (rendu depuis data.js)
     ========================================================= */
  const palette = [['var(--blue)', 'var(--paper)'], ['var(--lime)', 'var(--ink)'], ['var(--pink)', 'var(--ink)'], ['var(--paper)', 'var(--ink)'], ['var(--ink)', 'var(--lime)']];

  $('#webTrack').insertAdjacentHTML('beforeend', D.web.map((p, i) => {
    const [bg, fg] = palette[i % palette.length];
    const k = groups.web.push({ src: `img/web/${p.img}.png`, cap: p.name }) - 1;
    if (p.extra) groups.web.push({ src: `img/web/${p.extra}.png`, cap: p.name });
    const n = esc(p.name);
    return `<article class="proj" style="--bg:${bg};--fg:${fg}">
      <h3 class="proj__name">${n}</h3>
      <div class="proj__shot">
        ${p.extra ? `<img class="proj__extra" src="img/web/${p.extra}.png" alt="" width="600" height="600" loading="lazy">` : ''}
        <button class="proj__open" type="button" data-lb="web" data-i="${k}" data-cursor="Voir" aria-label="Agrandir ${n}">
          <img class="proj__desk" src="img/web/${p.img}.png" alt="Site web ${n}, version ordinateur" width="600" height="600" loading="lazy">
        </button>
        ${p.phone ? `<img class="proj__phone" src="img/web/${p.img}-phone.png" alt="Site web ${n}, version mobile" width="247" height="435" loading="lazy">` : ''}
      </div>
      <p class="proj__tag">${p.phone ? 'Site web + mobile' : 'Site web'}</p>
    </article>`;
  }).join(''));

  $('#moreGrid').innerHTML = D.more.map((f) => {
    const k = groups.web.push({ src: `img/web/${f}.png`, cap: '' }) - 1;
    return `<button class="thumb" type="button" data-lb="web" data-i="${k}" data-cursor="Voir"><img src="img/web/${f}.png" alt="Maquette de site web" width="600" height="600" loading="lazy"></button>`;
  }).join('');

  $('#wall').innerHTML = D.design.map((s, i) => {
    const [w, h] = dims(s);
    const n = pad(i + 1);
    groups.design.push({ src: `img/design/d${n}.jpg`, cap: '' });
    const pw = i >= D.logosFrom ? `clamp(84px,${(8 + rnd(0, 3)).toFixed(1)}vw,170px)` : `clamp(120px,${(13 + rnd(0, 6)).toFixed(1)}vw,300px)`;
    return `<button class="piece" type="button" data-lb="design" data-i="${i}" data-cursor="Voir" style="--pw:${pw}" aria-label="Agrandir la création ${i + 1}"><img src="img/design/sm/d${n}.jpg" alt="Création graphique ${i + 1}" width="${w}" height="${h}" loading="lazy" draggable="false"></button>`;
  }).join('');

  $('#gallery').innerHTML = D.photos.map((s, i) => {
    const [w, h] = dims(s);
    const n = pad(i + 1);
    groups.photos.push({ src: `img/photos/p${n}.jpg`, cap: '' });
    return `<button class="thumb" type="button" data-lb="photos" data-i="${i}" data-cursor="Voir"><img src="img/photos/sm/p${n}.jpg" alt="Photo de voyage ${i + 1}" width="${w}" height="${h}" loading="lazy"></button>`;
  }).join('');

  // tunnel : les plus lointaines d'abord dans le DOM pour que les proches passent devant
  const tunnelSet = D.photos.map((s, i) => ({ s, i })).filter((o) => o.i + 1 !== D.panorama);
  $('#tunnel').insertAdjacentHTML('afterbegin', tunnelSet.map((o, k) => {
    const [w, h] = dims(o.s);
    return `<figure class="tph${h > w ? ' is-tall' : ''}" data-k="${k}"><img data-src="img/photos/sm/p${pad(o.i + 1)}.jpg" alt="" width="${w}" height="${h}"></figure>`;
  }).reverse().join(''));

  const tapeA = '<span>Design web</span><b>✶</b><span>Design graphique</span><b>✶</b><span>Photographie de voyage</span><b>✶</b>';
  const tapeB = '<span>Designer</span><b>✶</b><span>Photographe</span><b>✶</b><span>Voyageur</span><b>✶</b><span>Seb.</span><b>✶</b>';
  $('[data-tape="a"]').innerHTML = tapeA.repeat(6);
  $('[data-tape="b"]').innerHTML = tapeB.repeat(8);
  $('#year').textContent = new Date().getFullYear();

  /* =========================================================
     2. Visionneuse + copier le courriel (marchent sans GSAP)
     ========================================================= */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let lbG = 'web', lbI = 0, lastFocus = null;
  const lbShow = () => {
    const list = groups[lbG], it = list[lbI];
    lbImg.src = it.src;
    lbImg.alt = it.cap || 'Image agrandie';
    lbCap.textContent = (it.cap ? it.cap + '  ' : '') + (lbI + 1) + ' / ' + list.length;
  };
  const lbOpen = (g, i) => {
    lbG = g; lbI = i; lastFocus = document.activeElement;
    lbShow(); lb.hidden = false;
    document.dispatchEvent(new Event('seb:cursor-reset'));
    if (lenis) lenis.stop();
    $('#lbClose').focus({ preventScroll: true });
    if (window.gsap && !reduce) gsap.fromTo('.lb__fig', { scale: .8, rotation: -4, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .55, ease: 'expo.out' });
  };
  const lbClose = () => { lb.hidden = true; if (lenis) lenis.start(); if (lastFocus) lastFocus.focus({ preventScroll: true }); };
  const lbStep = (d) => { const n = groups[lbG].length; lbI = (lbI + d + n) % n; lbShow(); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]');
    if (!b) return;
    if (b.classList.contains('piece') && wallMoved) return;
    lbOpen(b.dataset.lb, +b.dataset.i);
  });
  $('#lbClose').addEventListener('click', lbClose);
  $('#lbPrev').addEventListener('click', () => lbStep(-1));
  $('#lbNext').addEventListener('click', () => lbStep(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowLeft') lbStep(-1);
    if (e.key === 'ArrowRight') lbStep(1);
  });

  $('#copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(D.email); b.textContent = 'Copié!'; }
    catch (err) {
      const r = document.createRange(); r.selectNodeContents($('#mail'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      b.textContent = 'Sélectionné';
    }
    setTimeout(() => { b.textContent = 'Copier'; }, 1800);
  });

  /* =========================================================
     3. Sans GSAP : on montre tout, sans animation
     ========================================================= */
  if (!window.gsap || !window.ScrollTrigger) {
    root.classList.remove('js');
    const l = $('#loader'); if (l) l.remove();
    return;
  }
  window.__sebBoot = true;
  gsap.registerPlugin(ScrollTrigger);
  if (window.Draggable) gsap.registerPlugin(Draggable);
  if (window.InertiaPlugin) gsap.registerPlugin(InertiaPlugin);
  if (window.Flip) gsap.registerPlugin(Flip);

  /* défilement doux */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: .085, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = (el, immediate) => {
    const t = el.parentElement && el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el;
    if (lenis) lenis.scrollTo(t, { duration: 1.6, immediate: !!immediate, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else t.scrollIntoView({ behavior: reduce || immediate ? 'auto' : 'smooth' });
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const t = id && document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    goTo(t);
  }));

  /* découpe en lettres (les mots restent insécables) */
  const splitChars = (el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    const out = [];
    words.forEach((w, wi) => {
      const ws = document.createElement('span');
      ws.className = 'wd';
      [...w].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; ws.appendChild(s); out.push(s); });
      el.appendChild(ws);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return out;
  };

  /* vitesse de défilement, partagée par plusieurs effets */
  let vel = 0, v = 0, dir = 1;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { vel = s.getVelocity(); } });

  /* =========================================================
     4. Lettres qui se compriment (police variable)
     ========================================================= */
  const squeezers = [];
  const makeSqueeze = (chars, area) => {
    const s = { chars, area, st: chars.map(() => ({ w: 125, g: 900 })), inside: false, mx: 0, my: 0 };
    area.addEventListener('pointermove', (e) => { s.mx = e.clientX; s.my = e.clientY; s.inside = e.pointerType === 'mouse'; });
    area.addEventListener('pointerleave', () => { s.inside = false; });
    squeezers.push(s);
  };
  if (!reduce) {
    gsap.ticker.add((time) => {
      const R = Math.max(240, innerWidth * .3);
      for (const s of squeezers) {
        const ar = s.area.getBoundingClientRect();
        if (ar.bottom < 0 || ar.top > innerHeight) continue;
        const rects = s.inside ? s.chars.map((c) => c.getBoundingClientRect()) : null;
        s.chars.forEach((c, i) => {
          let tw, tg;
          if (rects) {
            const r = rects[i];
            const d = Math.hypot(s.mx - (r.left + r.width / 2), (s.my - (r.top + r.height / 2)) * .7);
            const k = Math.min(1, d / R);
            tw = 62 + 63 * k; tg = 140 + 760 * k;
          } else {
            const w = Math.sin(time * 1.7 - i * .55);
            tw = 104 + 21 * w; tg = 760 + 140 * w;
          }
          const p = s.st[i];
          p.w += (tw - p.w) * .12; p.g += (tg - p.g) * .12;
          c.style.fontVariationSettings = `"wdth" ${p.w.toFixed(1)}, "wght" ${Math.round(p.g)}`;
        });
      }
    });
  }

  /* =========================================================
     5. Accueil : chargement, entrée, explosion au défilement
     ========================================================= */
  const heroChars = $$('.hero__line').flatMap(splitChars);
  if (!reduce) makeSqueeze(heroChars, $('.hero'));

  const intro = gsap.timeline({ paused: true })
    .fromTo('.hero__face', { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, 0)
    .fromTo(heroChars, { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.15, ease: 'expo.out', stagger: .045 }, .35)
    .fromTo(['.nav', '.hero__top', '.badge'], { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .1 }, .75);

  const loader = $('#loader');
  if (reduce || !loader) {
    if (loader) loader.remove();
    intro.progress(1);
  } else {
    if (lenis) lenis.stop();
    const count = $('#count'), c = { v: 0 };
    const ready = Promise.race([
      Promise.all([document.fonts ? document.fonts.ready : 0, imgReady($('.hero__face img'))]),
      new Promise((r) => setTimeout(r, 3500))
    ]);
    const tick = gsap.to(c, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(c.v); } });
    Promise.all([ready, tick.then()]).then(() => {
      if (!location.hash) { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); scrollTo(0, 0); }
      gsap.timeline({ onComplete: () => { loader.remove(); if (lenis) lenis.start(); } })
        .to('.loader__inner', { yPercent: -40, opacity: 0, duration: .5, ease: 'power3.in' })
        .to('.loader__strips i', { yPercent: -100, duration: .95, ease: 'expo.inOut', stagger: .07 }, .2)
        .add(() => intro.play(), .5);
    });
  }

  if (!reduce) {
    gsap.to(heroChars, {
      x: () => rnd(-.45, .45) * innerWidth,
      y: () => rnd(-280, 160),
      rotation: () => rnd(-150, 150),
      scale: () => rnd(.5, 1.8),
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .8, invalidateOnRefresh: true }
    });
    gsap.to('.hero__face img', { yPercent: 14, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    $$('.hero .ch').forEach((ch) => ch.addEventListener('click', () => {
      gsap.fromTo(ch, { yPercent: 0 }, { yPercent: -45, duration: .22, ease: 'power2.out', yoyo: true, repeat: 1 });
    }));
  }
  const spin = gsap.to('.badge svg', { rotation: 360, duration: 16, repeat: -1, ease: 'none' });

  /* rubans : vitesse et sens suivent le défilement */
  const tapes = $$('.tape__row').map((row) => {
    const tw = row.dataset.tape === 'b'
      ? gsap.fromTo(row, { xPercent: -50 }, { xPercent: 0, duration: 30, ease: 'none', repeat: -1 })
      : gsap.to(row, { xPercent: -50, duration: 24, ease: 'none', repeat: -1 });
    tw.totalTime(tw.duration() * 400);
    return tw;
  });

  const skewShots = gsap.quickSetter('.proj__shot', 'skewX', 'deg');
  const skewCols = gsap.quickSetter('.cols', 'skewY', 'deg');
  gsap.ticker.add(() => {
    vel *= .9;
    v += (vel - v) * .15;
    if (Math.abs(v) > 8) dir = v > 0 ? 1 : -1;
    const sp = 1 + Math.min(Math.abs(v) / 260, 8);
    tapes.forEach((t) => t.timeScale(dir * sp));
    spin.timeScale(dir * sp);
    if (!reduce) {
      skewShots(gsap.utils.clamp(-14, 14, -v / 160));
      skewCols(gsap.utils.clamp(-4, 4, v / 500));
    }
  });

  /* =========================================================
     6. Titres qui tombent en place
     ========================================================= */
  $$('[data-reveal]').forEach((el) => {
    const chars = $$('.ln', el).flatMap(splitChars);
    if (reduce) return;
    gsap.from(chars, { yPercent: 110, rotationX: -90, opacity: 0, duration: 1, ease: 'expo.out', stagger: .035, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* =========================================================
     7. Salut : mots qui s'allument, photos qui suivent la souris, index
     ========================================================= */
  const hiChars = splitChars($('.salut__hi .ln'));
  if (!reduce) {
    makeSqueeze(hiChars, $('.salut__hi'));
    gsap.from(hiChars, { yPercent: 120, rotation: () => rnd(-30, 30), duration: 1.1, ease: 'back.out(2.2)', stagger: .06, scrollTrigger: { trigger: '.salut__hi', start: 'top 85%', once: true } });
  }

  const sText = $('#salutText');
  const items = [];
  [...sText.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const s = document.createElement('span'); s.textContent = part; frag.appendChild(s); items.push(s);
      });
      n.replaceWith(frag);
    } else if (n.classList && n.classList.contains('pill')) items.push(n);
  });
  if (!reduce) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: sText, start: 'top 82%', end: 'bottom 55%', scrub: true } });
    items.forEach((w, i) => {
      if (w.classList.contains('pill')) tl.fromTo(w, { width: 0 }, { width: '1.9em', duration: 1.4, ease: 'none' }, i * .5);
      else tl.fromTo(w, { opacity: .14 }, { opacity: 1, duration: 1, ease: 'none' }, i * .5);
    });
  }

  if (fine && !reduce) {
    const host = $('.trail');
    let imgs = null, lx = -999, ly = -999, k = 0, z = 1;
    sText.addEventListener('pointermove', (e) => {
      if (!imgs) {
        imgs = D.trail.map((src) => { const im = new Image(); im.src = src; im.alt = ''; host.appendChild(im); return im; });
        gsap.set(imgs, { xPercent: -50, yPercent: -50, opacity: 0 });
      }
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 110) return;
      lx = e.clientX; ly = e.clientY;
      const r = host.getBoundingClientRect(), im = imgs[k++ % imgs.length];
      gsap.killTweensOf(im);
      gsap.set(im, { x: e.clientX - r.left, y: e.clientY - r.top, zIndex: z++, opacity: 1, scale: .2, rotation: rnd(-18, 18) });
      gsap.timeline()
        .to(im, { scale: 1, duration: .55, ease: 'expo.out' })
        .to(im, { opacity: 0, scale: .5, y: '+=90', duration: .6, ease: 'power2.in' }, .5);
    });

    const pv = $('#preview'), pim = $('img', pv);
    gsap.set(pv, { xPercent: -50, yPercent: -50, scale: 0 });
    const px = gsap.quickTo(pv, 'x', { duration: .55, ease: 'power3' });
    const py = gsap.quickTo(pv, 'y', { duration: .55, ease: 'power3' });
    let timer = 0, lastX = 0;
    $$('.index a').forEach((a) => {
      const list = D.preview[a.dataset.preview] || [];
      list.forEach((src) => { const im = new Image(); im.src = src; });
      a.addEventListener('pointerenter', (e) => {
        let j = 0;
        pim.src = list[0];
        gsap.set(pv, { x: e.clientX, y: e.clientY });
        gsap.to(pv, { scale: 1, opacity: 1, duration: .5, ease: 'expo.out', overwrite: 'auto' });
        clearInterval(timer);
        timer = setInterval(() => { j = (j + 1) % list.length; pim.src = list[j]; }, 380);
      });
      a.addEventListener('pointerleave', () => {
        clearInterval(timer);
        gsap.to(pv, { scale: 0, opacity: 0, duration: .35, ease: 'power3.in', overwrite: 'auto' });
      });
    });
    $('.index').addEventListener('pointermove', (e) => {
      px(e.clientX); py(e.clientY);
      gsap.to(pv, { rotation: gsap.utils.clamp(-16, 16, (e.clientX - lastX) * .7), duration: .4, overwrite: 'auto' });
      lastX = e.clientX;
    });
  }

  /* =========================================================
     8. Web : défilement horizontal épinglé
     ========================================================= */
  const track = $('#webTrack');
  // les images du défilement horizontal se chargent toutes quand la section approche
  new IntersectionObserver(([en], o) => {
    if (!en.isIntersecting) return;
    $$('img[loading="lazy"]', track).forEach((im) => { im.loading = 'eager'; });
    o.disconnect();
  }, { rootMargin: '1500px 0px' }).observe($('#web'));
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const bar = gsap.quickSetter('#webBar', 'scaleX');
  const hs = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: { trigger: '#web', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: (s) => bar(s.progress) }
  });
  if (!reduce) {
    $$('.proj').forEach((p) => {
      const st = () => ({ containerAnimation: hs, trigger: p, start: 'left right', end: 'right left', scrub: true });
      gsap.fromTo($('.proj__name', p), { xPercent: 22 }, { xPercent: -22, ease: 'none', scrollTrigger: st() });
      gsap.fromTo($('.proj__open', p), { rotation: 7, scale: .82 }, { rotation: -5, scale: 1, ease: 'none', scrollTrigger: st() });
      const ph = $('.proj__phone', p);
      if (ph) gsap.fromTo(ph, { yPercent: 45, rotation: 12 }, { yPercent: -25, rotation: -8, ease: 'none', scrollTrigger: st() });
      const ex = $('.proj__extra', p);
      if (ex) gsap.fromTo(ex, { xPercent: -20, rotation: -16 }, { xPercent: 12, rotation: 3, ease: 'none', scrollTrigger: st() });
    });
    const more = $$('#moreGrid .thumb');
    gsap.set(more, { y: 90, opacity: 0, rotation: () => rnd(-8, 8) });
    ScrollTrigger.batch(more, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, rotation: 0, duration: 1, ease: 'expo.out', stagger: .07 }) });
  }

  /* =========================================================
     9. Design : le mur (lancer, empiler, ranger)
     ========================================================= */
  const wall = $('#wall');
  const pieces = $$('.piece', wall);
  let wallMode = 'grid', topZ = 100, drags = [];

  const layoutChaos = () => {
    const W = wall.clientWidth, H = wall.clientHeight, n = pieces.length;
    const cols = W > 1100 ? 8 : W > 700 ? 6 : 4;
    const rows = Math.ceil(n / cols);
    const order = pieces.map((p, i) => ({ i, r: rnd() })).sort((a, b) => a.r - b.r).map((o) => o.i);
    order.forEach((pi, k) => {
      const p = pieces[pi], pw = p.offsetWidth, ph = p.offsetHeight;
      const cx = ((k % cols) + .5) / cols * W + rnd(-.42, .42) * W / cols;
      const cy = (Math.floor(k / cols) + .5) / rows * H + rnd(-.38, .38) * H / rows;
      p.style.left = Math.max(0, Math.min(W - pw, cx - pw / 2)) + 'px';
      p.style.top = Math.max(0, Math.min(H - ph, cy - ph / 2)) + 'px';
      p.style.zIndex = k + 1;
      gsap.set(p, { rotation: rnd(-18, 18) });
    });
    topZ = n + 10;
  };

  const setWall = (mode, animate) => {
    const state = animate && window.Flip ? Flip.getState(pieces) : null;
    wallMode = mode;
    wall.classList.toggle('is-chaos', mode === 'chaos');
    wall.classList.toggle('is-grid', mode !== 'chaos');
    gsap.set(pieces, { x: 0, y: 0, scale: 1, rotation: 0 });
    if (mode === 'chaos') layoutChaos();
    else pieces.forEach((p) => { p.style.left = ''; p.style.top = ''; p.style.zIndex = ''; });
    pieces.forEach((p) => { p.dataset.cursor = mode === 'chaos' ? 'Lance' : 'Voir'; });
    drags.forEach((d) => (mode === 'chaos' ? d.enable() : d.disable()));
    $('#btnChaos').setAttribute('aria-pressed', String(mode === 'chaos'));
    $('#btnGrid').setAttribute('aria-pressed', String(mode !== 'chaos'));
    if (state) Flip.from(state, { duration: 1.1, ease: 'expo.inOut', absolute: true, stagger: { amount: .35, from: 'random' }, onComplete: () => ScrollTrigger.refresh() });
    else ScrollTrigger.refresh();
  };

  if (window.Draggable) {
    drags = Draggable.create(pieces, {
      type: 'x,y',
      bounds: wall,
      inertia: !!window.InertiaPlugin,
      edgeResistance: .8,
      dragClickables: true,
      zIndexBoost: false,
      onPress() { wallMoved = false; this.target.style.zIndex = ++topZ; gsap.to(this.target, { scale: 1.08, duration: .25, ease: 'power3.out', overwrite: 'auto' }); },
      onDragStart() { wallMoved = true; },
      onDrag() { gsap.set(this.target, { rotation: '+=' + gsap.utils.clamp(-5, 5, this.deltaX * .22) }); },
      onRelease() { gsap.to(this.target, { scale: 1, duration: .6, ease: 'elastic.out(1, .5)', overwrite: 'auto' }); }
    });
    drags.forEach((d) => d.disable());
  }

  $('#btnChaos').addEventListener('click', () => setWall('chaos', !reduce));
  $('#btnGrid').addEventListener('click', () => setWall('grid', !reduce));
  setWall(fine && innerWidth > 760 && !reduce && window.Draggable ? 'chaos' : 'grid', false);

  if (!reduce) {
    gsap.set(pieces, { opacity: 0 });
    ScrollTrigger.create({
      trigger: wall, start: 'top 85%', once: true,
      onEnter: () => {
        if (wallMode === 'chaos') gsap.fromTo(pieces, { y: () => -innerHeight * rnd(.7, 1.2), opacity: 1 }, { y: 0, opacity: 1, duration: 1.3, ease: 'bounce.out', stagger: { amount: 1.1, from: 'random' } });
        else gsap.fromTo(pieces, { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'expo.out', stagger: .025 });
      }
    });
  }

  /* =========================================================
     10. Photos : tunnel 3D, panorama, galerie
     ========================================================= */
  const tun = $('#tunnel');
  if (!reduce) {
    new IntersectionObserver(([en], o) => {
      if (!en.isIntersecting) return;
      $$('img[data-src]', tun).forEach((im) => { im.src = im.dataset.src; });
      o.disconnect();
    }, { rootMargin: '1800px 0px' }).observe(tun);

    const SP = 330, Z0 = 240;
    const pts = $$('.tph', tun).map((el) => {
      const i = +el.dataset.k, a = i * 2.39996 + .7, r = .64 + .36 * ((i * 5) % 7) / 6;
      return { el, nx: Math.cos(a) * r, ny: Math.sin(a) * r, z: -(Z0 + i * SP), vis: false };
    });
    const depth = Z0 + pts.length * SP + 700;
    const cam = { z: 0 };
    const render = () => {
      const hx = innerWidth * (innerWidth < 600 ? .3 : .4), hy = innerHeight * .36;
      for (const d of pts) {
        const ze = d.z + cam.z;
        let a = ze < -4300 ? 0 : ze < -2700 ? (ze + 4300) / 1600 : 1;
        if (ze > 280) a *= Math.max(0, 1 - (ze - 280) / 380);
        if (a <= .002) { if (d.vis) { d.el.style.visibility = 'hidden'; d.vis = false; } continue; }
        if (!d.vis) { d.el.style.visibility = 'visible'; d.vis = true; }
        d.el.style.opacity = a.toFixed(3);
        d.el.style.transform = `translate3d(calc(-50% + ${(d.nx * hx).toFixed(1)}px), calc(-50% + ${(d.ny * hy).toFixed(1)}px), ${ze.toFixed(1)}px)`;
      }
    };
    const ttl = gsap.timeline({ scrollTrigger: { trigger: tun, start: 'top top', end: () => '+=' + innerHeight * 5.5, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: render } });
    ttl.to(cam, { z: depth, duration: 1, ease: 'none', onUpdate: render }, 0);
    $$('.tunnel__line', tun).forEach((l, i) => {
      const t0 = .03 + i * .26, r = i % 2 ? 1 : -1;
      ttl.fromTo(l, { opacity: 0, yPercent: 70, rotation: 6 * r, scale: .6 }, { opacity: 1, yPercent: 0, rotation: -2 * r, scale: 1, duration: .06, ease: 'back.out(2)' }, t0)
        .to(l, { opacity: 0, yPercent: -70, rotation: 4 * r, duration: .05, ease: 'power2.in' }, t0 + .2);
    });
    ttl.fromTo('.tunnel__title', { opacity: 0, scale: .35 }, { opacity: 1, scale: 1, duration: .1, ease: 'back.out(1.6)' }, .86)
      .to('.tunnel__hint', { opacity: 0, duration: .05 }, .05);
    render();

    const pimg = $('.pano img');
    gsap.fromTo(pimg, { x: 0 }, { x: () => Math.min(0, innerWidth - pimg.offsetWidth), ease: 'none', scrollTrigger: { trigger: '.pano', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    gsap.fromTo('.pano__word', { x: () => innerWidth * .5 }, { x: () => -$('.pano__word').offsetWidth, ease: 'none', scrollTrigger: { trigger: '.pano', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });

    const thumbs = $$('#gallery .thumb');
    gsap.set(thumbs, { y: 100, opacity: 0 });
    ScrollTrigger.batch(thumbs, { start: 'top 94%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .06 }) });
  }

  /* =========================================================
     11. Contact : titre élastique + bouton aimanté
     ========================================================= */
  const cChars = splitChars($('.contact__title .ln'));
  if (!reduce) {
    makeSqueeze(cChars, $('.contact'));
    gsap.from(cChars, { yPercent: 120, rotation: () => rnd(-25, 25), duration: 1.1, ease: 'back.out(2)', stagger: .05, scrollTrigger: { trigger: '.contact__title', start: 'top 88%', once: true } });
  }
  if (fine && !reduce) {
    const m = $('#magnet'), zone = $('.contact__row');
    const reset = () => gsap.to(m, { x: 0, y: 0, rotation: 0, duration: 1, ease: 'elastic.out(1, .4)', overwrite: 'auto' });
    zone.addEventListener('pointermove', (e) => {
      const r = m.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2 - gsap.getProperty(m, 'x'));
      const y = e.clientY - (r.top + r.height / 2 - gsap.getProperty(m, 'y'));
      if (Math.hypot(x, y) > r.width * 1.2) return reset();
      gsap.to(m, { x: x * .4, y: y * .4, rotation: x * .1, duration: .5, ease: 'power3.out', overwrite: 'auto' });
    });
    zone.addEventListener('pointerleave', reset);
  }

  /* =========================================================
     12. Curseur (souris seulement)
     ========================================================= */
  if (fine) {
    root.classList.add('cur');
    const cur = $('#cursor'), ring = $('#ring'), dot = $('#dot'), lab = $('#cursorLabel');
    gsap.set([ring, dot], { xPercent: -50, yPercent: -50, x: -200, y: -200 });
    const rx = gsap.quickTo(ring, 'x', { duration: .5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .5, ease: 'power3' });
    const dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    addEventListener('pointermove', (e) => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
    let mode = null;
    const sizes = { '': [1, 0], link: [1.7, 1], label: [2.4, 1], lens: [5.6, 1] };
    const setMode = (m, txt = '') => {
      if (m === mode && lab.textContent === txt) return;
      mode = m; lab.textContent = txt;
      const [sc, fill] = sizes[m];
      gsap.to(ring, { scale: sc, backgroundColor: fill ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0)', duration: .5, ease: 'expo.out', overwrite: 'auto' });
      gsap.to(dot, { scale: m ? 0 : 1, duration: .3, overwrite: 'auto' });
    };
    setMode('');
    document.addEventListener('seb:cursor-reset', () => setMode(''));
    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      if (!t.closest) return;
      const l = t.closest('[data-cursor]');
      if (l) return setMode('label', l.dataset.cursor);
      if (t.closest('a, button')) return setMode('link');
      if (t.closest('.hero')) return setMode('lens');
      setMode('');
    });
    root.addEventListener('mouseleave', () => gsap.to(cur, { opacity: 0, duration: .3 }));
    root.addEventListener('mouseenter', () => gsap.to(cur, { opacity: 1, duration: .3 }));
  }

  /* =========================================================
     13. Recalcul quand tout est chargé
     ========================================================= */
  let lastW = innerWidth, rt = 0;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (innerWidth === lastW) return;
      lastW = innerWidth;
      if (wallMode === 'chaos') { gsap.set(pieces, { x: 0, y: 0 }); layoutChaos(); }
      ScrollTrigger.refresh();
    }, 220);
  });
  addEventListener('load', () => {
    ScrollTrigger.refresh();
    const id = location.hash.slice(1), t = id && document.getElementById(id);
    if (t) setTimeout(() => goTo(t, true), 60);
  });
  window.__seb = { lenis: () => lenis, ScrollTrigger, setWall };
})();
