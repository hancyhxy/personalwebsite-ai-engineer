(() => {
  if (new URLSearchParams(location.search).has('embed')) document.body.classList.add('embed');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
  if (reduce) document.querySelectorAll('.rv').forEach(el => el.classList.add('in'));
  // autoplay muted loops only while visible
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), { threshold: .3 });
  document.querySelectorAll('video[data-loop]').forEach(v => vio.observe(v));
  // copy prompt
  document.querySelectorAll('.btn-copy').forEach(b => b.addEventListener('click', async () => {
    const txt = b.closest('.prompt').querySelector('pre').innerText;
    try { await navigator.clipboard.writeText(txt); } catch (e) {
      const ta = Object.assign(document.createElement('textarea'), { value: txt }); document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    b.textContent = 'Copied ✓'; b.classList.add('ok');
    setTimeout(() => { b.textContent = 'Copy prompt'; b.classList.remove('ok'); }, 1600);
  }));
  // typewriter for .typed when visible
  const tio = new IntersectionObserver(es => es.forEach(async e => {
    if (!e.isIntersecting) return;
    tio.unobserve(e.target);
    const el = e.target, full = el.dataset.text;
    if (reduce) { el.textContent = full; el.classList.add('done'); return; }
    el.textContent = '';
    for (const ch of full) { el.textContent += ch; await wait(14); }
    el.classList.add('done');
  }), { threshold: .4 });
  document.querySelectorAll('.typed').forEach(el => { el.dataset.text = el.textContent.trim(); el.textContent = ''; tio.observe(el); });
  // timeline intro: centred → draws → moves up
  const stage = document.querySelector('.tl-stage');
  if (stage) {
    const tl = stage.querySelector('.tl');
    const links = [...tl.querySelectorAll('a')];
    links.forEach((a, i) => a.style.transitionDelay = (0.25 + i * 0.12) + 's');
    requestAnimationFrame(() => tl.classList.add('go'));
    setTimeout(() => stage.classList.add('up'), reduce ? 0 : 2600);
    const steps = links.map(a => document.querySelector(a.getAttribute('href')));
    addEventListener('scroll', () => {
      let cur = 0; steps.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .45) cur = i; });
      links.forEach((a, i) => a.classList.toggle('on', i === cur && scrollY > 200));
      if (scrollY > 40) stage.classList.add('up');
    }, { passive: true });
  }
})();
