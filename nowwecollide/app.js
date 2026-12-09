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

  /* ---------- videos play only when visible ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.35 });
  document.querySelectorAll('video').forEach(v => io.observe(v));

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
