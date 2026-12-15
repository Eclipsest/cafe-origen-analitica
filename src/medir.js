const { generarVentas } = require("./generador");
const {
    totalVendidoInstrumentado,
    ventaMayorInstrumentada,
    totalPorCiudadInstrumentado,
    primeraVentaInstrumentada,
} = require("./analitica");

const tamanos = [100, 1000, 10000, 100000];

function contarOperaciones(funcion, ventas) {
    const contador = { operaciones: 0 };
    funcion(ventas, contador);
    return contador.operaciones;
}

const resultados = tamanos.map((n) => {
    const ventas = generarVentas(n);

    return {
        n,
        totalVendido: contarOperaciones(totalVendidoInstrumentado, ventas),
        ventaMayor: contarOperaciones(ventaMayorInstrumentada, ventas),
        totalPorCiudad: contarOperaciones(totalPorCiudadInstrumentado, ventas),
        primeraVenta: contarOperaciones(primeraVentaInstrumentada, ventas),
    };
});

console.table(resultados);