/* ==========================================================================
   Miss Nails & Spa — script
   Libraries: Lucide (iconen), GSAP + ScrollTrigger (animaties),
   Lenis (smooth scroll), Swiper (reviews), GLightbox (galerij)
   Elke library is optioneel: laadt een CDN niet, dan blijft de site werken.
   ========================================================================== */

/* ---------- Instellingen: pas deze aan voor jouw salon ---------- */
const CONFIG = {
  whatsappNumber: "31643834535", // internationaal formaat, zonder + of spaties
  whatsappDefaultText: "Hoi Miss Nails & Spa! Ik wil graag een afspraak maken.",
  timeZone: "Europe/Amsterdam",
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

let lenis = null;

document.addEventListener("DOMContentLoaded", () => {
  initIcons();
  initSmoothScroll();
  initHeader();
  initMobileMenu();
  initAnchorLinks();
  initActiveNav();
  initAnimations();
  initCounters();
  initTabs();
  initGallery();
  initBeforeAfter();
  initReviews();
  initOpeningHours();
  initAccordion();
  initBookingForm();
  initWhatsAppLinks();
  initBackToTop();
  $("#year").textContent = new Date().getFullYear();
});

/* ---------- Iconen ---------- */
function initIcons() {
  if (!window.lucide) return;
  window.lucide.createIcons({ attrs: { "aria-hidden": "true", "stroke-width": 1.75 } });
}

/* ---------- Smooth scroll (Lenis) ---------- */
function initSmoothScroll() {
  if (!window.Lenis || prefersReducedMotion) return;

  lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });

  if (window.gsap && window.ScrollTrigger) {
    lenis.on("scroll", window.ScrollTrigger.update);
    window.gsap.ticker.add((time) => lenis.raf(time * 1000));
    window.gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }
}

function scrollToTarget(target) {
  const offset = -$("#header").offsetHeight + 1;
  if (lenis) {
    lenis.scrollTo(target, { offset });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }
}

/* ---------- Header ---------- */
function initHeader() {
  const header = $("#header");
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

/* ---------- Mobiel menu ---------- */
function initMobileMenu() {
  const toggle = $("#menuToggle");
  const nav = $("#nav");
  const desktop = window.matchMedia("(min-width: 1024px)");

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) $(".nav__link", nav).focus();
  };

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (!nav.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      setOpen(false);
      toggle.focus();
    }

    // Houd de focus binnen het open menu
    if (event.key === "Tab") {
      const focusable = [toggle, ...$$("a", nav)];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  desktop.addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}

/* ---------- Ankerlinks ---------- */
function initAnchorLinks() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const id = link.getAttribute("href");
    if (id === "#" || link.hasAttribute("data-whatsapp")) return;

    const target = $(id);
    if (!target) return;

    event.preventDefault();
    scrollToTarget(target);
    history.replaceState(null, "", id);
  });
}

/* ---------- Actieve menu-link ---------- */
function initActiveNav() {
  const links = $$(".nav__link");
  const sections = links.map((link) => $(link.getAttribute("href"))).filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", active);
          active ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------- Scroll-animaties (GSAP) ---------- */
function initAnimations() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger || prefersReducedMotion) return;

  gsap.registerPlugin(ScrollTrigger);

  animateScrollProgress(gsap);
  animateHero(gsap);
  animateTitles(gsap);
  animateEyebrows(gsap);
  animateReveals(gsap);
  animateStaggers(gsap);
  animateImageReveals(gsap);
  animateGallery(gsap, ScrollTrigger);
  animateParallax(gsap);
  animatePromo(gsap);

  // Herbereken posities zodra alle afbeeldingen geladen zijn
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

const TITLE_SELECTOR = ".section__title, .promo__title, .hours__title";

// Start een animatie één keer zodra het element in beeld scrolt
const onEnter = (trigger, start = "top 85%") => ({ trigger, start, once: true });

// Scrubbed: beweegt mee met de scrollpositie terwijl het element door beeld gaat
const whileVisible = (trigger) => ({ trigger, start: "top bottom", end: "bottom top", scrub: true });

