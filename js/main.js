/**
 * NEXOVATE'27 — Core UI, Data Hydration, Rules Drawer, Demo Form & Motion
 * Stack: Plain Vanilla JS + GSAP + ScrollTrigger + Lenis (CDN)
 */

(() => {
  "use strict";

  const DATA = window.NEXOVATE_DATA;
  if (!DATA) {
    console.error("NEXOVATE_DATA not found. Check js/data.js.");
    return;
  }

  /* ------------------------------------------------------------------------
   * 1. ENVIRONMENT & MOTION CONSTANTS
   * ---------------------------------------------------------------------- */
  const EASE_PRIMARY = "power3.out";
  const EASE_EXPO = "expo.out";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isTouchDevice = window.matchMedia(
    "(hover: none), (pointer: coarse)"
  ).matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger =
    hasGSAP && typeof window.ScrollTrigger !== "undefined";

  if (hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  let lenis = null;
  let countdownInterval = null;
  let activeDrawerTrigger = null;
  let isDrawerOpen = false;
  let currentDrawerEventName = "";
  let refreshDone = false;

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== null) {
      el.textContent = val;
    }
  }

  function scrollToSection(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { offset: -72, duration: 0.85 });
    } else {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
  }

  /* ------------------------------------------------------------------------
   * 2. HYDRATE ENTIRE SITE FROM js/data.js
   * ---------------------------------------------------------------------- */
  function hydrateFromData() {
    const { meta, nav, events, registration, faq } = DATA;

    // Navigation (desktop + mobile)
    const headerNavList = document.getElementById("headerNavList");
    const mobileNavList = document.getElementById("mobileNavList");

    if (headerNavList) {
      headerNavList.innerHTML = nav
        .map(
          (item) => `
          <li>
            <a href="${item.href}" class="nav-link" data-cursor="${item.cursor || "View"}">
              ${item.label}
            </a>
          </li>`
        )
        .join("");
    }

    if (mobileNavList) {
      mobileNavList.innerHTML = nav
        .map(
          (item) => `
          <li>
            <a href="${item.href}" class="mobile-nav-link">
              <span>${item.label}</span>
              <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" />
              </svg>
            </a>
          </li>`
        )
        .join("");
    }

    // Hero poster identity
    setText("posterDeptLabel", meta.department);
    setText("posterTagline", meta.tagline);
    setText("posterType", meta.type);
    setText("posterDateValue", meta.eventDateDisplay || "TBA");
    setText("posterLocationValue", meta.location);
    buildPosterTitleLetters(meta.name);

    // Events groups
    const techEvents = events.filter((e) => e.category.toLowerCase() === "technical");
    const nonTechEvents = events.filter((e) => e.category.toLowerCase() !== "technical");

    setText("techCountChip", `${techEvents.length} ${techEvents.length === 1 ? "Event" : "Events"}`);
    setText("nonTechCountChip", `${nonTechEvents.length} ${nonTechEvents.length === 1 ? "Event" : "Events"}`);

    renderEventGroup("technicalEventsGrid", techEvents);
    renderEventGroup("nonTechnicalEventsGrid", nonTechEvents);

    // Registration metadata & 3 steps
    const deadlineVal = registration.deadline || meta.registrationDeadline || "TBA";
    setText("registerDeadlineValue", deadlineVal);
    setText("registerIndividualNote", registration.note);
    setText("registerEmailNote", registration.emailNotice);

    const stepsRow = document.getElementById("registerStepsRow");
    if (stepsRow && Array.isArray(registration.steps)) {
      stepsRow.innerHTML = registration.steps
        .map(
          (step) => `
          <article class="step-card">
            <span class="step-num">${step.num}</span>
            <h3 class="step-title">${step.title}</h3>
            <p class="step-detail">${step.detail}</p>
          </article>`
        )
        .join("");
    }

    // Register Aside Contact Pills
    const regContacts = document.getElementById("registerContactsList");
    if (regContacts && Array.isArray(meta.contacts)) {
      regContacts.innerHTML = meta.contacts
        .map(
          (c) => `
          <li>
            <a href="tel:${c.tel}" class="contact-pill" data-cursor="Call">
              <span>${c.name}</span>
              <span class="contact-pill-num">${c.phone}</span>
            </a>
          </li>`
        )
        .join("");
    }

    // FAQ accordion (structured prize list + tap-to-call contact links)
    const faqContainer = document.getElementById("faqAccordion");
    if (faqContainer && Array.isArray(faq)) {
      faqContainer.innerHTML = faq
        .map((item) => {
          let bodyHtml = "";
          if (Array.isArray(item.prizes)) {
            bodyHtml = `
              <p>${item.intro || ""}</p>
              <ul class="prize-list">
                ${item.prizes
                  .map(
                    (p) => `
                    <li class="prize-row">
                      <span class="prize-rank">${p.rank}</span>
                      <span class="prize-amount">${p.amount}</span>
                    </li>`
                  )
                  .join("")}
              </ul>
              <p class="faq-note">${item.note || ""}</p>
            `;
          } else if (Array.isArray(item.contacts)) {
            bodyHtml = `
              <div class="faq-contact-links">
                ${item.contacts
                  .map(
                    (c) => `
                    <a href="tel:${c.tel}" class="faq-phone-link" data-cursor="Call">
                      <span>${c.name}:</span>
                      <span class="faq-phone-num">${c.phone}</span>
                    </a>`
                  )
                  .join("")}
              </div>
            `;
          } else {
            bodyHtml = `<p>${item.answer || ""}</p>`;
          }

          return `
            <div class="faq-item">
              <button
                type="button"
                class="faq-trigger"
                id="faq-btn-${item.id}"
                aria-expanded="false"
                aria-controls="faq-panel-${item.id}"
                data-cursor="Open"
              >
                <span class="faq-question">${item.question}</span>
                <span class="faq-icon" aria-hidden="true"></span>
              </button>
              <div
                class="faq-panel"
                id="faq-panel-${item.id}"
                role="region"
                aria-labelledby="faq-btn-${item.id}"
              >
                <div class="faq-panel-inner">
                  ${bodyHtml}
                </div>
              </div>
            </div>`;
        })
        .join("");
    }

    // Mobile drawer meta & Footer
    setText(
      "mobileDrawerMeta",
      `${meta.department} · ${meta.institution} · ${meta.location}`
    );
    setText("footerDeptName", meta.department);
    setText("footerAddress", `${meta.institution}, ${meta.location}`);
    setText(
      "footerDateValue",
      `${meta.eventDateDisplay || "TBA"} / ${deadlineVal}`
    );

    const footerClubs = document.getElementById("footerClubsList");
    if (footerClubs && Array.isArray(meta.organizers)) {
      footerClubs.innerHTML = meta.organizers
        .map(
          (org) => `
          <li>
            <span class="footer-club-short">${org.short}</span>
            <span>${org.full}</span>
          </li>`
        )
        .join("");
    }

    const footerLinks = document.getElementById("footerLinksList");
    if (footerLinks) {
      const quickLinks = [{ label: "Home", href: "#hero" }, ...nav];
      footerLinks.innerHTML = quickLinks
        .map(
          (item) => `
          <li>
            <a href="${item.href}" class="footer-link">${item.label}</a>
          </li>`
        )
        .join("");
    }

    const footerContacts = document.getElementById("footerContactsList");
    if (footerContacts && Array.isArray(meta.contacts)) {
      footerContacts.innerHTML = meta.contacts
        .map(
          (c) => `
          <li>
            <a href="tel:${c.tel}" class="footer-contact-link">
              <span>${c.name}:</span>
              <span style="font-family:var(--font-mono);">${c.phone}</span>
            </a>
          </li>`
        )
        .join("");
    }
  }

  function renderEventGroup(containerId, list) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = list
      .map((ev) => {
        const chips =
          Array.isArray(ev.chips) && ev.chips.length ? ev.chips : [ev.teamSize];

        return `
          <button
            type="button"
            class="event-card event-card--${ev.accent}"
            data-event-id="${ev.id}"
            data-cursor="Open"
            data-tilt
            aria-haspopup="dialog"
            aria-controls="rulesDrawer"
          >
            <span class="card-fill" aria-hidden="true"></span>
            <div class="event-card-inner">
              <div>
                <div class="event-card-top">
                  <span class="event-card-cat-tag">${ev.category}</span>
                  <span class="event-card-dot" aria-hidden="true"></span>
                </div>
                <h4 class="event-card-title">${ev.name}</h4>
                <p class="event-card-summary">${ev.summary}</p>
                <div class="event-card-chips">
                  ${chips.map((chip) => `<span class="event-chip">${chip}</span>`).join("")}
                </div>
              </div>
              <div class="event-card-footer">
                <span>View rules</span>
                <svg class="event-card-cta-arrow" width="15" height="15" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" />
                </svg>
              </div>
            </div>
          </button>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
   * 3. HERO TITLE FIT-TO-WIDTH (Zero clipping at 360px, 390px, 1024px, 1440px)
   * ---------------------------------------------------------------------- */
  function buildPosterTitleLetters(titleText) {
    const titleEl = document.getElementById("posterTitle");
    if (!titleEl) return;

    titleEl.innerHTML = `<span class="sr-only">${titleText}</span>`;
    let passedApostrophe = false;

    Array.from(titleText).forEach((char, idx) => {
      if (char === "'" || char === "’") passedApostrophe = true;
      const span = document.createElement("span");
      span.className = "poster-letter";
      span.setAttribute("aria-hidden", "true");
      if (passedApostrophe) {
        span.classList.add("poster-letter--year");
      } else if (idx === 0 || idx === 4) {
        span.classList.add("poster-letter--accent");
      }
      span.textContent = char;
      titleEl.appendChild(span);
    });
  }

  let fitRaf = null;
  function fitPosterTitle() {
    if (fitRaf) return;
    fitRaf = window.requestAnimationFrame(() => {
      fitRaf = null;
      const titleEl = document.getElementById("posterTitle");
      const innerEl = document.getElementById("posterInner");
      if (!titleEl || !innerEl) return;

      const available = Math.max(240, innerEl.clientWidth - 2);
      titleEl.style.fontSize = "100px";
      const ratio = (titleEl.scrollWidth || 1050) / 100;
      const computed = Math.max(24, Math.min(118, (available * 0.98) / ratio));
      titleEl.style.fontSize = `${computed.toFixed(2)}px`;
    });
  }

  function initPosterTitleFit() {
    fitPosterTitle();
    window.addEventListener("resize", fitPosterTitle, { passive: true });
  }

  /* ------------------------------------------------------------------------
   * 4. LIVE COUNTDOWN
   * ---------------------------------------------------------------------- */
  function initCountdown() {
    const container = document.getElementById("heroCountdown");
    if (!container) return;

    const rawDate = DATA.meta.eventDate;
    const isTBA = !rawDate || String(rawDate).trim().toUpperCase() === "TBA";
    const targetTime = isTBA ? NaN : Date.parse(rawDate);

    if (isTBA || Number.isNaN(targetTime)) {
      container.innerHTML = `
        <div class="countdown-tba">
          <div class="countdown-tba-copy">
            <span class="countdown-kicker">Countdown</span>
            <span class="countdown-message">Date to be announced</span>
          </div>
          <span class="countdown-status-chip">STAY TUNED</span>
        </div>
      `;
      return;
    }

    const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

    function tick() {
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        window.clearInterval(countdownInterval);
        container.innerHTML = `
          <div class="countdown-tba">
            <div class="countdown-tba-copy">
              <span class="countdown-kicker">Countdown</span>
              <span class="countdown-message">Symposium is live</span>
            </div>
            <span class="countdown-status-chip">TODAY</span>
          </div>
        `;
        return;
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      container.innerHTML = `
        <div class="countdown-grid">
          <div class="countdown-unit"><span class="countdown-num">${pad(days)}</span><span class="countdown-lbl">Days</span></div>
          <div class="countdown-unit"><span class="countdown-num">${pad(hours)}</span><span class="countdown-lbl">Hrs</span></div>
          <div class="countdown-unit"><span class="countdown-num">${pad(mins)}</span><span class="countdown-lbl">Min</span></div>
          <div class="countdown-unit"><span class="countdown-num">${pad(secs)}</span><span class="countdown-lbl">Sec</span></div>
        </div>
      `;
    }

    tick();
    countdownInterval = window.setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
   * 5. LENIS SMOOTH SCROLL (Single gsap.ticker loop, lerp 0.12, wheelMult 1)
   * ---------------------------------------------------------------------- */
  function initSmoothScroll() {
    if (lenis || prefersReducedMotion || typeof window.Lenis === "undefined") {
      return;
    }

    lenis = new window.Lenis({
      lerp: 0.12,
      wheelMultiplier: 1,
      smoothWheel: true,
      touchMultiplier: 1.15
    });

    if (hasGSAP) {
      if (hasScrollTrigger) {
        lenis.on("scroll", window.ScrollTrigger.update);
      }
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    }

    // Intercept anchor links (skip drawerRegisterBtn — handled by drawer close callback)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      if (anchor.id === "drawerRegisterBtn") return;
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        closeMobileDrawer();
        scrollToSection(targetId);
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 6. MOBILE NAVIGATION DRAWER
   * ---------------------------------------------------------------------- */
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function closeMobileDrawer() {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileDrawer.classList.remove("is-open");
    if (!isDrawerOpen) {
      document.body.style.overflow = "";
      if (lenis) lenis.start();
    }
  }

  function initMobileNav() {
    if (!navToggle || !mobileDrawer) return;

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeMobileDrawer();
      } else {
        navToggle.setAttribute("aria-expanded", "true");
        navToggle.setAttribute("aria-label", "Close navigation menu");
        mobileDrawer.setAttribute("aria-hidden", "false");
        mobileDrawer.classList.add("is-open");
        document.body.style.overflow = "hidden";
        if (lenis) lenis.stop();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !isDrawerOpen) closeMobileDrawer();
    });
  }

  /* ------------------------------------------------------------------------
   * 7. CUSTOM CURSOR (Transform & Opacity ONLY; interactive elements only)
   * ---------------------------------------------------------------------- */
  function initCustomCursor() {
    if (isTouchDevice || prefersReducedMotion || !hasGSAP) return;

    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    const label = document.querySelector(".cursor-label");
    if (!dot || !ring || !label) return;

    document.body.classList.add("has-custom-cursor");

    const dotX = window.gsap.quickTo(dot, "x", { duration: 0.12, ease: EASE_PRIMARY });
    const dotY = window.gsap.quickTo(dot, "y", { duration: 0.12, ease: EASE_PRIMARY });
    const ringX = window.gsap.quickTo(ring, "x", { duration: 0.34, ease: EASE_PRIMARY });
    const ringY = window.gsap.quickTo(ring, "y", { duration: 0.34, ease: EASE_PRIMARY });

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        document.body.classList.add("cursor-visible");
        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      document.body.classList.remove("cursor-visible", "cursor-labeled");
    });

    document.addEventListener("mouseover", (e) => {
      const target = e.target.closest("[data-cursor]");
      if (target) {
        label.textContent = target.getAttribute("data-cursor");
        document.body.classList.add("cursor-labeled");
      }
    });

    document.addEventListener("mouseout", (e) => {
      const fromTarget = e.target.closest("[data-cursor]");
      const toTarget = e.relatedTarget ? e.relatedTarget.closest("[data-cursor]") : null;
      if (fromTarget && fromTarget !== toTarget) {
        document.body.classList.remove("cursor-labeled");
      }
    });

    // Clear floating label pill while scrolling so it never lingers over other UI
    window.addEventListener(
      "scroll",
      () => {
        document.body.classList.remove("cursor-labeled");
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
   * 8. MAGNETIC TARGETS (rAF-throttled, desktop only)
   * ---------------------------------------------------------------------- */
  function initMagneticElements() {
    if (isTouchDevice || prefersReducedMotion || !hasGSAP) return;

    document.querySelectorAll(".magnetic-target").forEach((el) => {
      const strength = parseFloat(el.getAttribute("data-magnetic-strength")) || 0.16;
      const maxPull = 10;
      const xTo = window.gsap.quickTo(el, "x", { duration: 0.4, ease: EASE_PRIMARY });
      const yTo = window.gsap.quickTo(el, "y", { duration: 0.4, ease: EASE_PRIMARY });

      let rafId = null;
      let nextX = 0;
      let nextY = 0;

      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = el.getBoundingClientRect();
        nextX = Math.max(-maxPull, Math.min(maxPull, (e.clientX - (rect.left + rect.width / 2)) * strength));
        nextY = Math.max(-maxPull, Math.min(maxPull, (e.clientY - (rect.top + rect.height / 2)) * strength));
        if (!rafId) {
          rafId = window.requestAnimationFrame(() => {
            rafId = null;
            xTo(nextX);
            yTo(nextY);
          });
        }
      });

      el.addEventListener("pointerleave", () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        xTo(0);
        yTo(0);
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 9. LIQUID EDGE-ENTRY FILL (Transform x/y/scale ONLY)
   * ---------------------------------------------------------------------- */
  function initLiquidFill() {
    if (!hasGSAP) return;

    document.querySelectorAll(".btn--liquid, .event-card").forEach((el) => {
      const fill = el.querySelector(".btn-fill, .card-fill");
      if (!fill) return;

      const baseDiameter = parseFloat(window.getComputedStyle(fill).width) || 12;

      function getCoordsAndScale(e) {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const radius =
          Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) + 14;
        return { x, y, scale: (radius * 2) / baseDiameter };
      }

      el.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        const { x, y, scale } = getCoordsAndScale(e);
        window.gsap.killTweensOf(fill);
        fill.style.willChange = "transform";
        window.gsap.set(fill, { x, y, scale: 0 });
        window.gsap.to(fill, {
          scale,
          duration: prefersReducedMotion ? 0.01 : 0.46,
          ease: EASE_EXPO,
          onComplete: () => {
            fill.style.willChange = "auto";
          }
        });
      });

      el.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "mouse") return;
        const { x, y } = getCoordsAndScale(e);
        window.gsap.killTweensOf(fill);
        fill.style.willChange = "transform";
        window.gsap.to(fill, {
          x,
          y,
          scale: 0,
          duration: prefersReducedMotion ? 0.01 : 0.38,
          ease: EASE_PRIMARY,
          onComplete: () => {
            fill.style.willChange = "auto";
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 10. 3D CARD TILT (rAF-throttled, gentle, disabled on touch/reduced)
   * ---------------------------------------------------------------------- */
  function initCardTilt() {
    if (isTouchDevice || prefersReducedMotion || !hasGSAP) return;

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const inner = card.querySelector(".event-card-inner");
      const rotXTo = window.gsap.quickTo(card, "rotationX", { duration: 0.38, ease: EASE_PRIMARY });
      const rotYTo = window.gsap.quickTo(card, "rotationY", { duration: 0.38, ease: EASE_PRIMARY });
      const innerXTo = inner ? window.gsap.quickTo(inner, "x", { duration: 0.38, ease: EASE_PRIMARY }) : null;
      const innerYTo = inner ? window.gsap.quickTo(inner, "y", { duration: 0.38, ease: EASE_PRIMARY }) : null;

      window.gsap.set(card, { transformPerspective: 1100, transformOrigin: "center center" });

      let rafId = null;
      let nx = 0;
      let ny = 0;

      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        nx = (e.clientX - rect.left) / rect.width - 0.5;
        ny = (e.clientY - rect.top) / rect.height - 0.5;
        if (!rafId) {
          rafId = window.requestAnimationFrame(() => {
            rafId = null;
            rotXTo(ny * -5);
            rotYTo(nx * 5);
            if (innerXTo && innerYTo) {
              innerXTo(nx * 5);
              innerYTo(ny * 4);
            }
          });
        }
      });

      card.addEventListener("pointerleave", () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        rotXTo(0);
        rotYTo(0);
        if (innerXTo && innerYTo) {
          innerXTo(0);
          innerYTo(0);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 11. RULES DRAWER (Fixed: no stuck CSS transform; bottom sheet on mobile)
   * ---------------------------------------------------------------------- */
  function initRulesDrawer() {
    const drawer = document.getElementById("rulesDrawer");
    const backdrop = document.getElementById("rulesBackdrop");
    const closeBtn = document.getElementById("rulesDrawerClose");
    const regBtn = document.getElementById("drawerRegisterBtn");
    if (!drawer || !backdrop || !closeBtn) return;

    function isMobileSheet() {
      return window.matchMedia("(max-width: 640px)").matches;
    }

    function getFocusableElements() {
      return Array.from(
        drawer.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    }

    function openDrawer(eventId, triggerEl) {
      const ev = DATA.events.find((item) => item.id === eventId);
      if (!ev) return;

      activeDrawerTrigger = triggerEl || document.activeElement;
      currentDrawerEventName = ev.name;
      isDrawerOpen = true;

      // Populate full event details cleanly from js/data.js
      setText("drawerEventCategory", ev.category);
      setText("drawerEventTitle", ev.name);
      setText("drawerEventSummary", ev.summary);
      setText("drawerTeamSize", ev.teamSize);

      const chipsEl = document.getElementById("drawerEventChips");
      if (chipsEl) {
        const chips = Array.isArray(ev.chips) && ev.chips.length ? ev.chips : [ev.teamSize];
        chipsEl.innerHTML = chips.map((c) => `<span class="drawer-chip">${c}</span>`).join("");
      }

      const contactEl = document.getElementById("drawerContactLinks");
      if (contactEl && Array.isArray(DATA.meta.contacts)) {
        contactEl.innerHTML = DATA.meta.contacts
          .map(
            (c) =>
              `<a href="tel:${c.tel}" class="drawer-contact-link">${c.name}: ${c.phone}</a>`
          )
          .join("");
      }

      const rulesList = document.getElementById("drawerRulesList");
      if (rulesList && Array.isArray(ev.rules)) {
        rulesList.innerHTML = ev.rules
          .map(
            (rule) => `
            <li class="drawer-rule-item">
              <span class="drawer-rule-dot" aria-hidden="true"></span>
              <span>${rule}</span>
            </li>`
          )
          .join("");
      }

      // Reset scroll inside drawer body
      const bodyEl = drawer.querySelector(".drawer-body");
      if (bodyEl) bodyEl.scrollTop = 0;

      // Make BOTH backdrop and drawer visible & interactive BEFORE tweening
      backdrop.hidden = false;
      drawer.hidden = false;
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      drawer.setAttribute("aria-hidden", "false");
      document.body.classList.remove("cursor-labeled");
      document.body.classList.add("is-drawer-open");
      if (lenis) lenis.stop();

      const fromProps = isMobileSheet()
        ? { x: 0, xPercent: 0, y: 0, yPercent: 100 }
        : { x: 0, xPercent: 100, y: 0, yPercent: 0 };
      const toProps = { x: 0, xPercent: 0, y: 0, yPercent: 0 };

      if (hasGSAP && !prefersReducedMotion) {
        window.gsap.killTweensOf([backdrop, drawer]);
        drawer.style.willChange = "transform";
        window.gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: EASE_PRIMARY }
        );
        window.gsap.fromTo(drawer, fromProps, {
          ...toProps,
          duration: 0.44,
          ease: EASE_EXPO,
          onComplete: () => {
            drawer.style.willChange = "auto";
            closeBtn.focus();
          }
        });
      } else {
        backdrop.style.opacity = "1";
        drawer.style.transform = "translate3d(0, 0, 0)";
        closeBtn.focus();
      }
    }

    function closeDrawer(afterClose) {
      if (!isDrawerOpen) {
        if (typeof afterClose === "function") afterClose();
        return;
      }
      isDrawerOpen = false;

      const finishClose = () => {
        backdrop.classList.remove("is-open");
        drawer.classList.remove("is-open");
        backdrop.hidden = true;
        drawer.hidden = true;
        drawer.style.willChange = "auto";
        drawer.style.transform = "";
        backdrop.setAttribute("aria-hidden", "true");
        drawer.setAttribute("aria-hidden", "true");
        document.body.classList.remove("is-drawer-open", "cursor-labeled");
        if (lenis) lenis.start();

        if (typeof afterClose === "function") {
          afterClose();
        } else if (activeDrawerTrigger && typeof activeDrawerTrigger.focus === "function") {
          activeDrawerTrigger.focus();
        }
        activeDrawerTrigger = null;
      };

      const exitProps = isMobileSheet()
        ? { x: 0, xPercent: 0, y: 0, yPercent: 100 }
        : { x: 0, xPercent: 100, y: 0, yPercent: 0 };

      if (hasGSAP && !prefersReducedMotion) {
        window.gsap.killTweensOf([backdrop, drawer]);
        drawer.style.willChange = "transform";
        window.gsap.to(backdrop, { opacity: 0, duration: 0.22, ease: EASE_PRIMARY });
        window.gsap.to(drawer, {
          ...exitProps,
          duration: 0.32,
          ease: EASE_PRIMARY,
          onComplete: finishClose
        });
      } else {
        finishClose();
      }
    }

    // Open drawer when clicking any event card
    document.addEventListener("click", (e) => {
      const card = e.target.closest(".event-card[data-event-id]");
      if (card) {
        openDrawer(card.getAttribute("data-event-id"), card);
      }
    });

    closeBtn.addEventListener("click", () => closeDrawer());
    backdrop.addEventListener("click", () => closeDrawer());

    // Drawer Register button: close drawer FIRST, then scroll to #register
    if (regBtn) {
      regBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const eventToSelect = currentDrawerEventName;
        closeDrawer(() => {
          // Conveniently pre-select the event inside the Demo Form if visible
          const eventSelect = document.getElementById("regEvent");
          if (eventSelect && eventToSelect) {
            eventSelect.value = eventToSelect;
            eventSelect.dispatchEvent(new Event("change", { bubbles: true }));
          }
          scrollToSection("#register");
        });
      });
    }

    window.addEventListener("keydown", (e) => {
      if (!isDrawerOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === "Tab") {
        const focusables = getFocusableElements();
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 12. REGISTRATION AREA (Google Form Embed OR Built-in Demo Form)
   * ---------------------------------------------------------------------- */
  function initRegistration() {
    const reg = DATA.registration || {};
    const embedUrl = String(reg.embedUrl || "").trim();
    const formUrl = String(reg.formUrl || "").trim();

    const demoWrap = document.getElementById("demoFormWrapper");
    const googleWrap = document.getElementById("googleFormWrapper");

    if (embedUrl) {
      // REAL GOOGLE FORM MODE
      if (demoWrap) demoWrap.hidden = true;
      if (googleWrap) {
        googleWrap.hidden = false;
        const iframe = document.getElementById("googleFormIframe");
        const openLink = document.getElementById("googleFormOpenLink");
        if (iframe) iframe.src = embedUrl;
        if (openLink) {
          openLink.href = formUrl || embedUrl;
        }
      }
      return;
    }

    // DEMO FORM MODE
    if (googleWrap) googleWrap.hidden = true;
    if (demoWrap) demoWrap.hidden = false;

    const form = document.getElementById("demoRegistrationForm");
    const successBox = document.getElementById("demoSuccessState");
    const resetBtn = document.getElementById("demoResetBtn");
    const progressBar = document.getElementById("demoProgressBar");
    const progressText = document.getElementById("demoProgressText");
    const eventSelect = document.getElementById("regEvent");
    const yearChipsWrap = document.getElementById("regYearChips");
    const yearHidden = document.getElementById("regYearValue");

    if (!form || !successBox) return;

    // Populate Event dropdown with all 6 events from data.js
    if (eventSelect) {
      DATA.events.forEach((ev) => {
        const opt = document.createElement("option");
        opt.value = ev.name;
        opt.textContent = `${ev.name} (${ev.category})`;
        eventSelect.appendChild(opt);
      });
    }

    // Build chunky selectable Year chips (I, II, III, IV)
    const years = Array.isArray(reg.yearOptions) ? reg.yearOptions : ["I", "II", "III", "IV"];
    if (yearChipsWrap) {
      yearChipsWrap.innerHTML = years
        .map(
          (yr) => `
          <button
            type="button"
            class="year-chip"
            role="radio"
            aria-checked="false"
            data-year="${yr}"
            data-cursor="Select"
          >${yr}</button>`
        )
        .join("");

      yearChipsWrap.addEventListener("click", (e) => {
        const chip = e.target.closest(".year-chip");
        if (!chip) return;
        const val = chip.getAttribute("data-year");
        yearHidden.value = val;
        yearChipsWrap.querySelectorAll(".year-chip").forEach((b) => {
          b.setAttribute("aria-checked", String(b === chip));
        });
        validateField("year");
        updateProgress();
      });
    }

    // Field validators
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function getFieldValue(name) {
      const el = form.elements[name];
      return el ? String(el.value || "").trim() : "";
    }

    function setFieldError(name, msg) {
      const errEl = document.getElementById(`err-${name}`);
      if (errEl) errEl.textContent = msg;
      const inputEl = form.elements[name];
      if (inputEl && inputEl.classList && inputEl.type !== "hidden") {
        inputEl.classList.toggle("is-invalid", Boolean(msg));
        inputEl.setAttribute("aria-invalid", msg ? "true" : "false");
      }
    }

    function isFieldValid(name) {
      const val = getFieldValue(name);
      if (!val) return false;
      if (name === "email") return emailRegex.test(val);
      if (name === "mobile") {
        const digits = val.replace(/\D/g, "");
        return digits.length === 10 || (digits.length === 12 && digits.startsWith("91"));
      }
      return true;
    }

    function validateField(name) {
      const val = getFieldValue(name);
      let msg = "";

      if (name === "name" && !val) msg = "Please enter your name.";
      else if (name === "event" && !val) msg = "Please pick an event.";
      else if (name === "teamName" && !val) msg = "Please enter your unique team name.";
      else if (name === "email") {
        if (!val) msg = "Please enter your email address.";
        else if (!emailRegex.test(val)) msg = "Please enter a valid email address.";
      } else if (name === "mobile") {
        const digits = val.replace(/\D/g, "");
        if (!val) msg = "Please enter your mobile number.";
        else if (!(digits.length === 10 || (digits.length === 12 && digits.startsWith("91")))) {
          msg = "Please enter a valid 10-digit mobile number.";
        }
      } else if (name === "institute" && !val) msg = "Please enter your college or institute name.";
      else if (name === "department" && !val) msg = "Please enter your department.";
      else if (name === "year" && !val) msg = "Please select your year of study.";

      setFieldError(name, msg);
      return !msg;
    }

    const fieldNames = [
      "name",
      "event",
      "teamName",
      "email",
      "mobile",
      "institute",
      "department",
      "year"
    ];

    function updateProgress() {
      const doneCount = fieldNames.filter((n) => isFieldValid(n)).length;
      const ratio = doneCount / fieldNames.length;
      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }
      if (progressText) {
        progressText.textContent = `${doneCount} of ${fieldNames.length} completed`;
      }
    }

    // Live validation & progress tracking
    fieldNames.forEach((name) => {
      const el = form.elements[name];
      if (!el || el.type === "hidden") return;

      const touched = { flag: false };
      el.addEventListener("blur", () => {
        touched.flag = true;
        validateField(name);
        updateProgress();
      });
      el.addEventListener("input", () => {
        if (touched.flag) validateField(name);
        updateProgress();
      });
      el.addEventListener("change", () => {
        touched.flag = true;
        validateField(name);
        updateProgress();
      });
    });

    // Submit handler (NO network request, NO storage)
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let allValid = true;
      let firstInvalid = null;

      fieldNames.forEach((name) => {
        const ok = validateField(name);
        if (!ok) {
          allValid = false;
          if (!firstInvalid) firstInvalid = name;
        }
      });

      updateProgress();

      if (!allValid) {
        const target =
          firstInvalid === "year"
            ? yearChipsWrap?.querySelector(".year-chip")
            : form.elements[firstInvalid];
        if (target && typeof target.focus === "function") target.focus();
        return;
      }

      // Show smooth animated marigold check success state
      form.hidden = true;
      successBox.hidden = false;
      successBox.classList.remove("is-animating");
      // Force reflow once so SVG animation replays cleanly on every submit
      void successBox.offsetWidth;
      successBox.classList.add("is-animating");
      if (progressBar) progressBar.style.transform = "scaleX(1)";
      if (progressText) progressText.textContent = `${fieldNames.length} of ${fieldNames.length} completed`;
      if (resetBtn) resetBtn.focus();
    });

    // Reset ("Fill again")
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        if (yearHidden) yearHidden.value = "";
        if (yearChipsWrap) {
          yearChipsWrap.querySelectorAll(".year-chip").forEach((b) => {
            b.setAttribute("aria-checked", "false");
          });
        }
        fieldNames.forEach((n) => setFieldError(n, ""));
        successBox.classList.remove("is-animating");
        successBox.hidden = true;
        form.hidden = false;
        updateProgress();
        const firstInput = document.getElementById("regName");
        if (firstInput) firstInput.focus();
      });
    }

    updateProgress();
  }

  /* ------------------------------------------------------------------------
   * 13. FAQ ACCORDION (Transform & Opacity only; rotating plus -> cross)
   * ---------------------------------------------------------------------- */
  function initFaqAccordion() {
    const items = document.querySelectorAll(".faq-item");
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      if (!trigger) return;

      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        items.forEach((other) => {
          if (other !== item && other.classList.contains("is-open")) {
            setItemState(other, false);
          }
        });
        setItemState(item, !isOpen);
      });
    });

    function setItemState(item, shouldOpen) {
      const trigger = item.querySelector(".faq-trigger");
      const inner = item.querySelector(".faq-panel-inner");
      if (!trigger || !inner) return;

      item.classList.toggle("is-open", shouldOpen);
      trigger.setAttribute("aria-expanded", String(shouldOpen));
      trigger.setAttribute("data-cursor", shouldOpen ? "Close" : "Open");

      if (shouldOpen && hasGSAP && !prefersReducedMotion) {
        window.gsap.killTweensOf(inner);
        window.gsap.fromTo(
          inner,
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: 0.34, ease: EASE_EXPO }
        );
      }
    }
  }

  /* ------------------------------------------------------------------------
   * 14. MOUSE PARALLAX FOR HERO SHAPES (rAF-throttled, desktop only)
   * ---------------------------------------------------------------------- */
  function initPosterParallax() {
    if (isTouchDevice || prefersReducedMotion || !hasGSAP) return;

    const hero = document.getElementById("hero");
    const shapes = document.querySelectorAll(".p-shape[data-parallax]");
    if (!hero || !shapes.length) return;

    const movers = Array.from(shapes).map((el) => ({
      depth: (parseFloat(el.getAttribute("data-parallax")) || 16) * 0.6,
      xTo: window.gsap.quickTo(el, "x", { duration: 0.72, ease: EASE_PRIMARY }),
      yTo: window.gsap.quickTo(el, "y", { duration: 0.72, ease: EASE_PRIMARY })
    }));

    let rafId = null;
    let nx = 0;
    let ny = 0;

    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      nx = (e.clientX - rect.left) / rect.width - 0.5;
      ny = (e.clientY - rect.top) / rect.height - 0.5;
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          movers.forEach(({ depth, xTo, yTo }) => {
            xTo(nx * depth);
            yTo(ny * depth);
          });
        });
      }
    });

    hero.addEventListener("pointerleave", () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      movers.forEach(({ xTo, yTo }) => {
        xTo(0);
        yTo(0);
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 15. HERO ENTRANCE & SAFE SCROLL REVEALS
   * ---------------------------------------------------------------------- */
  function playHeroEntrance() {
    fitPosterTitle();
    if (prefersReducedMotion || !hasGSAP) return;

    window.gsap.fromTo(
      ".hero-reveal",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.62, stagger: 0.065, ease: EASE_EXPO }
    );
  }

  function initScrollReveals() {
    document.querySelectorAll(".reveal-text").forEach((heading) => {
      const text = heading.textContent.trim();
      const words = text.split(/\s+/);
      heading.setAttribute("aria-label", text);
      heading.innerHTML = words
        .map(
          (w) =>
            `<span class="reveal-word-mask" aria-hidden="true"><span class="reveal-word-inner">${w}</span></span>`
        )
        .join("");
    });

    if (prefersReducedMotion || !hasGSAP || !("IntersectionObserver" in window)) {
      return;
    }

    const headingIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          headingIO.unobserve(entry.target);
          window.gsap.fromTo(
            entry.target.querySelectorAll(".reveal-word-inner"),
            { yPercent: 105 },
            { yPercent: 0, duration: 0.65, stagger: 0.05, ease: EASE_EXPO }
          );
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".reveal-text").forEach((h) => headingIO.observe(h));

    const gridIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          gridIO.unobserve(entry.target);
          const cards = entry.target.querySelectorAll(".event-card, .step-card");
          if (!cards.length) return;
          window.gsap.fromTo(
            cards,
            { y: 22, opacity: 0.01 },
            { y: 0, opacity: 1, duration: 0.54, stagger: 0.065, ease: EASE_EXPO }
          );
        });
      },
      { rootMargin: "0px 0px -30px 0px", threshold: 0.05 }
    );

    ["#technicalEventsGrid", "#nonTechnicalEventsGrid", "#registerStepsRow"].forEach(
      (sel) => {
        const el = document.querySelector(sel);
        if (el) gridIO.observe(el);
      }
    );
  }

  function scheduleSingleRefresh() {
    if (refreshDone) return;
    const fontsReady =
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const imagesReady = Promise.all(
      Array.from(document.images).map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              img.addEventListener("load", res, { once: true });
              img.addEventListener("error", res, { once: true });
            })
      )
    );
    Promise.all([fontsReady, imagesReady]).then(() => {
      if (refreshDone) return;
      refreshDone = true;
      fitPosterTitle();
      if (hasScrollTrigger) window.ScrollTrigger.refresh();
    });
  }

  /* ------------------------------------------------------------------------
   * 16. PRELOADER (~2.6s total: fast start, slower middle, quick finish,
   *     hold 0.3s on 100, smooth 0.5s wipe — page never waits after wipe!)
   * ---------------------------------------------------------------------- */
  function runPreloader(onReveal) {
    const preloader = document.getElementById("preloader");
    const percentEl = document.getElementById("preloaderPercent");
    const barEl = document.getElementById("preloaderBar");

    if (!preloader || prefersReducedMotion || !hasGSAP) {
      if (preloader) preloader.style.display = "none";
      document.body.classList.remove("is-loading");
      if (onReveal) onReveal();
      return;
    }

    const counter = { val: 0 };
    const setCount = () => {
      const rounded = Math.round(counter.val);
      if (percentEl) percentEl.textContent = String(rounded).padStart(2, "0");
    };

    const tl = window.gsap.timeline({
      onComplete: () => {
        preloader.style.display = "none";
        preloader.style.willChange = "auto";
      }
    });

    preloader.style.willChange = "transform";

    // Counter: 0->36 (0.42s quick) -> 78 (0.98s slower middle) -> 100 (0.40s quick finish) = 1.80s
    tl.to(counter, { val: 36, duration: 0.42, ease: "power2.out", onUpdate: setCount })
      .to(counter, { val: 78, duration: 0.98, ease: "none", onUpdate: setCount })
      .to(counter, { val: 100, duration: 0.4, ease: "power2.in", onUpdate: setCount })
      // Progress bar synced cleanly with the 1.80s counter
      .to(barEl, { scaleX: 0.36, duration: 0.42, ease: "power2.out" }, 0)
      .to(barEl, { scaleX: 0.78, duration: 0.98, ease: "none" }, 0.42)
      .to(barEl, { scaleX: 1, duration: 0.4, ease: "power2.in" }, 1.4)
      // Hold 0.3s on 100 (1.80s -> 2.10s), then start non-blocking upward wipe (2.10s -> 2.60s)
      .call(
        () => {
          preloader.style.pointerEvents = "none";
          document.body.classList.remove("is-loading");
          if (onReveal) onReveal();
        },
        null,
        2.1
      )
      .to(
        preloader,
        { yPercent: -102, duration: 0.5, ease: EASE_EXPO },
        2.1
      );
  }

  /* ------------------------------------------------------------------------
   * 17. INITIALIZE
   * ---------------------------------------------------------------------- */
  function init() {
    hydrateFromData();
    initPosterTitleFit();
    initCountdown();
    initMobileNav();
    initCustomCursor();
    initMagneticElements();
    initLiquidFill();
    initCardTilt();
    initRulesDrawer();
    initRegistration();
    initFaqAccordion();
    initPosterParallax();

    runPreloader(() => {
      initSmoothScroll();
      playHeroEntrance();
      initScrollReveals();
      scheduleSingleRefresh();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
