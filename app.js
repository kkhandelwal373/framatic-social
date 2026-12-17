// Framatic Social — Scroll-Driven Portal, Straight-Line Scroll Timeline & Clean Pop Motion

(() => {
  document.documentElement.classList.add("js");
  const phone = window.matchMedia("(max-width: 768px)");
  const phoneBar = document.getElementById("phone-bar");
  const contact = document.getElementById("contact");

  const portalTrack = document.getElementById("intro-portal");
  const portalSticky = document.querySelector(".portal-sticky");
  const fWrap = document.getElementById("logo-f-wrap");
  const socialWrap = document.getElementById("logo-social-wrap");
  const redBg = document.getElementById("portal-red-bg");
  const whiteVeil = document.getElementById("portal-white-veil");
  const scrollCue = document.getElementById("scroll-cue");
  const portalRoad = document.getElementById("portal-road");
  const roadDashesG = document.getElementById("road-dashes-g");
  const roadTicksG = document.getElementById("road-ticks-g");
  // Timing is read from the markup once, not on every scroll frame
  const roadBoards = Array.from(document.querySelectorAll(".road-board"), (el) => ({
    el,
    side: Number(el.getAttribute("data-side") || -1),
    start: Number(el.getAttribute("data-start") || 0.20),
    end: Number(el.getAttribute("data-end") || 0.45),
    hidden: false,
  }));
  const welcome = document.getElementById("portal-welcome");
  const nav = document.getElementById("site-nav");
  const progressBar = document.getElementById("progress-bar");

  const vTimeline = document.getElementById("v-timeline");
  const vSpineFill = document.getElementById("v-spine-fill");
  const popTargets = Array.from(document.querySelectorAll(".pop-reveal"));

  // Pre-build 8 SVG perspective center dashes + 16 curb ticks (0 allocation on scroll)
  const SVG_NS = "http://www.w3.org/2000/svg";
  const dashPolys = [];
  const tickPolysL = [];
  const tickPolysR = [];
  for (let i = 0; i < 8; i++) {
    if (roadDashesG) {
      const p = document.createElementNS(SVG_NS, "polygon");
      roadDashesG.appendChild(p);
      dashPolys.push(p);
    }
    if (roadTicksG) {
      const tl = document.createElementNS(SVG_NS, "polygon");
      const tr = document.createElementNS(SVG_NS, "polygon");
      roadTicksG.appendChild(tl);
      roadTicksG.appendChild(tr);
      tickPolysL.push(tl);
      tickPolysR.push(tr);
    }
  }

  function updateRoadSvg(phase) {
    for (let i = 0; i < 8; i++) {
      const s0 = (i + phase) / 8;
      const s1 = Math.min(1, s0 + 0.055);
      const y0 = Math.pow(s0, 2.2) * 500;
      const y1 = Math.pow(s1, 2.2) * 500;
      const f0 = y0 / 500;
      const f1 = y1 / 500;
      if (dashPolys[i]) {
        const hw0 = 0.7 + f0 * 5.5;
        const hw1 = 0.7 + f1 * 5.5;
        dashPolys[i].setAttribute("points", `${(600 - hw0).toFixed(1)},${y0.toFixed(1)} ${(600 + hw0).toFixed(1)},${y0.toFixed(1)} ${(600 + hw1).toFixed(1)},${y1.toFixed(1)} ${(600 - hw1).toFixed(1)},${y1.toFixed(1)}`);
      }
      if (tickPolysL[i] && tickPolysR[i]) {
        const ts1 = Math.min(1, s0 + 0.038);
        const ty1 = Math.pow(ts1, 2.2) * 500;
        const tf1 = ty1 / 500;
        const lx0 = 579 - f0 * 139;
        const lx1 = 579 - tf1 * 139;
        const tw0 = 0.5 + f0 * 2.8;
        const tw1 = 0.5 + tf1 * 2.8;
        tickPolysL[i].setAttribute("points", `${lx0.toFixed(1)},${y0.toFixed(1)} ${(lx0 + tw0).toFixed(1)},${y0.toFixed(1)} ${(lx1 + tw1).toFixed(1)},${ty1.toFixed(1)} ${lx1.toFixed(1)},${ty1.toFixed(1)}`);
        const rx0 = 621 + f0 * 139;
        const rx1 = 621 + tf1 * 139;
        tickPolysR[i].setAttribute("points", `${(rx0 - tw0).toFixed(1)},${y0.toFixed(1)} ${rx0.toFixed(1)},${y0.toFixed(1)} ${rx1.toFixed(1)},${ty1.toFixed(1)} ${(rx1 - tw1).toFixed(1)},${ty1.toFixed(1)}`);
      }
    }
  }
  updateRoadSvg(0);

  // Opening: the full name FRAMATIC, then "social" slides in and squeezes RAMATIC into the dot of F.
  // Drawn in the logo's own units (the F is 354 tall with a 72 wide stem).
  let introAnims = [];
  let introParts = [];

  function endIntro() {
    if (!introAnims.length) return;
    introAnims.forEach((a) => a.cancel());
    introParts.forEach((el) => el.remove());
    introAnims = [];
    introParts = [];
    document.getElementById("logo-dot").style.opacity = "";
  }

  function playIntro() {
    const root = document.documentElement;
    const stage = document.getElementById("logo-stage");
    const dot = document.getElementById("logo-dot");
    if (!stage || !dot || !socialWrap || location.hash || window.scrollY > 10 || !stage.animate) {
      root.classList.remove("intro-wait");
      return;
    }

    const R = [168, "M0 0H92Q168 0 168 74V122Q168 172 134 188Q166 202 166 250V354H96V250Q96 222 72 222V354H0ZM72 62V164H78Q98 164 98 144V82Q98 62 78 62Z"];
    const A = [186, "M50 0H136L186 354H114L107 290H79L72 354H0ZM93 96L84 226H102Z"];
    const M = [226, "M0 0H88L113 190L138 0H226V354H158V130L130 354H96L68 130V354H0Z"];
    const T = [156, "M0 0H156V70H114V354H42V70H0Z"];
    const I = [72, "M0 0H72V354H0Z"];
    const C = [164, "M164 132V82Q164 0 82 0Q0 0 0 82V272Q0 354 82 354Q164 354 164 272V218H96V268Q96 292 84 292Q72 292 72 268V86Q72 62 84 62Q96 62 96 86V132Z"];
    const GAPS = [14, 14, 14, -12, 14, 14, 0]; // space after each letter; the T tucks in over the A
    const START = 156;
    const letters = [R, A, M, A, T, I, C].map(([w, d]) => {
      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", `0 0 ${w} 354`);
      svg.setAttribute("class", "intro-l");
      svg.style.setProperty("--w", w);
      const p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill-rule", "evenodd");
      svg.append(p);
      fWrap.append(svg);
      return { w, svg };
    });
    const ball = document.createElement("div");
    ball.className = "intro-ball";
    fWrap.append(ball);
    introParts = [...letters.map((l) => l.svg), ball];
    dot.style.opacity = "0";

    const natural = letters.reduce((sum, l, i) => sum + l.w + GAPS[i], 0);
    const full = START + natural;
    const fBox = fWrap.getBoundingClientRect();
    const u = fBox.width / 200;
    const stageW = stage.getBoundingClientRect().width;
    const socialAt = (socialWrap.getBoundingClientRect().left - fBox.left) / u; // where "social" belongs
    const vw = window.innerWidth;
    const zoom = Math.min(vw - 40, 960) / (full * u); // the long word fits the screen, the short logo sits at full size

    const HIT = 1000; // "social" touches the C
    const SHUT = 1780; // nothing left to squeeze
    const END = 2450;
    const clamp = (x) => Math.min(1, Math.max(0, x));
    const part = (t, a, b) => clamp((t - a) / (b - a));
    const smooth = (x) => x * x * (3 - 2 * x);
    const back = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
    const mix = (a, b, x) => a + (b - a) * x;

    // Left edge of "social": rushes in, meets resistance, then crushes everything up against the F
    function pushAt(t) {
      if (t < HIT) return full + (vw / (zoom * u)) * (1 - Math.pow(part(t, HIT - 360, HIT), 1.5));
      if (t < SHUT) {
        const x = part(t, HIT, SHUT);
        const q = x < 0.32 ? 0.15 * (1 - Math.pow(1 - x / 0.32, 2)) : 0.15 + 0.85 * Math.pow((x - 0.32) / 0.68, 2);
        return mix(full, 200, q);
      }
      return mix(200, socialAt, back(part(t, SHUT, SHUT + 420)));
    }

    // How far each letter is crushed (0..1) for a given overall squeeze; the C gives way first
    const least = 44 / natural;
    const crush = (s, i) => smooth(clamp(s * 1.9 - (0.9 * (letters.length - 1 - i)) / (letters.length - 1)));
    const widthOf = (s) => letters.reduce((sum, l, i) => sum + (l.w + GAPS[i]) * mix(1, least, crush(s, i)), 0);
    function squeezeFor(room) {
      let lo = 0;
      let hi = 1;
      for (let n = 0; n < 18; n++) {
        const mid = (lo + hi) / 2;
        if (widthOf(mid) > room) lo = mid;
        else hi = mid;
      }
      return hi;
    }

    const STEPS = 120;
    const kf = { stage: [], f: [], social: [], ball: [], l: letters.map(() => []) };
    for (let n = 0; n <= STEPS; n++) {
      const t = (n / STEPS) * END;
      const offset = n / STEPS;
      const edge = pushAt(t);
      const squeezed = part(t, HIT, SHUT);
      const camera = t < SHUT ? smooth(clamp((full - edge) / (full - 200))) : 1; // moves only as fast as the word shrinks

      const k = mix(zoom * mix(1.05, 1, 1 - Math.pow(1 - part(t, 0, 620), 3)), 1, camera);
      const cx = mix((stageW - full * u * k) / 2, 0, camera);
      const cy = (-354 * u * (1 - k)) / 2;
      kf.stage.push({ offset, transform: `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px) scale(${k.toFixed(4)})` });

      // The F is knocked back when the squeeze hits home
      const knock = Math.sin(Math.PI * Math.pow(part(t, SHUT - 60, SHUT + 300), 0.55));
      kf.f.push({ offset, transform: `translateX(${(-11 * knock * u).toFixed(2)}px) rotate(${(-3.2 * knock).toFixed(2)}deg)` });

      const strain = Math.sin(Math.PI * squeezed) * 0.06;
      kf.social.push({ offset, transformOrigin: "0 100%", transform: `translateX(${((edge - socialAt) * u).toFixed(2)}px) scale(${(1 - strain).toFixed(4)}, ${(1 + strain).toFixed(4)})` });

      const s = t < HIT ? 0 : squeezeFor(edge - START);
      let x = START;
      letters.forEach((l, i) => {
        const c = crush(s, i);
        const sx = mix(1, least, c);
        const buckle = Math.sin(Math.PI * c) * (i % 2 ? 7 : -7);
        kf.l[i].push({
          offset,
          opacity: t < SHUT ? 1 : 0,
          transform: `translateX(${(x * u).toFixed(2)}px) scale(${sx.toFixed(4)}, ${(1 + 0.14 * c).toFixed(4)}) skewX(${buckle.toFixed(2)}deg)`,
        });
        x += (l.w + GAPS[i]) * sx;
      });

      // What is left is a tall sliver: it drops, splats, hops and settles as the dot
      const drop = Math.pow(part(t, SHUT, SHUT + 190), 1.8);
      const after = part(t, SHUT + 190, END);
      const wobble = after > 0 ? Math.cos(after * Math.PI * 3) * Math.pow(1 - after, 2) : 0;
      const bw = after > 0 ? 1 + 0.5 * wobble : mix(0.95, 1.5, drop);
      const bh = after > 0 ? 1 - 0.42 * wobble : mix(8.17, 0.58, drop);
      const hop = after > 0 ? -26 * Math.sin(Math.PI * clamp(after * 1.7)) * (1 - after) : 0;
      kf.ball.push({
        offset,
        opacity: t < SHUT ? 0 : 1,
        borderRadius: `${mix(6, 50, drop).toFixed(1)}% / ${mix(1, 50, drop).toFixed(1)}%`,
        transform: `translateY(${((mix(7.8, 0, after) + hop) * u).toFixed(2)}px) scale(${bw.toFixed(3)}, ${bh.toFixed(3)})`,
      });
    }

    const timing = { duration: END, fill: "both", easing: "linear" };
    introAnims = [
      stage.animate(kf.stage, timing),
      fWrap.querySelector(".logo-f-img").animate(kf.f, timing),
      socialWrap.animate(kf.social, timing),
      ball.animate(kf.ball, timing),
      ...letters.map((l, i) => l.svg.animate(kf.l[i], timing)),
    ];
    introAnims[0].onfinish = endIntro;
    root.classList.remove("intro-wait");
  }

  // Page geometry is measured only when it can change (resize, fonts, images), so scroll
  // frames just write styles and never force the browser to recalculate layout.
  const geo = { winH: 0, viewW: 0, viewH: 0, docH: 0, trackTop: 0, trackH: 0, tlTop: 0, tlH: 0, contactTop: Infinity };
  let pendingPops = [];
  let lastRaw = -1;
  let lastRoadRaw = -1;

  function measure() {
    const y = window.scrollY;
    geo.winH = window.innerHeight;
    geo.viewW = window.innerWidth;
    geo.viewH = portalSticky ? portalSticky.offsetHeight : geo.winH;
    geo.docH = document.documentElement.scrollHeight - geo.winH;
    if (portalTrack) {
      geo.trackTop = portalTrack.getBoundingClientRect().top + y;
      geo.trackH = portalTrack.offsetHeight;
    }
    if (vTimeline) {
      const r = vTimeline.getBoundingClientRect();
      geo.tlTop = r.top + y;
      geo.tlH = r.height;
    }
    if (contact) geo.contactTop = contact.getBoundingClientRect().top + y;
    pendingPops = popTargets
      .filter((el) => !el.classList.contains("in-view"))
      .map((el) => ({ el, top: el.getBoundingClientRect().top + y }));
    lastRaw = -1;
  }

  function updateScroll() {
    const y = window.scrollY;
    const viewH = geo.viewH;
    if (geo.docH > 0 && progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / geo.docH)).toFixed(4)})`;
    }

    // Fallback reveal so fast mobile flings never leave tall sections stuck at opacity: 0
    if (pendingPops.length) {
      const line = viewH * (phone.matches ? 0.88 : 0.96);
      pendingPops = pendingPops.filter(({ el, top }) => {
        if (top - y >= line) return true;
        el.classList.add("in-view");
        return false;
      });
    }

    // 1. Opening F. Zoom Portal -> Perspective Road + Roadside Service Boards -> The World of Framatic
    if (portalTrack && fWrap && socialWrap && redBg) {
      const scrollable = Math.max(1, geo.trackH - viewH);
      const raw = Math.min(1, Math.max(0, (y - geo.trackTop) / scrollable));

      // Once the portal is scrolled past, its state stops changing: skip all of its work
      if (raw !== lastRaw) {
        lastRaw = raw;
        renderPortal(raw, viewH);
      }

      const pastIntro = raw >= 0.88 || y > geo.trackH - geo.winH * 0.45;
      if (nav) nav.classList.toggle("visible", pastIntro);
      // The bar steps aside once the contact section itself is on screen
      if (phoneBar) phoneBar.classList.toggle("visible", pastIntro && y + geo.winH * 0.7 < geo.contactTop);
    } else {
      if (nav) nav.classList.add("visible");
      if (phoneBar) phoneBar.classList.add("visible");
    }

    // 2. Straight Vertical Timeline Spine Fill following Scroll
    if (vTimeline && vSpineFill) {
      const triggerY = geo.winH * 0.65;
      const pct = Math.min(1, Math.max(0, (triggerY - (geo.tlTop - y)) / Math.max(geo.tlH, 1)));
      vSpineFill.style.transform = `scaleY(${pct.toFixed(4)})`;
    }
  }

  function hideBoard(b) {
    if (b.hidden) return;
    b.hidden = true;
    b.el.style.opacity = "0";
  }

  function renderPortal(raw, viewH) {
    if (raw > 0.005) {
      endIntro();
      if (scrollCue) scrollCue.style.animation = "none"; // a finished animation would override the fade-out below

      const socFade = Math.max(0, 1 - raw * 7.5);
      socialWrap.style.opacity = socFade.toFixed(3);
      socialWrap.style.transform = `translateX(${(raw * 340).toFixed(1)}px)`;

      if (scrollCue) scrollCue.style.opacity = Math.max(0, 1 - raw * 9).toFixed(3);

      const scale = 1 + Math.pow(raw, 1.35) * (geo.viewW <= 768 ? 16 : 48);
      const fOp = raw > 0.36 ? Math.max(0, 1 - (raw - 0.36) / 0.12) : 1;
      fWrap.style.transform = `scale(${scale.toFixed(3)})`;
      fWrap.style.opacity = fOp.toFixed(3);
      fWrap.style.visibility = fOp > 0.005 ? "visible" : "hidden";
      socialWrap.style.visibility = socFade > 0.005 ? "visible" : "hidden";

      const veilOp = Math.min(1, Math.max(0, (raw - 0.14) / 0.16));
      if (whiteVeil) whiteVeil.style.opacity = veilOp.toFixed(3);

      const bgWhiteMix = Math.min(1, Math.max(0, (raw - 0.22) / 0.18));
      redBg.style.opacity = (1 - bgWhiteMix).toFixed(3);

      // Unified 3D road stage emerges as F. opens up
      if (portalRoad) {
        let rOp = 0;
        if (raw > 0.16 && raw < 0.98) {
          if (raw < 0.28) {
            rOp = (raw - 0.16) / 0.12;
          } else if (raw <= 0.88) {
            rOp = 1;
          } else {
            rOp = Math.max(0, 1 - (raw - 0.88) / 0.10);
          }
        }
        portalRoad.style.opacity = Math.min(1, Math.max(0, rOp)).toFixed(3);
      }
      // Scroll SVG perspective dashes + ticks only while the road is visible
      if (raw > 0.155 && raw < 0.985 && Math.abs(raw - lastRoadRaw) >= 0.0025) {
        lastRoadRaw = raw;
        updateRoadSvg((raw * 9) % 1);
      }

      // 7 roadside boards: true horizon-converging projection on both mobile and desktop
      const vw = geo.viewW;
      const isMobile = vw <= 768;
      const boardX = isMobile ? vw * 0.305 : Math.min(vw * 0.295, 345);
      const zStart = isMobile ? -520 : -720;
      const zSpan = isMobile ? 510 : 880;
      const maxTilt = isMobile ? 0 : 12;
      const camD = isMobile ? 340 : 380;
      const floorH = viewH * 0.53;
      roadBoards.forEach((b) => {
        const { el, side } = b;
        const u = (raw - b.start) / Math.max(0.01, b.end - b.start);
        if (u <= 0 || u >= 1) {
          hideBoard(b);
          return;
        }
        b.hidden = false;
        let bOp = 1;
        // Phones skip the far-away, unreadably small part so fewer signs crowd the road
        if (isMobile && u < 0.42) bOp = (u - 0.3) / 0.12;
        else if (u < 0.14) bOp = u / 0.14;
        else if (u > 0.88) bOp = (1 - u) / 0.12;
        bOp = Math.min(1, Math.max(0, bOp));

        const zPos = zStart + Math.pow(u, 1.25) * zSpan;
        const proj = camD / Math.max(120, camD - zPos);
        const px = side * boardX * proj;
        const py = -(1 - proj) * floorH;
        el.style.opacity = bOp.toFixed(3);
        el.style.zIndex = String(10 + Math.round(u * 30));

        if (isMobile) {
          const skew = side * 3.5; // tilts inner road edge up cleanly along horizon without 3D Z bugs
          el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), ${py.toFixed(1)}px, 0px) scale(${proj.toFixed(3)}) skewY(${skew}deg)`;
        } else {
          const tiltY = side * -maxTilt;
          el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), ${py.toFixed(1)}px, 0px) scale(${proj.toFixed(3)}) perspective(720px) rotateY(${tiltY}deg)`;
        }
      });

      // Welcome headline holds its fixed spot above the road end, zooming in cleanly
      if (welcome) {
        let wOp = 0;
        if (raw > 0.18 && raw < 0.98) {
          if (raw < 0.30) {
            wOp = 0.55 + ((raw - 0.18) / 0.12) * 0.45;
          } else if (raw <= 0.89) {
            wOp = 1;
          } else {
            wOp = Math.max(0, 1 - (raw - 0.89) / 0.09);
          }
        }
        wOp = Math.min(1, Math.max(0, wOp));
        const approach = Math.min(1, Math.max(0, (raw - 0.18) / 0.70));
        const focus = Math.min(1, Math.max(0, (raw - 0.18) / 0.54));
        const maxScaleAdd = isMobile ? 0.54 : 0.80;
        const wScale = 0.38 + Math.pow(approach, 1.35) * maxScaleAdd;
        const rawBlur = isMobile ? 0 : (1 - Math.pow(focus, 0.85)) * 8.0;
        const wBlur = Math.round(rawBlur * 2) / 2;
        welcome.style.opacity = wOp.toFixed(3);
        welcome.style.filter = wBlur > 0 ? `blur(${wBlur.toFixed(1)}px)` : "none";
        welcome.style.transform = `translateX(-50%) scale(${wScale.toFixed(3)})`;
      }
    } else {
      fWrap.style.opacity = "1";
      fWrap.style.visibility = "visible";
      fWrap.style.transform = "";
      socialWrap.style.opacity = "1";
      socialWrap.style.visibility = "visible";
      socialWrap.style.transform = "";
      if (scrollCue) scrollCue.style.opacity = "1";
      if (whiteVeil) whiteVeil.style.opacity = "0";
      if (portalRoad) portalRoad.style.opacity = "0";
      if (lastRoadRaw !== 0) {
        lastRoadRaw = 0;
        updateRoadSvg(0);
      }
      roadBoards.forEach(hideBoard);
      redBg.style.opacity = "1";
      if (welcome) {
        welcome.style.opacity = "0";
        welcome.style.filter = "none";
        welcome.style.transform = "translateX(-50%) scale(0.38)";
      }
    }
  }

  let ticking = false;
  let needsMeasure = false;
  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (needsMeasure) {
        needsMeasure = false;
        measure();
      }
      updateScroll();
    });
  }
  function remeasure() {
    // Mobile browser address bars resize height on scroll; skip reflows unless width changed or near top
    if (phone.matches && window.scrollY > 40 && Math.abs(window.innerWidth - geo.viewW) <= 1) return;
    needsMeasure = true;
    requestUpdate();
  }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", remeasure, { passive: true });
  if ("ResizeObserver" in window) {
    const geoObs = new ResizeObserver(remeasure);
    geoObs.observe(document.body);
  }
  measure();
  updateScroll();
  playIntro();

  document.querySelector(".nav-brand")?.addEventListener("click", (e) => {
    if (!portalTrack) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 3. Smooth Pop-in-Place Reveal on Scroll (zero drifting, mobile fast-scroll safe!)
  const popObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          popObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: phone.matches ? "0px 0px -12% 0px" : "0px 0px 100px 0px" }
  );
  popTargets.forEach((el) => popObs.observe(el));

  // Phone: tap the opening screen to drive into the world
  portalSticky?.addEventListener("click", () => {
    if (!phone.matches || lastRaw > 0.1) return;
    window.scrollTo({ top: geo.trackTop + (geo.trackH - geo.viewH) * 0.4, behavior: "smooth" });
  });

  // Phone: swipe decks with a highlighted centre card, tappable dots and a one-time swipe hint
  function wireDeck(scroller, label) {
    if (!scroller || !("IntersectionObserver" in window)) return;
    const cards = Array.from(scroller.children)
      .filter((el) => !el.matches(".v-spine-bg"))
      .sort((a, b) => a.matches(".shelf-story-card") - b.matches(".shelf-story-card")); // matches CSS order
    const dots = document.createElement("div");
    dots.className = "deck-dots";
    dots.setAttribute("role", "group");
    dots.setAttribute("aria-label", label);

    function activate(card) {
      cards.forEach((c, i) => {
        c.classList.toggle("is-active", c === card);
        dots.children[i].setAttribute("aria-current", String(c === card));
      });
    }
    cards.forEach((card, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Show ${i + 1} of ${cards.length}`);
      dot.addEventListener("click", () => {
        scroller.scrollTo({ left: card.offsetLeft - cards[0].offsetLeft, behavior: "smooth" });
      });
      dots.appendChild(dot);
    });
    scroller.after(dots);
    activate(cards[0]);
    // --d: how many cards away from centre, so CSS can turn each one in 3D as you swipe
    cards.forEach((c, i) => c.style.setProperty("--d", String(Math.min(i, 1))));

    // The first card is centred at scrollLeft 0, so each card's offset from it is its resting position
    let current = 0;
    let offsets = [];
    let deckTick = false;
    function syncOffsets() {
      offsets = cards.map((c) => c.offsetLeft - cards[0].offsetLeft);
    }
    window.addEventListener("resize", () => { offsets = []; }, { passive: true });
    scroller.addEventListener(
      "scroll",
      () => {
        if (!phone.matches || deckTick) return;
        deckTick = true;
        requestAnimationFrame(() => {
          deckTick = false;
          if (!offsets.length || (cards.length > 1 && offsets[1] === 0)) syncOffsets();
          const x = scroller.scrollLeft;
          const pitch = offsets[1] || 1;
          cards.forEach((c, n) => {
            const d = Math.max(-1, Math.min(1, (offsets[n] - x) / pitch));
            c.style.setProperty("--d", d.toFixed(3));
          });
          const nearest = offsets.reduce((best, off, n) => (Math.abs(off - x) < Math.abs(offsets[best] - x) ? n : best), 0);
          if (nearest === current) return;
          current = nearest;
          activate(cards[nearest]);
        });
      },
      { passive: true }
    );

    const hintObs = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        hintObs.disconnect();
        if (phone.matches && scroller.scrollLeft < 8) scroller.classList.add("deck-nudge");
      },
      { threshold: 0.45 }
    );
    hintObs.observe(scroller);
  }
  wireDeck(vTimeline, "Our story");
  wireDeck(document.getElementById("nd-shelf"), "Nav Durga reels");
  wireDeck(document.getElementById("eq-shelf"), "Equity Classes reels");
  wireDeck(document.getElementById("rcb-shelf"), "Ranchi Car Bazar reels");
  wireDeck(document.getElementById("ramoji-shelf"), "Ramoji Resort reels");
  wireDeck(document.querySelector(".team-grid"), "Founders");

  // 4. Horizontal Reel Shelf Controls
  document.querySelectorAll("[data-scroll-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-scroll-target");
      const dir = Number(btn.getAttribute("data-dir") || 1);
      const shelf = targetId ? document.getElementById(targetId) : null;
      if (shelf) shelf.scrollBy({ left: dir * 364, behavior: "smooth" });
    });
  });

  // 5. Real Cover -> Live Instagram Embed Player on Click
  document.querySelectorAll(".reel-viewport[data-embed]").forEach((vp) => {
    const playBtn = vp.querySelector(".reel-play-btn");
    const embedUrl = vp.getAttribute("data-embed");
    // On phones the whole cover is the play button
    vp.addEventListener("click", (e) => {
      if (e.target !== playBtn && !playBtn?.contains(e.target) && phone.matches) playBtn?.click();
    });
    playBtn?.addEventListener("click", () => {
      if (!embedUrl || !playBtn.isConnected) return;
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.title = "Instagram Reel Player";
      iframe.allow = "autoplay; encrypted-media";
      iframe.setAttribute("allowtransparency", "true");
      vp.innerHTML = "";
      vp.appendChild(iframe);
    });
  });

  // Highlights the chosen button in a group and tells screen readers which one is on
  function setActive(group, chosenBtn) {
    group.forEach((b) => {
      const on = b === chosenBtn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }

  // 6. Out-of-the-Box Switcher
  const OOB_COPY = {
    idea: "“Iss Puja, sirf pandal nahi… apna future bhi explore karo!” — pairing Ranchi’s biggest cultural festival with a sharp, memorable student callout instead of generic coaching ads.",
    exec: "Shot live around festive energy with rapid rhythm, bold visual contrast, and crisp pacing engineered to stop thumbs mid-Puja scroll.",
    impact: "Turned a seasonal moment people were already searching and sharing into a natural brand touchpoint for Equity Classes across Ranchi.",
  };
  const oobBox = document.getElementById("oob-box");
  document.querySelectorAll(".oob-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      setActive(document.querySelectorAll(".oob-tab"), btn);
      const key = btn.getAttribute("data-oob");
      if (oobBox && key && OOB_COPY[key]) oobBox.textContent = OOB_COPY[key];
    });
  });

  // 7. Interactive Services Explorer (hover + click!)
  const SERVICES = {
    reels: {
      tag: "Content engine",
      title: "Reels & Video Production",
      desc: "From first hook to final sound mix — Gaurav shoots it cleanly on set and Krishna cuts it with tight rhythm, motion graphics, and retention pacing.",
      bullets: [
        "Concepting, scripting & shoot direction",
        "Cinema lighting, gimbal & product lookbooks",
        "Kinetic edits, color grade & custom SFX",
      ],
    },
    ads: {
      tag: "Paid growth",
      title: "Performance & Meta Ads",
      desc: "Creatives built specifically to convert — pairing sharp hooks with targeted Meta ad variants for admissions, retail footfall, and brand launches.",
      bullets: [
        "Multiple hook variations for A/B testing",
        "Offer-led reels built for Instagram & Facebook Ads",
        "Creative iteration based on real response",
      ],
    },
    websites: {
      tag: "Digital home",
      title: "Complete Interactive Websites",
      desc: "Custom-designed, fast, interactive websites built to turn visitors into enquiries — crafted from scratch with your brand personality, never generic templates.",
      bullets: [
        "Custom interactive UI & scroll storytelling",
        "Mobile-first speed & soothing typography",
        "Direct WhatsApp / inquiry & reel integrations",
      ],
    },
    campaigns: {
      tag: "Beyond the studio",
      title: "Out-of-the-Box Campaigns",
      desc: "When normal posts blend in, we take your brand into Ranchi’s streets, festivals, and real-world moments to spark genuine conversation.",
      bullets: [
        "Festive & cultural moment tie-ins (Durga Puja & beyond)",
        "Campus, street & creator collaborations",
        "Launch stunts that people actually share",
      ],
    },
  };

  const srvBtns = document.querySelectorAll(".srv-btn");
  const srvTag = document.getElementById("srv-tag");
  const srvTitle = document.getElementById("srv-title");
  const srvDesc = document.getElementById("srv-desc");
  const srvBullets = document.getElementById("srv-bullets");

  function selectService(btn) {
    const k = btn.getAttribute("data-srv");
    const data = SERVICES[k];
    if (!data || (!phone.matches && btn.classList.contains("active"))) return;
    if (!phone.matches && srvDetail) {
      srvDetail.classList.remove("swap");
      void srvDetail.offsetWidth; // restarts the swing-in
      srvDetail.classList.add("swap");
    }
    setActive(srvBtns, btn);
    if (phone.matches) srvBtns.forEach((b) => b.removeAttribute("aria-pressed"));
    if (srvTag) srvTag.textContent = data.tag;
    if (srvTitle) srvTitle.textContent = data.title;
    if (srvDesc) srvDesc.textContent = data.desc;
    if (srvBullets) srvBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join("");
  }

  // Desktop: side panel that follows hover/click. Phone: the panel opens under the tapped pillar.
  const srvMenu = document.querySelector(".srv-menu");
  const srvDetail = document.getElementById("srv-detail");
  const srvHome = srvDetail?.parentElement;

  function openService(btn) {
    const before = btn.getBoundingClientRect().top;
    const closing = btn.getAttribute("aria-expanded") === "true";
    selectService(btn);
    srvBtns.forEach((b) => b.setAttribute("aria-expanded", String(b === btn && !closing)));
    if (closing) srvDetail.remove();
    else btn.after(srvDetail);
    // Keep the tapped pillar under the thumb when a panel above it closes
    const shift = btn.getBoundingClientRect().top - before;
    if (shift) window.scrollBy({ top: shift, behavior: "instant" });
    // If the opened panel runs off the bottom, glide the pillar up under the header
    if (!closing && srvDetail.getBoundingClientRect().bottom > geo.winH - 96) {
      window.scrollBy({ top: btn.getBoundingClientRect().top - 84, behavior: "smooth" });
    }
  }

  function layoutServices() {
    if (!srvDetail || !srvMenu) return;
    const active = document.querySelector(".srv-btn.active") || srvBtns[0];
    if (phone.matches) {
      active.after(srvDetail);
      srvBtns.forEach((b) => {
        b.removeAttribute("aria-pressed");
        b.setAttribute("aria-expanded", String(b === active));
      });
    } else {
      srvHome.appendChild(srvDetail);
      srvBtns.forEach((b) => b.removeAttribute("aria-expanded"));
      setActive(srvBtns, active);
    }
  }
  layoutServices();
  phone.addEventListener("change", layoutServices);

  srvBtns.forEach((btn) => {
    btn.addEventListener("click", () => (phone.matches ? openService(btn) : selectService(btn)));
    btn.addEventListener("mouseenter", () => {
      if (!phone.matches) selectService(btn);
    });
  });

  // Phone: founder skills open on tap
  document.querySelectorAll(".creds-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.setAttribute("aria-expanded", String(btn.getAttribute("aria-expanded") !== "true"));
    });
  });

  // 8. Live Founder Photo Previewer
  function wirePhotoPreview(inputId, imgId, placeholderId) {
    const input = document.getElementById(inputId);
    const img = document.getElementById(imgId);
    const ph = document.getElementById(placeholderId);
    input?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file || !img) return;
      const url = URL.createObjectURL(file);
      img.src = url;
      img.classList.remove("hidden");
      ph?.classList.add("hidden");
    });
  }
  wirePhotoPreview("krishna-upload", "krishna-img", "krishna-placeholder");
  wirePhotoPreview("gaurav-upload", "gaurav-img", "gaurav-placeholder");

  // 9. Interactive Brief Builder
  let chosen = "Complete Website + Reels + Ads";
  document.querySelectorAll(".f-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      setActive(document.querySelectorAll(".f-chip"), chip);
      chosen = chip.getAttribute("data-val") || chosen;
    });
  });

  const form = document.getElementById("brief-form");
  const statusEl = document.getElementById("brief-status");
  const sendLinks = document.getElementById("brief-send-links");
  const waLink = document.getElementById("brief-wa");
  const mailLink = document.getElementById("brief-mail");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const brand = document.getElementById("brand-name").value.trim() || "Our Brand";
    const notes = document.getElementById("brief-notes").value.trim() || "Looking to work with Framatic Social in Ranchi.";
    const txt = `Hi Framatic Social (Krishna & Gaurav),\n\nBrand: ${brand}\nInterested In: ${chosen}\nDetails: ${notes}`;
    if (waLink) waLink.href = `https://wa.me/919123207959?text=${encodeURIComponent(txt)}`;
    if (mailLink) mailLink.href = `mailto:framaticsocial@gmail.com?subject=${encodeURIComponent(`Project Inquiry — ${brand}`)}&body=${encodeURIComponent(txt)}`;
    sendLinks?.classList.remove("hidden");
    try {
      await navigator.clipboard.writeText(txt);
      statusEl.textContent = "Brief copied! Send directly on WhatsApp or Email below:";
    } catch {
      statusEl.textContent = "Brief ready — send directly on WhatsApp or Email below:";
    }
  });

  // 10. Depth: glass tilts towards the cursor and a soft light follows it (mouse only)
  function followPointer(el, write, clear) {
    let frame = 0;
    let at = null;
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || phone.matches) return;
      at = e;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (at) write(at, el.getBoundingClientRect());
      });
    });
    el.addEventListener("pointerleave", () => {
      at = null;
      clear();
    });
  }

  document
    .querySelectorAll(".v-card, .horizontal-shelf > *, .srv-detail, .oob-switcher, .oob-stage, .team-card, .direct-contact-item, .jump-pill, .red-form")
    .forEach((el) => {
      const st = el.style;
      followPointer(
        el,
        (e, box) => {
          const x = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
          const y = Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
          const max = Math.min(13, Math.max(3, 4200 / box.width)); // wide slabs turn less
          el.classList.add("is-tilting");
          st.setProperty("--ry", `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
          st.setProperty("--ex", `${((0.5 - x) * 12).toFixed(1)}px`); // the slab's visible side wall
          st.setProperty("--rx", `${((0.5 - y) * 2 * Math.min(max, 8)).toFixed(2)}deg`);
          st.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
          st.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        },
        () => {
          el.classList.remove("is-tilting");
          st.removeProperty("--rx");
          st.removeProperty("--ry");
          st.removeProperty("--ex");
        }
      );
    });

  document.querySelectorAll(".sec, .clients-hero").forEach((el) => {
    followPointer(
      el,
      (e, box) => {
        el.classList.add("is-lit");
        el.style.setProperty("--lx", `${Math.round(e.clientX - box.left)}px`);
        el.style.setProperty("--ly", `${Math.round(e.clientY - box.top)}px`);
      },
      () => el.classList.remove("is-lit")
    );
  });

  // 11. Mobile Navigation Drawer
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-nav-drawer");
  mobileBtn?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    mobileBtn.setAttribute("aria-expanded", String(!isOpen));
  });
  mobileDrawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileDrawer.hidden = true;
      mobileBtn?.setAttribute("aria-expanded", "false");
    });
  });
})();