/* Knipt de tekst van een titel op in losse woorden (behoudt geneste elementen) */
function splitWords(element) {
  [...element.childNodes].forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      splitWords(node);
      return;
    }
    if (node.nodeType !== Node.TEXT_NODE) return;

    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        fragment.append(part);
        return;
      }
      const word = document.createElement("span");
      const inner = document.createElement("span");
      word.className = "word";
      inner.className = "word__inner";
      inner.textContent = part;
      word.append(inner);
      fragment.append(word);
    });
    node.replaceWith(fragment);
  });
  return element.querySelectorAll(".word__inner");
}

/* Dunne voortgangsbalk onder de navigatie */
function animateScrollProgress(gsap) {
  gsap.to(".scroll-progress", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.3 },
  });
}

/* Hero: woorden schuiven omhoog bij het laden, en de hero beweegt mee bij wegscrollen */
function animateHero(gsap) {
  const words = splitWords($(".hero__title"));

  gsap
    .timeline({ defaults: { ease: "power4.out" } })
    .from(words, { yPercent: 110, duration: 1.1, stagger: 0.08 })
    .from("[data-hero]:not(.hero__title)", { y: 30, opacity: 0, duration: 0.8, stagger: 0.1 }, "-=0.8")
    .from("[data-hero-img]", { scale: 0.85, opacity: 0, duration: 1.2, stagger: 0.15 }, "-=0.9");

  const heroScroll = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".hero__content", { yPercent: -15, opacity: 0.3, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".hero__media", { yPercent: 12, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".hero__ring", { scale: 1.15, opacity: 0, ease: "none", scrollTrigger: heroScroll });
}

/* Sectietitels: woord voor woord omhoog uit een masker */
function animateTitles(gsap) {
  $$(TITLE_SELECTOR).forEach((title) => {
    gsap.from(splitWords(title), {
      yPercent: 110,
      rotate: 3,
      duration: 1,
      ease: "power4.out",
      stagger: 0.06,
      scrollTrigger: onEnter(title, "top 88%"),
    });
  });
}

/* Kleine labels boven titels: tekst en lijn vegen van links naar rechts in beeld */
function animateEyebrows(gsap) {
  $$(".eyebrow:not([data-hero])").forEach((eyebrow) => {
    gsap.fromTo(
      eyebrow,
      { clipPath: "inset(0% 100% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.9,
        ease: "power3.inOut",
        clearProps: "clipPath",
        scrollTrigger: onEnter(eyebrow, "top 90%"),
      }
    );
  });
}

/* Blokken infaden. Met data-reveal="left|right|scale" kies je de richting.
   Bevat een blok een titel, dan komen de overige onderdelen één voor één binnen. */
function animateReveals(gsap) {
  const directions = {
    left: { x: -60 },
    right: { x: 60 },
    scale: { scale: 0.92 },
  };

  $$("[data-reveal]").forEach((el) => {
    const hasTitle = el.querySelector(TITLE_SELECTOR);

    if (hasTitle) {
      const parts = [...el.children].filter(
        (child) => !child.matches(`.eyebrow, ${TITLE_SELECTOR}, [data-stagger]`) && !child.querySelector(TITLE_SELECTOR)
      );
      if (!parts.length) return;
      gsap.from(parts, {
        y: 30,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        delay: 0.2,
        scrollTrigger: onEnter(el),
      });
      return;
    }

    gsap.from(el, {
      ...(directions[el.dataset.reveal] ?? { y: 50 }),
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: onEnter(el),
    });
  });
}

/* Groepen (kaarten, lijsten): items komen na elkaar binnen */
function animateStaggers(gsap) {
  $$("[data-stagger]").forEach((group) => {
    gsap.from(group.children, {
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      stagger: 0.1,
      scrollTrigger: onEnter(group),
    });
  });
}

/* Foto's: een gordijn schuift open terwijl de foto van ingezoomd naar normaal gaat */
function animateImageReveals(gsap) {
  $$(".service-card__img, .about__img, .why__img, .reviews__img, .faq__img").forEach((frame) => {
    const img = $("img", frame);

    gsap
      .timeline({ scrollTrigger: onEnter(frame, "top 90%") })
      .fromTo(
        frame,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut", clearProps: "clipPath" }
      )
      // clearProps zodat het CSS-hovereffect daarna weer werkt
      .from(img, { scale: 1.3, duration: 1.6, ease: "power3.out", clearProps: "transform" }, 0);
  });
}

/* Galerij: foto's verschijnen in groepjes zodra ze in beeld komen */
function animateGallery(gsap, ScrollTrigger) {
  gsap.set(".gallery__item", { opacity: 0, y: 40 });
  ScrollTrigger.batch(".gallery__item", {
    start: "top 92%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", overwrite: true }),
  });
}

