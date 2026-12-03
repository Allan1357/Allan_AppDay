/* Preferência de tema do TradeMind, tooltips e navegação móvel. */
(function () {
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
    bootstrap.Tooltip.getOrCreateInstance(el);
  });
  document.querySelectorAll('[data-bs-toggle="popover"]').forEach(function (el) {
    bootstrap.Popover.getOrCreateInstance(el, { trigger: "focus" });
  });

  var root = document.documentElement;
  var button = document.getElementById("themeBtn");
  var key = "tm-theme";
  function save(theme) { try { localStorage.setItem(key, theme); } catch (e) { /* continua sem persistência */ } }
  function updateTheme(theme) {
    root.setAttribute("data-bs-theme", theme);
    if (!button) return;
    button.setAttribute("aria-pressed", String(theme === "dark"));
    button.setAttribute("aria-label", theme === "dark" ? "Usar tema claro" : "Usar tema escuro");
    button.innerHTML = '<i class="bi ' + (theme === "dark" ? "bi-sun" : "bi-moon-stars") + '" aria-hidden="true"></i>';
  }
  var theme = "light";
  try { if (localStorage.getItem(key) === "dark") theme = "dark"; } catch (e) { /* tema claro é o padrão */ }
  updateTheme(theme);
  if (button) button.addEventListener("click", function () {
    theme = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    updateTheme(theme);
    save(theme);
  });

  var menu = document.getElementById("menuLateral");
  if (menu) menu.addEventListener("click", function (event) {
    var link = event.target.closest("a.nav-link:not(.dropdown-toggle), a.dropdown-item");
    if (!link) return;
    var instance = bootstrap.Offcanvas.getInstance(menu);
    if (instance && menu.classList.contains("show")) instance.hide();
  });
})();
