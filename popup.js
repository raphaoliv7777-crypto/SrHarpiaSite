// precisa de: grid e iniciarBotoes() do main.js, e do dashboard-padrao.json

const popup = document.getElementById("popup");

document.getElementById("abrir").addEventListener("click", () => {
  popup.showModal();
});

document.getElementById("cancelar").addEventListener("click", () => {
  popup.close();
});

function adicionarWidgetEscolhido(dados, escolhido) {
  const modelo = dados.find((widget) => widget.id === escolhido);
  if (!modelo) return;

  const novo = structuredClone(modelo);
  novo.id = novo.id + "-" + Date.now();
  novo.x = 0;
  novo.y = grid.getRow();

  const widget = grid.addWidget(novo);
  iniciarBotoes(widget);
  widget.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("confirmar").addEventListener("click", () => {
  const selecionado = document.querySelector('input[name="tipo"]:checked');
  if (!selecionado) return;

  const escolhido = selecionado.value;

  fetch("dashboard-padrao.json")
    .then((resposta) => {
      if (!resposta.ok) throw new Error("HTTP " + resposta.status);
      return resposta.json();
    })
    .then((dados) => adicionarWidgetEscolhido(dados, escolhido))
    .catch(() => adicionarWidgetEscolhido(DASHBOARD_FALLBACK, escolhido));

  popup.close();
});
