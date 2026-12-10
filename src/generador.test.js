const assert = require('node:assert/strict');
const { generarVentas } = require('./generador');
const {
    totalVendidoInstrumentado,
    ventaMayorInstrumentado,
    totalPorCiudadInstrumentado,
} = require('./analitica');

for (const n of [0, 1, 3, 12, 30]) {
    const ventas = generarVentas(n);
    if (n < 1) {
        assert.deepEqual(ventas, []);
        continue;
    }

    assert.equal(ventas.length, n);
    for (const venta of ventas) {
        assert.equal(typeof venta.id, 'number');
        assert.equal(typeof venta.fecha, 'string');
        assert.match(venta.fecha, /^\d{4}-\d{2}-\d{2}$/);
        assert.ok(venta.fecha >= '2026-09-01' && venta.fecha <= '2026-11-29');
        assert.match(venta.cliente, /^C\d{2}$/);
        assert.equal(typeof venta.producto, 'string');
        assert.equal(typeof venta.ciudad, 'string');
        assert.equal(venta.cantidad >= 1 && venta.cantidad <= 5, true);
        assert.equal(typeof venta.precio, 'number');
    }
}

const ventas = generarVentas(12);
const contadorTotal = { visitas: 0, comparaciones: 0 };
const contadorMayor = { visitas: 0, comparaciones: 0 };
const contadorCiudad = { visitas: 0, comparaciones: 0 };

totalVendidoInstrumentado(ventas, contadorTotal);
ventaMayorInstrumentado(ventas, contadorMayor);
totalPorCiudadInstrumentado(ventas, contadorCiudad);

assert.equal(contadorTotal.visitas, 12);
assert.equal(contadorMayor.visitas, 12);
assert.equal(contadorMayor.comparaciones, 11);
assert.equal(contadorCiudad.visitas, 12);

console.log('Pruebas correctas: generador y contadores funcionan.');
