const datosDia1 = require("./datos");
const { generarVentas } = require("./generador");
const {
    valorVenta,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia,
} = require("./analitica");

function pesos(valor) {
    return `$${Math.round(valor).toLocaleString("es-CO")}`;
}

function reporteV01(ventas) {
    const top = topProductosPorValor(ventas, 3).map((producto) => ({
        producto,
        total: ventas
            .filter((venta) => venta.producto.trim() === producto)
            .reduce((suma, venta) => suma + valorVenta(venta), 0),
    }));

    return {
        total: totalVendido(ventas),
        unidades: unidadesVendidas(ventas),
        promedio: ticketPromedio(ventas),
        ventaMayor: ventaMayor(ventas),
        porCiudad: totalPorCiudad(ventas),
        porProducto: unidadesPorProducto(ventas),
        top,
        diaConVentas: ventasDelDia(ventas, "2026-09-01"),
        diaSinVentas: ventasDelDia(ventas, "2026-09-07"),
    };
}

function mostrar(ventas) {
    const reporte = reporteV01(ventas);
    console.log("REPORTE CAFÉ ORIGEN v0.1");
    console.table([
        {
            Ventas: ventas.length,
            Total: pesos(reporte.total),
            Unidades: reporte.unidades,
            Promedio: pesos(reporte.promedio),
            "Venta mayor": reporte.ventaMayor ? pesos(valorVenta(reporte.ventaMayor)) : "Sin ventas",
        },
    ]);
    console.table(Object.entries(reporte.porCiudad).map(([ciudad, total]) => ({ ciudad, total: pesos(total) })));
    console.table(Object.entries(reporte.porProducto).map(([producto, unidades]) => ({ producto, unidades })));
    console.table(reporte.top.map((fila) => ({ producto: fila.producto, total: pesos(fila.total) })));
    console.log("Día con ventas:", reporte.diaConVentas.length);
    console.log("Día sin ventas:", reporte.diaSinVentas.length);
}

function cargarVentas(argumento) {
    if (argumento === undefined) return datosDia1;
    if (!/^(0|[1-9]\d*)$/.test(argumento)) {
        throw new RangeError("El argumento debe ser un entero no negativo.");
    }
    return generarVentas(Number(argumento));
}

if (require.main === module) {
    try {
        mostrar(cargarVentas(process.argv[2]));
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}

module.exports = { reporteV01 };