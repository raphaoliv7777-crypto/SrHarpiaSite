Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
Chart.defaults.color = "#adb5bd";
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.boxWidth = 8;
const crosshairPlugin = {
  id: "crosshairLine",
  afterDatasetsDraw(chart) {
    if (chart.config.type !== "line") return;
    const active = chart.tooltip?.getActiveElements();
    if (!active || !active.length) return;
    const { ctx, chartArea } = chart;
    const x = active[0].element.x;
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

function criarGradiente(context, cor) {
  const { ctx, chartArea } = context.chart;
  if (!chartArea || typeof cor !== "string") return cor;
  const grad = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  grad.addColorStop(0, cor + "45");
  grad.addColorStop(1, cor + "00");
  return grad;
}

const doughnutCenterPlugin = {
  id: "doughnutCenter",
  afterDatasetsDraw(chart) {
    if (chart.config.type !== "doughnut") return;
    const cfg = chart.options.plugins?.doughnutCenter;
    if (!cfg?.value) return;
    const firstArc = chart.getDatasetMeta(0)?.data?.[0];
    if (!firstArc) return;
    const { ctx } = chart;
    const { x, y } = firstArc;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 1.35rem 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillText(cfg.value, x, cfg.label ? y - 9 : y);
    if (cfg.label) {
      ctx.fillStyle = "#8b949e";
      ctx.font = "500 0.78rem 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.fillText(cfg.label, x, y + 13);
    }
    ctx.restore();
  },
};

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
  const {
    title,
    dataSource,
    suffix = "",
    sublabel = "",
    trend = "",
    status = "neutral",
    highlightValue = false,
    progress,
    sparkline,
  } = widget.config;

  contentEl.classList.add("card", `status-${status}`);

  let footerHtml = "";
  if (typeof progress === "number") {
    footerHtml = `
      <div class="card-progress">
        <div class="card-progress-bar" style="width: ${Math.min(100, Math.max(0, progress))}%"></div>
      </div>`;
  } else if (Array.isArray(sparkline) && sparkline.length) {
    footerHtml = `<div class="card-sparkline"><canvas></canvas></div>`;
  }

  contentEl.innerHTML = `
    <div class="card-header-row">
      <span class="card-title"></span>
      <div class="card-header-right">
        ${trend ? '<span class="card-trend"></span>' : ""}
        ${BOTOES}
      </div>
    </div>
    <div class="card-value-row">
      <strong class="${highlightValue ? "value-highlight" : ""}"></strong>
      ${suffix ? '<span class="card-suffix"></span>' : ""}
    </div>
    ${sublabel ? '<span class="card-sublabel"></span>' : ""}
    ${footerHtml}`;

  contentEl.querySelector(".card-title").textContent = title;
  contentEl.querySelector("strong").textContent =
    dataSource.value.toLocaleString("pt-BR");
  if (suffix) contentEl.querySelector(".card-suffix").textContent = suffix;
  if (sublabel) contentEl.querySelector(".card-sublabel").textContent = sublabel;
  if (trend) contentEl.querySelector(".card-trend").textContent = trend;

  if (Array.isArray(sparkline) && sparkline.length) {
    const canvas = contentEl.querySelector(".card-sparkline canvas");
    new Chart(canvas, {
      type: "line",
      data: {
        labels: sparkline.map((_, i) => i),
        datasets: [
          {
            data: sparkline,
            borderColor: "#d7ff00",
            borderWidth: 1.8,
            fill: true,
            backgroundColor: (ctx) => criarGradiente(ctx, "#d7ff00"),
            tension: 0.15,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        events: [],
        scales: {
          x: { display: false },
          y: { display: false, beginAtZero: true },
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
      },
    });
  }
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
    cutout = "52%",
    centerValue = "",
    centerLabel = "",
  } = options;

  contentEl.classList.add("caixa");
  contentEl.innerHTML = `
        <div class="caixa-info"><div><h3></h3><p></p></div>${BOTOES}</div>
        <div class="area"><canvas></canvas></div>`;
  contentEl.querySelector("h3").textContent = title;
  contentEl.querySelector("p").textContent = subtitle;

  const datasets = dataSource.series.map((s, i) => {
    const { color, fill, dashed, pointRadius = 0 } = seriesStyle[i] ?? {};
    return {
      label: s.label,
      data: s.data,
      backgroundColor:
        tipo === "line" ? (ctx) => criarGradiente(ctx, color) : color,
      borderColor: tipo === "line" ? color : "#212529",
      borderWidth: tipo === "line" ? 2 : 0,
      fill: !!fill,
      borderDash: dashed ? [5, 4] : [],
      tension: 0.15,
      pointRadius,
      pointHoverRadius: 5,
      pointHoverBackgroundColor: "#18181b",
      pointHoverBorderColor: color,
      pointHoverBorderWidth: 2,
      borderRadius,
    };
  });

  const eixoValor = {
    beginAtZero: true,
    stacked,
    max: maxValue,
    grid: { color: "rgba(255, 255, 255, 0.05)", drawTicks: false },
    border: { display: false },
    ticks: {
      color: "#6c757d",
      padding: 8,
      callback: (v) =>
        typeof v === "number" && v >= 1000
          ? (v / 1000).toLocaleString("pt-BR") + "K"
          : v,
    },
  };
  const eixoCategoria = {
    stacked,
    grid: { display: false, drawTicks: false },
    border: { display: false },
    ticks: { color: "#6c757d", padding: 8, maxTicksLimit: 7 },
  };
  const scales =
    tipo === "doughnut"
      ? {}
      : horizontal
        ? { x: eixoValor, y: eixoCategoria }
        : { x: eixoCategoria, y: eixoValor };

  const chart = new Chart(contentEl.querySelector("canvas"), {
    type: tipo,
    data: { labels: dataSource.labels, datasets },
    plugins: [crosshairPlugin, doughnutCenterPlugin],
    options: {
      indexAxis: horizontal ? "y" : "x",
      cutout,
      scales,
      interaction: tipo === "line" ? { mode: "index", intersect: false } : {},
      plugins: {
        doughnutCenter: { value: centerValue, label: centerLabel },
        legend: {
          display: showLegend,
          position: tipo === "doughnut" ? "bottom" : "top",
        },
        tooltip: {
          backgroundColor: "#111113",
          titleColor: "#8b949e",
          bodyColor: "#ffffff",
          borderColor: "rgba(255, 255, 255, 0.12)",
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          usePointStyle: true,
          boxPadding: 6,
          titleFont: { size: 12, weight: "normal" },
          bodyFont: { size: 13, weight: "bold" },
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
