
const http = require('node:http');

const PORT = 3000;

// Envia respostas no formato JSON.
function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(data));
}

// Servidor HTTP nativo.
const server = http.createServer((req, res) => {
    sendJSON(res, 404, {
        error: 'Rota não encontrada'
    });
});

// Inicialização do servidor.
server.listen(PORT, () => {
    console.log(`Dev Coffee API rodando em http://localhost:${PORT}`);
});
