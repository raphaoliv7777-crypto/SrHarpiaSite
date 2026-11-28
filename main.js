let grid = GridStack.init({
  cellHeight: 100,
  margin: 8,
  columnOpts: {
    breakpoints: [
      { w: 550, c: 1 },
      { w: 750, c: 2 },
    ],
  },
});

let editBnt = document.getElementById("edit-btn");
let caixaOptions = [];

let editBntActived = false;
if (editBnt) {
  editBnt.addEventListener("click", podeEditar);
}

let restartBnt = document.getElementById("restart-btn");
if (restartBnt) {
  restartBnt.addEventListener("click", restartDashboard);
}

let inputPesquisa = document.getElementById("pesquisa");
if (inputPesquisa) {
  inputPesquisa.addEventListener("input", function () {
    let valor = inputPesquisa.value.toLowerCase();
    let cards = document.querySelectorAll(".grid-stack-item");

    cards.forEach(function (card) {
      if (card.textContent.toLowerCase().includes(valor)) {
        card.style.opacity = "1";
        card.style.filter = "none";
      } else {
        card.style.opacity = "0.4";
        card.style.filter = "brightness(40%)";
      }
    });

    let linhas = document.querySelectorAll("#metas-tbody tr");
    linhas.forEach(function (linha) {
      if (linha.textContent.toLowerCase().includes(valor)) {
        linha.style.opacity = "1";
        linha.style.filter = "none";
      } else {
        linha.style.opacity = "0.4";
        linha.style.filter = "brightness(40%)";
      }
    });
  });
}

const DASHBOARD_FALLBACK = [
  {
    x: 0,
    y: 0,
    w: 3,
    h: 2,
    type: "stat-card",
    config: { title: "Requisições / min", dataSource: { value: 12480 } },
  },
  {
    x: 3,
    y: 0,
    w: 3,
    h: 2,
    type: "stat-card",
    config: { title: "Latência Média (ms)", dataSource: { value: 142 } },
  },
  {
    x: 6,
    y: 0,
    w: 3,
    h: 2,
    type: "stat-card",
    config: { title: "Erros (5xx)", dataSource: { value: 23 } },
  },
  {
    x: 9,
    y: 0,
    w: 3,
    h: 2,
    type: "stat-card",
    config: { title: "Serviços Ativos", dataSource: { value: 14 } },
  },
  {
    x: 0,
    y: 2,
    w: 8,
    h: 4,
    type: "line-chart",
    config: {
      title: "Latência por Horário",
      subtitle: "Últimas 6 horas (ms)",
      dataSource: {
        labels: ["12h", "13h", "14h", "15h", "16h", "17h"],
        series: [
          { label: "P95", data: [180, 210, 195, 240, 205, 190] },
          { label: "Média", data: [120, 135, 128, 155, 140, 130] },
        ],
      },
      options: {
        seriesStyle: [
          { color: "#d7ff00", fill: true },
          { color: "#4ea8de", fill: false, dashed: true },
        ],
      },
    },
  },
  {
    x: 8,
    y: 2,
    w: 4,
    h: 4,
    type: "doughnut-chart",
    config: {
      title: "Status HTTP",
      subtitle: "Distribuição de respostas",
      dataSource: {
        labels: ["2xx", "4xx", "5xx"],
        series: [{ label: "Respostas", data: [88, 9, 3] }],
      },
      options: {
        seriesStyle: [{ color: ["#d7ff00", "#f59e0b", "#ef4444"] }],
      },
    },
  },
  {
    x: 0,
    y: 6,
    w: 12,
    h: 4,
    type: "bar-chart",
    config: {
      title: "Requisições por Serviço",
      subtitle: "Volume total na última hora",
      dataSource: {
        labels: ["Auth API", "Payments", "Orders", "Users", "Notifications"],
        series: [
          { label: "Requisições", data: [4200, 3100, 5400, 2800, 1950] },
        ],
      },
      options: {
        borderRadius: 4,
        seriesStyle: [{ color: "#d7ff00" }],
      },
    },
  },
];

function montarGrid(dados) {
  document
    .querySelectorAll("canvas")
    .forEach((canvas) => Chart.getChart(canvas)?.destroy());
  graficosRegistrados.length = 0;
  grid.removeAll();
  grid.load(dados);
  iniciarBotoes();
  if (typeof renderizarMetas === "function") renderizarMetas();
}

carregarDashboard();

function carregarDashboard() {
  fetch("dashboard-padrao.json")
    .then((resposta) => {
      if (!resposta.ok) throw new Error("HTTP " + resposta.status);
      return resposta.json();
    })
    .then((dados) => montarGrid(dados))
    .catch(() => montarGrid(DASHBOARD_FALLBACK));
}

function restartDashboard() {
  editBntActived = false;
  if (editBnt) editBnt.classList.remove("active");
  if (inputPesquisa) inputPesquisa.value = "";
  carregarDashboard();
}

function iniciarBotoes() {
  caixaOptions = document.querySelectorAll(".options");
  caixaOptions.forEach((caixa) => (caixa.style.display = "none"));

  let buttonDelete = document.querySelectorAll(".btn-delete");
  buttonDelete.forEach((botao) => {
    botao.addEventListener("click", deleteWidget);
  });

  let btnCor = document.querySelectorAll(".btn-cor");
  const cores = ["#1b2e30", "#1b2f20", "#2a1e33", "#212529"];

  btnCor.forEach(function (botao) {
    let indice = 0;
    botao.addEventListener("click", function () {
      const container = this.closest(".caixa, .card");
      if (!container) return;
      container.style.backgroundColor = cores[indice];
      indice = (indice + 1) % cores.length;
    });
  });
}

function podeEditar() {
  editBntActived = !editBntActived;
  if (editBnt) editBnt.classList.toggle("active", editBntActived);
  caixaOptions.forEach((caixa) => {
    caixa.style.display = editBntActived ? "flex" : "none";
  });
}

function deleteWidget(event) {
  let widget = event.currentTarget.closest(".grid-stack-item");
  if (widget) {
    grid.removeWidget(widget);
  }
}
