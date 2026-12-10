(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  // directional snap: a small push moves exactly one chapter, settles on the frame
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

  /* ---------- 03 Content × AI: title → chart → three regions → zoom into block 01 ---------- */
  const cx = $('#cxai'), stage = $('#stage'), plot = $('#plot');
  const wC = $('#wC'), wA = $('#wA'), wX = $('#wX');
  const tC = $('#tC'), tA = $('#tA');
  const grid = plot.querySelector('.gl'), axes = [...plot.querySelectorAll('.ax')];
  const trend = $('#trend'), trendLbl = $('#trendlbl');
  const dots = [...plot.querySelectorAll('.dot')];
  const quads = [...plot.querySelectorAll('.q')];
  const tools = $('#cxtools');
  [...axes, trend].forEach(el => el.setAttribute('pathLength', '1'));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const back = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  let geo = null;

  function measure() {
    const saved = plot.style.transform;
    plot.style.transform = '';
    [wC, wA, wX, ...dots].forEach(el => el.style.transform = '');
    const sr = stage.getBoundingClientRect(), pr = plot.getBoundingClientRect();
    plot.style.setProperty('--pw', pr.width + 'px');
    plot.style.setProperty('--ph', pr.height + 'px');
    const word = (w, tt) => {
      const a = w.querySelector('b').getBoundingClientRect(), b = tt.querySelector('b').getBoundingClientRect();
      return { dx: b.left - a.left, dy: b.top - a.top, s: b.height / a.height };
    };
    const cxs = sr.left + sr.width / 2, cys = sr.top + sr.height / 2;
    geo = {
      C: word(wC, tC), A: word(wA, tA),
      dots: dots.map(d => { const r = d.getBoundingClientRect(); return { ox: cxs - (r.left + r.width / 2), oy: cys - (r.top + r.height / 2) }; })
    };
    plot.style.transform = saved;
  }

  function renderChart() {
    if (!geo) measure();
    const total = cx.offsetHeight - innerHeight;
    const p = reduce ? 0.88 : clamp(-cx.getBoundingClientRect().top / total);

    // 1. words arrive: blur → sharp
    const rev = (a, b) => { const k = ease(seg(p, a, b)); return { k, f: `blur(${(1 - k) * 14}px)`, y: (1 - k) * 36 }; };
    const rc = rev(0, 0.07), rx = rev(0.05, 0.11), ra = rev(0.09, 0.16);
    // 2. decompose into axes
    const m = inOut(seg(p, 0.19, 0.33));
    const place = (el, r, g) => {
      el.style.opacity = r.k * (1 - seg(p, 0.31, 0.35));
      el.style.filter = r.f;
      el.style.transform = `translate(${g.dx * m}px,${g.dy * m + r.y * (1 - m)}px) scale(${1 + (g.s - 1) * m})`;
      el.querySelector('i').style.opacity = 1 - seg(p, 0.19, 0.24);
    };
    place(wC, rc, geo.C); place(wA, ra, geo.A);
    wX.style.opacity = rx.k * (1 - seg(p, 0.18, 0.23));
    wX.style.filter = rx.f;
    wX.style.transform = `translateY(${rx.y}px) rotate(${seg(p, 0.18, 0.25) * 90}deg) scale(${1 - seg(p, 0.18, 0.25) * .6})`;
    tC.style.opacity = tA.style.opacity = seg(p, 0.31, 0.36);
    axes.forEach(a => a.style.strokeDashoffset = 1 - ease(seg(p, 0.24, 0.38)));
    grid.style.opacity = ease(seg(p, 0.3, 0.42));
    // 3. works fly in with a spring
    dots.forEach((d, i) => {
      const t = seg(p, 0.36 + i * 0.024, 0.46 + i * 0.024);
      const e = back(t), g = geo.dots[i];
      d.style.opacity = clamp(t * 3);
      d.style.transform = `translate(-50%,-50%) translate(${g.ox * (1 - e)}px,${g.oy * (1 - e)}px) scale(${0.25 + 0.75 * e}) rotate(${(1 - e) * -18}deg)`;
      d.style.pointerEvents = t > 0.9 ? 'auto' : 'none';
    });
    // 4. the logic: quadrants, trend arrow, then a light frame around each block
    quads.forEach((q, i) => q.style.opacity = ease(seg(p, 0.6 + i * 0.012, 0.68 + i * 0.012)));
    trend.style.strokeDashoffset = 1 - inOut(seg(p, 0.66, 0.78));
    trendLbl.style.opacity = ease(seg(p, 0.74, 0.8));
    tools.classList.toggle('show', p > 0.62);
  }
  let chartRaf = 0;
  addEventListener('scroll', () => { if (!chartRaf) chartRaf = requestAnimationFrame(() => { chartRaf = 0; renderChart(); }); }, { passive: true });
  addEventListener('resize', () => { geo = null; renderChart(); });
  document.fonts && document.fonts.ready.then(() => { geo = null; renderChart(); });
  renderChart();

  // hover a work: coordinates readout; hover a region: light up its works
  const readout = $('#readout');
  dots.forEach(d => {
    d.addEventListener('mouseenter', () => {
      plot.classList.add('hovering');
      const x = Math.round(parseFloat(d.style.getPropertyValue('--x')) * 100);
      const y = Math.round(parseFloat(d.style.getPropertyValue('--y')) * 100);
      readout.innerHTML = `AI → agent&nbsp;&nbsp;${x}<br>Content → story&nbsp;&nbsp;${y}`;
      readout.classList.add('on');
    });
    d.addEventListener('mouseleave', () => { plot.classList.remove('hovering'); readout.classList.remove('on'); });
  });

  // Map ↔ Cluster view and block focus, both persistent on the chart
  const groups = { c: [], b: [], p: [] };
  dots.forEach(d => groups[d.dataset.blk].push(d));
  const gl = { c: 0, b: 0.345, p: 0.69 }, GW = 0.31;
  const layoutGroups = () => {
    const narrow = innerWidth <= 820;
    Object.entries(groups).forEach(([g, list]) => list.forEach((d, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      d.style.setProperty('--gx', narrow ? gl[g] + GW / 2 : gl[g] + GW * (0.27 + col * 0.46));
      d.style.setProperty('--gy', narrow ? 0.24 + i * 0.19 : 0.36 + row * 0.36);
    }));
  };
  layoutGroups();
  addEventListener('resize', layoutGroups);
  const viewBtns = [...tools.querySelectorAll('[data-view]')], chipBtns = [...tools.querySelectorAll('[data-g]')];
  const grps = [...plot.querySelectorAll('.grp')];
  let focusG = 'all';
  function setView(v) {
    plot.classList.toggle('org', v === 'org');
    viewBtns.forEach(b => b.classList.toggle('on', b.dataset.view === v));
  }
  function setFocus(g) {
    focusG = g;
    chipBtns.forEach(b => b.classList.toggle('on', b.dataset.g === g));
    plot.classList.toggle('focusing', g !== 'all');
    dots.forEach(d => d.classList.toggle('hl', d.dataset.blk === g));
    grps.forEach(el => el.classList.toggle('hl', el.dataset.g === g));
  }
  viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  chipBtns.forEach(b => b.addEventListener('click', () => setFocus(b.dataset.g === focusG ? 'all' : b.dataset.g)));
  grps.forEach(el => el.addEventListener('click', e => { if (e.target.closest('a')) return; setFocus(el.dataset.g === focusG ? 'all' : el.dataset.g); }));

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
    e.target.querySelectorAll && e.target.querySelectorAll('.count').forEach(countUp);
    if (e.target.classList.contains('count')) countUp(e.target);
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
  document.querySelectorAll('video').forEach(v => vio.observe(v));

  /* ---------- details drawer: slides in from the right, × closes ---------- */
  const drawer = $('#drawer'), dwBody = $('#dwBody'), dwTitle = $('#dwTitle');
  let lastBtn = null;
  function openDrawer(btn) {
    lastBtn = btn;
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
  }
  document.querySelectorAll('[data-drawer]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openDrawer(b); }));
  drawer.querySelector('.dw-x').addEventListener('click', closeDrawer);
  drawer.querySelector('.dw-scrim').addEventListener('click', closeDrawer);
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
})();
