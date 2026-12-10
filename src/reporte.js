const { ventas: ventasDia1 } = require('./datos');
const { catalogo } = require('./catalogo');
const { generarVentas } = require('./generador');
const {
    totalVendido,
    unidadesVendidas,
    ticketPromedio,
    ventaMayor,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia,
    clientesRecurrentesSet,
    productoEstrellaPorCiudad,
    comboRegalo,
    primerClienteUnico,
    mejorSemana,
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
    console.log(`${etiqueta.padEnd(30, '.')} ${valor}`);
}

function seleccionarVentas(argumentos) {
    if (argumentos.length > 1) {
        throw new Error('Uso: node src/reporte.js [dia1|cantidad]');
    }

    const [seleccion] = argumentos;
    if (seleccion === undefined || seleccion.toLowerCase() === 'dia1') {
        return { ventas: ventasDia1, descripcion: 'Día 1 (datos reales)' };
    }

    const cantidad = Number(seleccion);
    if (!Number.isSafeInteger(cantidad) || cantidad < 1) {
        throw new Error('El parámetro debe ser "dia1" o un entero positivo seguro.');
    }

    return {
        ventas: generarVentas(cantidad),
        descripcion: `${cantidad.toLocaleString('es-CO')} ventas generadas`,
    };
}

function imprimirReporte(ventas, descripcion) {
    console.log('========================================');
    console.log('       REPORTE ANALÍTICO CAFÉ ORIGEN');
    console.log(`       ${descripcion}`);
    console.log('========================================');

    titulo('RESUMEN GENERAL');
    linea('Ventas analizadas', ventas.length);
    linea('Total vendido', formatoPesos(totalVendido(ventas)));
    linea('Unidades vendidas', unidadesVendidas(ventas));
    linea('Ticket promedio', formatoPesos(ticketPromedio(ventas)));

    const mayor = ventaMayor(ventas);
    linea('Venta mayor', mayor ? formatoPesos(mayor.cantidad * mayor.precio) : 'Sin ventas');
    if (mayor) linea('Producto de mayor venta', mayor.producto);

    titulo('VENTAS POR CIUDAD');
    for (const [ciudad, total] of Object.entries(totalPorCiudad(ventas))) {
        linea(ciudad, formatoPesos(total));
    }
    if (ventas.length === 0) linea('Sin ventas', '—');

    titulo('UNIDADES POR PRODUCTO');
    for (const [producto, unidades] of Object.entries(unidadesPorProducto(ventas))) {
        linea(producto, unidades);
    }
    if (ventas.length === 0) linea('Sin ventas', '—');

    titulo('TOP 3 PRODUCTOS POR VALOR');
    const topProductos = topProductosPorValor(ventas, 3);
    topProductos.forEach((producto, indice) => {
        linea(`${indice + 1}. ${producto.producto}`, formatoPesos(producto.valor));
    });
    if (topProductos.length === 0) linea('Sin productos', '—');

    titulo('CLIENTES RECURRENTES');
    const recurrentes = clientesRecurrentesSet(ventas);
    linea('Clientes recurrentes', recurrentes.length);
    linea('Muestra (máximo 10)', recurrentes.slice(0, 10).join(', ') || 'Ninguno');

    titulo('PRODUCTO ESTRELLA POR CIUDAD');
    const estrellas = productoEstrellaPorCiudad(ventas);
    for (const [ciudad, producto] of estrellas) {
        linea(ciudad, producto);
    }
    if (estrellas.size === 0) linea('Sin ventas', '—');

    titulo('COMBO SUGERIDO PARA TARJETA DE $87.000');
    const combo = comboRegalo(catalogo, 87000);
    if (combo) {
        linea(combo[0].nombre, formatoPesos(combo[0].precio));
        linea(combo[1].nombre, formatoPesos(combo[1].precio));
        linea('Total del combo', formatoPesos(combo[0].precio + combo[1].precio));
    } else {
        linea('Combinación', 'No disponible');
    }

    titulo('CLIENTE PARA CUPÓN DE REGRESO');
    linea('Primer cliente de una compra', primerClienteUnico(ventas) || 'No encontrado');

    titulo('MEJOR SEMANA');
    const semana = mejorSemana(ventas);
    if (semana) {
        linea('Semana (lunes a domingo)', `${semana.inicio} a ${semana.fin}`);
        linea('Ventas de la semana', semana.ventas);
        linea('Total de la semana', formatoPesos(semana.total));
    } else {
        linea('Resultado', 'Sin ventas');
    }

    if (ventas.length > 0) {
        const fechaReporte = ventas[0].fecha;
        const ventasFecha = ventasDelDia(ventas, fechaReporte);
        titulo(`RESUMEN DEL DÍA ${fechaReporte}`);
        linea('Ventas realizadas', ventasFecha.length);
        linea('Unidades vendidas', ventasFecha.reduce((total, venta) => total + venta.cantidad, 0));
        linea('Total vendido', formatoPesos(
            ventasFecha.reduce((total, venta) => total + venta.cantidad * venta.precio, 0),
        ));
    }
}

if (require.main === module) {
    let seleccion;
    try {
        seleccion = seleccionarVentas(process.argv.slice(2));
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }

    if (seleccion) imprimirReporte(seleccion.ventas, seleccion.descripcion);
}

module.exports = { seleccionarVentas, imprimirReporte };
