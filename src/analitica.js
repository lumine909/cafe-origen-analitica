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
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia,
    totalVendidoInstrumentado,
    ventaMayorInstrumentado,
    totalPorCiudadInstrumentado,
    totalVendidoI: totalVendidoInstrumentado,
    ventaMayorI: ventaMayorInstrumentado,
    totalPorCiudadI: totalPorCiudadInstrumentado,
    primeraVenta,
    clientesRecurrentes,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap,
    comboRegalo,
    comboRegaloMap: comboRegalo,
    comboRegaloFuerzaBruta,
    productoEstrellaPorCiudad,
    primerClienteUnico,
    mejorSemana,
    totalCiudadCadena,
    totalCiudadUnaPasada,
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
        const producto = normalizarProducto(venta.producto);
        if (!totalesPorProducto[producto]) {
            totalesPorProducto[producto] = 0;
        }
        totalesPorProducto[producto] += valorVenta(venta);
    }
    const resultado = Object.entries(totalesPorProducto)
        .map(([producto, valor]) => ({ producto, valor }))
        .sort((a, b) => b.valor - a.valor);

    if (!Number.isInteger(k) || k <= 0) return [];
    return resultado.slice(0, k);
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

function normalizarProducto(producto) {
    const clave = producto.trim().replace(/\s+/g, ' ').toLocaleLowerCase('es-CO');
    const nombres = {
        'origen huila 500 g': 'Origen Huila 500 g',
        'origen narino 250 g': 'Origen Nariño 250 g',
        'origen sierra 500 g': 'Origen Sierra 500 g',
        'prensa francesa': 'Prensa Francesa',
        'molino manual': 'Molino manual',
    };

    return nombres[clave.normalize('NFD').replace(/[\u0300-\u036f]/g, '')] || producto.trim();
}

function unidadesPorProducto(ventas) {
    const unidades = {};
    for (const venta of ventas) {
        const producto = normalizarProducto(venta.producto);
        if (!unidades[producto]) {
            unidades[producto] = 0;
        }
        unidades[producto] += venta.cantidad;
    }
    return unidades;
}

function ventasDelDia(ventas, fecha) {
    const ventasDelDia = [];
    for (const venta of ventas) {
        if (venta.fecha === fecha) {
            ventasDelDia.push(venta);
        }
    }
    return ventasDelDia;
}

function totalVendidoInstrumentado(ventas, contador) {
    contador.visitas = contador.visitas || 0;
    contador.comparaciones = contador.comparaciones || 0;

    let total = 0;
    for (const venta of ventas) {
        contador.visitas += 1;
        total += valorVenta(venta);
    }
    return total;
}

function ventaMayorInstrumentado(ventas, contador) {
    contador.visitas = contador.visitas || 0;
    contador.comparaciones = contador.comparaciones || 0;

    let mayor = null;
    for (const venta of ventas) {
        contador.visitas += 1;
        if (mayor === null) {
            mayor = venta;
        } else {
            contador.comparaciones += 1;
            if (valorVenta(venta) > valorVenta(mayor)) {
                mayor = venta;
            }
        }
    }
    return mayor;
}

function totalPorCiudadInstrumentado(ventas, contador) {
    contador.visitas = contador.visitas || 0;
    contador.comparaciones = contador.comparaciones || 0;

    const ventasPorCiudad = {};
    for (const venta of ventas) {
        contador.visitas += 1;
        const ciudad = venta.ciudad.trim();

        contador.comparaciones += 1;
        if (!ventasPorCiudad[ciudad]) {
            ventasPorCiudad[ciudad] = 0;
        }
        ventasPorCiudad[ciudad] += valorVenta(venta);
    }
    return ventasPorCiudad;
}

function primeraVenta(ventas) {
    return ventas[0] || null;
}

function clientesRecurrentes(ventas) {
    const clientesEncontrados = new Set();

    for (let i = 0; i < ventas.length; i += 1) {
        for (let j = i + 1; j < ventas.length; j += 1) {
            if (ventas[i].cliente === ventas[j].cliente) {
                clientesEncontrados.add(ventas[i].cliente);
            }
        }
    }

    return [...clientesEncontrados];
}

function clientesRecurrentesSet(ventas) {
    const clientesVistos = new Set();
    const clientesRecurrentesEncontrados = new Set();

    for (const venta of ventas) {
        if (clientesVistos.has(venta.cliente)) {
            clientesRecurrentesEncontrados.add(venta.cliente);
        } else {
            clientesVistos.add(venta.cliente);
        }
    }

    if (clientesRecurrentesEncontrados.size === 0) return [];
    return [...clientesRecurrentesEncontrados];
}

function comprasPorCliente(ventas) {
    const conteoPorCliente = new Map();

    for (const venta of ventas) {
        const cantidad = conteoPorCliente.has(venta.cliente)
            ? conteoPorCliente.get(venta.cliente) + 1
            : 1;
        conteoPorCliente.set(venta.cliente, cantidad);
    }

    return conteoPorCliente;
}

