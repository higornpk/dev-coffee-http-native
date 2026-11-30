
const test = require('node:test');
const assert = require('node:assert/strict');

const BASE_URL = 'http://localhost:3000';

// Auxilia na realização das requisições HTTP.
async function request(method, path, body) {
    return fetch(`${BASE_URL}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
}

test('Testa o ciclo completo de pedidos da Dev Coffee API', async () => {
    // Cadastro de pedido.
    let response = await request('POST', '/orders', {
        client: 'Maria',
        item: 'Espresso'
    });

    assert.equal(response.status, 201);
    assert.equal(
        response.headers.get('content-type'),
        'application/json; charset=utf-8'
    );

    const order = await response.json();
    const id = order.id;

    assert.equal(order.status, 'pendente');

    // Listagem dos pedidos.
    response = await request('GET', '/orders');
    assert.equal(response.status, 200);

    const orders = await response.json();
    assert.ok(orders.some(item => item.id === id));

    // Consulta por ID.
    response = await request('GET', `/orders/${id}`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), order);

    // Atualização de status.
    response = await request('PATCH', `/orders/${id}/status`, {
        status: 'pronto'
    });

    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, 'pronto');

    // Filtro por status.
    response = await request('GET', '/orders?status=pronto');
    assert.equal(response.status, 200);

    const filtered = await response.json();
    assert.ok(filtered.some(item => item.id === id));
    assert.ok(filtered.every(item => item.status === 'pronto'));

    // Status inválido.
    response = await request('PATCH', `/orders/${id}/status`, {
        status: 'invalido'
    });

    assert.equal(response.status, 400);

    // Cadastro com campos faltantes.
    response = await request('POST', '/orders', {
        client: 'Maria'
    });

    assert.equal(response.status, 400);

    // JSON malformado.
    response = await fetch(`${BASE_URL}/orders`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: '{"client":'
    });

    assert.equal(response.status, 400);

    // Exclusão do pedido.
    response = await request('DELETE', `/orders/${id}`);
    assert.equal(response.status, 204);
    assert.equal(await response.text(), '');

    // Consulta de pedido excluído.
    response = await request('GET', `/orders/${id}`);
    assert.equal(response.status, 404);

    // Rota inexistente.
    response = await request('GET', '/invalid');
    assert.equal(response.status, 404);

    // Método não implementado.
    response = await request('PUT', '/orders');
    assert.equal(response.status, 404);
});

test('URL inválida não encerra o servidor', async () => {
    const invalid = await request('GET', '//');

    assert.equal(invalid.status, 404);

    const valid = await request('GET', '/orders');

    assert.equal(valid.status, 200);
});
