/* Entrada progressiva do conteúdo durante a rolagem, compartilhada pelas duas páginas. */
(function () {
  var motionPreference = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window) || (motionPreference && motionPreference.matches)) return;

  var groups = document.querySelectorAll("main > header.tm-hero, main > section.tm-hero-home, main > section:not(.tm-hero-home), main > .tm-value-strip");
  var targets = [];

  groups.forEach(function (group) {
    var container = group.querySelector(":scope > .container");
    if (!container) return;

    var groupTargets = [];
    Array.prototype.forEach.call(container.children, function (child) {
      if (child.matches(".row")) {
        Array.prototype.forEach.call(child.children, function (column) {
          groupTargets.push(column);
        });
      } else if (child.matches(".accordion")) {
        child.querySelectorAll(":scope > .accordion-item").forEach(function (item) {
          groupTargets.push(item);
        });
      } else if (child.matches(".tm-feature-list")) {
        child.querySelectorAll(":scope > .tm-feature").forEach(function (feature) {
          groupTargets.push(feature);
        });
      } else if (!child.matches("script, style, .visually-hidden")) {
        groupTargets.push(child);
      }
    });

    groupTargets.forEach(function (target, index) {
      var isColumn = target.classList.contains("col") || Array.prototype.some.call(target.classList, function (name) { return /^col(?:-|$)/.test(name); });
      var hasVisualCard = isColumn && target.querySelector(".tm-demo-frame, .tm-card, .card, .tm-phone, svg, figure");
      var effect = hasVisualCard ? "zoom" : (isColumn ? (index % 2 === 0 ? "left" : "right") : "up");
      target.classList.add("scroll-reveal-item", "scroll-reveal-from-" + effect);
      target.style.setProperty("--scroll-reveal-delay", Math.min(index * 32, 128) + "ms");
      targets.push(target);
    });
  });

  if (!targets.length) return;
  document.documentElement.classList.add("scroll-reveal-enabled");

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("scroll-reveal-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

  targets.forEach(function (target) { observer.observe(target); });

  /* Zoom e escurecimento de rolagem recuperados, sem dependências externas. */
  var heroImage = document.querySelector(".tm-hero-banner img, .math-hero-art img");
  var hero = heroImage && heroImage.closest(".tm-hero-home, .tm-hero, header");
  if (heroImage && hero) {
    var ticking = false;
    function updateHeroScroll() {
      ticking = false;
      var rect = hero.getBoundingClientRect();
      var distance = Math.max(1, hero.offsetHeight * 1.5);
      var progress = Math.max(0, Math.min(1, -rect.top / distance));
      hero.style.setProperty("--hero-scroll-progress", progress.toFixed(3));
      hero.style.setProperty("--hero-scroll-scale", (1 + progress * 0.12).toFixed(3));
      hero.style.setProperty("--hero-scroll-darkness", (progress * 0.12).toFixed(3));
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(updateHeroScroll); ticking = true; }
    }, { passive:true });
    updateHeroScroll();
  }
})();