function clientesRecurrentesMap(ventas) {
    const recurrentes = [];

    for (const [cliente, compras] of comprasPorCliente(ventas)) {
        if (compras > 1) {
            recurrentes.push(cliente);
        }
    }

    return recurrentes;
}

function comboRegaloFuerzaBruta(catalogo, valor) {
    for (let i = 0; i < catalogo.length; i += 1) {
        for (let j = i + 1; j < catalogo.length; j += 1) {
            if (catalogo[i].precio + catalogo[j].precio === valor) {
                return [catalogo[i], catalogo[j]];
            }
        }
    }

    return null;
}

function comboRegalo(catalogo, valor) {
    const preciosVistos = new Map();

    for (const producto of catalogo) {
        const complemento = valor - producto.precio;
        if (preciosVistos.has(complemento)) {
            return [preciosVistos.get(complemento), producto];
        }
        preciosVistos.set(producto.precio, producto);
    }

    return null;
}

function productoEstrellaPorCiudad(ventas) {
    const frecuenciasPorCiudad = new Map();

    for (const venta of ventas) {
        const ciudad = normalizarCiudad(venta.ciudad);
        const producto = normalizarProducto(venta.producto);

        if (!frecuenciasPorCiudad.has(ciudad)) {
            frecuenciasPorCiudad.set(ciudad, new Map());
        }

        const frecuenciasPorProducto = frecuenciasPorCiudad.get(ciudad);
        frecuenciasPorProducto.set(
            producto,
            (frecuenciasPorProducto.get(producto) || 0) + 1,
        );
    }

    const estrellasPorCiudad = new Map();

    for (const [ciudad, frecuenciasPorProducto] of frecuenciasPorCiudad) {
        let productoEstrella = null;
        let maximoVentas = 0;

        for (const [producto, frecuencia] of frecuenciasPorProducto) {
            if (frecuencia > maximoVentas) {
                productoEstrella = producto;
                maximoVentas = frecuencia;
            }
        }

        estrellasPorCiudad.set(ciudad, productoEstrella);
    }

    return estrellasPorCiudad;
}

function primerClienteUnico(ventas) {
    const comprasPorCliente = new Map();

    for (const venta of ventas) {
        const cliente = venta.cliente;
        comprasPorCliente.set(cliente, (comprasPorCliente.get(cliente) || 0) + 1);
    }

    for (const venta of ventas) {
        if (comprasPorCliente.get(venta.cliente) === 1) {
            return venta.cliente;
        }
    }

    return null;
}

function mejorSemana(ventas) {
    if (ventas.length === 0) return null;

    const resumenPorSemana = new Map();

    for (const venta of ventas) {
        const fecha = new Date(`${venta.fecha}T00:00:00.000Z`);
        if (
            Number.isNaN(fecha.getTime())
            || fecha.toISOString().slice(0, 10) !== venta.fecha
        ) {
            throw new RangeError(`Fecha de venta no válida: ${venta.fecha}`);
        }

        const diasDesdeLunes = (fecha.getUTCDay() + 6) % 7;
        fecha.setUTCDate(fecha.getUTCDate() - diasDesdeLunes);
        const inicioSemana = fecha.toISOString().slice(0, 10);
        const resumen = resumenPorSemana.get(inicioSemana) || {
            inicio: inicioSemana,
            fin: new Date(fecha.getTime() + 6 * 24 * 60 * 60 * 1000)
                .toISOString()
                .slice(0, 10),
            ventas: 0,
            total: 0,
        };

        resumen.ventas += 1;
        resumen.total += valorVenta(venta);
        resumenPorSemana.set(inicioSemana, resumen);
    }

    let mejor = null;
    for (const resumen of resumenPorSemana.values()) {
        if (
            mejor === null
            || resumen.total > mejor.total
            || (resumen.total === mejor.total && resumen.inicio < mejor.inicio)
        ) {
            mejor = resumen;
        }
    }

    return mejor;
}

function normalizarCiudad(ciudad) {
    return ciudad
        .trim()
        .replace(/\s+/g, ' ')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('es-CO');
}

function totalCiudadCadena(ventas, ciudad) {
    const ciudadNormalizada = normalizarCiudad(ciudad);

    return ventas
        .map((venta) => ({
            ciudad: normalizarCiudad(venta.ciudad),
            registro: venta,
        }))
        .filter((entrada) => entrada.ciudad === ciudadNormalizada)
        .map((entrada) => valorVenta(entrada.registro))
        .reduce((total, valor) => total + valor, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
    const ciudadNormalizada = normalizarCiudad(ciudad);
    let total = 0;

    for (const venta of ventas) {
        if (normalizarCiudad(venta.ciudad) === ciudadNormalizada) {
            total += valorVenta(venta);
        }
    }

    return total;
}