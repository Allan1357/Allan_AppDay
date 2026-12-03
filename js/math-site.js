/* Tema próprio, tooltips e navegação da página de Matemática Discreta. */
(function () {
  var root = document.documentElement;
  var button = document.getElementById("themeBtn");
  var key = "matematica-discreta-theme";
  var theme = "light";
  try { if (localStorage.getItem(key) === "dark") theme = "dark"; } catch (e) { /* claro é o padrão */ }
  function applyTheme(next) {
    theme = next;
    root.setAttribute("data-bs-theme", theme);
    if (button) {
      button.setAttribute("aria-pressed", String(theme === "dark"));
      button.setAttribute("aria-label", theme === "dark" ? "Usar tema claro" : "Usar tema escuro");
      button.innerHTML = '<i class="bi ' + (theme === "dark" ? "bi-sun" : "bi-moon-stars") + '" aria-hidden="true"></i>';
    }
    try { localStorage.setItem(key, theme); } catch (e) { /* persiste apenas quando disponível */ }
  }
  applyTheme(theme);
  if (button) button.addEventListener("click", function () { applyTheme(theme === "dark" ? "light" : "dark"); });

  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) { bootstrap.Tooltip.getOrCreateInstance(el); });
  document.querySelectorAll('[data-bs-toggle="popover"]').forEach(function (el) { bootstrap.Popover.getOrCreateInstance(el, { trigger: "focus" }); });
  var menu = document.getElementById("menuLateral");
  if (menu) menu.addEventListener("click", function (event) {
    if (!event.target.closest("a.nav-link, a.dropdown-item")) return;
    var panel = bootstrap.Offcanvas.getInstance(menu);
    if (panel && menu.classList.contains("show")) panel.hide();
  });
})();
