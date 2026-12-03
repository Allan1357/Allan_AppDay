/* Página inicial: telas do celular, plano do usuário e modal de perfil. */
(function () {
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- botão "Pedir dica" abre a aba Dicas do celular ---------- */
  document.querySelectorAll("[data-phone-go]").forEach(function (b) {
    b.addEventListener("click", function () {
      var tab = $(b.getAttribute("data-phone-go"));
      if (tab) bootstrap.Tab.getOrCreateInstance(tab).show();
    });
  });

  var follow = $("followBtn");
  if (follow) {
    follow.addEventListener("click", function () {
      var on = follow.getAttribute("aria-pressed") !== "true";
      follow.setAttribute("aria-pressed", String(on));
      follow.textContent = on ? "Seguindo" : "Seguir";
      follow.classList.toggle("btn-primary", !on);
      follow.classList.toggle("btn-success", on);
    });
  }

  /* ---------- meu plano ---------- */
  var plan = [];
  try { plan = JSON.parse(localStorage.getItem("tm-plan") || "[]"); if (!Array.isArray(plan)) plan = []; } catch (e) { plan = []; }
  var listEl = $("planList"), emptyEl = $("planEmpty"), countEl = $("planCount"), clearBtn = $("planClear");
  var toastEl = $("toastPlano"), toastText = $("toastText");

  function savePlan() { try { localStorage.setItem("tm-plan", JSON.stringify(plan)); } catch (e) { /* ignora */ } }
  function toast(msg, kind) {
    toastText.textContent = msg;
    toastEl.className = "toast align-items-center border-0 text-bg-" + (kind || "success");
    bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 }).show();
  }
  function renderPlan() {
    listEl.innerHTML = "";
    plan.forEach(function (name, i) {
      var li = document.createElement("li");
      li.className = "list-group-item d-flex justify-content-between align-items-center gap-2";
      var span = document.createElement("span");
      span.textContent = name;
      var rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn-outline-danger btn-sm";
      rm.setAttribute("aria-label", "Remover " + name);
      rm.innerHTML = '<i class="bi bi-trash" aria-hidden="true"></i>';
      rm.addEventListener("click", function () { plan.splice(i, 1); savePlan(); renderPlan(); });
      li.appendChild(span);
      li.appendChild(rm);
      listEl.appendChild(li);
    });
    countEl.firstChild.nodeValue = String(plan.length);
    emptyEl.classList.toggle("d-none", plan.length > 0);
    clearBtn.classList.toggle("d-none", plan.length === 0);
    document.querySelectorAll(".js-copy").forEach(function (b) {
      var has = plan.indexOf(b.getAttribute("data-tech")) !== -1;
      b.innerHTML = has ? '<i class="bi bi-check2" aria-hidden="true"></i> Está no seu plano' : '<i class="bi bi-clipboard-plus" aria-hidden="true"></i> Copiar para meu plano';
      b.classList.toggle("btn-success", has);
      b.classList.toggle("btn-primary", !has);
    });
  }
  document.querySelectorAll(".js-copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var name = b.getAttribute("data-tech");
      if (plan.indexOf(name) === -1) {
        plan.push(name);
        toast("“" + name + "” foi copiada para o seu plano.");
      } else {
        toast("“" + name + "” já está no seu plano.", "secondary");
      }
      savePlan();
      renderPlan();
    });
  });
  clearBtn.addEventListener("click", function () { plan = []; savePlan(); renderPlan(); toast("Plano limpo.", "secondary"); });
  renderPlan();

  /* ---------- modal de perfil ---------- */
  var modalPerfil = $("modalPerfil");
  modalPerfil.addEventListener("show.bs.modal", function (e) {
    var b = e.relatedTarget;
    if (!b) return;
    $("modalPerfilLabel").textContent = b.getAttribute("data-perfil") || "Perfil";
    $("perfilTexto").textContent = b.getAttribute("data-estilo") || "";
  });

})();
