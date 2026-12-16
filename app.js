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
      fWrap.style.animation = "none";
      socialWrap.style.animation = "none";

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
      tag: "01 · Content Engine",
      title: "Reels & Video Production",
      desc: "From first hook to final sound mix — Gaurav shoots it cleanly on set and Krishna cuts it with tight rhythm, motion graphics, and retention pacing.",
      bullets: [
        "Concepting, scripting & shoot direction",
        "Cinema lighting, gimbal & product lookbooks",
        "Kinetic edits, color grade & custom SFX",
      ],
    },
    ads: {
      tag: "02 · Paid Growth",
      title: "Performance & Meta Ads",
      desc: "Creatives built specifically to convert — pairing sharp hooks with targeted Meta ad variants for admissions, retail footfall, and brand launches.",
      bullets: [
        "Multiple hook variations for A/B testing",
        "Offer-led reels built for Instagram & Facebook Ads",
        "Creative iteration based on real response",
      ],
    },
    websites: {
      tag: "03 · Digital Home",
      title: "Complete Interactive Websites",
      desc: "Custom-designed, fast, interactive websites built to turn visitors into enquiries — crafted from scratch with your brand personality, never generic templates.",
      bullets: [
        "Custom interactive UI & scroll storytelling",
        "Mobile-first speed & soothing typography",
        "Direct WhatsApp / inquiry & reel integrations",
      ],
    },
    campaigns: {
      tag: "04 · Beyond the Studio",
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
    if (!data) return;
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

  // 10. Mobile Navigation Drawer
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
