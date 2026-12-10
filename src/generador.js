const productos = [
    { nombre: 'Origen Huila 500 g', precio: 42000 },
    { nombre: 'Origen Nariño 250 g', precio: 26000 },
    { nombre: 'Prensa Francesa', precio: 95000 },
    { nombre: 'Origen Sierra 500 g', precio: 45000 },
    { nombre: 'Molino manual', precio: 120000 },
];

const ciudades = ['Medellin', 'Bogota', 'Cali', 'Pereira', 'Bogotá'];
const fechaInicio = Date.UTC(2026, 8, 1);
const diasDeTemporada = 90;

function enteroAleatorio(minimo, maximo) {
    return Math.floor(Math.random() * (maximo - minimo + 1)) + minimo;
}

function elegir(lista) {
    return lista[enteroAleatorio(0, lista.length - 1)];
}

function generarVentas(n) {
    if (!Number.isInteger(n) || n < 1) return [];

    const cantidadClientes = Math.max(1, Math.floor(n / 3));
    const clientes = Array.from(
        { length: cantidadClientes },
        (_, indice) => `C${String(indice + 1).padStart(2, '0')}`,
    );

    return Array.from({ length: n }, (_, indice) => {
        const producto = elegir(productos);
        const fecha = new Date(
            fechaInicio + enteroAleatorio(0, diasDeTemporada - 1) * 24 * 60 * 60 * 1000,
        ).toISOString().slice(0, 10);
        return {
            id: indice + 1,
            fecha,
            cliente: elegir(clientes),
            producto: producto.nombre,
            ciudad: elegir(ciudades),
            cantidad: enteroAleatorio(1, 5),
            precio: producto.precio,
        };
    });
}

module.exports = { generarVentas };
