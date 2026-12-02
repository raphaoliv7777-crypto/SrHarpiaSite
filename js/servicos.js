const container = document.getElementById("drawflow");
const editor = new Drawflow(container);
editor.start();

function criarNo(nome, camada, status, entradas, saidas, x, y) {
  const html = `
    <div class="node-box">
      <div class="node-header">
        <span class="node-dot ${status}"></span>
        <span>${nome}</span>
      </div>
      <span class="node-layer">${camada}</span>
    </div>
  `;
  return editor.addNode(nome, entradas, saidas, x, y, nome, {}, html);
}

// Camada: Entrada
const webFrontend = criarNo("web-frontend", "Entrada", "ok", 0, 1, 40, 260);
const apiGateway = criarNo("api-gateway", "Entrada", "ok", 1, 1, 290, 260);

// Camada: Negócio
const authService = criarNo("auth-service", "Negócio", "ok", 1, 1, 550, 40);
const catalogService = criarNo("catalog-service", "Negócio", "ok", 1, 1, 550, 140);
const cartService = criarNo("cart-service", "Negócio", "ok", 1, 1, 550, 240);
const orderService = criarNo("order-service", "Negócio", "warning", 1, 1, 550, 350);
const paymentService = criarNo("payment-service", "Negócio", "ok", 1, 1, 820, 300);
const inventoryService = criarNo("inventory-service", "Negócio", "ok", 1, 0, 820, 400);
const notificationService = criarNo("notification-service", "Negócio", "ok", 1, 1, 1080, 500);

// Camada: Infra
const redisCache = criarNo("redis-cache", "Infra", "ok", 1, 0, 820, 140);
const postgresOrders = criarNo("postgres-orders", "Infra", "ok", 1, 0, 820, 500);
const kafkaEvents = criarNo("kafka-events", "Infra", "ok", 1, 1, 820, 600);

// Camada: Externos
const stripeApi = criarNo("stripe-api", "Externos", "error", 1, 0, 1080, 300);
const emailProvider = criarNo("email-provider", "Externos", "ok", 1, 0, 1340, 500);

// Conexões com latência estática (ms)
const conexoes = [
  { origem: webFrontend, destino: apiGateway, latencia: 24 },
  { origem: apiGateway, destino: authService, latencia: 62 },
  { origem: apiGateway, destino: catalogService, latencia: 95 },
  { origem: apiGateway, destino: cartService, latencia: 78 },
  { origem: apiGateway, destino: orderService, latencia: 190 },
  { origem: authService, destino: redisCache, latencia: 8 },
  { origem: catalogService, destino: redisCache, latencia: 12 },
  { origem: cartService, destino: redisCache, latencia: 11 },
  { origem: orderService, destino: paymentService, latencia: 265 },
  { origem: orderService, destino: inventoryService, latencia: 88 },
  { origem: orderService, destino: postgresOrders, latencia: 145 },
  { origem: orderService, destino: kafkaEvents, latencia: 19 },
  { origem: paymentService, destino: stripeApi, latencia: 410 },
  { origem: kafkaEvents, destino: notificationService, latencia: 35 },
  { origem: notificationService, destino: emailProvider, latencia: 210 },
];

conexoes.forEach(({ origem, destino }) => {
  editor.addConnection(origem, destino, "output_1", "input_1");
});

function corLatencia(ms) {
  if (ms >= 300) return "#ef4444";
  if (ms >= 150) return "#f59e0b";
  return "#22c55e";
}

function atualizarLabelsConexoes() {
  const SVG_NS = "http://www.w3.org/2000/svg";

  conexoes.forEach(({ origem, destino, latencia }) => {
    const svg = container.querySelector(
      `svg.connection.node_out_node-${origem}.node_in_node-${destino}`
    );
    if (!svg) return;

    const path = svg.querySelector("path.main-path");
    if (!path) return;

    const cor = corLatencia(latencia);
    path.style.stroke = cor;

    const meio = path.getPointAtLength(path.getTotalLength() / 2);
    const texto = `${latencia} ms`;

    let grupo = svg.querySelector("g.edge-label");
    if (!grupo) {
      grupo = document.createElementNS(SVG_NS, "g");
      grupo.setAttribute("class", "edge-label");

      const rect = document.createElementNS(SVG_NS, "rect");
      rect.setAttribute("rx", "4");
      rect.setAttribute("ry", "4");
      rect.setAttribute("width", "54");
      rect.setAttribute("height", "20");

      const text = document.createElementNS(SVG_NS, "text");
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "central");
      text.textContent = texto;

      grupo.appendChild(rect);
      grupo.appendChild(text);
      svg.appendChild(grupo);
    }

    const rect = grupo.querySelector("rect");
    const text = grupo.querySelector("text");
    rect.setAttribute("x", meio.x - 27);
    rect.setAttribute("y", meio.y - 10);
    rect.setAttribute("stroke", cor);
    text.setAttribute("x", meio.x);
    text.setAttribute("y", meio.y);
    text.setAttribute("fill", cor);
  });
}

// Ajuste inicial de zoom e desenho das latências
editor.zoom = 0.8;
editor.zoom_refresh();
atualizarLabelsConexoes();

// Mantém as etiquetas acompanhando a linha ao arrastar um nó
editor.on("nodeMoved", atualizarLabelsConexoes);

document.getElementById("zoom-in").addEventListener("click", () => editor.zoom_in());
document.getElementById("zoom-out").addEventListener("click", () => editor.zoom_out());
document.getElementById("zoom-reset").addEventListener("click", () => editor.zoom_reset());
