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
    id: "stat-servicos",
    x: 0,
    y: 0,
    w: 3,
    h: 2,
    type: "stat-card",
    config: {
      title: "Serviços saudáveis",
      suffix: "/ 14",
      sublabel: "em operação",
      trend: "↑ 9%",
      status: "ok",
      progress: 93,
      dataSource: { value: 13 },
    },
  },
  {
    id: "stat-alertas",
    x: 3,
    y: 0,
    w: 3,
    h: 2,
    type: "stat-card",
    config: {
      title: "Alertas ativos",
      suffix: "/ 14",
      sublabel: "sem tratativa",
      trend: "↑ 36%",
      status: "error",
      highlightValue: true,
      progress: 22,
      dataSource: { value: 3 },
    },
  },
  {
    id: "stat-latencia",
    x: 6,
    y: 0,
    w: 3,
    h: 2,
    type: "stat-card",
    config: {
      title: "Latência P95",
      suffix: "ms",
      trend: "↑ 28%",
      status: "warning",
      sparkline: [140, 152, 148, 165, 160, 195, 210, 188, 175, 190, 168, 184],
      dataSource: { value: 184 },
    },
  },
  {
    id: "stat-erros",
    x: 9,
    y: 0,
    w: 3,
    h: 2,
    type: "stat-card",
    config: {
      title: "Erros (5xx)",
      suffix: "%",
      trend: "↑ 2%",
      status: "error",
      sparkline: [0.1, 0.1, 0.1, 0.25, 0.25, 0.25, 0.35, 0.42, 0.42, 0.42],
      dataSource: { value: "0,42" },
    },
  },
  {
    id: "line-latencia",
    x: 0,
    y: 2,
    w: 8,
    h: 4,
    type: "line-chart",
    config: {
      title: "Latência da Aplicação (ms)",
      subtitle: "P99, P95 e P50 no api-gateway — últimas 24h",
      dataSource: {
        labels: [
          "00:00",
          "01:30",
          "03:00",
          "04:30",
          "06:00",
          "07:30",
          "09:00",
          "10:30",
          "12:00",
          "13:30",
          "15:00",
          "16:30",
          "18:00",
          "19:30",
          "21:00",
          "22:30",
        ],
        series: [
          {
            label: "P99",
            data: [
              290, 275, 260, 245, 255, 285, 340, 315, 330, 305, 360, 395, 420,
              385, 350, 325,
            ],
          },
          {
            label: "P95",
            data: [
              165, 155, 148, 140, 150, 168, 198, 182, 195, 178, 210, 228, 240,
              218, 196, 184,
            ],
          },
          {
            label: "P50",
            data: [
              64, 60, 58, 55, 60, 68, 78, 72, 76, 70, 82, 88, 92, 84, 76, 72,
            ],
          },
        ],
      },
      options: {
        seriesStyle: [
          { color: "#ef4444", fill: false, dashed: true },
          { color: "#f59e0b", fill: true },
          { color: "#22c55e", fill: false },
        ],
      },
    },
  },
  {
    id: "donut-http",
    x: 8,
    y: 2,
    w: 4,
    h: 4,
    type: "doughnut-chart",
    config: {
      title: "Status HTTP",
      subtitle: "Proporção de respostas no gateway",
      dataSource: {
        labels: ["2xx (OK)", "4xx (Cliente)", "5xx (Servidor)"],
        series: [{ label: "Respostas (%)", data: [96.8, 2.78, 0.42] }],
      },
      options: {
        cutout: "52%",
        centerValue: "96,8%",
        centerLabel: "Sucesso 2xx",
        seriesStyle: [{ color: ["#22c55e", "#f59e0b", "#ef4444"] }],
      },
    },
  },
  {
    id: "line-servidores",
    x: 0,
    y: 6,
    w: 6,
    h: 4,
    type: "line-chart",
    config: {
      title: "Saúde dos Servidores (%)",
      subtitle: "Uso médio de CPU e Memória RAM — últimas 24h",
      dataSource: {
        labels: [
          "00:00",
          "01:30",
          "03:00",
          "04:30",
          "06:00",
          "07:30",
          "09:00",
          "10:30",
          "12:00",
          "13:30",
          "15:00",
          "16:30",
          "18:00",
          "19:30",
          "21:00",
          "22:30",
        ],
        series: [
          {
            label: "CPU (%)",
            data: [
              38, 35, 32, 30, 34, 42, 54, 49, 56, 51, 62, 70, 74, 66, 58, 55,
            ],
          },
          {
            label: "Memória (%)",
            data: [
              58, 57, 56, 56, 58, 60, 63, 62, 65, 64, 67, 70, 71, 69, 68, 67,
            ],
          },
        ],
      },
      options: {
        maxValue: 100,
        seriesStyle: [
          { color: "#d7ff00", fill: true },
          { color: "#8ca600", fill: true },
        ],
      },
    },
  },
  {
    id: "bar-latencia-servicos",
    x: 6,
    y: 6,
    w: 6,
    h: 4,
    type: "bar-chart",
    config: {
      title: "Latência P95 por Serviço (ms)",
      subtitle: "Comparativo para identificar gargalos",
      dataSource: {
        labels: [
          "stripe-api",
          "payment-service",
          "order-service",
          "postgres-orders",
          "catalog-service",
          "auth-service",
          "redis-cache",
        ],
        series: [{ label: "P95 (ms)", data: [410, 265, 190, 145, 95, 62, 12] }],
      },
      options: {
        horizontal: true,
        showLegend: false,
        borderRadius: 4,
        seriesStyle: [{ color: "#d7ff00" }],
      },
    },
  },
  {
    id: "bar-erros-camada",
    x: 0,
    y: 10,
    w: 7,
    h: 4,
    type: "bar-chart",
    config: {
      title: "Erros e Alertas por Camada",
      subtitle:
        "Ocorrências na última hora (Entrada, Negócio, Infra e Externos)",
      dataSource: {
        labels: ["Entrada", "Negócio", "Infra", "Externos"],
        series: [
          { label: "Warnings", data: [18, 45, 22, 14] },
          { label: "Erros Críticos", data: [4, 19, 6, 11] },
        ],
      },
      options: {
        stacked: true,
        borderRadius: 4,
        seriesStyle: [{ color: "#f59e0b" }, { color: "#ef4444" }],
      },
    },
  },
  {
    id: "bar-saturacao",
    x: 7,
    y: 10,
    w: 5,
    h: 4,
    type: "bar-chart",
    config: {
      title: "Saturação de Infra e Externos (%)",
      subtitle: "Conexões, fila e limite de uso",
      dataSource: {
        labels: [
          "postgres-orders",
          "redis-cache",
          "kafka-events",
          "stripe-api",
          "email-provider",
        ],
        series: [{ label: "Uso (%)", data: [78, 46, 62, 34, 21] }],
      },
      options: {
        maxValue: 100,
        showLegend: false,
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

function iniciarBotoes(escopo = document) {
  caixaOptions = document.querySelectorAll(".options");
  escopo.querySelectorAll(".options").forEach((caixa) => {
    caixa.style.display = editBntActived ? "flex" : "none";
  });

  let buttonDelete = escopo.querySelectorAll(".btn-delete");
  buttonDelete.forEach((botao) => {
    botao.addEventListener("click", deleteWidget);
  });

  let btnCor = escopo.querySelectorAll(".btn-cor");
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
