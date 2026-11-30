const { ventas } = require('./datos');
const {
    totalVendido,
    unidadesVendidas,
    ticketPromedio,
    ventaMayor,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia,
} = require('./analitica');

function formatoPesos(valor) {
    return valor.toLocaleString('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0,
    });
}

function titulo(texto) {
    console.log(`\n${texto}`);
    console.log('-'.repeat(texto.length));
}

function linea(etiqueta, valor) {
    console.log(`${etiqueta.padEnd(24, '.')} ${valor}`);
}

console.log('================================');
console.log('            REPORTE CAFÉ ORIGEN');
console.log('================================');

titulo('RESUMEN GENERAL');
linea('Total vendido', formatoPesos(totalVendido(ventas)));
linea('Unidades vendidas', unidadesVendidas(ventas));
linea('Ticket promedio', formatoPesos(ticketPromedio(ventas)));

const mayor = ventaMayor(ventas);
linea('Venta mayor', formatoPesos(mayor.cantidad * mayor.precio));
linea('Producto de mayor venta', mayor.producto);

titulo('VENTAS POR CIUDAD');
for (const [ciudad, total] of Object.entries(totalPorCiudad(ventas))) {
    linea(ciudad, formatoPesos(total));
}

titulo('UNIDADES POR PRODUCTO');
for (const [producto, unidades] of Object.entries(unidadesPorProducto(ventas))) {
    linea(producto, unidades);
}

titulo('TOP 3 PRODUCTOS POR VALOR');
topProductosPorValor(ventas, 3).forEach((producto, indice) => {
    linea(`${indice + 1}. ${producto.producto}`, formatoPesos(producto.valor));
});

function resumenDia(fecha) {
    const ventasDia = ventasDelDia(ventas, fecha);
    const totalDia = ventasDia.reduce((total, venta) => {
        return total + venta.cantidad * venta.precio;
    }, 0);
    const unidadesDia = ventasDia.reduce((total, venta) => total + venta.cantidad, 0);

    titulo(`RESUMEN DEL DÍA ${fecha}`);
    linea('Ventas realizadas', ventasDia.length);
    linea('Unidades vendidas', unidadesDia);
    linea('Total vendido', formatoPesos(totalDia));
}

resumenDia('2026-09-05');
resumenDia('2026-09-07');
