// ===== Citi Advertising — interactions =====

// --- Hero card carousel (4 слайди з макета) ---
const heroSlides = [
  {
    title: "Бренд і стратегія",
    desc: "Хочу зрозуміти, у чому суть мого бізнесу, і показати це ринку",
  },
  {
    title: "Стенд на виставку",
    desc: "Їду на виставку і хочу, щоб все було готово вчасно — без нервів",
  },
  {
    title: "Реклама і просування",
    desc: "Хочу більше клієнтів через сайт, соцмережі й рекламу",
  },
  {
    title: "Бренд-агент",
    desc: "Знайдемо нові торгові контакти і ринки для вашого малого бізнесу, поки ви займаєтесь улюбленою справою",
    descColor: "#323232",
  },
];

const heroCard = document.getElementById("heroCard");
const heroTitle = document.getElementById("heroCardTitle");
const heroDesc = document.getElementById("heroCardDesc");
const heroDots = Array.from(document.querySelectorAll("#heroDots button"));

if (heroCard && heroTitle && heroDesc) {
  let heroIndex = 0;
  let heroTimer = null;
  let heroFadeTimeout = null;

  const showHeroSlide = (i) => {
    heroIndex = i;
    clearTimeout(heroFadeTimeout);
    heroCard.classList.add("is-fading");
    heroFadeTimeout = setTimeout(() => {
      heroTitle.textContent = heroSlides[i].title;
      heroDesc.textContent = heroSlides[i].desc;
      heroDesc.style.color = heroSlides[i].descColor || "";
      heroCard.classList.remove("is-fading");
    }, 300);
    heroDots.forEach((d, n) => d.classList.toggle("is-active", n === i));
  };

  const startHeroTimer = () => {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => {
      showHeroSlide((heroIndex + 1) % heroSlides.length);
    }, 5000);
  };

  heroDots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      showHeroSlide(i);
      startHeroTimer();
    });
  });
  startHeroTimer();

  // Висота картки фіксується під найвищий слайд, щоб зміна тексту
  // не смикала весь макет (сторінка «стрибала» при перемиканні).
  const lockHeroCardHeight = () => {
    const clone = heroCard.cloneNode(true);
    clone.style.cssText =
      "position:absolute;visibility:hidden;pointer-events:none;min-height:0;height:auto;width:" +
      heroCard.offsetWidth + "px;";
    heroCard.parentNode.appendChild(clone);
    const cTitle = clone.querySelector("#heroCardTitle");
    const cDesc = clone.querySelector("#heroCardDesc");
    let max = 0;
    heroSlides.forEach((s) => {
      cTitle.textContent = s.title;
      cDesc.textContent = s.desc;
      max = Math.max(max, clone.offsetHeight);
    });
    clone.remove();
    if (max) heroCard.style.minHeight = max + "px";
  };

  lockHeroCardHeight();
  let heroResizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(heroResizeTimer);
    heroResizeTimer = setTimeout(lockHeroCardHeight, 150);
  });

  // Мобільна карусель: трек із 4 карток, свайп нативний (scroll-snap),
  // праворуч визирає край наступної картки. Десктоп лишається як був.
  const heroWidget = heroCard.closest(".hero__widget");
  const heroMobileMq = window.matchMedia("(max-width: 900px)");

  if (heroWidget) {
    let heroTrack = null;
    let trackTimer = null;
    let trackPausedUntil = 0;

    const buildTrack = () => {
      if (heroTrack) return;
      heroTrack = document.createElement("div");
      heroTrack.className = "hero__track";
      heroSlides.forEach((s) => {
        const slide = heroCard.cloneNode(true);
        slide.removeAttribute("id");
        slide.removeAttribute("aria-live");
        slide.style.minHeight = "";
        const t = slide.querySelector("h3");
        const d = slide.querySelector("p");
        t.removeAttribute("id");
        d.removeAttribute("id");
        t.textContent = s.title;
        d.textContent = s.desc;
        d.style.color = s.descColor || "";
        heroTrack.appendChild(slide);
      });
      heroWidget.appendChild(heroTrack);

      // Автопрокрутка з паузою після дотику користувача
      heroTrack.addEventListener("touchstart", () => {
        trackPausedUntil = Date.now() + 8000;
      }, { passive: true });
      trackTimer = setInterval(() => {
        if (!heroMobileMq.matches || Date.now() < trackPausedUntil) return;
        const slideW = heroTrack.firstElementChild.getBoundingClientRect().width + 12;
        const next = (Math.round(heroTrack.scrollLeft / slideW) + 1) % heroSlides.length;
        heroTrack.scrollTo({ left: next * slideW, behavior: "smooth" });
      }, 5000);
    };

    const syncHeroMode = () => {
      if (heroMobileMq.matches) {
        buildTrack();
        heroWidget.classList.add("hero__widget--carousel");
      } else {
        heroWidget.classList.remove("hero__widget--carousel");
      }
    };
    syncHeroMode();
    heroMobileMq.addEventListener("change", syncHeroMode);
  }
}

