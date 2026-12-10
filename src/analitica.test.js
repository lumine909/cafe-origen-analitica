const assert = require('node:assert/strict');
const { ventas } = require('./datos');
const { catalogo } = require('./catalogo');
const { generarVentas } = require('./generador');
const {
    valorVenta,
    valorVentas,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    ventasporCiudad,
    clientesRecurrentes,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap,
    comboRegalo,
    comboRegaloMap,
    comboRegaloFuerzaBruta,
    productoEstrellaPorCiudad,
    primerClienteUnico,
    mejorSemana,
    totalCiudadCadena,
    totalCiudadUnaPasada,
} = require('./analitica');

const unaVenta = [ventas[0]];
const sinVentas = [];
const clientesUnicos = [
    { cliente: 'C01' },
    { cliente: 'C02' },
    { cliente: 'C03' },
];
const clientesRepetidos = [
    { cliente: 'A' },
    { cliente: 'B' },
    { cliente: 'A' },
    { cliente: 'C' },
    { cliente: 'B' },
];
const valoresPorVenta = (arreglo) => arreglo.map(valorVenta);

assert.deepEqual(valoresPorVenta(ventas), [
    84000, 26000, 95000, 42000, 135000, 52000,
    120000, 84000, 90000, 168000, 95000, 78000,
]);
assert.deepEqual(valoresPorVenta(unaVenta), [84000]);
assert.deepEqual(valoresPorVenta(sinVentas), []);

assert.equal(valorVentas(ventas), 1069000);
assert.equal(valorVentas(unaVenta), 84000);
assert.equal(valorVentas(sinVentas), 0);

assert.equal(totalVendido(ventas), 1069000);
assert.equal(totalVendido(unaVenta), 84000);
assert.equal(totalVendido(sinVentas), 0);

assert.equal(unidadesVendidas(ventas), 23);
assert.equal(unidadesVendidas(unaVenta), 2);
assert.equal(unidadesVendidas(sinVentas), 0);

assert.equal(ventaMayor(ventas).id, 10);
assert.equal(ventaMayor(unaVenta), ventas[0]);
assert.equal(ventaMayor(sinVentas), null);

assert.equal(ticketPromedio(ventas), 1069000 / 12);
assert.equal(ticketPromedio(unaVenta), 84000);
assert.equal(ticketPromedio(sinVentas), 0);

assert.deepEqual(
    Object.fromEntries(Object.entries(ventasporCiudad(ventas)).map(([ciudad, grupo]) => [ciudad, grupo.length])),
    { Medellin: 4, Bogota: 3, cali: 1, Bogotá: 1, Cali: 2, Pereira: 1 },
);
assert.deepEqual(ventasporCiudad(unaVenta), { Medellin: [ventas[0]] });
assert.deepEqual(ventasporCiudad(sinVentas), {});

function clientesOrdenados(funcion, arreglo) {
    return funcion(arreglo).sort();
}

for (const funcion of [
    clientesRecurrentes,
    clientesRecurrentesSet,
    clientesRecurrentesMap,
]) {
    assert.deepEqual(clientesOrdenados(funcion, ventas), ['C01', 'C02', 'C03']);
    assert.deepEqual(clientesOrdenados(funcion, unaVenta), []);
    assert.deepEqual(clientesOrdenados(funcion, sinVentas), []);
    assert.deepEqual(clientesOrdenados(funcion, clientesUnicos), []);
    assert.deepEqual(clientesOrdenados(funcion, clientesRepetidos), ['A', 'B']);
}

assert.deepEqual(
    Object.fromEntries(comprasPorCliente(ventas)),
    { C01: 3, C02: 2, C03: 2, C04: 1, C05: 1, C06: 1, C07: 1, C08: 1 },
);

const ventasClientesGeneradas = generarVentas(5000);
const clientesEsperados = clientesOrdenados(clientesRecurrentes, ventasClientesGeneradas);
assert.deepEqual(clientesOrdenados(clientesRecurrentesSet, ventasClientesGeneradas), clientesEsperados);
assert.deepEqual(clientesOrdenados(clientesRecurrentesMap, ventasClientesGeneradas), clientesEsperados);

for (const encontrarCombo of [comboRegaloFuerzaBruta, comboRegalo, comboRegaloMap]) {
    for (const [valor, nombresEsperados] of [
        [87000, ['Origen Huila 500 g', 'Origen Sierra 500 g']],
        [61000, ['Origen Nariño 250 g', 'Taza de cerámica']],
    ]) {
        const combo = encontrarCombo(catalogo, valor);
        assert.ok(combo);
        assert.deepEqual(combo.map((producto) => producto.nombre).sort(), nombresEsperados.sort());
        assert.equal(combo[0].precio + combo[1].precio, valor);
    }
    assert.equal(encontrarCombo(catalogo, 50000), null);
    assert.equal(encontrarCombo([], 87000), null);
    assert.equal(encontrarCombo([catalogo[1]], 84000), null);
}

const ventasEstrella = [
    { ciudad: 'Bogota', producto: 'Origen Huila 500 g', cliente: 'C01' },
    { ciudad: 'Bogotá', producto: 'Origen Nariño 250 g', cliente: 'C02' },
    { ciudad: 'Bogota', producto: 'Origen Huila 500 g', cliente: 'C03' },
    { ciudad: 'Bogota', producto: 'Origen Nariño 250 g', cliente: 'C04' },
    { ciudad: 'Cali', producto: 'Taza de cerámica', cliente: 'C05' },
    { ciudad: 'Cali', producto: 'Origen Huila 500 g', cliente: 'C06' },
];
assert.deepEqual(
    productoEstrellaPorCiudad(ventasEstrella),
    new Map([
        ['bogota', 'Origen Huila 500 g'],
        ['cali', 'Taza de cerámica'],
    ]),
);
assert.deepEqual(
    productoEstrellaPorCiudad(ventas),
    new Map([
        ['medellin', 'Origen Huila 500 g'],
        ['bogota', 'Origen Nariño 250 g'],
        ['cali', 'Prensa Francesa'],
        ['pereira', 'Origen Huila 500 g'],
    ]),
);
assert.deepEqual(productoEstrellaPorCiudad([]), new Map());

assert.equal(primerClienteUnico(ventas), 'C04');
assert.equal(primerClienteUnico([]), null);
assert.equal(
    primerClienteUnico([
        { cliente: 'C01' },
        { cliente: 'C02' },
        { cliente: 'C01' },
        { cliente: 'C02' },
    ]),
    null,
);

assert.deepEqual(mejorSemana(ventas), {
    inicio: '2026-08-31',
    fin: '2026-09-06',
    ventas: 12,
    total: 1069000,
});
assert.equal(mejorSemana([]), null);
assert.deepEqual(
    mejorSemana([
        { fecha: '2026-09-07', cantidad: 1, precio: 100 },
        { fecha: '2026-09-01', cantidad: 1, precio: 100 },
    ]),
    {
        inicio: '2026-08-31',
        fin: '2026-09-06',
        ventas: 1,
        total: 100,
    },
);

const ventasGeneradas = generarVentas(10000);
for (const ciudad of ['Bogota', 'Medellin', 'Cali', 'Pereira']) {
    assert.equal(
        totalCiudadCadena(ventasGeneradas, ciudad),
        totalCiudadUnaPasada(ventasGeneradas, ciudad),
    );
}

console.log('Pruebas correctas: funciones verificadas con casos borde, Día 1 y datos generados.');
