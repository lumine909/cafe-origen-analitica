const { generarVentas } = require('./generador');
const {
    totalVendidoInstrumentado,
    ventaMayorInstrumentado,
    totalPorCiudadInstrumentado,
} = require('./analitica');

function primeraVentaInstrumentada(ventas, contador) {
    contador.visitas += 1;
    contador.comparaciones += 0;
    return ventas[0] || null;
}

function operaciones(contador) {
    return contador.visitas + contador.comparaciones;
}

const tamanos = [100, 1000, 10000, 100000];
const separador = ' | ';

console.log([
    'n',
    'totalVendido (visitas)',
    'ventaMayor (visitas/comparaciones)',
    'totalPorCiudad (visitas/comparaciones)',
    'primeraVenta',
].join(separador));

for (const n of tamanos) {
    const ventas = generarVentas(n);

    const contadorTotal = { visitas: 0, comparaciones: 0 };
    const contadorMayor = { visitas: 0, comparaciones: 0 };
    const contadorCiudad = { visitas: 0, comparaciones: 0 };
    const contadorPrimera = { visitas: 0, comparaciones: 0 };

    totalVendidoInstrumentado(ventas, contadorTotal);
    ventaMayorInstrumentado(ventas, contadorMayor);
    totalPorCiudadInstrumentado(ventas, contadorCiudad);
    primeraVentaInstrumentada(ventas, contadorPrimera);

    console.log([
        n,
        operaciones(contadorTotal),
        `${operaciones(contadorMayor)} (${contadorMayor.visitas}/${contadorMayor.comparaciones})`,
        `${operaciones(contadorCiudad)} (${contadorCiudad.visitas}/${contadorCiudad.comparaciones})`,
        operaciones(contadorPrimera),
    ].join(separador));
}
