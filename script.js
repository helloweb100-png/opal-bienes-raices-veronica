/* =====================================================================
   OPAL Bienes Raíces · motor de la landing
   Un solo bucle rAF, revelados a prueba de fallos y cero dependencias
   obligatorias (Lenis es opcional).
   ===================================================================== */
(function () {
  'use strict';

  /* Número de WhatsApp (formato internacional sin "+"). Si queda vacío, los
     botones de WhatsApp se ocultan y el formulario invita a llamar. */
  const WHATSAPP = "526624221209";

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePtr = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- WhatsApp: enlaces y respaldo ---------- */
  function setupWhatsApp() {
    if (!WHATSAPP) { root.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(a => {
      a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }
  setupWhatsApp();

  /* ---------- Cargador (≤ 2.5 s) ---------- */
  const loader = $('#cargador');
  let loaderDone = false;
  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    root.classList.add('listo');
    if (loader) {
      loader.classList.add('open');
      setTimeout(() => { loader.style.display = 'none'; }, 800);
    }
  }
  (function runLoader() {
    const cnt = $('#cnt');
    const dur = reduced ? 300 : 1700;
    const t0 = performance.now();
    function step(now) {
      const k = clamp((now - t0) / dur, 0, 1);
      if (cnt) cnt.textContent = Math.round(k * 100);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(finishLoader, reduced ? 400 : 1800);
  })();

  /* ---------- Lenis (opcional) ---------- */
  let lenis = null;
  function initLenis() {
    if (window.Lenis && !reduced) {
      try { lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true }); } catch (e) { lenis = null; }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initLenis); else initLenis();
  window.addEventListener('load', () => { if (!lenis) initLenis(); });

  /* ---------- Anclas ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = document.getElementById(id.slice(1));
    if (!t) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(t, { duration: 1.4 });
    else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- Menú móvil ---------- */
  const burger = $('.burger'), menu = $('#menu');
  function closeMenu() {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
    if (lenis) lenis.start();
    else root.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = !menu.classList.contains('open');
      if (!open) { closeMenu(); return; }
      menu.classList.add('open');
      menu.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Cerrar menú');
      if (lenis) lenis.stop(); else root.style.overflow = 'hidden';
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- Revelados (.rv y .ln) con respaldo por geometría ---------- */
  const revealEls = $$('.rv, .ln');
  function show(el) { el.classList.add('in'); }
  function geoReveal() {
    const vh = window.innerHeight;
    for (let i = 0; i < revealEls.length; i++) {
      const el = revealEls[i];
      if (el.classList.contains('in')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.96 && r.bottom > 0) show(el);
    }
  }
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(show);
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  }
  let geoQueued = false;
  function queueGeo() {
    if (geoQueued) return;
    geoQueued = true;
    requestAnimationFrame(() => { geoQueued = false; geoReveal(); });
  }
  window.addEventListener('scroll', queueGeo, { passive: true });
  window.addEventListener('resize', queueGeo);
  window.addEventListener('load', () => { setTimeout(geoReveal, 2000); queueGeo(); });
  setTimeout(geoReveal, 2200);

  /* ---------- Manifiesto: partir en palabras ---------- */
  $$('[data-split]').forEach(box => {
    const frag = document.createDocumentFragment();
    let i = 0;
    const mk = (txt, cls) => {
      const s = document.createElement('span');
      s.className = 'w' + (cls ? ' ' + cls : '');
      s.style.setProperty('--i', i++);
      s.textContent = txt;
      return s;
    };
    Array.from(box.childNodes).forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/\s+/).filter(Boolean).forEach(w => { frag.appendChild(mk(w)); frag.appendChild(document.createTextNode(' ')); });
      } else if (n.nodeType === 1) {
        frag.appendChild(mk(n.textContent, n.className));
        const nx = n.nextSibling;
        if (!(nx && nx.nodeType === 3 && /^[.,;:!?]/.test(nx.textContent))) frag.appendChild(document.createTextNode(' '));
      }
    });
    box.textContent = '';
    box.appendChild(frag);
    box.style.setProperty('--n', i);
  });

  /* ---------- Servicios: pista horizontal en escritorio ---------- */
  const srvScrub = $('.srv-scrub');
  const srvTrack = srvScrub ? $('.track', srvScrub) : null;
  const scrubs = $$('[data-scrub]');
  function layoutSrv() {
    if (!srvScrub || !srvTrack) return;
    const on = window.matchMedia('(min-width:1024px)').matches && !reduced;
    root.classList.toggle('pin-on', on);
    if (on) {
      srvScrub.style.setProperty('--dist', Math.max(0, Math.round(srvTrack.offsetWidth - window.innerWidth)));
    } else {
      srvScrub.style.removeProperty('--dist');
    }
    scrubs.forEach(el => {
      const pin = $('.pin', el);
      el._pin = el.dataset.scrub === 'pin' && pin && getComputedStyle(pin).position === 'sticky';
    });
  }
  let rzT;
  window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(layoutSrv, 120); });
  window.addEventListener('load', layoutSrv);
  layoutSrv();

  /* ---------- Motor de scroll (--p) ---------- */
  const easeIO = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const srvN = $('#srvN');
  const stamp = $('.stamp');
  const dotsSrv = $$('.dots i');
  let lastSrv = 0;

  function calcP(el) {
    const vh = window.innerHeight;
    const r = el.getBoundingClientRect();
    if (el._pin) return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    const mode = el.dataset.scrub;
    if (mode === 'flow') return clamp((vh - r.top) / (vh + r.height), 0, 1);
    return clamp((vh - r.top) / Math.max(1, r.height), 0, 1);
  }
  function updateScrubs() {
    scrubs.forEach(el => {
      const p = calcP(el);
      if (el._lp === undefined || Math.abs(p - el._lp) > 0.0004) {
        el._lp = p;
        el.style.setProperty('--p', p.toFixed(4));
        if (el.id === 'abre') el.style.setProperty('--e', easeIO(clamp(p * 1.5, 0, 1)).toFixed(4));
        if (el.classList.contains('srv-scrub') && el._pin && srvN) {
          const n = Math.min(6, Math.floor(p * 6.99) + 1);
          if (n !== lastSrv) { lastSrv = n; srvN.textContent = '0' + n; }
        }
        if (el.id === 'tramites' && stamp) stamp.classList.toggle('on', p > 0.75);
      }
    });
  }
  if (reduced) {
    if (stamp) stamp.classList.add('on');
    if (srvN) srvN.textContent = '01';
  }

  /* ---------- Marcador de progreso, header, índice, WhatsApp flotante ---------- */
  const hd = $('.hd');
  const prog = $('.prog');
  const idxLinks = $$('.idx a');
  const idxSecs = idxLinks.map(a => document.getElementById(a.getAttribute('href').slice(1)));
  const hero = $('.hero');
  const ctSec = $('#contacto');
  const waFloat = $('.wa-float');
  const ftEl = $('.ft');
  const mq = $('.mq-in');
  let lastY = window.scrollY, mqX = 0, mqHover = false, lastT = performance.now(), vel = 0, skew = 0;

  if (mq && !reduced) {
    mq.classList.add('mqjs');
    mq.parentElement.addEventListener('pointerenter', () => { mqHover = true; });
    mq.parentElement.addEventListener('pointerleave', () => { mqHover = false; });
  }

  /* ---------- Cursor personalizado ---------- */
  const dot = $('.cur-dot'), ring = $('.cur-ring');
  let mx = -100, my = -100, rx = -100, ry = -100, px = 0.5, py = 0.5;
  if (finePtr && dot && ring && !reduced) {
    root.classList.add('cur');
    document.addEventListener('pointerover', e => {
      const t = e.target.closest ? e.target.closest('[data-cur],a,button,summary,.tab') : null;
      ring.classList.remove('h', 'v');
      ring.firstElementChild.textContent = '';
      if (!t) return;
      if (t.dataset.cur) { ring.classList.add('v'); ring.firstElementChild.textContent = t.dataset.cur; }
      else ring.classList.add('h');
    });
  }
  document.addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    px = mx / window.innerWidth; py = my / window.innerHeight;
    const s = e.target.closest ? e.target.closest('[data-spot]') : null;
    if (s) {
      const r = s.getBoundingClientRect();
      s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      s.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }
  }, { passive: true });

  /* ---------- Hero: inclinación 3D ---------- */
  const tilt = $('.tilt');
  let tx = 0, ty = 0;

  /* ---------- Polvo de oro ---------- */
  const dusts = [];
  function makeDust(canvas, count, repel) {
    if (!canvas || reduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const colors = ['243,210,122', '212,166,58', '245,227,179'];
    let w = 0, h = 0, parts = [];
    function size() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function init() {
      size();
      parts = [];
      const n = window.innerWidth < 768 ? Math.round(count / 2) : count;
      for (let i = 0; i < n; i++) {
        parts.push({ x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.8, vy: 0.12 + Math.random() * 0.4, vx: (Math.random() - 0.5) * 0.12, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.6, c: colors[i % 3] });
      }
    }
    init();
    window.addEventListener('resize', init);
    dusts.push(function (t) {
      const rc = canvas.getBoundingClientRect();
      if (rc.bottom < 0 || rc.top > window.innerHeight) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const pxx = mx - rc.left, pyy = my - rc.top;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.y -= p.vy; p.x += p.vx;
        if (repel && finePtr) {
          const dx = p.x - pxx, dy = p.y - pyy, d2 = dx * dx + dy * dy;
          if (d2 < 13000) { const d = Math.sqrt(d2) || 1; p.x += (dx / d) * 1.6; p.y += (dy / d) * 1.6; }
        }
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        if (p.x < -6) p.x = w + 6; else if (p.x > w + 6) p.x = -6;
        const a = 0.18 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.001 * p.sp + p.ph));
        ctx.fillStyle = 'rgba(' + p.c + ',' + (a * 0.22).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    });
  }
  makeDust($('#polvo'), 70, true);
  makeDust($('#polvo2'), 40, false);

  /* ---------- Bucle principal ---------- */
  const spans = idxSecs;
  function tick(now) {
    if (lenis) lenis.raf(now);
    const y = window.scrollY, vh = window.innerHeight;
    const dt = Math.min(64, now - lastT) || 16;
    lastT = now;

    // barra de progreso
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    if (prog) prog.style.setProperty('--sp', clamp(y / max, 0, 1).toFixed(4));

    // header
    if (hd) {
      hd.classList.toggle('sc', y > 40);
      const open = menu && menu.classList.contains('open');
      if (!open) {
        if (y > lastY + 4 && y > 220) hd.classList.add('hide');
        else if (y < lastY - 4 || y < 100) hd.classList.remove('hide');
      }
    }
    const dy = y - lastY;
    lastY = y;

    // motor de scrub
    if (!reduced) updateScrubs();

    // cinta
    if (mq && !reduced) {
      vel += (dy - vel) * 0.12;
      const half = mq.scrollWidth / 2;
      const speed = (mqHover ? 0 : 0.05) + Math.abs(vel) * 0.12;
      mqX -= speed * dt;
      if (half && -mqX >= half) mqX += half;
      skew += (clamp(-vel * 0.35, -4, 4) - skew) * 0.15;
      mq.style.transform = 'translate3d(' + mqX.toFixed(2) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    }

    // hero: fantasma y tilt
    if (hero && y < vh * 2 && !reduced) {
      hero.style.setProperty('--gy', (y * -0.15).toFixed(1));
    }
    if (tilt && finePtr && !reduced) {
      const tgx = (0.5 - py) * 16, tgy = (px - 0.5) * 16;
      tx += (tgx - tx) * 0.06; ty += (tgy - ty) * 0.06;
      tilt.style.setProperty('--rx', tx.toFixed(2));
      tilt.style.setProperty('--ry', ty.toFixed(2));
    }

    // cursor
    if (finePtr && ring && !reduced) {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
    }

    // índice lateral
    if (idxLinks.length) {
      let cur = 0;
      for (let i = 0; i < spans.length; i++) {
        const s = spans[i];
        if (s && s.getBoundingClientRect().top <= vh * 0.45) cur = i;
      }
      idxLinks.forEach((a, i) => a.classList.toggle('on', i === cur));
    }

    // WhatsApp flotante: se aparta del formulario en móvil
    if (waFloat && ctSec) {
      const r = ctSec.getBoundingClientRect();
      const overlap = r.top < vh * 0.4 && r.bottom > vh * 0.6;
      waFloat.classList.toggle('calla', overlap && window.innerWidth < 700);
    }

    // pie: palabra gigante
    if (ftEl && reduced) ftEl.style.setProperty('--p', 1);

    for (let i = 0; i < dusts.length; i++) dusts[i](now);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---------- Carrusel móvil: puntos ---------- */
  if (srvTrack && dotsSrv.length) {
    srvTrack.addEventListener('scroll', () => {
      const cards = $$('.card', srvTrack);
      const c = srvTrack.scrollLeft + srvTrack.clientWidth / 2;
      let best = 0, bd = 1e9;
      cards.forEach((el, i) => {
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - c);
        if (d < bd) { bd = d; best = i; }
      });
      dotsSrv.forEach((d, i) => d.classList.toggle('on', i === best));
    }, { passive: true });
    dotsSrv[0].classList.add('on');
  }

  /* ---------- Caminos: pestañas ---------- */
  (function tabs() {
    const list = $('.tabs');
    if (!list) return;
    const tabEls = $$('.tab', list);
    const panels = tabEls.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const ind = $('.ind', list);
    let cur = 0, interacted = false, auto = null;
    function moveInd() {
      const t = tabEls[cur];
      ind.style.setProperty('--y', t.offsetTop + 'px');
      ind.style.setProperty('--h', t.offsetHeight + 'px');
    }
    function select(i, focus) {
      cur = (i + tabEls.length) % tabEls.length;
      tabEls.forEach((t, k) => {
        t.setAttribute('aria-selected', k === cur ? 'true' : 'false');
        t.tabIndex = k === cur ? 0 : -1;
      });
      panels.forEach((p, k) => {
        if (k === cur) {
          p.hidden = false;
          p.classList.remove('on');
          void p.offsetWidth;
          p.classList.add('on');
        } else { p.hidden = true; p.classList.remove('on'); }
      });
      if (focus) tabEls[cur].focus();
      moveInd();
    }
    panels.forEach((p, k) => { if (k !== 0) p.hidden = true; });
    moveInd();
    window.addEventListener('resize', moveInd);
    window.addEventListener('load', moveInd);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInd);
    function stopAuto() { interacted = true; if (auto) { clearInterval(auto); auto = null; } }
    tabEls.forEach((t, i) => {
      t.addEventListener('click', () => { stopAuto(); select(i); });
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); stopAuto(); select(cur + 1, true); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); stopAuto(); select(cur - 1, true); }
      });
    });
    const sec = $('#caminos');
    if (sec && 'IntersectionObserver' in window && !reduced) {
      const o = new IntersectionObserver(en => {
        if (en[0].isIntersecting && !interacted && !auto) {
          let n = 0;
          auto = setInterval(() => {
            if (interacted || n >= 2) { clearInterval(auto); auto = null; return; }
            n++; select(cur + 1);
          }, 5000);
          o.disconnect();
        }
      }, { threshold: 0.5 });
      o.observe(sec);
    }
  })();

  /* ---------- Preguntas: acordeón animado ---------- */
  $$('.acc details').forEach(d => {
    const sum = $('summary', d);
    sum.addEventListener('click', e => {
      e.preventDefault();
      if (d.open) {
        d.classList.remove('op');
        setTimeout(() => { if (!d.classList.contains('op')) d.removeAttribute('open'); }, reduced ? 0 : 450);
      } else {
        d.setAttribute('open', '');
        void d.offsetWidth;
        requestAnimationFrame(() => d.classList.add('op'));
      }
    });
  });

  /* ---------- Hermosillo: curvas de nivel generadas ---------- */
  (function topo() {
    const svg = $('#topo');
    if (!svg) return;
    function mulberry(a) {
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    const rnd = mulberry(20261204);
    const N = 14, CX = 500, CY = 400;
    const shared = [];
    for (let i = 0; i < N; i++) shared.push((rnd() - 0.5) * 0.2);
    let html = '';
    for (let k = 0; k < 11; k++) {
      const base = 48 + k * 33;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const r = base * (1 + shared[i] + (rnd() - 0.5) * 0.07);
        pts.push([CX + Math.cos(a) * r * 1.25, CY + Math.sin(a) * r]);
      }
      let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (let i = 0; i < N; i++) {
        const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += 'C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      }
      d += 'Z';
      html += '<path d="' + d + '" stroke-opacity="' + Math.max(0.12, 0.9 - k * 0.075).toFixed(2) + '"/>';
    }
    svg.innerHTML = html;
    const inn = $('.mapa-in');
    const vis = $('.mapa-vis');
    if (inn && vis && finePtr && !reduced) {
      window.addEventListener('pointermove', e => {
        const r = vis.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        inn.style.setProperty('--mx2', ((e.clientX / window.innerWidth - 0.5) * -26).toFixed(1));
        inn.style.setProperty('--my2', ((e.clientY / window.innerHeight - 0.5) * -18).toFixed(1));
      }, { passive: true });
    }
  })();

  /* ---------- Formulario → WhatsApp ---------- */
  (function form() {
    const f = $('#form');
    if (!f) return;
    const err = $('#f-err'), ok = $('#f-ok');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = f.nombre.value.trim();
      ok.hidden = true;
      if (!nombre) {
        err.hidden = false;
        f.nombre.focus();
        return;
      }
      err.hidden = true;
      if (!WHATSAPP) return;
      const interes = f.interes.value;
      const extra = f.mensaje.value.trim();
      const msg = 'Hola, soy ' + nombre + '. Me interesa: ' + interes + '. ' + (extra ? extra.replace(/[.\s]+$/, '') + '. ' : '') + 'Quiero agendar una cita.';
      const url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
      ok.hidden = false;
      window.open(url, '_blank', 'noopener');
    });
    f.nombre.addEventListener('input', () => { err.hidden = true; });
  })();

  /* ---------- Burbuja del WhatsApp flotante ---------- */
  if (waFloat && WHATSAPP) {
    setTimeout(() => {
      waFloat.classList.add('say');
      setTimeout(() => waFloat.classList.remove('say'), 6000);
    }, 4000);
  }

  /* ---------- Movimiento reducido: pausar animaciones SMIL ---------- */
  if (reduced) {
    $$('svg').forEach(s => { if (s.pauseAnimations) { try { s.pauseAnimations(); } catch (e) { /* noop */ } } });
  }
})();
