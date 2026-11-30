
const http = require('node:http');

const PORT = 3000;

// Armazenamento dos pedidos em memória.
const orders = [];
let nextId = 1;

// Envia respostas no formato JSON.
function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(data));
}

// Recebe os fragmentos do corpo da requisição.
function readBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];

        req.on('data', chunk => {
            chunks.push(chunk);
        });

        req.on('end', () => {
            try {
                const body = Buffer.concat(chunks).toString('utf8');
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });

        req.on('error', reject);
    });
}

// Servidor HTTP nativo.
const server = http.createServer(async (req, res) => {
    let url;

    try {
        if (!req.url?.startsWith('/') || req.url.startsWith('//')) {
            return sendJSON(res, 404, {
                error: 'Rota não encontrada'
            });
        }

        url = new URL(req.url, 'http://localhost');
    } catch (error) {
        return sendJSON(res, 404, {
            error: 'Rota não encontrada'
        });
    }
    const pathname = url.pathname;
    const method = req.method;

    // Lista todos os pedidos ou filtra por status.
    if (method === 'GET' && pathname === '/orders') {
        const status = url.searchParams.get('status');

        const result = status !== null
            ? orders.filter(order => order.status === status)
            : orders;

        return sendJSON(res, 200, result);
    }

    // Busca um pedido pelo ID.
    if (method === 'GET' && /^\/orders\/\d+$/.test(pathname)) {
        const id = Number(pathname.split('/')[2]);
        const order = orders.find(order => order.id === id);

        if (!order) {
            return sendJSON(res, 404, {
                error: 'Pedido não encontrado'
            });
        }

        return sendJSON(res, 200, order);
    }

    // Cadastra um novo pedido.
    if (method === 'POST' && pathname === '/orders') {
        try {
            const body = await readBody(req);

            if (
                typeof body?.client !== 'string' ||
                typeof body?.item !== 'string' ||
                !body.client.trim() ||
                !body.item.trim()
            ) {
                return sendJSON(res, 400, {
                    error: 'Os campos client e item são obrigatórios'
                });
            }

            const order = {
                id: nextId++,
                client: body.client.trim(),
                item: body.item.trim(),
                status: 'pendente'
            };

            orders.push(order);

            return sendJSON(res, 201, order);
        } catch (error) {
            return sendJSON(res, 400, {
                error: 'Corpo da requisição inválido'
            });
        }
    }


// Atualiza o status de um pedido.
if (
    method === 'PATCH' &&
    /^\/orders\/\d+\/status$/.test(pathname)
) {
    const id = Number(pathname.split('/')[2]);
    const order = orders.find(order => order.id === id);

    if (!order) {
        return sendJSON(res, 404, {
            error: 'Pedido não encontrado'
        });
    }

    try {
        const body = await readBody(req);
        const validStatuses = ['pendente', 'pronto', 'cancelado'];

        if (!validStatuses.includes(body?.status)) {
            return sendJSON(res, 400, {
                error: 'Status inválido'
            });
        }

// Confirma que o pedido ainda existe após a leitura do corpo.
if (!orders.includes(order)) {
    return sendJSON(res, 404, {
        error: 'Pedido não encontrado'
    });
}
        order.status = body.status;

        return sendJSON(res, 200, order);
    } catch (error) {
        return sendJSON(res, 400, {
            error: 'Corpo da requisição inválido'
        });
    }
}

// Exclui um pedido pelo ID.
if (method === 'DELETE' && /^\/orders\/\d+$/.test(pathname)) {
    const id = Number(pathname.split('/')[2]);
    const index = orders.findIndex(order => order.id === id);

    if (index === -1) {
        return sendJSON(res, 404, {
            error: 'Pedido não encontrado'
        });
    }

    orders.splice(index, 1);

    res.writeHead(204);
    return res.end();
}

    // Trata rotas e métodos não previstos.
    return sendJSON(res, 404, {
        error: 'Rota não encontrada'
    });
});

// Rejeita requisições CONNECT não suportadas pela API.
server.on('connect', (req, socket) => {
    const body = JSON.stringify({
        error: 'Rota não encontrada'
    });

    socket.end(
        'HTTP/1.1 404 Not Found\r\n' +
        'Content-Type: application/json; charset=utf-8\r\n' +
        `Content-Length: ${Buffer.byteLength(body)}\r\n` +
        'Connection: close\r\n' +
        '\r\n' +
        body
    );
});

// Inicialização do servidor.
server.listen(PORT, () => {
    console.log(`Dev Coffee API rodando em http://localhost:${PORT}`);
});
