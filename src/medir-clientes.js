const { generarVentas } = require('./generador');
const {
    clientesRecurrentes,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap,
} = require('./analitica');

const tamanos = [1000, 10000, 100000];
const mediciones = [];

for (const n of tamanos) {
    const ventas = generarVentas(n);
    const funciones = n <= 10000
        ? [
            ['Original O(n²)', clientesRecurrentes],
            ['Set O(n)', clientesRecurrentesSet],
            ['Conteo Map', comprasPorCliente],
            ['Map O(n)', clientesRecurrentesMap],
        ]
        : [
            ['Set O(n)', clientesRecurrentesSet],
            ['Conteo Map', comprasPorCliente],
            ['Map O(n)', clientesRecurrentesMap],
        ];

    for (const [nombre, funcion] of funciones) {
        const etiqueta = `${nombre}, n=${n}`;
        console.time(etiqueta);
        const resultado = funcion(ventas);
        console.timeEnd(etiqueta);
        mediciones.push({
            n,
            version: nombre,
            elementosResultado: resultado instanceof Map ? resultado.size : resultado.length,
        });
    }
}

console.table(mediciones);
