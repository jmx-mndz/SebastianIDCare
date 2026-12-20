/* ==========================================================================
   Sebastian ID Care — interactions
   All motion uses transform/opacity and one shared requestAnimationFrame
   loop, so scrolling and the mouse cursor stay smooth. The native cursor
   is never replaced.
   ========================================================================== */
(() => {
  "use strict";

  const C = window.SIC_CONFIG || {};
  const doc = document.documentElement;
  const body = document.body;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- 1. Apply site settings ---------- */
  const setAll = (sel, fn) => $$(sel).forEach(fn);
  if (C.phone) setAll("[data-phone]", el => (el.textContent = C.phone));
  if (C.phoneHref) setAll("[data-phone-link]", el => (el.href = "tel:" + C.phoneHref));
  if (C.fax) setAll("[data-fax]", el => (el.textContent = C.fax));
  if (C.bookingUrl) setAll("[data-book]", el => (el.href = C.bookingUrl));
  if (C.telehealthUrl) setAll("[data-telehealth]", el => (el.href = C.telehealthUrl));
  if (C.telehealthNote) setAll("[data-tele-note]", el => (el.textContent = C.telehealthNote));
  if (Array.isArray(C.selfPayRates)) $$("[data-rate]").forEach((el, i) => { const v = (C.selfPayRates[i] || "").trim(); if (v) { el.textContent = v; el.classList.add("has-price"); } });
  if (C.reviewsUrl) setAll("[data-reviews]", el => (el.href = C.reviewsUrl));
  if (C.mapsUrl) setAll("[data-maps-link]", el => (el.href = C.mapsUrl));
  if (C.socials) setAll("[data-social]", el => { const u = C.socials[el.dataset.social]; if (u) el.href = u; });
  if (C.packetUrl) setAll("[data-packet]", el => { el.href = C.packetUrl; el.target = "_blank"; el.rel = "noopener"; });
  if (C.textPhone && C.textPhoneHref) {
    setAll("[data-textphone]", el => (el.textContent = C.textPhone));
    setAll("[data-textphone-link]", el => { el.href = "sms:" + C.textPhoneHref; el.hidden = false; });
  }
  setAll("[data-year]", el => (el.textContent = new Date().getFullYear()));

  /* ---------- 2. Loader ---------- */
  const loader = $("#loader");
  const seen = (() => { try { return sessionStorage.getItem("sic_loaded"); } catch (e) { return null; } })();
  const minTime = reduce || seen ? 0 : 1300;
  const t0 = performance.now();
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    const wait = Math.max(0, minTime - (performance.now() - t0));
    setTimeout(() => {
      if (loader) loader.classList.add("is-done");
      body.classList.remove("is-loading");
      try { sessionStorage.setItem("sic_loaded", "1"); } catch (e) {}
      setTimeout(initReveals, reduce ? 0 : 250);
      initHeroVideo();
    }, wait);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
  setTimeout(start, 3500); // never wait longer than this

  /* ---------- 3. Split headings into words ---------- */
  $$("[data-split]").forEach(el => {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            const s = document.createElement("span");
            s.textContent = part;
            s.style.setProperty("--i", i++);
            w.appendChild(s);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });

  /* ---------- 4. Reveal on scroll ---------- */
  function initReveals() {
    const items = $$(".reveal, [data-split]");
    if (reduce || !("IntersectionObserver" in window)) { items.forEach(el => el.classList.add("in")); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
        const c = e.target.querySelectorAll("[data-count]");
        if (e.target.matches("[data-count]")) countUp(e.target);
        c.forEach(countUp);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(el => io.observe(el));
    // counters that are not inside a .reveal
    $$("[data-count]").forEach(el => { if (!el.closest(".reveal")) io.observe(el); });
  }

  /* ---------- 4b. Hero video (loads after the loader, picks mobile or desktop) ---------- */
  function initHeroVideo() {
    const v = $(".hero__video");
    const toggle = $(".hero__toggle");
    if (!v) return;
    const conn = navigator.connection || {};
    if (reduce || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")) return; // keep the still poster
    const mq = window.matchMedia("(max-width: 1023px) and (orientation: portrait)");
    let userPaused = false;
    const pick = () => {
      const src = mq.matches ? v.dataset.mobile : v.dataset.desktop;
      if (v.dataset.current === src) return;
      v.dataset.current = src;
      v.classList.remove("is-playing");
      v.poster = mq.matches ? v.dataset.posterMobile : v.dataset.posterDesktop;
      v.src = src;
      v.load();
      tryPlay();
    };
    const tryPlay = () => { if (userPaused) return; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    v.addEventListener("playing", () => v.classList.add("is-playing"));
    (mq.addEventListener ? mq.addEventListener("change", pick) : mq.addListener(pick));
    pick();

    // pause when the hero is off screen (saves battery and keeps scrolling smooth)
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { if (e.isIntersecting) tryPlay(); else v.pause(); }, { threshold: 0.05 }).observe(v.closest(".hero"));
    }
    document.addEventListener("visibilitychange", () => { if (document.hidden) v.pause(); else tryPlay(); });

    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener("click", () => {
        userPaused = !userPaused;
        if (userPaused) v.pause(); else tryPlay();
        toggle.classList.toggle("is-paused", userPaused);
        toggle.setAttribute("aria-label", userPaused ? "Play background video" : "Pause background video");
      });
    }
  }

  /* ---------- 5. Count-up numbers ---------- */
  const counted = new WeakSet();
  function countUp(el) {
    if (counted.has(el)) return;
    counted.add(el);
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const plain = el.hasAttribute("data-plain");
    const startVal = plain ? Math.max(0, end - 40) : 0;
    if (reduce) { el.textContent = end.toFixed(dec) + suffix; return; }
    const dur = 1600;
    const t = performance.now();
    const ease = x => 1 - Math.pow(1 - x, 4);
    const step = now => {
      const p = Math.min(1, (now - t) / dur);
      el.textContent = (startVal + (end - startVal) * ease(p)).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- 6. Header, progress, back-to-top (one rAF loop) ---------- */
  const header = $("#header");
  const progress = $(".scroll-progress");
  const toTop = $("#toTop");
  const actionbar = $(".actionbar");
  const band = $(".band__bg");
  const stepsEl = $("#steps");
  let lastY = window.scrollY, ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const max = doc.scrollHeight - window.innerHeight;
    const p = max > 0 ? y / max : 0;
    if (progress) progress.style.setProperty("--p", p.toFixed(4));
    if (toTop) { toTop.style.setProperty("--p", p.toFixed(4)); toTop.classList.toggle("is-visible", y > 700); }
    if (actionbar) actionbar.classList.toggle("is-visible", y > 420);

    if (header && !body.classList.contains("menu-open")) {
      header.classList.toggle("is-solid", y > 60);
      const down = y > lastY && y > 500;
      header.classList.toggle("is-hidden", down && !header.matches(":focus-within"));
    }

    if (band && !reduce) {
      const r = band.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) band.style.setProperty("--shift", ((r.top - window.innerHeight / 2) * -0.12).toFixed(1) + "px");
    }
    if (stepsEl) {
      const r = stepsEl.getBoundingClientRect();
      const v = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.3)));
      stepsEl.style.setProperty("--line", v.toFixed(3));
    }
    lastY = y;
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  /* ---------- 7. Active nav link ---------- */
  const navLinks = $$(".nav a");
  if (navLinks.length && "IntersectionObserver" in window) {
    const map = new Map(navLinks.map(a => [a.getAttribute("href").slice(1), a]));
    const so = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { navLinks.forEach(a => a.classList.remove("is-active")); const a = map.get(e.target.id); if (a) a.classList.add("is-active"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------- 8. Mobile menu ---------- */
  const burger = $("#burger");
  const drawer = $("#drawer");
  const setMenu = open => {
    body.classList.toggle("menu-open", open);
    if (burger) { burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
    if (drawer) drawer.setAttribute("aria-hidden", !open);
    if (open && header) header.classList.remove("is-hidden");
  };
  if (burger) burger.addEventListener("click", () => setMenu(!body.classList.contains("menu-open")));
  if (drawer) $$("a", drawer).forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth >= 1024) setMenu(false); }, { passive: true });

  /* ---------- 9. Pointer effects (desktop mouse only, rAF-batched) ---------- */
  if (finePointer && !reduce) {
    let pending = null;
    const queue = fn => { pending = fn; if (!queue.r) { queue.r = requestAnimationFrame(() => { queue.r = 0; const f = pending; pending = null; if (f) f(); }); } };

    // card spotlight
    $$(".spot, .btn--primary, .cta__card").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        queue(() => { el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px"); });
      });
    });
    const cta = $(".cta__card");
    if (cta) {
      const glow = $(".cta__glow", cta);
      cta.addEventListener("pointermove", e => {
        const r = cta.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        queue(() => { glow.style.setProperty("--mx", x + "px"); glow.style.setProperty("--my", y + "px"); });
      });
    }

    // hero spotlight + gentle portrait parallax
    const hero = $(".hero");
    const portrait = $("[data-parallax]");
    if (hero) {
      hero.addEventListener("pointermove", e => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        queue(() => {
          hero.style.setProperty("--hx", (nx * 100).toFixed(1) + "%");
          hero.style.setProperty("--hy", (ny * 100).toFixed(1) + "%");
          if (portrait) { portrait.style.setProperty("--px", ((nx - .5) * 14).toFixed(1) + "px"); portrait.style.setProperty("--py", ((ny - .5) * 10).toFixed(1) + "px"); }
        });
      });
      hero.addEventListener("pointerleave", () => { if (portrait) { portrait.style.setProperty("--px", "0px"); portrait.style.setProperty("--py", "0px"); } });
    }

    // magnetic buttons (small pull, follows the real cursor instantly)
    $$(".magnetic").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.18, dy = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.setProperty("--bx", dx.toFixed(1) + "px");
        btn.style.setProperty("--by", dy.toFixed(1) + "px");
      });
      btn.addEventListener("pointerleave", () => { btn.style.setProperty("--bx", "0px"); btn.style.setProperty("--by", "0px"); });
    });
  }

  /* ---------- 10. Reviews slider ---------- */
  const slider = $("#slider");
  if (slider) {
    const track = $(".slider__track", slider);
    const slides = $$(".review", track);
    const dotsWrap = $(".slider__dots", slider);
    slides.forEach(() => dotsWrap.appendChild(document.createElement("i")));
    const dots = $$("i", dotsWrap);
    const stepW = () => slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
    const current = () => Math.round(track.scrollLeft / stepW());
    const paint = () => { const c = current(); dots.forEach((d, i) => d.classList.toggle("on", i === c)); };
    const go = dir => {
      const maxLeft = track.scrollWidth - track.clientWidth - 4;
      if (dir > 0 && track.scrollLeft >= maxLeft) track.scrollTo({ left: 0 });
      else track.scrollBy({ left: dir * stepW() });
    };
    $$("[data-dir]", slider).forEach(b => b.addEventListener("click", () => { go(+b.dataset.dir); restart(); }));
    let raf = 0;
    track.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
    paint();
    let timer = null;
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (!document.hidden && isVisible) go(1); }, 6000); };
    let isVisible = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => (isVisible = e.isIntersecting)).observe(slider);
    ["pointerenter", "focusin", "touchstart"].forEach(ev => slider.addEventListener(ev, () => clearInterval(timer), { passive: true }));
    ["pointerleave", "focusout"].forEach(ev => slider.addEventListener(ev, restart));
    restart();
  }

  /* ---------- 11. Lite YouTube ---------- */
  $$(".yt").forEach(btn => btn.addEventListener("click", () => {
    const id = btn.dataset.yt;
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
    f.title = "Sebastian ID Care video";
    f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
    f.allowFullscreen = true;
    btn.appendChild(f);
  }, { once: true }));

  /* ---------- 12. Locations: list + map on demand ---------- */
  const locMap = $("#locMap");
  if (locMap) {
    const locs = $$(".loc");
    let frame = null;
    const src = q => "https://www.google.com/maps?q=" + q + "&output=embed";
    const load = q => {
      if (!frame) {
        frame = document.createElement("iframe");
        frame.title = "Map of Sebastian ID Care location";
        frame.loading = "lazy";
        frame.referrerPolicy = "no-referrer-when-downgrade";
        frame.addEventListener("load", () => frame.classList.add("is-ready"));
        locMap.appendChild(frame);
      }
      frame.classList.remove("is-ready");
      frame.src = src(q);
    };
    const current = () => (locs.find(l => l.classList.contains("is-active")) || locs[0]).dataset.q;
    $(".map__load", locMap).addEventListener("click", () => load(current()));
    locs.forEach(li => $(".loc__pick", li).addEventListener("click", () => {
      locs.forEach(l => { l.classList.toggle("is-active", l === li); $(".loc__pick", l).setAttribute("aria-pressed", l === li); });
      const ph = $(".loc-map__ph p", locMap);
      if (ph) ph.innerHTML = $(".loc__txt > span", li).innerHTML;
      load(li.dataset.q);
      if (window.innerWidth < 1024) locMap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }));
  }

  /* ---------- 13. Request form → GHL inbound webhook ---------- */
  const form = $("#request-form");
  if (form) {
    const card = form.closest(".form-card");
    const done = $(".form__done", card);
    const status = $(".form__status", form);

    $$("select", form).forEach(s => s.addEventListener("change", () => s.classList.toggle("has-value", !!s.value)));

    // "Ask about self-pay" etc. preselects the reason
    $$("[data-reason]").forEach(a => a.addEventListener("click", () => {
      const sel = form.elements.reason;
      if (sel) { sel.value = a.dataset.reason; sel.classList.add("has-value"); }
    }));

    const utm = new URLSearchParams(location.search);

    form.addEventListener("submit", async e => {
      e.preventDefault();
      status.textContent = ""; status.className = "form__status";
      if (form.elements.company.value) return; // bot

      let ok = true;
      ["first_name", "last_name", "phone", "reason"].forEach(n => {
        const f = form.elements[n];
        const bad = !f.value.trim() || (n === "phone" && f.value.replace(/\D/g, "").length < 10);
        f.closest(".field").classList.toggle("is-invalid", bad);
        if (bad) ok = false;
      });
      const em = form.elements.email;
      if (em.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value)) { em.closest(".field").classList.add("is-invalid"); ok = false; }
      else em.closest(".field").classList.remove("is-invalid");
      if (!ok) { status.textContent = "Please check the highlighted fields."; status.classList.add("err"); return; }

      if (!C.webhookUrl) {
        status.innerHTML = 'Online requests are being set up. Please call <a href="tel:' + (C.phoneHref || "+17723889155") + '">' + (C.phone || "(772) 388-9155") + "</a>.";
        status.classList.add("err");
        return;
      }

      const data = {
        first_name: form.elements.first_name.value.trim(),
        last_name: form.elements.last_name.value.trim(),
        phone: form.elements.phone.value.trim(),
        email: form.elements.email.value.trim(),
        reason: form.elements.reason.value,
        visit_type: form.elements.visit_type.value,
        insurance: form.elements.insurance.value.trim(),
        referring_physician: form.elements.referring_physician.value.trim(),
        message: form.elements.message.value.trim(),
        sms_consent: form.elements.sms_consent.checked ? "Yes" : "No",
        sms_consent_text: form.elements.sms_consent.checked ? $(".check__txt", form).textContent.trim() : "",
        consent_timestamp: new Date().toISOString(),
        source: "Website - Appointment Request",
        page_url: location.href,
        utm_source: utm.get("utm_source") || "",
        utm_medium: utm.get("utm_medium") || "",
        utm_campaign: utm.get("utm_campaign") || ""
      };

      form.classList.add("is-sending");
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      try {
        // Same method as the LIBRE site (works with GHL inbound webhooks, no CORS issues)
        await fetch(C.webhookUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() });
        form.hidden = true;
        done.hidden = false;
        if (window.gtag) window.gtag("event", "generate_lead", { form: "appointment_request" });
      } catch (err) {
        status.innerHTML = 'Something went wrong. Please call <a href="tel:' + (C.phoneHref || "+17723889155") + '">' + (C.phone || "(772) 388-9155") + "</a>.";
        status.classList.add("err");
      } finally {
        form.classList.remove("is-sending");
        btn.disabled = false;
      }
    });
  }

  /* ---------- 14. Smooth page transition to other pages ---------- */
  if (!reduce) $$('a[href$=".html"]').forEach(a => a.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    e.preventDefault();
    body.classList.add("is-leaving");
    setTimeout(() => (location.href = a.href), 380);
  }));
  window.addEventListener("pageshow", e => { if (e.persisted) body.classList.remove("is-leaving"); });
})();
