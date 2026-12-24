/* Bellows site. No dependencies, no network, no tracking. */
document.documentElement.classList.add("js");

/* nav border on scroll */
(() => {
  const nav = document.querySelector(".nav");
  if (!nav) return;
  const f = () => nav.classList.toggle("scrolled", scrollY > 8);
  f();
  addEventListener("scroll", f, { passive: true });
})();

/* The lockup starts large in the hero and shrinks into the nav as you scroll.
   It is the nav's own lockup, moved with a transform: at the top it sits over
   the hero's empty slot at the slot's size, and by the time that slot reaches
   the nav it is the nav's size, in the nav. */
(() => {
  const brand = document.querySelector(".brand");
  const slot = document.querySelector(".brand-ghost");
  if (!brand || !slot) return;
  let N, S, left0, top0, span;
  const measure = () => {
    brand.style.transform = "none";
    N = brand.getBoundingClientRect();
    const r = slot.getBoundingClientRect();
    S = r.width / N.width;
    left0 = r.left;
    top0 = r.top + scrollY;
    span = Math.max(1, top0 - N.top);
    brand.classList.add("grow");
    place();
  };
  const place = () => {
    const p = Math.min(1, Math.max(0, scrollY / span));
    const k = S + (1 - S) * p;
    const x = left0 + (N.left - left0) * p;
    const y = (top0 - scrollY) + (N.top - (top0 - scrollY)) * p;
    brand.style.transform = `translate(${x - N.left}px, ${y - N.top}px) scale(${k})`;
  };
  addEventListener("scroll", place, { passive: true });
  addEventListener("resize", measure);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(measure);
  measure();
})();

/* reveal on scroll */
(() => {
  const els = document.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => io.observe(e));
})();

/* features sub-nav highlights the section in view */
(() => {
  const links = [...document.querySelectorAll(".subnav a")];
  if (!links.length || !("IntersectionObserver" in window)) return;
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.remove("on"));
    const a = map.get(e.target.id);
    if (a) { a.classList.add("on"); a.scrollIntoView({ inline: "center", block: "nearest" }); }
  }), { rootMargin: "-35% 0px -60% 0px" });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
})();

/* The live timer in the hero: Classic HIIT (1:30 warm-up, six rounds of 40 work
   and 20 rest, 1:00 cool-down), drawn the way the app draws it, at real speed.
   It loops rounds 1 to 5, so what it says next is always a work or a rest.

   What it reproduces, from the app's own code: two copies of the interface
   split by the waterline; the gradient compressing with the level; the 1.6pt
   hairline at the level; the new phase washing out from the gradient's centre
   on a spring (mass 1, stiffness 220, damping 20); the ribbon (remaining at
   30%, merged segments); and the beat in the last three seconds, which on each
   flip thickens the numeral (wght 800 to 900, wdth 112 to 125) and flushes the
   ground, decaying linearly over 294ms.

   Stills for this exact workout come from app/tool/site_shots.sh. */
