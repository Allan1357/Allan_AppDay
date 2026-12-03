/* Assistente educativo TradeMind: envia somente os dados informados pela pessoa. */
(function () {
  "use strict";
  var form = document.getElementById("tradeAssistantForm");
  if (!form) return;
  var submit = document.getElementById("assistantSubmit");
  var status = document.getElementById("assistantStatus");
  var answer = document.getElementById("assistantAnswer");
  var answerText = document.getElementById("assistantAnswerText");
  var busy = false;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    var scenario = document.getElementById("assistantScenario").value.trim();
    if (!scenario) {
      status.textContent = "Descreva sua hipótese para começar.";
      return;
    }
    var data = {
      asset: document.getElementById("assistantAsset").value.trim(),
      timeframe: document.getElementById("assistantTimeframe").value,
      entry: document.getElementById("assistantEntry").value.trim(),
      stop: document.getElementById("assistantStop").value.trim(),
      target: document.getElementById("assistantTarget").value.trim(),
      scenario: scenario,
      question: document.getElementById("assistantQuestion").value.trim()
    };
    busy = true;
    submit.disabled = true;
    submit.textContent = "Analisando…";
    status.textContent = "Organizando a leitura do cenário. Isso pode levar alguns segundos.";
    answer.classList.add("d-none");
    answerText.textContent = "";
    try {
      var response = await fetch("/api/trade-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      });
      var result = await response.json().catch(function () { return {}; });
      if (!response.ok) throw new Error(result.message || "Não foi possível concluir a análise agora.");
      answerText.textContent = result.answer || "A IA não retornou uma leitura desta vez. Tente novamente.";
      answer.classList.remove("d-none");
      status.textContent = "Análise gerada a partir dos dados que você informou. Confira cada premissa antes de tomar decisões.";
    } catch (error) {
      status.textContent = error.message || "Falha de conexão. Tente novamente em instantes.";
    } finally {
      busy = false;
      submit.disabled = false;
      submit.textContent = "Analisar cenário";
    }
  });

  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      answer.classList.add("d-none");
      answerText.textContent = "";
      status.textContent = "";
    }, 0);
  });
})();