// --- Services accordion ---
const services = Array.from(document.querySelectorAll("#servicesList .service"));

if (services.length) {
  const activateService = (item) => {
    services.forEach((s) => {
      const active = s === item;
      s.classList.toggle("is-active", active);
      s.setAttribute("aria-expanded", String(active));
    });
  };

  let servicesRefreshQueued = false;

  services.forEach((item) => {
    // Доступність: рядок працює як кнопка-перемикач
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.setAttribute("aria-expanded", String(item.classList.contains("is-active")));

    item.addEventListener("click", () => activateService(item));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.key === " ") e.preventDefault();
        activateService(item);
      }
    });

    // Висота секції змінюється після перемикання — оновлюємо ScrollTrigger
    item.addEventListener("transitionend", (e) => {
      if (e.propertyName.indexOf("padding") !== 0) return;
      if (!window.ScrollTrigger || servicesRefreshQueued) return;
      servicesRefreshQueued = true;
      requestAnimationFrame(() => {
        servicesRefreshQueued = false;
        window.ScrollTrigger.refresh();
      });
    });
  });
}

// --- Projects: розкриття карток ---
// Десктоп: hover; анімацію веде ЧИСТИЙ CSS-перехід grid-template-columns
// (data-open на гріді), JS лише перемикає стан — жодних конкуруючих твінів.
// Мобайл/планшет (<=1200): картки в стовпчик, розкривається та, якої
// зараз найбільше на екрані (IntersectionObserver).
const projectsGrid = document.querySelector(".projects__grid");
const projects = Array.from(document.querySelectorAll(".projects__grid .project"));

if (projectsGrid && projects.length) {
  const desktopMq = window.matchMedia("(min-width: 1201px)");

  const openProject = (card) => {
    const idx = projects.indexOf(card);
    if (idx < 0 || projectsGrid.dataset.open === String(idx)) return;
    projectsGrid.dataset.open = String(idx);
    projects.forEach((p, n) => p.classList.toggle("is-open", n === idx));
  };

  projectsGrid.dataset.open = "0";

  projects.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      if (desktopMq.matches) openProject(card);
    });
    card.addEventListener("focusin", () => openProject(card));
  });
  projectsGrid.addEventListener("mouseleave", () => {
    if (desktopMq.matches) openProject(projects[0]);
  });

  // Мобайл/планшет: авто-розкриття картки, якої найбільше у в'юпорті
  const ratios = new Map();
  const io = new IntersectionObserver(
    (entries) => {
      if (desktopMq.matches) return;
      entries.forEach((e) => ratios.set(e.target, e.intersectionRatio));
      let best = null;
      let bestRatio = 0;
      projects.forEach((p) => {
        const r = ratios.get(p) || 0;
        if (r > bestRatio) { bestRatio = r; best = p; }
      });
      if (best && bestRatio > 0.35) openProject(best);
    },
    { threshold: [0, 0.25, 0.4, 0.55, 0.7, 0.85, 1] }
  );
  projects.forEach((p) => io.observe(p));
}

// --- Mobile menu ---
const burger = document.getElementById("navBurger");
const menu = document.getElementById("navMenu");

if (burger && menu) {
  burger.setAttribute("aria-controls", "navMenu");
  burger.setAttribute("aria-expanded", "false");

  const setMenuOpen = (open) => {
    menu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  burger.addEventListener("click", () => setMenuOpen(!menu.classList.contains("is-open")));
  menu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => setMenuOpen(false))
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) setMenuOpen(false);
  });
}

// --- Contact form ---
const form = document.getElementById("contactForm");
const done = document.getElementById("contactDone");

if (form && done) {
  const name = document.getElementById("fName");
  const phone = document.getElementById("fPhone");
  const agree = document.getElementById("fAgree");
  const submitBtn = document.querySelector('button[form="contactForm"]');

  [name, phone].forEach((input) => {
    if (input) input.addEventListener("input", () => input.classList.remove("is-error"));
  });
  if (agree) {
    agree.addEventListener("change", () => {
      agree.closest(".checkbox").classList.remove("is-error");
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    [name, phone].forEach((input) => {
      const empty = !input.value.trim();
      input.classList.toggle("is-error", empty);
      if (empty) valid = false;
    });

    if (phone.value.trim() && phone.value.replace(/\D/g, "").length < 9) {
      phone.classList.add("is-error");
      valid = false;
    }

    if (!agree.checked) {
      valid = false;
      agree.closest(".checkbox").classList.add("is-error");
    } else {
      agree.closest(".checkbox").classList.remove("is-error");
    }

    if (!valid) return;

    // Тут можна відправити дані на бекенд (fetch POST).
    if (submitBtn) submitBtn.disabled = true;
    done.hidden = false;
    form.reset();
    if (submitBtn) submitBtn.disabled = false;
    setTimeout(() => (done.hidden = true), 6000);
  });
}
