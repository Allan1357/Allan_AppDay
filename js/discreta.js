/* Funções de matemática discreta usadas na página de simuladores.
   Não mexem na página, então podem ser testadas fora do navegador (Node). */
(function (root) {
  /* Combinações: de quantas formas escolher k itens entre n. */
  function comb(n, k) {
    var r = 1;
    for (var i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }

  /* Chance de exatamente k ganhos em n operações, com taxa de acerto p (de 0 a 1). */
  function exact(n, k, p) {
    return comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
  }

  /* Resultados de n operações com a mesma chance de acerto e o mesmo alvo.
     winPct: taxa de acerto em %. target: alvo como múltiplo do risco (R).
     Cada perda custa 1R e cada ganho rende target R. */
  function stats(winPct, target, n) {
    var p = winPct / 100;
    var q = 1 - p;
    var dist = [];
    var positive = 0;
    for (var k = 0; k <= n; k++) {
      var prob = exact(n, k, p);
      var net = k * target - (n - k);
      var isPositive = net > 1e-9;
      if (isPositive) positive += prob;
      dist.push({ k: k, prob: prob, net: net, positive: isPositive });
    }
    return {
      expectancy: p * target - q,
      breakeven: 1 / (1 + target),
      positiveChance: positive,
      sequences: Math.pow(2, n),
      dist: dist
    };
  }

  /* Recorrência do capital: c(k) = c(k-1) * (1 - r). Depois de k perdas seguidas de r%,
     sobra (1 - r)^k do capital. */
  function capitalAfter(riskPct, k) {
    return Math.pow(1 - riskPct / 100, k);
  }

  /* Sequência de k perdas seguidas: chance (1 - p)^k e queda do capital 1 - (1 - r)^k. */
  function lossRow(k, winPct, riskPct) {
    var q = 1 - winPct / 100;
    return { k: k, prob: Math.pow(q, k), drawdown: 1 - capitalAfter(riskPct, k) };
  }

  /* Regra de entrada: A E (B OU C). */
  function rule(a, b, c) {
    return a && (b || c);
  }

  /* Princípio da inclusão e exclusão para dois conjuntos: |A ∪ B| = |A| + |B| − |A ∩ B|. */
  function unionCount(a, b, both) {
    return a + b - both;
  }

  /* Filtra itens por flags. items: [{flags: {A:bool, B:bool, C:bool}}].
     selected: lista de chaves marcadas. mode: "and" (interseção) ou "or" (união).
     Sem nenhum filtro marcado, todos passam. */
  function filterItems(items, selected, mode) {
    return items.map(function (it) {
      if (!selected.length) return true;
      return mode === "or"
        ? selected.some(function (k) { return it.flags[k]; })
        : selected.every(function (k) { return it.flags[k]; });
    });
  }

  /* Grafo por limiar: liga dois ativos quando a correlação é pelo menos t.
     edges: [{a, b, c}]. Devolve as arestas mantidas e o grau de cada nó. */
  function graphAt(nodes, edges, t) {
    var degree = {};
    nodes.forEach(function (n) { degree[n] = 0; });
    var kept = edges.map(function (e) {
      var on = e.c >= t - 1e-9;
      if (on) { degree[e.a]++; degree[e.b]++; }
      return on;
    });
    return { kept: kept, degree: degree };
  }

  root.Discreta = {
    comb: comb, exact: exact, stats: stats, capitalAfter: capitalAfter, lossRow: lossRow,
    rule: rule, unionCount: unionCount, filterItems: filterItems, graphAt: graphAt
  };
})(typeof window !== "undefined" ? window : globalThis);
