(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- odometer numbers: every digit rolls on its own strip ---------- */
  function odoPrep(el) {
    if (el._odo) return;
    const txt = el.textContent.trim();
    el.textContent = '';
    el.setAttribute('aria-label', txt);
    el._digits = [];
    for (const ch of txt) {
      if (/\d/.test(ch)) {
        const d = document.createElement('span'); d.className = 'od'; d.setAttribute('aria-hidden', 'true');
        const strip = document.createElement('span'); strip.className = 'od-s';
        strip.innerHTML = Array.from({ length: 20 }, (_, i) => `<i>${i % 10}</i>`).join('');
        d.appendChild(strip); el.appendChild(d); el._digits.push([strip, +ch]);
      } else {
        const c = document.createElement('span'); c.className = 'od-c'; c.setAttribute('aria-hidden', 'true'); c.textContent = ch; el.appendChild(c);
      }
    }
    el._odo = true;
  }
  function odoReset(el) { odoPrep(el); el._digits.forEach(([s]) => { s.style.transition = 'none'; s.style.transform = 'translateY(0)'; }); el.classList.remove('rolled'); }
  function odoRun(el, dur) {
    odoPrep(el);
    const n = el._digits.length;
    el._digits.forEach(([s, d], i) => {
      const to = `translateY(${-(10 + d)}em)`;
      if (reduce) { s.style.transition = 'none'; s.style.transform = to; return; }
      s.style.transition = 'none'; s.style.transform = 'translateY(0)'; void s.offsetHeight;
      s.style.transition = dur ? `transform ${dur + (n - i) * 0.04}s cubic-bezier(.2,.9,.12,1)` : `transform ${1.2 + (n - i) * 0.18}s cubic-bezier(.16,.84,.12,1) ${i * 0.05}s`;
      s.style.transform = to;
    });
    el.classList.add('rolled');
  }
  window.__odo = { odoRun, odoReset };

  /* ---------- 00 opening: xyhan.com arrival ribbon ---------- */
  const THUMBS = [
    'tech-fest-ai-showcase', 'portfolio-ai-assistant', 'interactive-virtual-drum-kit',
    'friendup-social-app', 'Rider-Dispatch-Scheduling-Platform', 'Content-Driven-Food-Delivery-Experience',
    'Re-Architecting-Alibaba-Help-Center-for-Global-Consistency', 'customer-service-workspace-chatbot',
    'my-friends-are-my-power-station', 'gamify-museum-experience', 'ai-assisted-video-editing'
  ].map(s => `/assets/images/thumbs/${s}-thumb.jpg`);

  const opening = $('#opening');
  const ribbon = $('#ribbon');
  let finished = false;
  const anims = [];

  function endOpening() {
    if (finished) return;
    finished = true;
    anims.forEach(a => { try { a.cancel(); } catch (e) {} });
    opening.classList.add('done');
    document.body.classList.remove('is-opening');
    window.scrollTo(0, 0);
    startTyping();
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const run = (els, frames, opts, stagger = 0) =>
    Promise.all(els.map((el, i) => {
      const a = el.animate(frames(i), { fill: 'forwards', delay: i * stagger, ...opts });
      anims.push(a);
      return a.finished.catch(() => {});
    }));

  async function playOpening() {
    if (reduce) return endOpening();
    const narrow = innerWidth <= 700;
    const W = narrow ? Math.min(innerWidth * 0.3, 140) : Math.min(innerWidth * 0.11, 170);
    ribbon.style.setProperty('--w', W + 'px');
    const imgs = THUMBS.map(src => { const im = new Image(); im.src = src; im.alt = ''; ribbon.appendChild(im); return im; });
    await Promise.race([
      Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve())),
      wait(2500)
    ]);
    if (finished) return;

    const n = imgs.length;
    const pos = imgs.map((_, i) => {
      const t = i / (n - 1);
      const wave = Math.sin(t * Math.PI * 2);
      if (narrow) {
        const span = innerHeight * 0.5;
        return { x: wave * innerWidth * 0.2, y: (t - 0.5) * span, r: 0, s: 0.9 + 0.15 * Math.cos(t * Math.PI * 2) };
      }
      const L = opening.querySelector('.op-left').getBoundingClientRect();
      const R = opening.querySelector('.op-right').getBoundingClientRect();
      const span = Math.max(200, (R.left - L.right) - W * 1.7 - 64);
      return { x: (t - 0.5) * span, y: wave * innerHeight * 0.11, r: Math.cos(t * Math.PI * 2) * -6, s: 0.85 + 0.2 * Math.cos(t * Math.PI * 2) };
    });
    const tf = (x, y, s, r = 0) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;

    // 1 stack reveal
    opening.classList.add('show-title');
    await run(imgs, i => [{ transform: tf(i * 1.5, -i * 1.5, 0.6), opacity: 0 }, { transform: tf(i * 1.5, -i * 1.5, 0.75), opacity: 1 }],
      { duration: 240, easing: 'ease-out' }, 18);
    if (finished) return;
    // 2 ribbon expansion
    await run(imgs, i => [{ transform: tf(i * 1.5, -i * 1.5, 0.75), opacity: 1 }, { transform: tf(pos[i].x, pos[i].y, pos[i].s, pos[i].r), opacity: 1 }],
      { duration: 1300, easing: 'cubic-bezier(.2,.8,.2,1)' }, 22);
    if (finished) return;
    await wait(1100);
    if (finished) return;
    // 3 contraction
    const cl = imgs.map(() => ({ x: (Math.random() - 0.5) * W * 0.5, y: (Math.random() - 0.5) * W * 0.3 }));
    await run(imgs, i => [{ transform: tf(pos[i].x, pos[i].y, pos[i].s, pos[i].r) }, { transform: tf(cl[i].x, cl[i].y, 0.7, (Math.random() - 0.5) * 8) }],
      { duration: 550, easing: 'cubic-bezier(.6,0,.4,1)' });
    if (finished) return;
    // 4 dispersal outward + downward
    opening.classList.add('fade-title');
    await run(imgs, i => {
      const ang = (i / n) * Math.PI * 2;
      const dx = Math.cos(ang) * innerWidth * 0.55;
      const dy = Math.abs(Math.sin(ang)) * innerHeight * 0.35 + innerHeight * 0.35;
      return [{ transform: tf(cl[i].x, cl[i].y, 0.7), opacity: 1 }, { transform: tf(dx, dy, 0.45, (Math.random() - 0.5) * 20), opacity: 0 }];
    }, { duration: 1400, easing: 'cubic-bezier(.3,.1,.2,1)' });
    endOpening();
  }

  $('#skip').addEventListener('click', endOpening);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !finished) endOpening(); });
  playOpening().catch(endOpening);

  /* ---------- 01 typewriter intro ---------- */
  const LINES = [
    [["Hi Ryan, I'm Xinyi (Ivy)."]],
    [["I'm a "], ["content creator", 1], [","]],
    [["currently studying "], ["Interaction Design", 1], [" at UTS."]],
    [["Before Sydney, I was a UX designer in China, at "], ["Alibaba", 1], [" and "], ["ByteDance", 1], ["."]]
  ];
  const typeEl = $('#type');
  let typing = false, skipType = false;

  async function startTyping() {
    if (typing) return;
    typing = true;
    const caret = document.createElement('span');
    caret.className = 'caret';
    for (const line of LINES) {
      const lineEl = document.createElement('span');
      lineEl.className = 'line';
      typeEl.appendChild(lineEl);
      for (const [text, hand] of line) {
        const host = hand ? Object.assign(document.createElement('span'), { className: 'hand' }) : lineEl;
        if (hand) lineEl.appendChild(host);
        const node = document.createTextNode('');
        host.appendChild(node);
        host.appendChild(caret);
        for (const ch of text) {
          node.data += ch;
          if (!skipType && !reduce) await wait(hand ? 55 : 28);
        }
      }
      if (!skipType && !reduce) await wait(380);
    }
    $('#hint').classList.add('on');
  }
  $('#intro').addEventListener('click', () => { skipType = true; });

  /* ---------- 02 horizontal journey: CSS scroll-snap holds each chapter; transform follows with light smoothing ---------- */
  const journey = $('#journey'), track = $('#track'), bar = $('#jbar');
  const panelEls = [...track.children];
  const n = panelEls.length;
  const bgs = panelEls.map(p => p.querySelector('.p-bg'));
  const texts = panelEls.map(p => p.querySelector('.p-text'));
  const sides = panelEls.map(p => p.querySelector('.p-grid > :last-child'));
  let x = 0, target = 0, raf = 0, jTop = 0, jTotal = 1;
  const measureJ = () => { jTop = journey.offsetTop; jTotal = journey.offsetHeight - innerHeight; };
  measureJ();
  function step() {
    const W = innerWidth;
    const p = clamp((scrollY - jTop) / jTotal);
    target = -p * (n - 1) * W;
    const prev = x;
    x = reduce ? target : x + (target - x) * 0.22;
    if (Math.abs(target - x) < 0.5) x = target;
    const v = x - prev;
    track.style.transform = `translate3d(${x}px,0,0)`;
    bar.style.width = (p * 100) + '%';
    setPanel(Math.round(p * (n - 1)));
    const skew = clamp(-v * 0.02, -3, 3);
    panelEls.forEach((el, i) => {
      const off = x + i * W;
      if (Math.abs(off) > W * 1.2) return;
      if (bgs[i]) bgs[i].style.transform = `translate3d(${-off * 0.3}px,0,0) scale(1.06)`;
      if (texts[i]) texts[i].style.transform = `translate3d(${off * 0.08}px,0,0) skewX(${skew}deg)`;
      if (sides[i]) sides[i].style.transform = `translate3d(${off * 0.18}px,0,0) skewX(${skew * 0.6}deg)`;
    });
    raf = x !== target ? requestAnimationFrame(step) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  // the chapter on screen plays its entrance; the others reset so they replay next time
  let curPanel = -1;
  const globe = window.Globe ? window.Globe($('#globe'), $('#jsticky')) : null;
  function setPanel(i) {
    if (i === curPanel) return;
    curPanel = i;
    if (globe) globe.setChapter(i);
    panelEls.forEach((el, k) => {
      el.classList.toggle('on', k === i);
      el.querySelectorAll('.odo').forEach(o => k === i ? odoRun(o) : odoReset(o));
    });
  }
  // directional snap (touch only; mouse wheel and keys use the stepper below): a small push moves exactly one chapter, settles on the frame
  let anchor = 0, idle = 0, snapping = false;
  const inJourney = () => scrollY >= jTop - 2 && scrollY <= jTop + jTotal + 2;
  function snap() {
    if (!inJourney()) return;
    const seg = jTotal / (n - 1);
    const pos = (scrollY - jTop) / seg;
    const d = pos - anchor;
    let idx = Math.abs(d) > 0.08 ? anchor + Math.sign(d) * Math.max(1, Math.round(Math.abs(d))) : anchor;
    idx = Math.max(0, Math.min(n - 1, idx));
    anchor = idx;
    const to = jTop + idx * seg;
    if (Math.abs(to - scrollY) > 2) { snapping = true; window.scrollTo({ top: to, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  const settle = () => {
    if (window.__wheelUser) return;
    if (snapping) { snapping = false; anchor = Math.round(clamp((scrollY - jTop) / jTotal) * (n - 1)); return; }
    snap();
  };
  addEventListener('scroll', () => {
    kick();
    if (!inJourney()) { anchor = Math.round(clamp((scrollY - jTop) / jTotal) * (n - 1)); return; }
    clearTimeout(idle); idle = setTimeout(settle, 'onscrollend' in window ? 400 : 120);
  }, { passive: true });
  if ('onscrollend' in window) addEventListener('scrollend', () => { clearTimeout(idle); if (inJourney()) settle(); });
  addEventListener('resize', () => { measureJ(); x = target = -clamp((scrollY - jTop) / jTotal) * (n - 1) * innerWidth; kick(); });
  kick();

  /* ---------- reveal-on-scroll, counters, pipeline rail ---------- */
  document.querySelectorAll('.tiles .tile').forEach((t, i) => t.style.transitionDelay = (i * 0.025) + 's');
  const countUp = el => {
    const to = +el.dataset.to, t0 = performance.now();
    const tick = now => { const k = ease(clamp((now - t0) / 1400)); el.textContent = Math.round(to * k); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const rvObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    rvObs.unobserve(e.target);
  }), { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv, .acc, .ind').forEach(el => rvObs.observe(el));
  if (reduce) document.querySelectorAll('.rv, .acc, .ind').forEach(el => el.classList.add('in'));

  const pipe = $('#pipe'), rail = $('#piperail'), steps = pipe ? [...pipe.querySelectorAll('.step')] : [];
  function renderPipe() {
    if (!pipe) return;
    const r = pipe.getBoundingClientRect();
    const k = clamp((innerHeight * 0.6 - r.top) / r.height);
    rail.style.height = (k * 100) + '%';
    steps.forEach(s => { const sr = s.getBoundingClientRect(); s.classList.toggle('lit', sr.top < innerHeight * 0.6); });
  }
  addEventListener('scroll', renderPipe, { passive: true });
  renderPipe();

  /* ---------- videos play only when visible ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.3 });
  document.querySelectorAll('video:not([data-manual])').forEach(v => vio.observe(v));
  // films with sound never autoplay; they only pause when scrolled away
  const mio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) e.target.pause(); }), { threshold: 0 });
  document.querySelectorAll('video[data-manual]').forEach(v => mio.observe(v));

  /* ---------- details drawer: slides in from the right, × closes ---------- */
  const drawer = $('#drawer'), dwBody = $('#dwBody'), dwTitle = $('#dwTitle');
  let lastBtn = null, keepY = 0;
  function openDrawer(btn) {
    lastBtn = btn; keepY = scrollY;
    const src = btn.dataset.drawer;
    dwTitle.textContent = btn.dataset.title || '';
    dwBody.innerHTML = '';
    if (src.startsWith('#')) {
      dwBody.appendChild($(src).content.cloneNode(true));
      dwBody.classList.remove('frame');
      dwBody.querySelectorAll('video').forEach(v => vio.observe(v));
    } else {
      const local = !/^https?:/.test(src) && !src.startsWith('/');
      const url = local ? src + (src.includes('?') ? '&' : '?') + 'embed=1' : src;
      dwBody.classList.add('frame');
      dwBody.innerHTML = `<iframe src="${url}" title="${btn.dataset.title || ''}"></iframe>`;
      // same-origin pages: hide their own close / back links so the drawer × is the only exit
      dwBody.querySelector('iframe').addEventListener('load', e => {
        try { const d = e.target.contentDocument; const st = d.createElement('style'); st.textContent = '.scc-detail-close,.sub-bar{display:none!important}'; d.head.appendChild(st); } catch (err) {}
      });
    }
    drawer.hidden = false;
    document.documentElement.classList.add('dw-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('open')));
    drawer.querySelector('.dw-x').focus({ preventScroll: true });
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.classList.remove('open');
    document.documentElement.classList.remove('dw-lock');
    setTimeout(() => { drawer.hidden = true; dwBody.innerHTML = ''; }, reduce ? 0 : 450);
    lastBtn && lastBtn.focus({ preventScroll: true });
    scrollTo(0, keepY);
  }
  document.querySelectorAll('[data-drawer]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openDrawer(b); }));
  drawer.querySelector('.dw-x').addEventListener('click', closeDrawer);
  // slide galleries inside the drawer (cloned from templates): arrows page by one slide, the counter follows the scroll
  dwBody.addEventListener('click', e => {
    const th = e.target.closest('.sl-thumbs button');
    if (th) { const tr = th.closest('[data-slider]').querySelector('.sl-track'); tr.scrollTo({ left: +th.dataset.i * tr.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); return; }
    const b = e.target.closest('.sl-prev,.sl-next'); if (!b) return;
    const tr = b.closest('[data-slider]').querySelector('.sl-track');
    tr.scrollBy({ left: (b.classList.contains('sl-next') ? 1 : -1) * tr.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  });
  dwBody.addEventListener('scroll', e => {
    const tr = e.target; if (!tr.classList || !tr.classList.contains('sl-track')) return;
    const n = tr.children.length, i = Math.round(tr.scrollLeft / tr.clientWidth) + 1;
    tr.closest('[data-slider]').querySelectorAll('.sl-thumbs button').forEach((t, k) => t.classList.toggle('on', k === i - 1));
    tr.closest('[data-slider]').querySelector('.sl-n').textContent = `${String(i).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  }, true);

  addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  /* ---------- pipeline hero: steps light up one by one, on a loop ---------- */
  const ph = $('#pipehero');
  if (ph) {
    const lis = [...ph.querySelectorAll('.ph-steps li')];
    let k = -1, timer = 0;
    const tick = () => { k = (k + 1) % (lis.length + 2); lis.forEach((li, i) => li.classList.toggle('lit', i <= k && k < lis.length)); ph.style.setProperty('--k', Math.min(k, lis.length - 1) / (lis.length - 1)); ph.classList.toggle('done', k >= lis.length); };
    new IntersectionObserver(es => es.forEach(e => {
      clearInterval(timer);
      if (e.isIntersecting && !reduce) { tick(); timer = setInterval(tick, 900); }
      else if (reduce) { lis.forEach(li => li.classList.add('lit')); ph.style.setProperty('--k', 1); }
    }), { threshold: 0.35 }).observe(ph);
  }

  /* ---------- Vimeo modal ---------- */
  const modal = $('#modal'), frame = $('#mframe');
  function closeModal() { modal.hidden = true; frame.innerHTML = ''; }
  document.querySelectorAll('[data-vimeo]').forEach(b => b.addEventListener('click', () => {
    frame.innerHTML = `<iframe src="https://player.vimeo.com/video/${b.dataset.vimeo}?autoplay=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    modal.hidden = false;
  }));
  modal.addEventListener('click', e => { if (e.target === modal || e.target.classList.contains('m-close')) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  /* ---------- odometers outside the journey roll once when they come into view ---------- */
  const odoObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    odoRun(e.target); odoObs.unobserve(e.target);
  }), { threshold: 0.6 });
  document.querySelectorAll('.odo').forEach(el => { odoPrep(el); if (!el.closest('#journey, #results')) odoObs.observe(el); });

  /* ---------- results: every number and chart lands at the same moment, once ---------- */
  const resEl = $('#results');
  if (resEl) {
    const go = () => {
      resEl.classList.add('go');
      resEl.querySelectorAll('.odo').forEach((el, i) => odoRun(el, reduce ? 0 : 0.75 + (i % 3) * 0.12));
    };
    if (reduce) { resEl.classList.add('go', 'still'); resEl.querySelectorAll('.odo').forEach(el => odoRun(el)); }
    else new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { go(); ob.disconnect(); } }), { threshold: 0.3 }).observe(resEl);
  }

  /* ---------- section titles: letters resolve from blur, one by one ---------- */
  document.querySelectorAll('.sec-head h2, .dw-split').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    let i = 0;
    h.innerHTML = words.map(w => `<span class="wd" aria-hidden="true">${[...w].map(c => `<span class="ch" style="--i:${i++}">${c}</span>`).join('')}</span>`).join(' ');
    h.classList.add('split');
  });

  /* ---------- wheel / keys step through the journey frames down to the results screen; below that, native scrolling ---------- */
  const res = $('#results');
  function stops() {
    const absTop = el => el.getBoundingClientRect().top + scrollY;
    const jt = absTop(journey), jT = journey.offsetHeight - innerHeight;
    const list = [];
    for (let i = 0; i < n; i++) list.push(jt + jT * i / (n - 1));
    // the stepper ends at the results screen; everything below it scrolls freely (trackpad inertia included)
    list.push(absTop(res));
    return list.map(Math.round);
  }
  let animating = false, lastWheel = 0, lastStep = 0, stepStart = 0, lastDelta = 0;
  function glide(to, dur = 900) {
    const from = scrollY, d = to - from, t0 = performance.now();
    if (Math.abs(d) < 2) return;
    animating = true; stepStart = performance.now();
    document.documentElement.style.scrollBehavior = 'auto';
    const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + d * io(k));
      if (k < 1) requestAnimationFrame(tick);
      else { animating = false; lastStep = performance.now(); document.documentElement.style.scrollBehavior = ''; }
    };
    requestAnimationFrame(tick);
  }
  function stepDir(dir) {
    const S = stops(), y = scrollY;
    const first = S[0], last = S[S.length - 1];
    if (y < first - innerHeight - 4 || y > last + 4) return false;
    if (dir > 0) {
      if (y >= last - 4) return false;
      const next = S.find(s => s > y + 4);
      if (next == null) return false;
      glide(next, next - y > innerHeight * 1.2 ? 1100 : 900); return true;
    }
    if (y <= first + 4) return y > first - innerHeight - 4 && y > 4 ? (glide(Math.max(0, first - innerHeight)), true) : false;
    const prev = [...S].reverse().find(s => s < y - 4);
    if (prev == null) return false;
    glide(prev); return true;
  }
  addEventListener('wheel', e => {
    if (document.documentElement.classList.contains('dw-lock') || !finished) return;
    if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    window.__wheelUser = true;
    const now = performance.now(), ad = Math.abs(e.deltaY);
    const fresh = now - lastWheel > 180 || (ad > 30 && ad > lastDelta * 2.5);   // a pause, or a new swipe on top of inertia
    lastWheel = now; lastDelta = ad;
    const S = stops(), y = scrollY, last = S[S.length - 1];
    const inZone = y >= S[0] - innerHeight - 4 && (y < last - 4 || (y <= last + 4 && e.deltaY < 0));
    if (!inZone) return;
    e.preventDefault();
    if (animating || Math.abs(e.deltaY) < 4) return;
    if (!fresh && now - stepStart < 3000) return;   // one gesture = one frame; trackpad inertia is ignored
    if (!stepDir(Math.sign(e.deltaY))) { /* edge: let the next gesture scroll natively */ }
  }, { passive: false });
  addEventListener('keydown', e => {
    if (document.documentElement.classList.contains('dw-lock') || !finished) return;
    if (/input|textarea/i.test(document.activeElement.tagName)) return;
    const k = e.key;
    const dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0;
    if (!dir || animating) return;
    if (stepDir(dir)) e.preventDefault();
  });

  /* ---------- fixed chrome: chapter rail on the left, context line bottom-right ---------- */
  const CH = [
    ['#intro', 'Hi', 'Sydney · for Now We Collide'],
    ['#journey', 'Journey', 'Parsons → Alibaba → ByteDance → creator → UTS'],
    ['#results', 'Results', 'In numbers'],
    ['#studio', '01 Studio', 'Three accounts, one AI pipeline'],
    ['#products', '02 Products', 'Hey Atu · Han Studio'],
    ['#practice', '03 Practice', 'Products, music, stories, tools'],
    ['#earlier', '04 Before', 'Alibaba · ByteDance'],
  ];
  const chRail = document.createElement('nav');
  chRail.className = 'rail'; chRail.setAttribute('aria-label', 'Chapters');
  chRail.innerHTML = CH.map(([h, t]) => `<a href="${h}"><i></i><span>${t}</span></a>`).join('');
  const ctx = document.createElement('div');
  ctx.className = 'ctx'; ctx.innerHTML = '<span></span>';
  const idTag = document.createElement('a');
  idTag.className = 'idtag'; idTag.href = '#intro';
  idTag.innerHTML = '<b>Xinyi (Ivy) Han →</b><span>AI-native UX engineer</span>';
  document.body.append(chRail, ctx, idTag);
  const railLinks = [...chRail.querySelectorAll('a')], secs = CH.map(c => $(c[0]));
  let curCh = -1;
  function railUpdate() {
    // particles form the chapter's shape while its title is on screen, then loosen into a quiet cloud
    let kk = 0;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= innerHeight * 0.45) kk = i; });
    const head = secs[kk] && secs[kk].querySelector('.sec-head');
    const loose = head && head.getBoundingClientRect().bottom < innerHeight * 0.25;
    field.setScene(CH[kk][0].slice(1) + (loose ? '~' : ''));
    let k = 0;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= innerHeight * 0.45) k = i; });
    if (k === curCh) return;
    curCh = k;
    railLinks.forEach((a, i) => a.classList.toggle('on', i === k));
    const span = ctx.querySelector('span');
    span.classList.remove('in'); void span.offsetWidth;
    span.textContent = CH[k][2]; span.classList.add('in');
    document.body.dataset.ch = CH[k][0].slice(1);
  }
  railLinks.forEach((a, i) => a.addEventListener('click', e => {
    e.preventDefault();
    glide(secs[i].getBoundingClientRect().top + scrollY, 1100);
  }));

  /* ---------- particle field: one quiet cloud that re-forms for each chapter ---------- */
  const field = (() => {
    const cv = document.createElement('canvas');
    cv.className = 'field'; cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    const g = cv.getContext('2d');
    const N = innerWidth < 700 ? 900 : 2200;
    let W = 0, H = 0, dpr = 1;
    const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), tx: Math.random(), ty: Math.random(), s: Math.random(), ph: Math.random() * 6.28 }));
    const off = document.createElement('canvas'), og = off.getContext('2d');
    function sample(draw) {
      const w = 360, h = 360; off.width = w; off.height = h;
      og.clearRect(0, 0, w, h); og.fillStyle = '#fff'; og.strokeStyle = '#fff';
      draw(og, w, h);
      const d = og.getImageData(0, 0, w, h).data, pts = [];
      for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) if (d[(y * w + x) * 4 + 3] > 128) pts.push([x / w, y / h]);
      return pts;
    }
    const glyph = (t, size, font = 'Anton') => sample((c, w, h) => { c.font = `${size}px ${font}, Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h / 2 + 6); });
    const shapes = {
      intro: () => glyph('X', 330),
      journey: () => [],
      results: () => [],
      studio: () => sample((c, w, h) => { c.beginPath(); c.moveTo(110, 70); c.lineTo(290, 180); c.lineTo(110, 290); c.closePath(); c.fill(); }),
      products: () => sample((c, w, h) => { c.lineWidth = 16; const r = 40; c.beginPath(); c.roundRect ? c.roundRect(105, 20, 150, 320, r) : c.rect(105, 20, 150, 320); c.stroke(); c.beginPath(); c.arc(180, 300, 0, 0, 7); c.stroke(); }),
      practice: () => sample((c, w, h) => { c.lineWidth = 7; [40, 80, 120, 160].forEach(r => { c.beginPath(); c.arc(180, 180, r, 0, 6.29); c.stroke(); }); }),
      earlier: () => sample((c, w, h) => { for (let y = 40; y < 330; y += 36) for (let x = 40; x < 330; x += 36) c.fillRect(x, y, 12, 12); }),
    };
    const cache = {};
    let scene = '', place = { cx: .72, cy: .5, size: .62 }, alpha = 0, alphaT = 0;
    const PLACE = { intro: { cx: .7, cy: .5, size: .7 }, results: { cx: .5, cy: .55, size: .9 }, studio: { cx: .8, cy: .3, size: .42 }, products: { cx: .82, cy: .32, size: .46 }, practice: { cx: .82, cy: .3, size: .44 }, earlier: { cx: .82, cy: .3, size: .42 } };
    function setScene(k) {
      if (k === scene) return;
      scene = k;
      const loose = k.endsWith('~'), key = k.replace('~', '');
      const pts = loose ? [] : (cache[key] = cache[key] || (shapes[key] ? shapes[key]() : []));
      place = PLACE[key] || place;
      alphaT = key === 'journey' ? 0 : key === 'results' || loose ? .3 : .6;
      const ar = W / H || 1.6;
      P.forEach((p, i) => {
        if (pts.length && i < pts.length * 1.6) {
          const q = pts[(i * 7919) % pts.length];
          const sz = place.size * Math.min(1, 1 / ar) ;
          p.tx = place.cx + (q[0] - .5) * place.size * (H / W) + (Math.random() - .5) * .004;
          p.ty = place.cy + (q[1] - .5) * place.size + (Math.random() - .5) * .006;
          p.on = 1;
        } else { p.tx = Math.random(); p.ty = Math.random(); p.on = 0; }
      });
    }
    function resize() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; const k = scene; scene = ''; if (k) setScene(k); }
    resize(); addEventListener('resize', resize);
    let t = 0, running = true;
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(frame); });
    function frame() {
      if (!running) return;
      t += 0.008;
      alpha += (alphaT - alpha) * 0.05;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (alpha > 0.01) {
        const k = reduce ? 1 : 0.045;
        for (const p of P) {
          p.x += (p.tx - p.x) * k * (0.5 + p.s); p.y += (p.ty - p.y) * k * (0.5 + p.s);
          const j = p.on ? 0.0018 : 0.006;
          const x = (p.x + Math.sin(t * 2 + p.ph) * j) * W, y = (p.y + Math.cos(t * 1.6 + p.ph) * j) * H;
          g.globalAlpha = alpha * (p.on ? 0.55 + p.s * 0.45 : 0.12 + p.s * 0.2);
          g.fillStyle = p.s > 0.94 ? '#ef4135' : p.s > 0.88 ? '#4ae0f9' : '#fff';
          const r = p.on ? 1.3 : 1;
          g.fillRect(x, y, r, r);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { setScene };
  })();
  addEventListener('scroll', railUpdate, { passive: true });
  railUpdate();

  /* ---------- cards: a soft light follows the cursor ---------- */
  document.querySelectorAll('.tile,.acct,.pr,.atu,.pipe-hero').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
})();
