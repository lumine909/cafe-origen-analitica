const {ventas} = require("./datos.js")

const{isDeepStrictEqual} = require("node:util")

const {
    totalVendido,
    unidadesVendidas,
    ventasporCiudad,
    totalPorCiudad,
    totalPorCiudadM,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
} = require("./analitica.js")

function verificarIndicador(nombre, resultadoCiclo, resultadoMetodos) {
    if (isDeepStrictEqual(resultadoCiclo, resultadoMetodos)) {
        console.log(`${nombre}: OK`);
    } else {
        console.log(`${nombre}: DIFERENTE`);
    }
}

verificarIndicador("Total vendido", totalVendido(ventas), totalVendidoM(ventas));
verificarIndicador("Unidades vendidas", unidadesVendidas(ventas), unidadesVendidasM(ventas));
verificarIndicador("Ventas por ciudad", ventasporCiudad(ventas), ventasPorCiudadM(ventas));
verificarIndicador("Total por ciudad", totalPorCiudad(ventas), totalPorCiudadM(ventas));

