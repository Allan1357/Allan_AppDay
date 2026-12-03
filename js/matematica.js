/* Página de matemática discreta: simulador, recorrências, tabela-verdade, conjuntos, grafo e exercícios. */
(function () {
  var D = window.Discreta;
  var $ = function (id) { return document.getElementById(id); };

  var pct1 = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 });
  var pct2 = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 2 });
  var dec2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var signed = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3, signDisplay: "always" });
  var whole = new Intl.NumberFormat("pt-BR");
  var riskFmt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

  function small(x) { return x > 0 && x < 0.0001 ? "menos de 0,01%" : pct2.format(x); }

  /* ============ SIMULADOR ============ */
  function run() {
    var p = parseFloat($("win").value);
    var target = parseFloat($("target").value);
    var n = parseFloat($("n").value);
    var risk = parseFloat($("risk").value);

    var validity = { win: Number.isFinite(p) && p >= 0 && p <= 100, target: Number.isFinite(target) && target > 0, n: Number.isInteger(n) && n >= 2 && n <= 20, risk: Number.isFinite(risk) && risk >= 0.25 && risk <= 5 };
    Object.keys(validity).forEach(function (id) { $(id).classList.toggle("is-invalid", !validity[id]); $(id).setAttribute("aria-invalid", String(!validity[id])); });
    if (Object.keys(validity).some(function (id) { return !validity[id]; })) return;

    var s = D.stats(p, target, n);
    $("expect").textContent = signed.format(s.expectancy) + " u";
    $("expect").className = s.expectancy >= 0 ? "pos" : "neg";
    $("breakeven").textContent = pct1.format(s.breakeven);
    $("positive").textContent = pct1.format(s.positiveChance);
    $("seqs").textContent = whole.format(s.sequences);

    /* Distribuição em texto: chance e interpretação para cada quantidade de sucessos. */
    var box = $("dist");
    box.innerHTML = "";
    s.dist.forEach(function (d) {
      var row = document.createElement("div");
      row.className = "tm-dist-row";
      row.setAttribute("role", "listitem");
      row.innerHTML =
        '<span class="lab">' + d.k + (d.k === 1 ? " sucesso" : " sucessos") + "</span>" +
        '<span class="status ' + (d.positive ? "pos" : "neg") + '">' + (d.positive ? "Positivo" : "Nulo ou negativo") + "</span>" +
        '<strong class="val">' + small(d.prob) + "</strong>";
      box.appendChild(row);
    });

    /* probabilidade de insucessos e recorrência de uma quantidade separada */
    var body = $("losses");
    body.innerHTML = "";
    for (var k = 1; k <= 10; k++) {
      var r = D.lossRow(k, p, risk);
      var recover = 1 / D.capitalAfter(risk, k) - 1;
      var card = document.createElement("article");
      card.className = "tm-loss-card";
      card.setAttribute("role", "listitem");
      card.innerHTML = '<h4>Etapa ' + k + '</h4><p>Chance de ' + k + (k === 1 ? ' insucesso' : ' insucessos') + ': <strong>' + small(r.prob) + '</strong></p><p>Redução acumulada: <strong>' + pct2.format(r.drawdown) + '</strong></p><p>Alta necessária para recuperar: <strong>' + pct2.format(recover) + '</strong></p>';
      body.appendChild(card);
    }
  }
  ["win", "target", "n", "risk"].forEach(function (id) { $(id).addEventListener("input", run); });
  run();

  /* ============ TABELA-VERDADE: A E (B OU C) ============ */
  var VF = function (b) { return b ? "VERDADEIRO" : "FALSO"; };
  var truthGrid = $("truth");
  var checks = ["ca", "cb", "cc"].map($);
  var rows = [];
  for (var i = 0; i < 8; i++) {
    var a = !!(i & 4), b = !!(i & 2), c = !!(i & 1);
    var res = D.rule(a, b, c);
    var card = document.createElement("article");
    card.className = "tm-truth-card";
    card.setAttribute("role", "listitem");
    card.innerHTML = '<h4>Combinação ' + (i + 1) + '</h4><p>A ' + VF(a).toLowerCase() + ', B ' + VF(b).toLowerCase() + ' e C ' + VF(c).toLowerCase() + '.</p><p class="tm-truth-result ' + (res ? "yes" : "no") + '">Expressão ' + VF(res).toLowerCase() + '.</p>';
    truthGrid.appendChild(card);
    rows.push({ card: card, a: a, b: b, c: c });
  }
  function logic() {
    var a = checks[0].checked, b = checks[1].checked, c = checks[2].checked;
    var res = D.rule(a, b, c);
    var v = $("verdict");
    v.textContent = res ? "VERDADEIRO" : "FALSO";
    v.className = "badge fs-6 " + (res ? "text-bg-success" : "text-bg-danger");
    rows.forEach(function (r) { r.card.classList.toggle("now", r.a === a && r.b === b && r.c === c); });
  }
  checks.forEach(function (el) { el.addEventListener("change", logic); });
  logic();

  /* ============ CONJUNTOS ============ */
  /* Doze elementos hipotéticos, com três propriedades. */
  var ASSETS = [
    [1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0], [0, 1, 1], [0, 1, 0],
    [0, 0, 1], [1, 1, 1], [1, 1, 0], [0, 0, 0], [1, 0, 1], [0, 1, 0]
  ].map(function (f, i) {
    return { name: "Elemento" + String(i + 1).padStart(2, "0"), flags: { A: !!f[0], B: !!f[1], C: !!f[2] } };
  });
  var setGrid = $("setItems");
  var setRows = ASSETS.map(function (it) {
    var card = document.createElement("article");
    card.className = "tm-set-card";
    card.setAttribute("role", "listitem");
    card.innerHTML = '<h4>' + it.name + '</h4><p>Propriedade A: ' + (it.flags.A ? 'sim' : 'não') + ' · B: ' + (it.flags.B ? 'sim' : 'não') + ' · C: ' + (it.flags.C ? 'sim' : 'não') + '</p><p class="tm-set-result"></p>';
    setGrid.appendChild(card);
    return card;
  });
  var size = function (k) { return ASSETS.filter(function (x) { return x.flags[k]; }).length; };

  function sets() {
    var selected = ["A", "B", "C"].filter(function (k) { return $("f" + k).checked; });
    var mode = $("mOr").checked ? "or" : "and";
    var pass = D.filterItems(ASSETS, selected, mode);
    var count = pass.filter(Boolean).length;
    var sym = mode === "or" ? " ∪ " : " ∩ ";

    setRows.forEach(function (card, i) {
      card.classList.toggle("pass", pass[i]);
      card.classList.toggle("fail", !pass[i]);
      card.querySelector(".tm-set-result").textContent = pass[i] ? "Pertence ao resultado." : "Não pertence ao resultado.";
    });

    var formula = "Marque um conjunto";
    var note = "Sem conjuntos selecionados, todos os elementos pertencem ao resultado.";
    if (selected.length) {
      formula = "|" + selected.join(sym) + "| = " + count;
      note = selected.length === 1
        ? "Só o conjunto " + selected[0] + ": " + count + " elementos."
        : mode === "and"
          ? "O resultado contém elementos com todas as propriedades selecionadas. Cada conjunto adicional pode reduzir o resultado."
          : "O resultado contém elementos com ao menos uma das propriedades selecionadas. Cada conjunto adicional pode ampliar o resultado.";
      if (selected.length === 2 && mode === "or") {
        var both = ASSETS.filter(function (x) { return x.flags[selected[0]] && x.flags[selected[1]]; }).length;
        formula = "|" + selected[0] + " ∪ " + selected[1] + "| = " + size(selected[0]) + " + " + size(selected[1]) + " − " + both + " = " + D.unionCount(size(selected[0]), size(selected[1]), both);
      }
    }
    $("setFormula").textContent = formula;
    $("setCount").innerHTML = count + "<small>de " + ASSETS.length + " elementos</small>";
    $("setShare").textContent = pct1.format(count / ASSETS.length);
    $("setNote").textContent = note;
  }
  ["fA", "fB", "fC", "mAnd", "mOr"].forEach(function (id) { $(id).addEventListener("change", sets); });
  sets();

  /* ============ EXERCÍCIOS: abrir e fechar todos ============ */
  function toggleAll(open) {
    document.querySelectorAll("#accEx .accordion-collapse").forEach(function (el) {
      var inst = bootstrap.Collapse.getOrCreateInstance(el, { toggle: false });
      if (open) inst.show(); else inst.hide();
    });
  }
  $("openAll").addEventListener("click", function () { toggleAll(true); });
  $("closeAll").addEventListener("click", function () { toggleAll(false); });
  /* sem data-bs-parent, cada item abre sem fechar os outros */
})();
