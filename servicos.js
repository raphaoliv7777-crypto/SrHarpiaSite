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

// Conexões entre os serviços
const conexoes = [
  [webFrontend, apiGateway],
  [apiGateway, authService],
  [apiGateway, catalogService],
  [apiGateway, cartService],
  [apiGateway, orderService],
  [authService, redisCache],
  [catalogService, redisCache],
  [cartService, redisCache],
  [orderService, paymentService],
  [orderService, inventoryService],
  [orderService, postgresOrders],
  [orderService, kafkaEvents],
  [paymentService, stripeApi],
  [kafkaEvents, notificationService],
  [notificationService, emailProvider],
];

conexoes.forEach(([origem, destino]) => {
  editor.addConnection(origem, destino, "output_1", "input_1");
});

// Ajuste inicial de zoom para caber o mapa na tela
editor.zoom = 0.8;
editor.zoom_refresh();

document.getElementById("zoom-in").addEventListener("click", () => editor.zoom_in());
document.getElementById("zoom-out").addEventListener("click", () => editor.zoom_out());
document.getElementById("zoom-reset").addEventListener("click", () => editor.zoom_reset());