/* Parallax: foto's en achtergronden bewegen iets langzamer dan de pagina */
function animateParallax(gsap) {
  $$("[data-parallax]").forEach((el) => {
    gsap.to(el, { y: Number(el.dataset.parallax), ease: "none", scrollTrigger: whileVisible(el.parentElement) });
  });

  $$(".hours__bg img").forEach((img) => {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: whileVisible(img.closest("section")) });
  });

  // Decoratieve vormen: elke vorm heeft een eigen snelheid (data-speed in px)
  $$("[data-speed]").forEach((shape) => {
    const distance = Number(shape.dataset.speed);
    gsap.fromTo(
      shape,
      { y: -distance / 2 },
      { y: distance / 2, ease: "none", scrollTrigger: whileVisible(shape.closest("section")) }
    );
  });

  // Foto's schuiven binnen hun kader (CSS-variabele --py, zie styles.css)
  $$(".service-card__img, .gallery__item, .reviews__img, .insta__item").forEach((frame) => {
    const img = $("img", frame);
    if (!img) return;
    gsap.fromTo(img, { "--py": "-7%" }, { "--py": "7%", ease: "none", scrollTrigger: whileVisible(frame) });
  });

  // Instagram-foto's golven: om en om een andere snelheid
  gsap.fromTo(".insta__item:nth-child(odd)", { y: 24 }, { y: -24, ease: "none", scrollTrigger: whileVisible(".insta__grid") });
  gsap.fromTo(".insta__item:nth-child(even)", { y: -12 }, { y: 12, ease: "none", scrollTrigger: whileVisible(".insta__grid") });
}

/* Actiebanner: titel groeit mee tijdens het scrollen (achtergrond staat vast via CSS) */
function animatePromo(gsap) {

  gsap.from(".promo__title", {
    scale: 0.8,
    ease: "none",
    scrollTrigger: { trigger: ".promo", start: "top bottom", end: "center center", scrub: true },
  });
}

