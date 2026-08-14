# City Adv Redesign

**Live demo / Демо:** https://kaemf.github.io/CityAdvRedesign/

Лендінг маркетингової агенції **Citi Advertising** — реалізація тестового дизайн-завдання.
A marketing agency landing page — implementation of a design test task.

---

## 🇺🇦 Українською

### Про проєкт

Цей сайт — верстка тестового завдання від City Adv, виконаного для дизайнера **Alex**. Макет (Figma) відтворено **піксель-у-піксель**: усі розміри, кольори, шрифти, міжрядкові інтервали, посимвольні акценти (сині крапки в заголовках, сірі слова) і навіть трансформації фото (дзеркалення та кроп hero-зображення) витягнуто безпосередньо з бінарного `.fig`-файлу, а не «на око». Реалізовано за один вечір.

### Що всередині

- **Чистий стек без збірки**: HTML + CSS + vanilla JS. Жодних фреймворків і залежностей з CDN — GSAP лежить локально, сайт повністю працює офлайн.
- **Масштабування як у Figma**: корінь `html { font-size: max(10px, 0.83333vw) }`, всі розміри в `rem` — на будь-якій ширині екрана сайт виглядає як макет, пропорційно змасштабований. Hero додатково підганяє композицію під висоту вікна через CSS `zoom` (кадр 1920×1192 завжди вміщується цілком).
- **Анімації (GSAP + ScrollTrigger)**:
  - інтро hero: каскадний підйом рядків заголовка та «MARKETING AGENCY» з-під масок;
  - повільний кен-бернс фонового фото (майже лінійна крива, окремі налаштування для мобільних);
  - скрол-ревіли всіх секцій, каунт-ап цифр 70+ / 400+ / 14;
  - паралакси: декор-клавіші контактної секції та стрічка хмарочосів із «жирним» ходом (~430px), жорстко прив'язаним до скролу;
  - `prefers-reduced-motion` вимикає все.
- **Інтерактив**:
  - карусель картки в hero (десктоп — фейд із фіксованою висотою; мобільний — свайп-трек зі scroll-snap, край наступної картки визирає справа);
  - послуги-акордеон із фіксованою висотою рядків (перемикання не зсуває сторінку);
  - проєкти: на десктопі hover-розкриття через анімацію `grid-template-columns`, на мобільному картка розкривається автоматично — та, якої зараз найбільше на екрані (IntersectionObserver);
  - форма з валідацією, бургер-меню з Escape і блокуванням скролу.
- **Оптимізація**: зображення стиснуті з ~31 МБ до ~3 МБ (оригінали в `assets/_originals/`), `loading="lazy"`, preload шрифту та hero-фото, локальні шрифти Oddval / Anonymous Pro.
- **Доступність**: клавіатурна навігація (акордеон, картки), `focus-visible`, aria-атрибути, `role="status"` у форми, контрастні плейсхолдери.

### Запуск локально

Це статичний сайт — достатньо будь-якого статик-сервера:

```bash
python -m http.server 8734
```

і відкрити `http://localhost:8734`. Або просто відкрити `index.html` у браузері.

### Підтримка браузерів

Chrome / Edge 117+, Firefox 126+, Safari 17.5+ (hero використовує CSS `zoom` та ділення довжин у `calc()`; в старіших браузерах сайт залишається повністю робочим, лише без підгонки hero під висоту вікна).

### Структура

```
index.html          — розмітка (одна сторінка)
css/style.css       — всі стилі (rem-система, брейкпоінти 1200/900/600)
js/main.js          — інтерактив: каруселі, акордеон, проєкти, меню, форма
js/animations.js    — GSAP: інтро, ревіли, паралакси, каунт-ап
js/vendor/          — gsap.min.js, ScrollTrigger.min.js (локально)
assets/             — зображення, шрифти, favicon (_originals/ — нестиснуті)
```

---

## 🇬🇧 In English

### About

This site is a **pixel-perfect** implementation of a design test task from City Adv, built for designer **Alex**. Every dimension, color, font, line-height, per-character accent (blue dots in headings, gray emphasis words) and even the photo transforms (mirroring and crop of the hero image) were extracted directly from the binary `.fig` file rather than eyeballed. Built in a single evening.

### Highlights

- **Zero-build vanilla stack**: HTML + CSS + JS, no frameworks, no CDN dependencies — GSAP is vendored locally, the site is fully offline-capable.
- **Figma-like scaling**: root `html { font-size: max(10px, 0.83333vw) }` with everything in `rem` — at any viewport width the page renders as the proportionally zoomed design frame. The hero additionally fits its 1920×1192 composition into the viewport height via CSS `zoom`.
- **Motion (GSAP + ScrollTrigger)**: hero intro with masked line reveals, slow Ken Burns background drift (separate mobile tuning), scroll reveals for every section, number count-ups, and scroll-scrubbed parallax for the contact-section props and the skyscraper ribbon (~430px of travel). Fully disabled under `prefers-reduced-motion`.
- **Interactions**: hero card carousel (desktop fade with height locking; mobile swipe track with scroll-snap and a peeking next card), fixed-height services accordion (switching never shifts the page), project cards that expand on hover via animated `grid-template-columns` on desktop and auto-expand by viewport visibility (IntersectionObserver) on mobile, validated contact form, accessible burger menu.
- **Performance**: images compressed from ~31 MB to ~3 MB (originals kept in `assets/_originals/`), lazy loading, font/hero preload, local fonts.
- **Accessibility**: keyboard operability, `focus-visible` styles, aria attributes, status announcements, contrast-checked placeholders.

### Run locally

Any static server works:

```bash
python -m http.server 8734
```

then open `http://localhost:8734` — or just open `index.html` directly.

### Browser support

Chrome / Edge 117+, Firefox 126+, Safari 17.5+ (the hero relies on CSS `zoom` and length division in `calc()`; older browsers degrade gracefully without the hero height fitting).

---

## Credits / Подяки

- Fonts: [Oddval SemiBold](https://www.dafont.com/oddval.font), [Anonymous Pro](https://fonts.google.com/specimen/Anonymous+Pro) (SIL OFL)
- Photos: [Unsplash](https://unsplash.com) (Unsplash License)
- Animation: [GSAP](https://gsap.com) + ScrollTrigger

## License / Ліцензія

Non-commercial, MIT-derived — see [LICENSE.md](LICENSE.md).
Некомерційна, на основі MIT — див. [LICENSE.md](LICENSE.md).

© 2026 kaemf & Alex (alexandervolkivsky@gmail.com). Створено як реалізація тестового завдання; жодні права на бренд-елементи не передаються замовникові тестового завдання. Комерційне використання заборонено.
