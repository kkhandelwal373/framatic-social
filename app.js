// Framatic Social — Scroll-Driven Portal, Straight-Line Scroll Timeline & Clean Pop Motion

(() => {
  const portalTrack = document.getElementById("intro-portal");
  const fWrap = document.getElementById("logo-f-wrap");
  const socialWrap = document.getElementById("logo-social-wrap");
  const redBg = document.getElementById("portal-red-bg");
  const whiteVeil = document.getElementById("portal-white-veil");
  const scrollCue = document.getElementById("scroll-cue");
  const portalRoad = document.getElementById("portal-road");
  const floorGrid = document.getElementById("floor-grid");
  const roadDashes = document.getElementById("road-dashes");
  const roadTicksL = document.getElementById("road-ticks-l");
  const roadTicksR = document.getElementById("road-ticks-r");
  const roadBoards = Array.from(document.querySelectorAll(".road-board"));
  const welcome = document.getElementById("portal-welcome");
  const nav = document.getElementById("site-nav");
  const progressBar = document.getElementById("progress-bar");

  const vTimeline = document.getElementById("v-timeline");
  const vSpineFill = document.getElementById("v-spine-fill");

  function updateScroll() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (docH > 0 && progressBar) {
      progressBar.style.width = `${(window.scrollY / docH) * 100}%`;
    }

    // 1. Opening F. Zoom Portal -> Perspective Road + Roadside Service Boards -> The World of Framatic
    if (portalTrack && fWrap && socialWrap && redBg) {
      const rect = portalTrack.getBoundingClientRect();
      const scrollable = Math.max(1, portalTrack.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));

      if (raw > 0.005) {
        fWrap.style.animation = "none";
        socialWrap.style.animation = "none";

        const socFade = Math.max(0, 1 - raw * 7.5);
        socialWrap.style.opacity = socFade.toFixed(3);
        socialWrap.style.transform = `translateX(${(raw * 340).toFixed(1)}px)`;

        if (scrollCue) scrollCue.style.opacity = Math.max(0, 1 - raw * 9).toFixed(3);

        const scale = 1 + Math.pow(raw, 1.35) * 48;
        fWrap.style.transform = `scale(${scale.toFixed(3)})`;

        const veilOp = Math.min(1, Math.max(0, (raw - 0.14) / 0.16));
        if (whiteVeil) whiteVeil.style.opacity = veilOp.toFixed(3);

        const bgWhiteMix = Math.min(1, Math.max(0, (raw - 0.22) / 0.18));
        redBg.style.opacity = (1 - bgWhiteMix).toFixed(3);
        fWrap.style.opacity = (raw > 0.36 ? Math.max(0, 1 - (raw - 0.36) / 0.12) : 1).toFixed(3);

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
        if (roadDashes || roadTicksL || roadTicksR || floorGrid) {
          const travel = ((raw * 6400) % 220).toFixed(1);
          if (roadDashes) roadDashes.style.transform = `translateX(-50%) translateY(${travel}px)`;
          if (roadTicksL) roadTicksL.style.transform = `translateY(${travel}px)`;
          if (roadTicksR) roadTicksR.style.transform = `translateY(${travel}px)`;
          if (floorGrid) floorGrid.style.transform = `translateY(${travel}px)`;
        }

        // 7 roadside boards inside the shared 3D camera space (standing at bottom: 0 beside the highway)
        const vw = window.innerWidth;
        const isMobile = vw <= 640;
        const boardX = isMobile ? vw * 0.30 : Math.min(vw * 0.31, 335);
        const zStart = isMobile ? -560 : -820;
        const zSpan = isMobile ? 540 : 960;
        const maxTilt = isMobile ? 10 : 16;
        roadBoards.forEach((b) => {
          const side = Number(b.getAttribute("data-side") || -1);
          const start = Number(b.getAttribute("data-start") || 0.20);
          const end = Number(b.getAttribute("data-end") || 0.45);
          const u = (raw - start) / Math.max(0.01, end - start);
          if (u <= 0 || u >= 1) {
            b.style.opacity = "0";
            return;
          }
          let bOp = 1;
          if (u < 0.14) bOp = u / 0.14;
          else if (u > 0.88) bOp = (1 - u) / 0.12;
          bOp = Math.min(1, Math.max(0, bOp));

          // Move cleanly into the close readable foreground
          const zPos = zStart + Math.pow(u, 1.25) * zSpan;
          const tiltY = side * -maxTilt;
          b.style.opacity = bOp.toFixed(3);
          b.style.zIndex = String(10 + Math.round(u * 30));
          b.style.transform = `translate3d(calc(-50% + ${(side * boardX).toFixed(1)}px), 0px, ${zPos.toFixed(1)}px) rotateY(${tiltY}deg)`;
        });

        // Welcome headline holds its fixed spot above the road end, zooming in & de-blurring sharply as we approach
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
          const maxScaleAdd = isMobile ? 0.56 : 0.80;
          const wScale = 0.38 + Math.pow(approach, 1.35) * maxScaleAdd;
          const wBlur = (1 - Math.pow(focus, 0.85)) * 8.5;
          welcome.style.opacity = wOp.toFixed(3);
          welcome.style.filter = `blur(${wBlur.toFixed(2)}px)`;
          welcome.style.transform = `translateX(-50%) scale(${wScale.toFixed(3)})`;
        }
      } else {
        fWrap.style.opacity = "1";
        fWrap.style.transform = "";
        socialWrap.style.opacity = "1";
        socialWrap.style.transform = "";
        if (scrollCue) scrollCue.style.opacity = "1";
        if (whiteVeil) whiteVeil.style.opacity = "0";
        if (portalRoad) portalRoad.style.opacity = "0";
        if (roadDashes) roadDashes.style.transform = "translateX(-50%) translateY(0px)";
        if (roadTicksL) roadTicksL.style.transform = "translateY(0px)";
        if (roadTicksR) roadTicksR.style.transform = "translateY(0px)";
        if (floorGrid) floorGrid.style.transform = "translateY(0px)";
        roadBoards.forEach((b) => {
          b.style.opacity = "0";
        });
        redBg.style.opacity = "1";
        if (welcome) {
          welcome.style.opacity = "0";
          welcome.style.filter = "blur(8px)";
          welcome.style.transform = "translateX(-50%) scale(0.38)";
        }
      }

      if (nav) {
        if (raw >= 0.88 || window.scrollY > portalTrack.offsetHeight - window.innerHeight * 0.45) {
          nav.classList.add("visible");
        } else {
          nav.classList.remove("visible");
        }
      }
    }

    // 2. Straight Vertical Timeline Spine Fill following Scroll
    if (vTimeline && vSpineFill) {
      const tr = vTimeline.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.65;
      const pct = Math.min(1, Math.max(0, (triggerY - tr.top) / Math.max(tr.height, 1)));
      vSpineFill.style.height = `${(pct * 100).toFixed(1)}%`;
    }
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScroll();

  document.querySelector(".nav-brand")?.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 3. Smooth Pop-in-Place Reveal on Scroll (zero drifting!)
  const popObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          popObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll(".pop-reveal").forEach((el) => popObs.observe(el));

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
    playBtn?.addEventListener("click", () => {
      if (!embedUrl) return;
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.title = "Instagram Reel Player";
      iframe.allow = "autoplay; encrypted-media";
      iframe.setAttribute("allowtransparency", "true");
      vp.innerHTML = "";
      vp.appendChild(iframe);
    });
  });

  // 6. Out-of-the-Box Switcher
  const OOB_COPY = {
    idea: "“Iss Puja, sirf pandal nahi… apna future bhi explore karo!” — pairing Ranchi’s biggest cultural festival with a sharp, memorable student callout instead of generic coaching ads.",
    exec: "Shot live around festive energy with rapid rhythm, bold visual contrast, and crisp pacing engineered to stop thumbs mid-Puja scroll.",
    impact: "Turned a seasonal moment people were already searching and sharing into a natural brand touchpoint for Equity Classes across Ranchi.",
  };
  const oobBox = document.getElementById("oob-box");
  document.querySelectorAll(".oob-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".oob-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const key = btn.getAttribute("data-oob");
      if (oobBox && key && OOB_COPY[key]) oobBox.textContent = OOB_COPY[key];
    });
  });

  // 7. Interactive Services Explorer (hover + click!)
  const SERVICES = {
    websites: {
      tag: "01 · Digital Home",
      title: "Complete Interactive Websites",
      desc: "Custom-designed, fast, interactive websites built to turn visitors into enquiries — crafted from scratch with your brand personality, never generic templates.",
      bullets: [
        "Custom interactive UI & scroll storytelling",
        "Mobile-first speed & soothing typography",
        "Direct WhatsApp / inquiry & reel integrations",
      ],
    },
    reels: {
      tag: "02 · Content Engine",
      title: "Reels & Video Production",
      desc: "From first hook to final sound mix — Gaurav shoots it cleanly on set and Krishna cuts it with tight rhythm, motion graphics, and retention pacing.",
      bullets: [
        "Concepting, scripting & shoot direction",
        "Cinema lighting, gimbal & product lookbooks",
        "Kinetic edits, color grade & custom SFX",
      ],
    },
    ads: {
      tag: "03 · Paid Growth",
      title: "Performance & Meta Ads",
      desc: "Creatives built specifically to convert — pairing sharp hooks with targeted Meta ad variants for admissions, retail footfall, and brand launches.",
      bullets: [
        "Multiple hook variations for A/B testing",
        "Offer-led reels built for Instagram & Facebook Ads",
        "Creative iteration based on real response",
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
    srvBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    if (srvTag) srvTag.textContent = data.tag;
    if (srvTitle) srvTitle.textContent = data.title;
    if (srvDesc) srvDesc.textContent = data.desc;
    if (srvBullets) srvBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join("");
  }

  srvBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectService(btn));
    btn.addEventListener("mouseenter", () => selectService(btn));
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
      document.querySelectorAll(".f-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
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