/* ---------- Tellers ---------- */
function initCounters() {
  const counters = $$("[data-count]");
  const format = (value) => Math.round(value).toLocaleString("nl-NL");

  const run = (el) => {
    const end = Number(el.dataset.count);
    if (!window.gsap || prefersReducedMotion) {
      el.textContent = format(end);
      return;
    }
    const state = { value: 0 };
    window.gsap.to(state, {
      value: end,
      duration: 2,
      ease: "power2.out",
      onUpdate: () => (el.textContent = format(state.value)),
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* ---------- Prijslijst tabs ---------- */
function initTabs() {
  const tabs = $$(".tabs__tab");

  const select = (tab) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      $(`#${t.getAttribute("aria-controls")}`).hidden = !selected;
    });

    const panel = $(`#${tab.getAttribute("aria-controls")}`);
    if (window.gsap && !prefersReducedMotion) {
      window.gsap.from(panel.querySelectorAll(".price-item"), {
        y: 12,
        opacity: 0,
        duration: 0.4,
        stagger: 0.05,
        ease: "power2.out",
      });
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));

    // Pijltjestoetsen, Home en End
    tab.addEventListener("keydown", (event) => {
      const keys = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      const next = tabs[(keys[event.key] + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
}

/* ---------- Galerij: filters + lightbox ---------- */
function initGallery() {
  const buttons = $$(".filters__btn");
  const items = $$(".gallery__item");
  let lightbox = null;

  const buildLightbox = () => {
    if (!window.GLightbox) return;
    if (lightbox) lightbox.destroy();
    lightbox = window.GLightbox({ selector: ".gallery__item:not(.is-hidden)", loop: true });
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      buttons.forEach((b) => {
        const active = b === button;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      const visible = [];
      items.forEach((item) => {
        const show = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !show);
        if (show) visible.push(item);
      });

      if (window.gsap && !prefersReducedMotion) {
        window.gsap.fromTo(
          visible,
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, y: 0, duration: 0.45, stagger: 0.04, ease: "back.out(1.4)" }
        );
      }

      buildLightbox();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  });

  buildLightbox();
}

/* ---------- Reviews slider ---------- */
function initReviews() {
  if (!window.Swiper) return;

  const swiper = new window.Swiper("#reviewSwiper", {
    loop: true,
    speed: 600,
    spaceBetween: 24,
    autoHeight: true,
    autoplay: prefersReducedMotion ? false : { delay: 6000, pauseOnMouseEnter: true, disableOnInteraction: false },
    navigation: { prevEl: "#reviewPrev", nextEl: "#reviewNext" },
    pagination: { el: ".reviews__pagination", clickable: true },
    keyboard: { enabled: true, onlyInViewport: true },
    a11y: {
      prevSlideMessage: "Vorige review",
      nextSlideMessage: "Volgende review",
      paginationBulletMessage: "Ga naar review {{index}}",
      slideLabelMessage: "Review {{index}} van {{slidesLength}}",
    },
  });

  // Stop automatisch afspelen zodra iemand met het toetsenbord navigeert
  $(".reviews__slider").addEventListener("focusin", () => swiper.autoplay?.stop());
}

/* ---------- Openingstijden: vandaag + open/gesloten ---------- */

// Koopzondag = eerste of laatste zondag van de maand
function isKoopzondag(date) {
  if (date.getDay() !== 0) return false;
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return date.getDate() <= 7 || date.getDate() + 7 > daysInMonth;
}

// Openingstijden voor een bepaalde datum, uit de lijst in index.html (null = gesloten)
function hoursFor(date) {
  const row = $(`.hours__row[data-day="${date.getDay()}"]`);
  if (!row?.dataset.open) return null;
  if (row.hasAttribute("data-koopzondag") && !isKoopzondag(date)) return null;
  return { open: row.dataset.open, close: row.dataset.close };
}

function initOpeningHours() {
  const status = $("#hoursStatus");
  const dayNames = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];

  // Huidige tijd in Nederland, ongeacht de tijdzone van de bezoeker
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: CONFIG.timeZone }));
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const toMinutes = (time) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  $(`.hours__row[data-day="${now.getDay()}"]`)?.classList.add("is-today");

  const today = hoursFor(now);
  if (today && minutesNow >= toMinutes(today.open) && minutesNow < toMinutes(today.close)) {
    status.textContent = `Nu geopend · tot ${today.close}`;
    status.classList.add("is-open");
    return;
  }

  status.classList.add("is-closed");
  if (today && minutesNow < toMinutes(today.open)) {
    status.textContent = `Nu gesloten · opent vandaag om ${today.open}`;
    return;
  }

  for (let i = 1; i <= 14; i++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const hours = hoursFor(date);
    if (hours) {
      const when = i === 1 ? "morgen" : dayNames[date.getDay()];
      status.textContent = `Nu gesloten · opent ${when} om ${hours.open}`;
      return;
    }
  }
  status.textContent = "Nu gesloten";
}

/* ---------- FAQ accordion ---------- */
function initAccordion() {
  const triggers = $$(".accordion__trigger");

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";

      // Eén vraag tegelijk open
      triggers.forEach((t) => {
        t.setAttribute("aria-expanded", "false");
        t.closest(".accordion__item").classList.remove("is-open");
      });

      if (!isOpen) {
        trigger.setAttribute("aria-expanded", "true");
        trigger.closest(".accordion__item").classList.add("is-open");
      }
    });
  });
}

/* ---------- Voor & na: schuifregelaar ---------- */
function initBeforeAfter() {
  const frame = $(".ba__frame");
  if (!frame) return;

  const range = $(".ba__range", frame);
  const before = $(".ba__img--before", frame);
  const after = $(".ba__img--after", frame);
  const caption = $(".ba__caption");
  const tabs = $$(".ba__tab");

  const setPos = (value) => {
    frame.style.setProperty("--pos", `${value}%`);
    range.value = value;
    range.setAttribute("aria-valuetext", `${Math.round(value)}% voor-foto zichtbaar`);
  };

  range.addEventListener("input", () => setPos(Number(range.value)));
  setPos(50);

  // Andere behandeling kiezen: foto's kort uitfaden en wisselen
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.getAttribute("aria-pressed") === "true") return;
      tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));

      const data = tab.dataset;
      frame.classList.add("is-switching");

      setTimeout(() => {
        before.src = data.before;
        after.src = data.after;
        before.alt = data.altBefore;
        after.alt = data.altAfter;
        caption.textContent = data.caption;
        setPos(50);

        const ready = [before, after].map((img) => (img.decode ? img.decode().catch(() => {}) : null));
        Promise.all(ready).then(() => frame.classList.remove("is-switching"));
      }, prefersReducedMotion ? 0 : 250);
    });
  });

  // Hint: de schuifknop beweegt één keer heen en weer zodra de foto in beeld komt
  if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      nudgeSlider(range, setPos);
    },
    { threshold: 0.6 }
  );
  observer.observe(frame);
}

