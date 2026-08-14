// ===== Citi Advertising — GSAP animations =====
// Подключается после js/vendor/gsap.min.js + ScrollTrigger.min.js и js/main.js.
// Ничего не ломает при отключённом JS / незагруженном GSAP: без библиотеки
// сайт остаётся полностью видимым (никаких CSS-классов "hidden").

(function () {
  "use strict";

  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out", duration: 0.8 });

  var mm = gsap.matchMedia();

  // Интро героя проигрываем один раз за загрузку страницы (флаг вне mm.add:
  // при смене контекста matchMedia не должно быть повторного «появления»).
  var heroIntroPlayed = false;

  mm.add(
    {
      reduce: "(prefers-reduced-motion: reduce)",
      desktop: "(min-width: 900.5px) and (prefers-reduced-motion: no-preference)",
      mobile: "(max-width: 900.49px) and (prefers-reduced-motion: no-preference)"
    },
    function (ctx) {
      var c = ctx.conditions;

      // prefers-reduced-motion: reduce — всё статично, ничего не создаём.
      // На всякий случай возвращаем цифрам исходные значения (могли остаться
      // «0+» от прерванного каунт-апа при смене контекста).
      document.querySelectorAll(".stats__num[data-target]").forEach(function (el) {
        el.textContent = el.dataset.target;
      });
      if (c.reduce) return;

      var desktop = !!c.desktop;

      heroIntro(desktop);
      scrollReveals(desktop);
      skylineParallax(desktop);
      if (desktop) parallax();

      // Cleanup контекста: если ревил карточек проектов был прерван сменой
      // контекста до onComplete, transition:none не должен «утекать».
      return function () {
        gsap.set(".projects__grid .project", { clearProps: "transition" });
      };
    }
  );

  // Позиции триггеров пересчитываем после загрузки картинок и шрифтов.
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  /* ---------------- Hero: одноразовая интро-последовательность ---------------- */

  function heroIntro(desktop) {
    if (heroIntroPlayed) {
      // Уже проигрывалось (смена контекста matchMedia): не анимируем заново,
      // только гарантируем конечные (естественные) состояния элементов.
      gsap.set(
        [
          ".nav",
          ".hero__widget",
          ".hero__intro h1 .h1-line",
          ".hero__intro > p",
          ".hero__intro .btn-pill",
          ".hero__title-line",
          ".hero__title"
        ],
        { clearProps: "opacity,visibility,transform" }
      );
      return;
    }
    heroIntroPlayed = true;

    // Строки заголовков анимируются как inline-block; выставляем это только
    // здесь (а не в CSS), чтобы без JS разметка оставалась нетронутой.
    gsap.set(".hero__intro h1 .h1-line", { display: "inline-block" });
    gsap.set(".hero__title-mask", {
      display: "inline-block",
      overflow: "hidden",
      verticalAlign: "bottom"
    });
    gsap.set(".hero__title-line", { display: "inline-block" });

    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    if (!desktop) {
      // Мобильные: та же хореография, что на десктопе, в компактных величинах.
      // Карусель-трек въезжает справа — подсказка, что его можно свайпать.
      // На мобильном навбар только фейдится, без transform: любой transform
      // на .nav делает из fixed-меню видимый тёмный блок (containing block)
      tl.from(".nav", { autoAlpha: 0, duration: 0.5, clearProps: "all" }, 0)
        .from(".hero__intro h1 .h1-line", {
          autoAlpha: 0,
          y: 34,
          duration: 0.6,
          stagger: 0.09
        }, 0.1)
        .from(".hero__intro > p", { autoAlpha: 0, y: 22, duration: 0.5 }, 0.42)
        .from(".hero__intro .btn-pill", { autoAlpha: 0, y: 22, duration: 0.5 }, 0.52)
        .from(".hero__widget", { autoAlpha: 0, x: 64, duration: 0.65 }, 0.55)
        .from(".hero__title-line", {
          yPercent: 110,
          duration: 0.8,
          ease: "power4.out",
          stagger: 0.1
        }, 0.4);
      return;
    }

    tl.from(".nav", { autoAlpha: 0, y: -28, duration: 0.6, clearProps: "all" }, 0)
      .from(".hero__widget", { autoAlpha: 0, x: -60, duration: 0.7 }, 0.15)
      .from(".hero__intro h1 .h1-line", {
        autoAlpha: 0,
        y: 44,
        duration: 0.7,
        stagger: 0.1
      }, 0.25)
      .from(".hero__intro > p", { autoAlpha: 0, y: 28, duration: 0.6 }, 0.6)
      .from(".hero__intro .btn-pill", { autoAlpha: 0, y: 28, duration: 0.6 }, 0.7)
      // Гигантский MARKETING AGENCY: подъём строк из-под клип-маски.
      .from(".hero__title-line", {
        yPercent: 110,
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.12
      }, 0.35);
    // Итоговая длительность ~1.4s (последний твин: 0.47 + 0.9).
  }

  /* ---------------- ScrollTrigger-ревилы (hero не трогаем: там CSS zoom) ---------------- */

  function revealVars(extra) {
    var vars = {
      autoAlpha: 0,
      y: 50,
      duration: 0.8,
      ease: "power3.out"
    };
    for (var k in extra) vars[k] = extra[k];
    return vars;
  }

  function once(trigger, start) {
    return { trigger: trigger, start: start || "top 82%", once: true };
  }

  function scrollReveals(desktop) {

    // --- Цифри довіри: заголовок + текст, потім числа з count-up ---
    gsap.from(".stats__head", revealVars({ scrollTrigger: once(".stats") }));
    gsap.from(".stats__item", revealVars({
      y: 40,
      stagger: 0.12,
      scrollTrigger: once(".stats__row", "top 85%")
    }));

    gsap.utils.toArray(".stats__num").forEach(function (el, i) {
      // Исходное значение фиксируем один раз: при пересоздании контекста
      // matchMedia textContent может быть «0+» от прерванного каунт-апа
      if (!el.dataset.target) el.dataset.target = el.textContent.trim();
      var raw = el.dataset.target;
      var target = parseInt(raw, 10);
      if (isNaN(target)) return;
      var suffix = raw.replace(/[\d\s]/g, ""); // «+» сохраняем
      var counter = { val: 0 };
      gsap.to(counter, {
        val: target,
        duration: 1.2,
        delay: i * 0.15,
        ease: "power1.out",
        scrollTrigger: once(".stats__row", "top 85%"),
        onUpdate: function () {
          el.textContent = Math.round(counter.val) + suffix;
        },
        onComplete: function () {
          el.textContent = raw; // точное исходное значение
        }
      });
    });

    // --- Хто ми: колонки со стаггером ---
    gsap.from([".about__left", ".about__right"], revealVars({
      stagger: 0.15,
      scrollTrigger: once(".about")
    }));

    // --- Нам довіряють: заголовок + batch-стаггер карточек сетки ---
    gsap.from(".clients__title", revealVars({ scrollTrigger: once(".clients") }));

    var clientCards = gsap.utils.toArray(".clients__grid > *");
    gsap.set(clientCards, { autoAlpha: 0, y: 50 });
    ScrollTrigger.batch(clientCards, {
      start: "top 88%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: "power3.out",
          overwrite: true,
          clearProps: "transform"
        });
      }
    });

    // --- З чого почнемо: гигантский заголовок + ряды услуг слева ---
    gsap.from(".services__head .giant", revealVars({
      y: 60,
      duration: 0.9,
      scrollTrigger: once(".services__head")
    }));
    gsap.from(".services__head .section-label", revealVars({
      y: 30,
      duration: 0.6,
      scrollTrigger: once(".services__head")
    }));
    gsap.from("#servicesList .service", {
      autoAlpha: 0,
      x: -60,
      duration: 0.7,
      ease: "power3.out",
      stagger: 0.1,
      scrollTrigger: once("#servicesList"),
      clearProps: "transform" // не мешаем transition падингов/ховерам
    });

    // --- Проєкти: заголовок + карточки ---
    gsap.from(".projects__head", revealVars({ scrollTrigger: once(".projects") }));

    // Ревил — на гриде целиком: карточками (transform) владеет ТОЛЬКО Flip
    // из main.js, иначе ховер-раскрытие убивает ревил на полпути и карточки
    // застревают полупрозрачными.
    gsap.from(".projects__grid", revealVars({
      y: 60,
      duration: 0.9,
      scrollTrigger: once(".projects__grid")
    }));

    // --- Точки-индикаторы и центральные CTA: не выпадают из хореографии ---
    gsap.from([".clients .dots--center", ".clients .center-cta"], revealVars({
      y: 24,
      duration: 0.6,
      stagger: 0.1,
      scrollTrigger: once(".clients .dots--center", "top 92%")
    }));
    gsap.from(".projects .dots--center", revealVars({
      y: 24,
      duration: 0.6,
      scrollTrigger: once(".projects .dots--center", "top 92%")
    }));

    // --- Контакт-карточка ---
    gsap.from(".contact__card", revealVars({
      y: 60,
      duration: 0.9,
      scrollTrigger: once(".contact", "top 78%")
    }));

    // --- Футер: колонки + нижняя строка ---
    gsap.from([".footer__logo", ".footer__col"], revealVars({
      y: 30,
      duration: 0.6,
      stagger: 0.08,
      scrollTrigger: once(".footer", "top 90%")
    }));
    gsap.from(".footer__bottom", revealVars({
      y: 20,
      duration: 0.6,
      scrollTrigger: once(".footer", "top 85%")
    }));
  }

  /* ---------------- Параллаксы (только desktop, scrub) ---------------- */

  function parallax() {
    // Клавиши-декор контакт-карточки: двигаем обёртки (inset:0), чтобы не
    // трогать matrix()-трансформ самих картинок.
    gsap.fromTo(".contact__decor-wrap--1", { y: -26 }, {
      y: 26,
      ease: "none",
      scrollTrigger: {
        trigger: ".contact__card",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
    gsap.fromTo(".contact__decor-wrap--2", { y: 20 }, {
      y: -20,
      ease: "none",
      scrollTrigger: {
        trigger: ".contact__card",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });

  }

  // Лента-небоскрёбы: параллакс слоя с фото transform-ом (полосы
  // .skyline::before лежат поверх и остаются на месте). Работает и на
  // мобильных — эффект «держится за скролл» на всех устройствах.
  function skylineParallax(desktop) {
    // % от слоя высотой 400% ленты: ±18% ≈ ±215px хода на десктопе
    var range = desktop ? 18 : 22;
    gsap.fromTo(".skyline__img", { yPercent: -range }, {
      yPercent: range,
      ease: "none",
      scrollTrigger: {
        trigger: ".skyline",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  }
})();
