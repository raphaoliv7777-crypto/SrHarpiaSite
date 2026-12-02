
let logs = [
    { hora: "01:02:15", nivel: "Info", servico: "worker", mensagem: "Job #8835 concluído em 81ms", host: "srv-01" },
    { hora: "01:02:14", nivel: "Info", servico: "nginx", mensagem: "Health check respondido em 3ms", host: "srv-02" },
    { hora: "01:02:14", nivel: "Info", servico: "nginx", mensagem: "Health check respondido em 3ms", host: "srv-01" },
    { hora: "01:02:12", nivel: "Info", servico: "api-gateway", mensagem: "GET /api/orders 200 em 548ms", host: "srv-01" },
    { hora: "01:02:10", nivel: "Info", servico: "worker", mensagem: "Job #8835 concluído em 331ms", host: "srv-03" },
    { hora: "01:02:10", nivel: "Info", servico: "worker", mensagem: "Job #8714 concluído em 420ms", host: "srv-02" },
    { hora: "01:02:08", nivel: "Error", servico: "data-service", mensagem: "Query SELECT orders excedeu o limite de 2s (299ms)", host: "srv-01" },
    { hora: "01:02:08", nivel: "Warn", servico: "queue", mensagem: "Fila de eventos com lag de 4523 mensagens", host: "srv-03" },
    { hora: "01:02:07", nivel: "Info", servico: "nginx", mensagem: "Health check respondido em 3ms", host: "srv-02" },
    { hora: "01:02:05", nivel: "Info", servico: "auth-service", mensagem: "Sessão renovada para usuário 8231", host: "srv-01" },
    { hora: "01:02:05", nivel: "Info", servico: "worker", mensagem: "Job #8800 concluído em 279ms", host: "srv-03" },
    { hora: "01:02:03", nivel: "Info", servico: "api-gateway", mensagem: "GET /api/orders 200 em 632ms", host: "srv-02" },
    { hora: "01:02:02", nivel: "Info", servico: "cache-redis", mensagem: "Cache hit rate: 97,4% na última janela", host: "srv-01" },
    { hora: "01:01:47", nivel: "Info", servico: "api-gateway", mensagem: "GET /api/orders 200 em 508ms", host: "srv-02" },
    { hora: "01:01:47", nivel: "Warn", servico: "queue", mensagem: "Fila de eventos com lag de 5084 mensagens", host: "srv-03" },
    { hora: "01:01:49", nivel: "Info", servico: "data-service", mensagem: "Batch de 1184 eventos gravado com sucesso", host: "srv-01" },
    { hora: "01:01:45", nivel: "Debug", servico: "worker", mensagem: "Iniciando processamento de eventos", host: "srv-02" },
    { hora: "01:01:42", nivel: "Info", servico: "nginx", mensagem: "Requisição recebida com sucesso", host: "srv-01" }
];

let total = 402;
let erros = 10;
let avisos = 27;
let nivelSelecionado = "Todos";

let listaLogs = document.getElementById("listaLogs");
let pesquisa = document.getElementById("pesquisaLogs");
let filtroServico = document.getElementById("filtroServico");
let filtroHost = document.getElementById("filtroHost");

function atualizarIndicadores() {
    let percentual = (erros / total) * 100;

    document.getElementById("totalLogs").innerText = total;
    document.getElementById("totalErros").innerText = erros;
    document.getElementById("totalAvisos").innerText = avisos;
    document.getElementById("percentualErros").innerText = percentual.toFixed(1).replace(".", ",") + "%";
    document.getElementById("logsTotais").innerText = total;
}

function mostrarLogs() {
    let texto = pesquisa.value.toLowerCase();

    let filtrados = logs.filter(function(log) {
        return (
            (nivelSelecionado === "Todos" || log.nivel === nivelSelecionado) &&
            (filtroServico.value === "" || log.servico === filtroServico.value) &&
            (filtroHost.value === "" || log.host === filtroHost.value) &&
            (log.mensagem.toLowerCase().includes(texto) ||
             log.servico.toLowerCase().includes(texto) ||
             log.host.toLowerCase().includes(texto) ||
             log.hora.includes(texto))
        );
    });

    listaLogs.innerHTML = "";

    for (let i = 0; i < filtrados.length; i++) {
        let log = filtrados[i];

        let classeNivel = "infoLog";

        if (log.nivel === "Warn") {
            classeNivel = "warnLog";
        } else if (log.nivel === "Error") {
            classeNivel = "errorLog";
        } else if (log.nivel === "Debug") {
            classeNivel = "debugLog";
        }

        listaLogs.innerHTML += `
            <div class="linhaTabela">
                <div class="horarioLog">${log.hora}</div>
                <div class="nivelLog ${classeNivel}">${log.nivel.toUpperCase()}</div>
                <div class="servicoLog">${log.servico}</div>
                <div class="mensagemLog">${log.mensagem}</div>
            </div>
        `;
    }

    document.getElementById("logsVisiveis").innerText = filtrados.length;
}

pesquisa.addEventListener("input", mostrarLogs);
filtroServico.addEventListener("change", mostrarLogs);
filtroHost.addEventListener("change", mostrarLogs);

let botoesNiveis = document.querySelectorAll(".nivel");

botoesNiveis.forEach(function(botao) {
    botao.addEventListener("click", function() {
        botoesNiveis.forEach(function(item) {
            item.classList.remove("ativo");
        });

        botao.classList.add("ativo");
        nivelSelecionado = botao.dataset.nivel;

        mostrarLogs();
    });
});

document.getElementById("limparLogs").addEventListener("click", function() {
    logs = [];
    mostrarLogs();
});

let mensagens = [
    "Health check respondido em 3ms",
    "Requisição processada com sucesso",
    "Job concluído em 120ms",
    "Cache atualizado com sucesso",
    "Fila de eventos com atraso",
    "Query excedeu o tempo limite",
    "GET /api/orders 200 em 350ms"
];

let servicos = [
    "worker",
    "nginx",
    "api-gateway",
    "data-service",
    "queue",
    "cache-redis"
];

function adicionarLog() {
    let numero = Math.floor(Math.random() * mensagens.length);
    let servico = servicos[Math.floor(Math.random() * servicos.length)];
    let nivel = "Info";

    if (numero === 4) {
        nivel = "Warn";
        avisos++;
    } else if (numero === 5) {
        nivel = "Error";
        erros++;
    }

    let novoLog = {
        hora: new Date().toLocaleTimeString("pt-BR"),
        nivel: nivel,
        servico: servico,
        mensagem: mensagens[numero],
        host: "srv-0" + (Math.floor(Math.random() * 3) + 1)
    };

    logs.unshift(novoLog);
    total++;

    if (logs.length > 100) {
        logs.pop();
    }

    atualizarIndicadores();
    mostrarLogs();
}

atualizarIndicadores();
mostrarLogs();

setInterval(adicionarLog, 5000);