function nudgeSlider(range, setPos) {
  const stops = [50, 30, 70, 50];
  const duration = 1800;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  let start = null;
  let cancelled = false;

  // Stop de hint zodra de bezoeker zelf gaat schuiven
  const cancel = () => (cancelled = true);
  range.addEventListener("pointerdown", cancel, { once: true });
  range.addEventListener("keydown", cancel, { once: true });

  const step = (now) => {
    if (cancelled) return;
    start ??= now;
    const progress = Math.min((now - start) / duration, 1);
    const segment = Math.min(Math.floor(progress * 3), 2);
    const local = ease(progress * 3 - segment);
    setPos(stops[segment] + (stops[segment + 1] - stops[segment]) * local);
    if (progress < 1) requestAnimationFrame(step);
  };

  setTimeout(() => requestAnimationFrame(step), 400);
}

/* ---------- WhatsApp ---------- */
function whatsappUrl(text = CONFIG.whatsappDefaultText) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

function initWhatsAppLinks() {
  $$("[data-whatsapp]").forEach((link) => {
    link.href = whatsappUrl();
    link.target = "_blank";
    link.rel = "noopener";
  });
}

/* ---------- Boekingsformulier → WhatsApp ---------- */
function initBookingForm() {
  const form = $("#bookingForm");
  const dateInput = $("#bookDate");

  // Geen datums in het verleden
  const todayIso = new Date().toLocaleDateString("sv-SE", { timeZone: CONFIG.timeZone });
  dateInput.min = todayIso;

  const validators = {
    bookName: (value) => (value.trim().length < 2 ? "Vul je naam in." : ""),
    bookService: (value) => (!value ? "Kies een behandeling." : ""),
    bookDate: (value) => {
      if (!value) return "Kies een voorkeursdatum.";
      if (value < todayIso) return "Kies een datum vanaf vandaag.";
      if (!hoursFor(new Date(`${value}T12:00`))) {
        return "Op zondag zijn we alleen open op koopzondag (eerste en laatste zondag van de maand). Kies een andere dag.";
      }
      return "";
    },
  };

  const validateField = (id) => {
    const input = $(`#${id}`);
    const message = validators[id](input.value);
    const field = input.closest(".form__field");
    field.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", String(Boolean(message)));
    $(`#${id}-error`).textContent = message;
    return !message;
  };

  // Valideer pas na het verlaten van een veld
  Object.keys(validators).forEach((id) => {
    $(`#${id}`).addEventListener("blur", () => validateField(id));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const invalid = Object.keys(validators).filter((id) => !validateField(id));
    if (invalid.length) {
      $(`#${invalid[0]}`).focus();
      return;
    }

    const data = new FormData(form);
    const dateLabel = new Date(`${data.get("date")}T12:00`).toLocaleDateString("nl-NL", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

    const lines = [
      "Hoi Miss Nails & Spa! Ik wil graag een afspraak maken.",
      "",
      `Naam: ${data.get("name").trim()}`,
      `Behandeling: ${data.get("service")}`,
      `Datum: ${dateLabel}`,
      `Tijd: ${data.get("time")}`,
    ];
    const note = data.get("note").trim();
    if (note) lines.push(`Opmerking: ${note}`);

    window.open(whatsappUrl(lines.join("\n")), "_blank", "noopener");
  });
}

/* ---------- Terug naar boven ---------- */
function initBackToTop() {
  const button = $("#backToTop");
  const update = () => button.classList.toggle("is-visible", window.scrollY > 700);
  update();
  window.addEventListener("scroll", update, { passive: true });
}
