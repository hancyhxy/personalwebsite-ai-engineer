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

  /* ---------- 02 horizontal journey: spring-driven, with parallax and snap ---------- */
  const journey = $('#journey'), track = $('#track'), bar = $('#jbar');
  const panelEls = [...track.children];
  const n = panelEls.length;
  const bgs = panelEls.map(p => p.querySelector('.p-bg'));
  const texts = panelEls.map(p => p.querySelector('.p-text'));
  const sides = panelEls.map(p => p.querySelector('.p-grid > :last-child'));
  let x = 0, v = 0, target = 0, raf = 0;

  function progress() {
    const total = journey.offsetHeight - innerHeight;
    return clamp(-journey.getBoundingClientRect().top / total);
  }
  function step() {
    const W = innerWidth;
    const p = progress();
    target = -p * (n - 1) * W;
    if (reduce) { x = target; v = 0; }
    else { v += (target - x) * 0.085; v *= 0.78; x += v; }   // under-damped spring: a little overshoot
    track.style.transform = `translate3d(${x}px,0,0)`;
    bar.style.width = (p * 100) + '%';
    const skew = clamp(-v * 0.04, -5, 5);
    panelEls.forEach((el, i) => {
      const off = x + i * W;                       // 0 when this panel is centred
      if (Math.abs(off) > W * 1.2) return;
      if (bgs[i]) bgs[i].style.transform = `translate3d(${-off * 0.35}px,0,0) scale(1.06)`;
      if (texts[i]) texts[i].style.transform = `translate3d(${off * 0.10 + v * 0.5}px,0,0) skewX(${skew}deg)`;
      if (sides[i]) sides[i].style.transform = `translate3d(${off * 0.22 + v * 0.9}px,0,0) skewX(${skew * 0.6}deg)`;
    });
    raf = (Math.abs(target - x) > 0.3 || Math.abs(v) > 0.3) ? requestAnimationFrame(step) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

  // snap to a chapter when scrolling stops: a small push in either direction moves one chapter
  let idle = 0, anchor = 0, snapping = false;
  function snap() {
    const rect = journey.getBoundingClientRect();
    const total = journey.offsetHeight - innerHeight;
    if (rect.top > 0 || rect.bottom < innerHeight) return;
    const seg = total / (n - 1);
    const pos = -rect.top / seg;                  // fractional chapter
    const d = pos - anchor;
    let idx = anchor;
    if (Math.abs(d) > 0.12) idx = anchor + Math.sign(d) * Math.max(1, Math.round(Math.abs(d)));
    idx = Math.max(0, Math.min(n - 1, idx));
    anchor = idx;
    const to = window.scrollY + rect.top + idx * seg;
    if (Math.abs(to - window.scrollY) > 4) { snapping = true; window.scrollTo({ top: to, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  function syncAnchor() {
    const total = journey.offsetHeight - innerHeight;
    anchor = Math.round(clamp(-journey.getBoundingClientRect().top / total) * (n - 1));
  }
  addEventListener('scroll', () => {
    kick(); clearTimeout(idle);
    const r = journey.getBoundingClientRect();
    if (r.top > 0 || r.bottom < innerHeight) { syncAnchor(); return; }   // outside: keep anchor at the edge chapter
    idle = setTimeout(() => { if (snapping) { snapping = false; syncAnchor(); return; } snap(); }, 140);
  }, { passive: true });
  addEventListener('resize', () => { x = target = -progress() * (n - 1) * innerWidth; kick(); });
  x = target = -progress() * (n - 1) * innerWidth;
  kick();

  /* ---------- 03 Content × AI: title → chart → three regions → zoom into block 01 ---------- */
  const cx = $('#cxai'), stage = $('#stage'), plot = $('#plot');
  const wC = $('#wC'), wA = $('#wA'), wX = $('#wX');
  const tC = $('#tC'), tA = $('#tA');
  const grid = plot.querySelector('.gl'), axes = [...plot.querySelectorAll('.ax')];
  const trend = $('#trend'), trendLbl = $('#trendlbl');
  const dots = [...plot.querySelectorAll('.dot')];
  const regions = [...plot.querySelectorAll('.rg')];
  const quads = [...plot.querySelectorAll('.q')];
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
    quads.forEach((q, i) => q.style.opacity = ease(seg(p, 0.58 + i * 0.012, 0.66 + i * 0.012)));
    trend.style.strokeDashoffset = 1 - inOut(seg(p, 0.62, 0.72));
    trendLbl.style.opacity = ease(seg(p, 0.68, 0.74));
    regions.forEach((r, i) => {
      const k = ease(seg(p, 0.74 + i * 0.03, 0.82 + i * 0.03));
      r.style.opacity = k;
      r.style.setProperty('--draw', k);
      r.classList.toggle('on', k > 0.9);
    });
    // 5. zoom into block 01 and hand over to the section
    const z = inOut(seg(p, 0.9, 1));
    plot.style.transformOrigin = '56.5% 17%';
    plot.style.transform = `translate(-50%,-50%) scale(${1 + z * 2.6})`;
    plot.style.opacity = 1 - seg(p, 0.95, 1);
    plot.style.filter = z > 0 ? `blur(${z * 4}px)` : '';
  }
  addEventListener('scroll', renderChart, { passive: true });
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
  const blkOf = { 'rg-c': 'c', 'rg-b': 'b', 'rg-s': 's' };
  regions.forEach(r => {
    const blk = blkOf[[...r.classList].find(c => blkOf[c])];
    r.addEventListener('mouseenter', () => { plot.classList.add('rg-hover'); dots.forEach(d => d.classList.toggle('hl', d.dataset.blk === blk)); });
    r.addEventListener('mouseleave', () => plot.classList.remove('rg-hover'));
  });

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

  const pipe = $('#pipe'), rail = $('#piperail'), steps = [...pipe.querySelectorAll('.step')];
  function renderPipe() {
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