(() => {
  const el = document.querySelector("[data-live]");
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const WARM = 90, WORK = 40, REST = 20, ROUNDS = 6, COOL = 60, LOOP_ROUNDS = 5;
  const TOTAL = WARM + ROUNDS * (WORK + REST) + COOL; // 510
  const START = WARM + 2 * 60 + 14 - 0; // lands on round 3 work, 0:26 left
  const CENTRE = 0.42, BEAT = 0.294;

  const TONE = {
    prep: { ribbon: "#ffc93c" },
    work: { ribbon: "#ff7a45" },
    rest: { ribbon: "#1189a8" },
  };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  // ribbon: warm-up, then work/rest pairs; the last rest and the cool-down are
  // both rest tone, so they merge into one segment (the app merges like kinds).
  const segs = [{ k: "prep", d: WARM }];
  for (let r = 0; r < ROUNDS; r++) { segs.push({ k: "work", d: WORK }); segs.push({ k: "rest", d: REST }); }
  segs.push({ k: "rest", d: COOL });
  const merged = segs.reduce((out, s) => {
    const last = out[out.length - 1];
    if (last && last.k === s.k) last.d += s.d; else out.push({ ...s });
    return out;
  }, []);

  const ribbonHTML = `<div class="lv-ribbon">
    <div class="rb rem">${merged.map((s) => `<i style="--d:${s.d};--c:${TONE[s.k].ribbon}"></i>`).join("")}</div>
    <div class="rb el">${merged.map((s) => `<i style="--d:${s.d};--c:${TONE[s.k].ribbon}"></i>`).join("")}</div>
  </div>`;
  const content = `${ribbonHTML}
    <div class="lv-chrome"><span data-total></span><span>LOCK</span></div>
    <div class="lv-label" data-label></div>
    <div class="lv-digits" data-digits></div>
    <div class="lv-round" data-round></div>
    <div class="lv-next" data-next></div>
    <div class="lv-skip"><b>‹‹</b><b>››</b></div>`;

  const mk = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; return d; };
  const flush = mk("lv-flush");
  const mens = mk("lv-mens");
  const base = mk("lv-layer lv-base", content);
  const field = mk("lv-field");
  field.append(mk("lv-layer", content));
  el.append(flush, mens, base, field, mk("lv-grain"), mk("lv-island"));
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", "Bellows timer, running Classic HIIT: a work interval draining, then a rest.");
  el.classList.add("on");

  const all = (sel) => [...el.querySelectorAll(sel)];
  const digits = all("[data-digits]");
  const ribbonEls = all(".rb.el");
  const set = (sel, v) => all(sel).forEach((n) => { if (n.textContent !== v) n.textContent = v; });

  // spring/default, as the app's wash runs it
  const K = 220, C = 20, W0 = Math.sqrt(K), Z = C / (2 * W0), WD = W0 * Math.sqrt(1 - Z * Z);
  const spring = (t) => 1 - Math.exp(-Z * W0 * t) * (Math.cos(WD * t) + (Z * W0 / WD) * Math.sin(WD * t));

  let visible = true, phase = "", phaseAt = 0, lastWhole = -1, first = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.05 }).observe(el);
  const t0 = performance.now();
  const span = LOOP_ROUNDS * (WORK + REST);

  function draw(now, forceT) {
    const abs = forceT ?? START + (now - t0) / 1000;
    const t = WARM + ((abs - WARM) % span + span) % span;
    const round = Math.floor((t - WARM) / (WORK + REST));
    const inRound = t - WARM - round * (WORK + REST);
    const kind = inRound < WORK ? "work" : "rest";
    const len = kind === "work" ? WORK : REST;
    const into = kind === "work" ? inRound : inRound - WORK;
    const left = len - into;

    if (kind !== phase) {
      phase = kind; phaseAt = first ? now - 1000 : now; first = false;
      el.dataset.phase = kind;
      set("[data-label]", kind.toUpperCase());
      set("[data-next]", kind === "work" ? `Next · Rest ${REST}s` : `Next · Work ${WORK}s`);
    }
    set("[data-round]", `ROUND ${round + 1} / ${ROUNDS}`);

    // the field, and the wash that opens it from the gradient's centre
    const h = left / len;
    field.style.height = `${h * 100}%`;
    const p = forceT != null ? 1 : spring((now - phaseAt) / 1000);
    if (p < 0.9995 || p > 1.0005) {
      const reach = Math.max(CENTRE, 1 - CENTRE) * p;
      field.style.clipPath = `inset(${(CENTRE - reach) * 100}% 0 ${(1 - CENTRE - reach) * 100}% 0)`;
    } else field.style.clipPath = "none";
    mens.style.top = `calc(${(1 - h) * 100}% - var(--pt) * 0.8)`;

    // the beat: instant attack on each flip to 3, 2, 1, then 294ms linear decay
    const whole = Math.ceil(left);
    let beat = 0;
    if (left > 0 && left <= 3) beat = Math.max(0, 1 - (whole - left) / BEAT);
    digits.forEach((d) => {
      d.style.setProperty("--w", 800 + 100 * beat);
      d.style.setProperty("--wd", 112 + 13 * beat);
    });
    flush.style.opacity = beat;
    el.style.setProperty("--b", beat);

    if (whole !== lastWhole) {
      lastWhole = whole;
      set("[data-digits]", mmss(whole));
      set("[data-total]", mmss(Math.ceil(TOTAL - t)));
      const f = `${(t / TOTAL) * 100}%`;
      ribbonEls.forEach((r) => r.style.setProperty("--f", f));
    }
  }

  // data-freeze="<seconds into the session>" holds one frame, for screenshots.
  const frozen = el.dataset.freeze;
  if (frozen != null) { phaseAt = -1e9; draw(0, Number(frozen)); return; }

  function frame(now) {
    requestAnimationFrame(frame);
    if (visible && !document.hidden) draw(now);
  }
  draw(t0);
  requestAnimationFrame(frame);
})();
