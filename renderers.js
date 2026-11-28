Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
Chart.defaults.color = "#adb5bd";
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.boxWidth = 8;
const graficosRegistrados = [];

const BOTOES = `
<div class="options">
    <button class="btn-cor bg-transparent border-0 p-0" type="button" title="Trocar cor">
        <img src="assets/colors_24dp_1F1F1F_FILL0_wght400_GRAD0_opsz24.svg" alt="Trocar cor" />
    </button>
    <button class="btn-delete bg-transparent border-0 p-0" type="button" title="Apagar widget">
        <img src="assets/delete_24dp_1F1F1F_FILL0_wght400_GRAD0_opsz24.svg" alt="Apagar widget" />
    </button>
</div>`;

function renderStatCard(contentEl, widget) {
  const { title, dataSource } = widget.config;

  contentEl.classList.add("card");
  contentEl.innerHTML = `<div class="card-info"><span></span><strong></strong></div>${BOTOES}`;
  contentEl.querySelector("span").textContent = title;
  contentEl.querySelector("strong").textContent =
    dataSource.value.toLocaleString("pt-BR");
}

function renderGrafico(contentEl, widget, tipo) {
  const { title, subtitle = "", dataSource, options = {} } = widget.config;
  const {
    seriesStyle = [],
    horizontal,
    stacked,
    showLegend = true,
    maxValue,
    borderRadius = 0,
    cutout = "62%",
  } = options;

  contentEl.classList.add("caixa");
  contentEl.innerHTML = `
        <div class="caixa-info"><div><h3></h3><p></p></div>${BOTOES}</div>
        <div class="area"><canvas></canvas></div>`;
  contentEl.querySelector("h3").textContent = title;
  contentEl.querySelector("p").textContent = subtitle;

  const datasets = dataSource.series.map((s, i) => {
    const { color, fill, dashed, pointRadius = 3 } = seriesStyle[i] ?? {};
    return {
      label: s.label,
      data: s.data,
      backgroundColor: tipo === "line" ? color + "26" : color,
      borderColor: tipo === "line" ? color : "#212529",
      fill: !!fill,
      borderDash: dashed ? [5, 4] : [],
      tension: 0.35,
      pointRadius,
      borderRadius,
    };
  });

  const eixoValor = {
    beginAtZero: true,
    stacked,
    max: maxValue,
    grid: { color: "#343a40" },
  };
  const eixoCategoria = { stacked, grid: { display: false } };
  const scales =
    tipo === "doughnut"
      ? {}
      : horizontal
        ? { x: eixoValor, y: eixoCategoria }
        : { x: eixoCategoria, y: eixoValor };

  const chart = new Chart(contentEl.querySelector("canvas"), {
    type: tipo,
    data: { labels: dataSource.labels, datasets },
    options: {
      indexAxis: horizontal ? "y" : "x",
      cutout,
      scales,
      interaction: tipo === "line" ? { mode: "index", intersect: false } : {},
      plugins: {
        legend: {
          display: showLegend,
          position: tipo === "doughnut" ? "bottom" : "top",
        },
      },
    },
  });

  graficosRegistrados.push({ titulo: title, tipo, chart });
}

async function renderQualidadeAr(contentEl, widget) {
  const {
    title,
    subtitle = "",
    latitude,
    longitude,
    timezone = "America/Recife",
    color = "#3d7ea6",
  } = widget.config;

  contentEl.classList.add("caixa");
  contentEl.innerHTML = `<div class="caixa-info"><div><h3></h3><p>Carregando dados...</p></div>${BOTOES}</div>`;
  contentEl.querySelector("h3").textContent = title;

  try {
    const url =
      "https://air-quality-api.open-meteo.com/v1/air-quality" +
      `?latitude=${latitude}&longitude=${longitude}` +
      "&hourly=pm2_5&past_days=1&forecast_days=1" +
      `&timezone=${encodeURIComponent(timezone)}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    const d = await resp.json();

    renderGrafico(
      contentEl,
      {
        ...widget,
        config: {
          title,
          subtitle,
          dataSource: {
            labels: d.hourly.time.map(
              (t) => `${t.slice(8, 10)}/${t.slice(5, 7)} ${t.slice(11, 16)}`,
            ),
            series: [{ label: "PM2.5 (µg/m³)", data: d.hourly.pm2_5 }],
          },
          options: {
            showLegend: false,
            seriesStyle: [{ color, fill: true, pointRadius: 0 }],
          },
        },
      },
      "line",
    );
  } catch (erro) {
    console.error("Erro ao carregar qualidade do ar:", erro);
    contentEl.querySelector("p").textContent =
      "Não foi possível carregar os dados da API.";
  }
}

const widgetRenderers = {
  "stat-card": renderStatCard,
  "line-chart": (contentEl, widget) => renderGrafico(contentEl, widget, "line"),
  "doughnut-chart": (contentEl, widget) =>
    renderGrafico(contentEl, widget, "doughnut"),
  "bar-chart": (contentEl, widget) => renderGrafico(contentEl, widget, "bar"),
  "air-quality-chart": renderQualidadeAr,
};

GridStack.renderCB = (contentEl, widget) =>
  widgetRenderers[widget.type]?.(contentEl, widget);
