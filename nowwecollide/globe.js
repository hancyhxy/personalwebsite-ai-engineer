/* Dot globe for the journey: rotates to each place, the background and rim glow change per chapter.
   Land mask: Natural Earth 110m (public domain) via world-atlas, packed 360x180 bits. */
(() => {
  const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P8DAAD//w8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//+/P+7//x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD+///x////////AAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAPjv/7////////8HAAAA+H8AADwAAAAAgH8AAAAAAAAAAAAAAAAAAAAAAAAADOD//wP8//////8BAADA/wAAAAAAAAAAAP4GAAAAAAAAAAAAAAAAAAAAAAAY/I73//z///////8AAAAAfgcAAAAAAAAAAIAfAAAAAAAAAAAAAAAAAAAAAPgIADjwD/D///////8BAAAAHgAAAAAAAAAAAAA+AAAAAAAAAAAAAAAAAAAAAL7n4PP9B8D///////8AAAAAAAAAAAAA/gAAAM7/HwAAwAEAAAAAAAAAAAAAAMD/g7v/DwAA/v////8AAAAAAAAAAAD4AwAA+P//PwAA8N8HAAAAAAAAAAAAgD8MAOA4AAAA+P////8BAAAAAAAAAAA8AAAA/P//BwAAAAAAAAAAAAAAAAAAgP+Dx/+c+wAA8P///38AAAAAAAAAAAAeAALw/////4cfgA8AAAAAAAAAAAAAwO9/xzf+/wAA8P///z8AAAAAAAAAAIAHAN7u//////8fgP8DAAAAAwCAAQAAAM//B3v8/w8AwP///z8AAAAAABAAAIAfwO////////+///8HAADAAAD8/wMAmID/f/r4//8A4P///z8AAAAAAP4HAAAAgN//////////////DwAAAAD////x/7//P+/Fh/8BQP///wcAAAAA4P//AQAA3////////////////99/A+D///////+DH/7Pg/0DgP///wAAAAAA+P//hwP/////////////////////HwD/////////////h/kPwP//AwAAAAAA/P//n/P//9///////////////////+H///////////+/Afw/wP//ATAZAAAA//8/zP//////////////////////e+D////////////fwP8dgP8PAOA/AACA/+F/+P//////////////////////QAD8///////////vw/0HgP8HAMAfAADA//n//v////////////////////8/AIf///////////8BAPgHAP8HAAAAAADwf/7///////////////////////9/AMD//////////38A+YcDAPwBAAAAAAD+P/7/////////////////////f/8PAOD//////////z8AwD8AAPwBAAAAAAD/H/7/////////////////////mf8BALD/9/z//////x8AwD8AAIABAAAAAAD+fzz+//////////////////9/4GcAAAD+EwD+/////x8AwH8MAAAAAAAAAAD+P/j///////////////////95cAAAAADQAwD4/////38AwP8fAAAAAAAAwACIH/D//////////////////wAAPAAAAADgBgDA//////8BgP8/AAAAAAAAwAPwD/7/////////////////fwAAfwAAAAA4AACA//////8PgP8/AAAAAAAAwAFwD/7/////////////////HwCAfwAAAAAHAAAA////////4///AAAAAAAA0AOwA/7/////////////////DwCAPwAAAAAAAADA/v//////8///BwAAAAAAOA/w////////////////////3wSADwAAAAAAAADA/P//////4///DwAAAAAAvA///////////////////////weADwAAAAAAAAAA8f//////5///DwAAAAAAnD///////////////////////wcAAwAAAAAAAAAA8P//////////DwAAAAAAgN///////////////////////wUAAQAAAAAAAAAA+P//////////DAAAAAAAwOL//////////////////////w0AAAAAAAAAAAAAwP7//////382fgAAAAAAAPz//////////////////////wwAAAAAAAAAAAAAgP////////8HfgAAAAAAgP///////////////////////wQAAAAAAAAAAAAAgP///////98PUAAAAAAAAP7/////////////////////fwQAAAAAAAAAAAAAAP//////////AAAAAAAAAPz///97/B/+////////////PwgAAAAAAAAAAAAAAP////////9/AAAAAAAAAPz//v/z/wf+////////////HwIAAAAAAAAAAAAAgP////////8OAAAAAAAAAPz/+f8h/If/////////////Dw4AAAAAAAAAAAAAgP///////x8AAAAAAAAA/P/H8/8A+If/////////////Bz8AAAAAAAAAAAAAgP///////z8AAAAAAAAA+H+wx/9g4A/8//////////9/gA0AAAAAAAAAAAAAgP///////x8AAAAAAAAA+D8An///+R/8//////////8/AAEAAAAAAAAAAAAAgP///////wMAAAAAAAAA+A8wvI///x/+/////////88fgAMAAAAAAAAAAAAAAP///////wEAAAAAAAAA/A8wEMf//x/+/////////ycOAAMAAAAAAAAAAAAAAP7//////wEAAAAAAAAA/A8AD87//w/8/////////wMfgAEAAAAAAAAAAAAAAP7//////wAAAAAAAAAA+AckBob//z/8/////////z8c0AEAAAAAAAAAAAAAAPz//////wAAAAAAAAAAYPB/AASy/////////////x8c8AEAAAAAAAAAAAAAAPj//////wAAAAAAAAAA4P9/ADiw/////////////wcc/wAAAAAAAAAAAAAAAPj/////PwAAAAAAAAAA4P8/AACA/////////////w/EHwAAAAAAAAAAAAAAAMD/////HwAAAAAAAAAA+P9/AACA/////////////x/gCQAAAAAAAAAAAAAAAID/////BwAAAAAAAAAA/P//Bw/A/////////////x/AAAAAAAAAAAAAAAAAAID9////BwAAAAAAAAAA/P//H//e/////////////z9AAAAAAAAAAAAAAAAAAAD5////BwAAAAAAAAAA/P///////////////////z8AAAAAAAAAAAAAAAAAAAD6/x8GBgAAAAAAAAAA/v///////8///////////z8AAAAAAAAAAAAAAAAAAAD2/wcABgAAAAAAAACA/////////4///////////z8AAAAAAAAAAAAAAAAAAADu/wcADgAAAAAAAADA//////+//x///////////w8AAAAAAAAAAAAAAAAAAADI/wcATAAAAAAAAADg//////8//z/k/////////w8AAAAAAAAAAAAAAAAAAACY/wMALAAAAAAAAADg//////9//v+I/////////wcAAAAAAAAAAAAAAAAAAAAw/wMAIAAAAAAAAADw//////9//v8fgP///////zMAAAAAAAAAAAAAAAAAAABg/gMABgAAAAAAAAD4/////////P9/AP///////xAAAAAAAAAAAAAQAAAAAAAA/AOAPwAAAAAAAAD4////////+f//AP7/////HxAAAAAAAAAAAABgAAAAAAAA/Ace4AAAAAAAAAD8////////+f9/AP7/B/9/BgAAAAAAAAAAAAAAAQAAAAAA/AcewAMAAAAAAAD4////////+f8/APD/A/8/BgAAAAAAAAAAAAAAAQAAAAAA+A8eAHgAAAAAAAD4////////8f8/APD/Af4/BwAAAAAAAAAAAAAAAAAAAAAA8P8P4H4DAAAAAAD4////////4/8fAOD/APw/ADAAAAAAAAAAAAAAAAAAAAAAgP8PAAAAAAAAAAD4////////w/8HAOA/APx/AHAAAAAAAAAAAAAAAAAAAAAAAP4nAAAAAAAAAAD4////////x/8AAOA/APz/ADgAAAAAAAAAAAAAAAAAAAAAAID/AQAAAAAAAAD4////////z38AAMAPAOD/ATgAAAAAAAAAAAAAAAAAAAAAAAD/AQAAAAAAAAD8////////nx8AAMAPAMD/AXAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAD4/////////wcAAMAPAMD/AfAAAAAAAAAAAAAAAAAAAAAAAADwARAAAAAAAAD4////////f0AAAIAPAMD8AQADAAAAAAAAAAAAAAAAAAAAAADgAG4AAAAAAADw////////f3gAAIAPAMD4AEgDAAAAAAAAAAAAAAAAAAAAAADAAf9fAAAAAADg/////////38AAAAPAEBwAMQBAAAAAAAAAAAAAAAAAAAAAACAu/9/AAAAAADA/////////38AAAAXAMAwAEYCAAAAAAAAAAAAAAAAAAAAAAAA7///AAAAAADA/////////z8AAAAaAMAAAMADAAAAAAAAAAAAAAAAAAAAAAAAyP//AwAAAACA/////////z8AAAA4AIAAAGAHAAAAAAAAAAAAAAAAAAAAAAAAwP//EwAAAAAA/v///////x8AAAAwAAADAAMDAAAAAAAAAAAAAAAAAAAAAAAAwP//fwAAAAAA/Af+/////x8AAAAAABgHgAcAAAAAAAAAAAAAAAAAAAAAAAAAwP///wEAAAAAAAD2/////w8AAAAAADgHwAcAAAAAAAAAAAAAAAAAAAAAAAAAwP///wEAAAAAAADg/////wcAAAAAAOAG8AEAAAAAAAAAAAAAAAAAAAAAAAAA4P///wEAAAAAAADg/////wMAAAAAAOAP+gMIAAAAAAAAAAAAAAAAAAAAAAAA4P///wMAAAAAAADg/////wAAAAAAAMAL/jMZAAAAAAAAAAAAAAAAAAAAAAAA+P///wEAAAAAAADg////fwAAAAAAAIAP//kYAAAAAAAAAAAAAAAAAAAAAAAA+P///xcAAAAAAADw////PwAAAAAAAAAH/mvAAwAAAAAAAAAAAAAAAAAAAAAA+P///38AAAAAAADg////PwAAAAAAAAAf/DmAIwAAAAAAAAAAAAAAAAAAAAAA+P////8PAAAAAADA////DwAAAAAAAAA+/D2Q+wEEAAAAAAAAAAAAAAAAAAAA+P////8fAAAAAACA////DwAAAAAAAAA8wDhE/x8QAAAAAAAAAAAAAAAAAAAA/P////9/AAAAAACA////BwAAAAAAAAA4AGgA+D8YAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAABwAEgAxH9HAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAADgHwAAwP+AAQAAAAAAAAAAAAAAAAAA8P//////AQAAAAAA////BwAAAAAAAAAAPwAAwP8ABAAAAAAAAAAAAAAAAAAA4P//////AQAAAAAA////BwAAAAAAAAAAQH4HAMcAGAAAAAAAAAAAAAAAAAAA4P//////AAAAAAAA/v//DwAAAAAAAAAAAJwBAIADOAAAAAAAAAAAAAAAAAAAwP////9/AAAAAAAA/v//DwAAAAAAAAAAAAAAAAQEIAAAAAAAAAAAAAAAAAAAwP////8/AAAAAAAA/v//DwAAAAAAAAAAAAAADwYAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAAAA/v//HzAAAAAAAAAAAADAHw4AAAAAAAAAAAAAAAAAAAAAgP////8fAAAAAAAA////HzgAAAAAAAAAAADkDw4AAAAAAAAAAAAAAAAAAAAAgP////8fAAAAAAAA////HzgAAAAAAAAAAAD+Bx4AAAQAAAAAAAAAAAAAAAAAAP7///8fAAAAAACA////Dz4AAAAAAAAAAAD/Hx4AAAQAAAAAAAAAAAAAAAAAAPj///8fAAAAAACA////Bz8AAAAAAAAAAMD/fz4AAAjAAAAAAAAAAAAAAAAAAPD///8fAAAAAACA////AR8AAAAAAAAAAMD//z8AAABgAAAAAAAAAAAAAAAAAOD///8PAAAAAAAA////AB8AAAAAAAAAAOD//z8AAAAAAAAAAAAAAAAAAAAAAOD///8PAAAAAAAA//9/AB8AAAAAAAAAAPj///8AAAAAAAAAAAAAAAAAAAAAAOD///8HAAAAAAAA/v9/gA8AAAAAAAAAAP////8BAAEAAAAAAAAAAAAAAAAAAOD///8HAAAAAAAA/v9/gA8AAAAAAAAAwP////8BAAYAAAAAAAAAAAAAAAAAAOD///8DAAAAAAAA/P//gA8AAAAAAAAA4P////8HAAAAAAAAAAAAAAAAAAAAAOD//38AAAAAAAAA/P//gA8AAAAAAAAA4P////8HAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA/P8/AAcAAAAAAAAA4P////8PAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA/P8fAAAAAAAAAAAA4P////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA+P8fAAAAAAAAAAAA4P////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA+P8PAAAAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAPD//wcAAAAAAAAA8P8PAAAAAAAAAAAAwP////8/AAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8HAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wEAAAAAAAAA4P8DAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wAAAAAAAAAAwP8BAAAAAAAAAAAAgP8///8fAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAA4P8AAAAAAAAAAAAAgP8B/P8PAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAAwD8AAAAAAAAAAAAAgP8A+P8HAAAAAAAAAAAAAAAAAAAAAPj/GwAAAAAAAAAAgAAAAAAAAAAAAAAAAAcA6P8HAAABAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP8DAAACAAAAAAAAAAAAAAAAAPz/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP8DAAAMAAAAAAAAAAAAAAAAAPz/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAB8AAAAAAAAAAAAAAAAAPz/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGwAAAA8AAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANAAAAAbAAAAAAAAAAAAAAAAAP4HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAIADAAAAAAAAAAAAAAAAAPofAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAIABAAAAAAAAAAAAAAAAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAPABAAAAAAAAAAAAAAAAAP4HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHwAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAP8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/AAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAOAAAAAAAMIAAACAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAAAAAAAAMAfAAAAGAD//+H//x8AAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAP7/+QHw/////////38AAAAAAAAAAAAAAAAAAAAAACAPAAAAAAAAAAAAAABg8P///wP8//////////9/AAAAAAAAAAAAAAAAAAAAAPAfAAAAAAAAAAAIYAD8/////+P/////////////DwAAAAAAAAAAAAAAAAAAAPA/AAAAAAAAAID//////////+H//////////////w8AAAAAAAAAAAAA4AEAAH8/AAAAAAAA//////////////j//////////////38AAAAAAAAAAAAA8AkEABB/AAAAAADg/////////////////////////////z8AAAAAAAAAwB4A8P////9/AAAAAAD4/////////////////////////////x8AAAAAAAD+//9/mP////8fAAAAAAD4/////////////////////////////wMAAAAAAP7///////////8DAAAAAMD//////////////////////////////wAAAAAggP///////////x8AAAAAgP//////////////////////////////fwAAAADg/////////////wMAAAAA/P///////////////////////////////wAAAAAP////////////PwAAAPwA/////////////////////////////////wcAAAAEgP//////////fwBAAP8BwP//////////////////////////////HwAAAAAAAP///////////x/84B8A/v//////////////////////////////DwAAAAAA/v////////////8fAHz+////////////////////////////////PwAAAAAA/P///////////////f///////////////////////////////////wEAAAAA/P///////////////////////////////////////////////////x8A////////////////////////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  const bin = atob(LAND);
  const isLand = (lat, lon) => {
    const x = Math.min(359, Math.max(0, Math.floor(lon + 180))), y = Math.min(179, Math.max(0, Math.floor(90 - lat)));
    const i = y * 360 + x;
    return (bin.charCodeAt(i >> 3) >> (i & 7)) & 1;
  };
  const D = Math.PI / 180;
  // land dots on a Fibonacci sphere
  const pts = [];
  const N = 16000, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
    const lat = Math.asin(y) / D, lon = ((Math.atan2(Math.sin(th) * r, Math.cos(th) * r) / D) + 540) % 360 - 180;
    if (isLand(lat, lon)) pts.push([lat * D, lon * D]);
  }
  const CITY = { nyc: [40.71, -74.0], hz: [30.6, 120.8], syd: [-33.87, 151.21] };
  // unlabeled "city after city" hops for the travel chapter
  const HOPS = [[30.6, 120.8], [35.7, 139.7], [13.75, 100.5], [48.86, 2.35], [41.9, 12.5], [40.4, -3.7], [34.05, -118.24], [-33.87, 151.21]];
  const CH = [
    { lon: -74, lat: -21, bg: '#0b0d1c', rim: [124, 140, 255], label: ['New York', 'nyc'] },
    { lon: 120.8, lat: -32, bg: '#06161a', rim: [56, 224, 181], label: ['Hangzhou & Shanghai', 'hz'] },
    { lon: 40, lat: -10, bg: '#170e07', rim: [255, 181, 71], spin: true },
    { lon: 151.2, lat: -88, bg: '#140809', rim: [239, 65, 53], label: ['Sydney', 'syd'] },
  ];
  window.Globe = function (cv, host) {
    const g = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, ch = 0, lon0 = CH[0].lon - 60, lat0 = CH[0].lat, rise = 0, riseT = 0, t0 = performance.now();
    let rim = CH[0].rim.slice(), arcT = [0, 0, 0, 0], visible = false, raf = 0;
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
    size(); addEventListener('resize', size);
    const proj = (lat, lon, cx, cy, R, lift = 1) => {
      const cl = Math.cos(lat), dl = lon - lon0 * D, c0 = Math.cos(lat0 * D), s0 = Math.sin(lat0 * D);
      const x = cl * Math.sin(dl), y = c0 * Math.sin(lat) - s0 * cl * Math.cos(dl), z = s0 * Math.sin(lat) + c0 * cl * Math.cos(dl);
      return [cx + R * x * lift, cy - R * y * lift, z];
    };
    const vec = (lat, lon) => [Math.cos(lat * D) * Math.cos(lon * D), Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D)];
    const unvec = v => [Math.asin(Math.max(-1, Math.min(1, v[2]))), Math.atan2(v[1], v[0])];
    function arcPts(a, b, n = 48) {
      const A = vec(...a), B = vec(...b), dot = A[0] * B[0] + A[1] * B[1] + A[2] * B[2], om = Math.acos(Math.max(-1, Math.min(1, dot))), so = Math.sin(om) || 1;
      const out = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, k1 = Math.sin((1 - t) * om) / so, k2 = Math.sin(t * om) / so;
        const v = [A[0] * k1 + B[0] * k2, A[1] * k1 + B[1] * k2, A[2] * k1 + B[2] * k2];
        out.push([...unvec(v), 1 + Math.sin(Math.PI * t) * Math.min(0.1, om * 0.06)]);
      }
      return out;
    }
    const ARCS = [
      [], // chapter 0: none, just New York
      [arcPts(CITY.nyc, CITY.hz, 80)],
      HOPS.slice(0, -1).map((h, i) => arcPts(h, HOPS[i + 1], 40)),
      [],
    ];
    function setChapter(i) {
      if (i === ch && riseT) return;
      ch = i; riseT = 1;
      host.style.setProperty('--jbg', CH[i].bg);
      arcT = arcT.map((v, k) => (k <= i ? v : 0));
      arcT[i] = 0;
    }
    function frame(now) {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(50, now - t0); t0 = now;
      const c = CH[ch];
      // rotate toward the chapter's place (shortest way round); the travel chapter keeps spinning
      if (c.spin) lon0 += dt * 0.012; else { let d = ((c.lon - lon0 + 540) % 360) - 180; lon0 += d * 0.045; }
      lat0 += (c.lat - lat0) * 0.045;
      rise += (riseT - rise) * 0.035;
      rim = rim.map((v, k) => v + (c.rim[k] - v) * 0.05);
      arcT = arcT.map((v, k) => (k <= ch ? Math.min(1, v + dt / 1600) : v));
      const narrow = W < 820;
      const R = narrow ? W * 0.9 : H * 0.85;
      const cx = narrow ? W * 0.5 : W * 0.72, cy = (narrow ? H * 1.12 : H * 0.95) + (1 - rise) * H * 0.8;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const [r, gg, b] = rim.map(Math.round), rc = (a) => `rgba(${r},${gg},${b},${a})`;
      // outer atmosphere glow
      const glow = g.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.35);
      glow.addColorStop(0, rc(0.55 * rise)); glow.addColorStop(0.25, rc(0.18 * rise)); glow.addColorStop(1, rc(0));
      g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, R * 1.35, 0, 7); g.fill();
      // sphere body
      const body = g.createRadialGradient(cx - R * 0.3, cy - R * 0.45, R * 0.1, cx, cy, R);
      body.addColorStop(0, '#22232b'); body.addColorStop(0.7, '#121318'); body.addColorStop(1, '#0a0a0d');
      g.fillStyle = body; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
      // land dots
      const ds = Math.max(1.1, R / 380);
      for (const [la, lo] of pts) {
        const [x, y, z] = proj(la, lo, cx, cy, R);
        if (z <= 0.02 || y > H + 4 || y < -4) continue;
        g.globalAlpha = (0.18 + z * 0.62) * rise;
        g.fillStyle = '#c9cbd6';
        g.fillRect(x, y, ds, ds);
      }
      g.globalAlpha = 1;
      // inner rim light (top edge brighter, like a sunrise)
      const edge = g.createRadialGradient(cx, cy, R * 0.82, cx, cy, R * 1.01);
      edge.addColorStop(0, rc(0)); edge.addColorStop(0.85, rc(0.12 * rise)); edge.addColorStop(1, rc(0.85 * rise));
      g.fillStyle = edge; g.beginPath(); g.arc(cx, cy, R * 1.01, 0, 7); g.fill();
      // routes
      ARCS.forEach((list, k) => {
        if (k > ch) return;
        list.forEach((ap, j) => {
          const span = 1 / Math.max(1, list.length), local = Math.max(0, Math.min(1, (arcT[k] - j * span) / span));
          const n = Math.floor(local * (ap.length - 1));
          if (n < 1) return;
          g.lineWidth = 1.6; g.strokeStyle = rc(k === ch ? 0.95 : 0.35); g.shadowColor = rc(1); g.shadowBlur = k === ch ? 10 : 0;
          g.beginPath(); let pen = false;
          for (let i = 0; i <= n; i++) {
            const [la, lo, lift] = ap[i], [x, y, z] = proj(la, lo, cx, cy, R, lift);
            if (z < -0.05) { pen = false; continue; }
            pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true;
          }
          g.stroke(); g.shadowBlur = 0;
          if (k === ch && local < 1) { const [la, lo, lift] = ap[n], [x, y, z] = proj(la, lo, cx, cy, R, lift); if (z > 0) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } }
        });
      });
      // places
      const pulse = (now % 2000) / 2000;
      CH.forEach((cc, k) => {
        if (!cc.label || k > ch) return;
        const [lat, lon] = CITY[cc.label[1]], [x, y, z] = proj(lat * D, lon * D, cx, cy, R);
        if (z <= 0.05) return;
        const on = k === ch;
        g.fillStyle = on ? '#fff' : rc(0.7); g.beginPath(); g.arc(x, y, on ? 4 : 3, 0, 7); g.fill();
        if (on) { g.strokeStyle = rc(1 - pulse); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 4 + pulse * 22, 0, 7); g.stroke(); }
        if (on && rise > 0.6) {
          const txt = cc.label[0].toUpperCase();
          g.font = '600 11px ui-monospace, Menlo, monospace';
          const w = g.measureText(txt).width + 22;
          const lx = x + 14, ly = y - 46;
          g.strokeStyle = rc(0.9); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly + 22); g.stroke();
          g.fillStyle = 'rgba(12,12,16,.72)'; g.strokeStyle = rc(0.6);
          g.beginPath(); g.roundRect ? g.roundRect(lx, ly, w, 24, 6) : g.rect(lx, ly, w, 24); g.fill(); g.stroke();
          g.fillStyle = '#fff'; g.fillText(txt, lx + 11, ly + 16);
        }
      });
    }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) { t0 = performance.now(); raf = requestAnimationFrame(frame); } }).observe(host);
    host.style.setProperty('--jbg', CH[0].bg);
    return { setChapter };
  };
})();
