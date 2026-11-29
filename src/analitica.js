const { ventas } = require('./datos');

function valorVenta(venta) {
    return venta.cantidad * venta.precio;
}

function valorVentas(ventas) {
    let total = 0;
    for (const venta of ventas) {
        total += valorVenta(venta);
    }
    return total;
}

function totalVendido(ventas) {
    let total = 0;
    for (const venta of ventas) {
        total += valorVenta(venta);
    }
    return total;
}

function unidadesVendidas(ventas) {
    let total = 0;
    for (const venta of ventas) {
        total += venta.cantidad;
    }
    return total;
}

function ventaMayor(ventas) {
    let mayor = null;
    for (const venta of ventas) {
        if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
            mayor = venta;
        }
    }
    return mayor;
}

function ticketPromedio(ventas) {
    if (ventas.length === 0) return 0;
    return valorVentas(ventas) / ventas.length;
}



function ventasporCiudad(ventas) {
    const ventasPorCiudad = {};
    for (const venta of ventas) {
        if (!ventasPorCiudad[venta.ciudad]) {
            ventasPorCiudad[venta.ciudad] = [];
        }
        ventasPorCiudad[venta.ciudad].push(venta);
    }
    return ventasPorCiudad;
}

function totalVendidoM(ventas) {
    return ventas.reduce((total, venta) => total + valorVenta(venta), 0);
}

function unidadesVendidasM(ventas) {
    return ventas.reduce((total, venta) => total + venta.cantidad, 0);
}

function ventasPorCiudadM(ventas) {
    return ventas.reduce((ventasPorCiudad, venta) => {
        if (!ventasPorCiudad[venta.ciudad]) {
            ventasPorCiudad[venta.ciudad] = [];
        }
        ventasPorCiudad[venta.ciudad].push(venta);
        return ventasPorCiudad;
    }, {});
}

module.exports = {
    valorVenta,
    valorVentas,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    ventasporCiudad,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
    totalPorCiudad,
    totalPorCiudadM,

};

if (require.main === module) {
    console.log(ticketPromedio(ventas));
    console.log(ventaMayor(ventas));
    console.log(ventasporCiudad(ventas));
}

function totalPorCiudad(ventas) {
    const ventasPorCiudad = {};
    for (const venta of ventas) {
        const ciudad = venta.ciudad.trim();
        if (!ventasPorCiudad[ciudad]) {
            ventasPorCiudad[ciudad] = 0;
        }
        ventasPorCiudad[ciudad] += valorVenta(venta);
    }
    return ventasPorCiudad;
}

function topProductosPorValor(ventas, k) {
    const totalesPorProducto = {};
    for (const venta of ventas) {
        if (!totalesPorProducto[venta.producto]) {
            totalesPorProducto[venta.producto] = 0;
        }
        totalesPorProducto[venta.producto] += valorVenta(venta);
    }
    const resultado = Object.entries(totalesPorProducto).map(([producto, valor]) => ({
        producto,
        valor,
    }));
}

function totalPorCiudadM(ventas) {
    return ventas.reduce((totales, venta) => {
        const ciudad = venta.ciudad.trim();
        
        if (!totales[ciudad]) {
            totales[ciudad] = 0;
        }
        totales[ciudad] += valorVenta(venta);
        return totales;
    }, {});
}