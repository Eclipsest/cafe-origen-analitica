const ventas = require("./datos.js");
const a = require("./analitica");
const { generarVentas } = require("./generador");

function verificar(nombre, condicion) {
    console.log(`${nombre}: ${condicion ? "OK" : "DIFERENTE"}`);
    if (!condicion) process.exitCode = 1;
}

function comparar(nombre, conCiclo, conMetodos) {
    verificar(
        `${nombre} (ciclo=${conCiclo}, métodos=${conMetodos})`,
        conCiclo === conMetodos
    );
}

function recurrentesCoinciden(datos) {
    const ordenar = (clientes) => JSON.stringify([...clientes].sort());
    const fuerzaBruta = ordenar(a.clientesRecurrentes(datos));
    const conSet = ordenar(a.clientesRecurrentesSet(datos));
    const conMap = ordenar(a.clientesRecurrentesMap(datos));
    return fuerzaBruta === conSet && conSet === conMap;
}

const casos = {
    "completo": ventas,
    "un elemento": [ventas[0]],
    "vacío": [],
};

for (const [nombre, datos] of Object.entries(casos)) {
    console.log(`\n--- ${nombre} ---`);
    comparar("totalVendido", a.totalVendido(datos), a.totalVendidoM(datos));
    comparar("unidadesVendidas", a.unidadesVendidas(datos), a.unidadesVendidasM(datos));
    comparar("ventasPorCiudad", a.ventasPorCiudad(datos, "Medellín"), a.ventasPorCiudadM(datos, "Medellín"));
}

const idsAntes = ventas.map((v) => v.id).join(",");
a.topProductosPorValor(ventas, 3);
a.totalPorCiudad(ventas);
a.unidadesPorProducto(ventas);
const idsDespues = ventas.map((v) => v.id).join(",");
verificar("Orden original intacto", idsAntes === idsDespues);

const ventasBogota = [
    { ciudad: "Bogotá", cantidad: 1, precio: 1000 },
    { ciudad: "Bogotá ", cantidad: 2, precio: 1000 },
];
const bogotaAgrupada = a.totalPorCiudad(ventasBogota);
verificar(
    "Bogotá y Bogotá con espacio quedan en un grupo",
    Object.keys(bogotaAgrupada).length === 1 && bogotaAgrupada.bogotá === 3000
);

const ventasInstrumentadas = [ventas[0]];
const contadorTotal = { operaciones: 0 };
const contadorMayor = { operaciones: 0 };
const contadorCiudad = { operaciones: 0 };
verificar(
    "totalVendido instrumentado cuenta una visita",
    a.totalVendidoInstrumentado(ventasInstrumentadas, contadorTotal) ===
        a.totalVendido(ventasInstrumentadas) && contadorTotal.operaciones === 1
);
verificar(
    "ventaMayor instrumentada cuenta visita y comparación",
    a.ventaMayorInstrumentada(ventasInstrumentadas, contadorMayor) ===
        a.ventaMayor(ventasInstrumentadas) && contadorMayor.operaciones === 3
);
const contadorMayorVacio = { operaciones: 0 };
verificar(
    "ventaMayor instrumentada cuenta la comprobación de arreglo vacío",
    a.ventaMayorInstrumentada([], contadorMayorVacio) === null &&
        contadorMayorVacio.operaciones === 1
);
verificar(
    "totalPorCiudad instrumentado cuenta visita y comprobación",
    JSON.stringify(a.totalPorCiudadInstrumentado(ventasInstrumentadas, contadorCiudad)) ===
        JSON.stringify(a.totalPorCiudad(ventasInstrumentadas)) && contadorCiudad.operaciones === 2
);
const contadorPrimera = { operaciones: 0 };
verificar(
    "primeraVenta instrumentada devuelve la primera venta y cuenta una operación",
    a.primeraVentaInstrumentada(ventasInstrumentadas, contadorPrimera) ===
        ventas[0] && contadorPrimera.operaciones === 1
);
const contadorPrimeraVacia = { operaciones: 0 };
verificar(
    "primeraVenta instrumentada acepta un arreglo vacío",
    a.primeraVentaInstrumentada([], contadorPrimeraVacia) === null &&
        contadorPrimeraVacia.operaciones === 1
);
verificar(
    "clientesRecurrentes encuentra C01, C02 y C03 en el Día 1",
    JSON.stringify(a.clientesRecurrentes(ventas)) ===
        JSON.stringify(["C01", "C02", "C03"])
);
verificar(
    "las tres versiones de clientes recurrentes coinciden en el Día 1",
    recurrentesCoinciden(ventas)
);
const ventasTrazaRecurrentes = ["C01", "C02", "C01", "C03", "C02"].map(
    (cliente, indice) => ({ id: indice + 1, cliente })
);
verificar(
    "clientesRecurrentes devuelve los clientes repetidos de la traza",
    JSON.stringify(a.clientesRecurrentes(ventasTrazaRecurrentes)) ===
        JSON.stringify(["C01", "C02"])
);
const ventasGeneradas5k = generarVentas(5000);
verificar(
    "las tres versiones de clientes recurrentes coinciden con 5.000 ventas generadas",
    recurrentesCoinciden(ventasGeneradas5k)
);

const ventasGeneradas = generarVentas(100);
const clavesVenta = ["id", "fecha", "cliente", "producto", "ciudad", "cantidad", "precio"];
verificar(
    "generador produce la cantidad solicitada y la estructura del Día 1",
    ventasGeneradas.length === 100 &&
        ventasGeneradas.every((venta) => clavesVenta.every((clave) => clave in venta))
);
verificar(
    "generador mantiene cantidad y valores de listas permitidas",
    ventasGeneradas.every((venta) =>
        venta.cantidad >= 1 &&
        venta.cantidad <= 5 &&
        ["Origen Huila 500 g", "Origen Nariño 250 g", "Prensa francesa", "Origen Sierra 500 g", "Molino manual"].includes(venta.producto) &&
        ["Medellín", "Bogotá", "Cali", "Pereira"].includes(venta.ciudad)
    )
);
const ventasGeneradas10k = generarVentas(10000);
const totalCiudadCadena10k = a.totalCiudadCadena(ventasGeneradas10k, "Medellín");
const totalCiudadUnaPasada10k = a.totalCiudadUnaPasada(ventasGeneradas10k, "Medellín");
verificar(
    "totalCiudadCadena y totalCiudadUnaPasada coinciden con 10.000 ventas",
    totalCiudadCadena10k === totalCiudadUnaPasada10k
);

const diaConVentas = a.ventasDelDia(ventas, "2026-09-01");
verificar("ventasDelDia encuentra ventas", diaConVentas.length === 2);

const diaSinVentas = a.ventasDelDia(ventas, "2026-09-07");
verificar(
    "ticketPromedio de un día sin ventas es 0, no NaN",
    diaSinVentas.length === 0 &&
        a.ticketPromedio(diaSinVentas) === 0 &&
        !Number.isNaN(a.ticketPromedio(diaSinVentas))
);