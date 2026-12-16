const ventasDia1 = require("./datos");
const catalogo = require("./catalogo");
const { ventasDiariasSeptiembre } = require("./datosDiarios");
const { generarVentas } = require("./generador");
const analitica = require("./analitica");

const fechasSeptiembre = ventasDiariasSeptiembre.map((_, indice) =>
    `2026-09-${String(indice + 1).padStart(2, "0")}`
);

function serieDiariaGenerada(ventas) {
    const totalesPorFecha = new Map();

    for (const venta of ventas) {
        totalesPorFecha.set(
            venta.fecha,
            (totalesPorFecha.get(venta.fecha) || 0) + analitica.valorVenta(venta)
        );
    }

    const fechas = [...totalesPorFecha.keys()].sort();
    return {
        fechas,
        totales: fechas.map((fecha) => totalesPorFecha.get(fecha)),
        factorMonetario: 1,
        unidad: "pesos",
    };
}

function construirReporte(ventas, serieDiaria, fuente) {
    const totalesPorProducto = new Map();
    for (const venta of ventas) {
        const producto = venta.producto.trim();
        totalesPorProducto.set(
            producto,
            (totalesPorProducto.get(producto) || 0) + analitica.valorVenta(venta)
        );
    }

    const comboProductos = analitica.comboRegaloMap(catalogo, 87000);
    const comboRegalo = comboProductos
        ? {
              productos: comboProductos,
              total: comboProductos.reduce(
                  (suma, nombre) =>
                      suma + catalogo.find((articulo) => articulo.producto === nombre).precio,
                  0
              ),
          }
        : null;
    const semana = analitica.mejorSemana(serieDiaria.totales, 7);

    return {
        fuente,
        cantidadVentas: ventas.length,
        total: analitica.totalVendido(ventas),
        unidades: analitica.unidadesVendidas(ventas),
        promedio: analitica.ticketPromedio(ventas),
        ventaMasAlta: analitica.ventaMayor(ventas),
        totalesPorCiudad: analitica.totalPorCiudad(ventas),
        unidadesPorProducto: analitica.unidadesPorProducto(ventas),
        topProductos: analitica.topProductosPorValor(ventas, 3).map((producto) => ({
            producto,
            total: totalesPorProducto.get(producto) || 0,
        })),
        recurrentes: analitica.clientesRecurrentesMap(ventas),
        estrellasPorCiudad: analitica.productoEstrellaPorCiudad(ventas),
        comboRegalo,
        clienteParaCupon: analitica.primerClienteUnico(ventas),
        semana: semana
            ? {
                  ...semana,
                  fechaInicio: serieDiaria.fechas[semana.diaInicio - 1],
                  fechaFin: serieDiaria.fechas[semana.diaInicio + 5],
                  factorMonetario: serieDiaria.factorMonetario,
                  unidad: serieDiaria.unidad,
              }
            : null,
    };
}

function mostrarPesos(valor) {
    return `$${Math.round(valor).toLocaleString("es-CO")}`;
}

function mostrarReporte(reporte) {
    console.log("==============================================");
    console.log("        REPORTE DE VENTAS - CAFÉ ORIGEN");
    console.log("==============================================");
    console.log(`Fuente: ${reporte.fuente}`);

    console.log("\nRESUMEN GENERAL");
    console.table([
        {
            "Ventas registradas": reporte.cantidadVentas.toLocaleString("es-CO"),
            "Total vendido": mostrarPesos(reporte.total),
            "Unidades vendidas": reporte.unidades.toLocaleString("es-CO"),
            "Ticket promedio": mostrarPesos(reporte.promedio),
            "Venta mayor": reporte.ventaMasAlta
                ? mostrarPesos(analitica.valorVenta(reporte.ventaMasAlta))
                : "Sin ventas",
        },
    ]);

    console.log("\nVENTAS POR CIUDAD");
    console.table(
        Object.entries(reporte.totalesPorCiudad).map(([ciudad, total]) => ({
            Ciudad: ciudad.charAt(0).toUpperCase() + ciudad.slice(1),
            "Total vendido": mostrarPesos(total),
        }))
    );

    console.log("\nUNIDADES POR PRODUCTO");
    console.table(
        Object.entries(reporte.unidadesPorProducto).map(([producto, unidades]) => ({
            Producto: producto,
            Unidades: unidades.toLocaleString("es-CO"),
        }))
    );

    console.log("\nTOP 3 PRODUCTOS POR VALOR");
    console.table(
        reporte.topProductos.map(({ producto, total }, indice) => ({
            Posición: indice + 1,
            Producto: producto,
            "Total vendido": mostrarPesos(total),
        }))
    );

    console.log("\nCLIENTES RECURRENTES");
    console.log(`Clientes con más de una compra: ${reporte.recurrentes.length}`);
    console.log(
        `Muestra: ${reporte.recurrentes.slice(0, 10).join(", ") || "Sin clientes recurrentes"}`
    );
    if (reporte.recurrentes.length > 10) {
        console.log(`Se muestran 10 de ${reporte.recurrentes.length} clientes.`);
    }

    console.log("\nPRODUCTO ESTRELLA POR CIUDAD");
    console.table(
        Object.entries(reporte.estrellasPorCiudad).map(([ciudad, producto]) => ({
            Ciudad: ciudad,
            "Producto estrella": producto,
        }))
    );

    console.log("\nCOMBO DE REGALO SUGERIDO ($87.000)");
    if (reporte.comboRegalo) {
        console.log(
            `${reporte.comboRegalo.productos.join(" + ")} = ${mostrarPesos(
                reporte.comboRegalo.total
            )}`
        );
    } else {
        console.log("No hay una combinación disponible.");
    }

    console.log("\nCLIENTE PARA CUPÓN DE REGRESO");
    console.log(reporte.clienteParaCupon || "No hay clientes con una sola compra.");

    console.log("\nMEJOR SEMANA (7 DÍAS)");
    if (reporte.semana) {
        console.log(
            `${reporte.semana.fechaInicio} a ${reporte.semana.fechaFin}: ${mostrarPesos(
                reporte.semana.total * reporte.semana.factorMonetario
            )} (${reporte.semana.unidad})`
        );
    } else {
        console.log("No hay siete días consecutivos disponibles.");
    }
}

function cargarEntrada(argumento) {
    if (argumento === undefined) {
        return {
            ventas: ventasDia1,
            serieDiaria: {
                fechas: fechasSeptiembre,
                totales: ventasDiariasSeptiembre,
                factorMonetario: 1000,
                unidad: "miles de pesos",
            },
            fuente: "datos reales del Día 1 y totales diarios de septiembre",
        };
    }

    if (!/^(0|[1-9]\d*)$/.test(argumento)) {
        throw new RangeError("El argumento debe ser un entero no negativo, por ejemplo 100000.");
    }

    const ventas = generarVentas(Number(argumento));
    return {
        ventas,
        serieDiaria: serieDiariaGenerada(ventas),
        fuente: `historial generado (${ventas.length.toLocaleString("es-CO")} ventas)`,
    };
}

if (require.main === module) {
    try {
        const entrada = cargarEntrada(process.argv[2]);
        mostrarReporte(construirReporte(entrada.ventas, entrada.serieDiaria, entrada.fuente));
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}

module.exports = { construirReporte, cargarEntrada, mostrarReporte, serieDiariaGenerada };