const ventas = require("./datos.js");
const a = require("./analitica");
const { generarVentas } = require("./generador");
const catalogo = require("./catalogo");
const { ventasDiariasSeptiembre } = require("./datosDiarios");
const { cargarEntrada, construirReporte } = require("./reporte");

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

const combo87000 = ["Origen Huila 500 g", "Origen Sierra 500 g"];
const combo61000 = ["Origen Nariño 250 g", "Taza de cerámica"];
verificar(
    "comboRegalo y comboRegaloMap encuentran el combo de 87.000",
    JSON.stringify(a.comboRegalo(catalogo, 87000)) === JSON.stringify(combo87000) &&
        JSON.stringify(a.comboRegaloMap(catalogo, 87000)) === JSON.stringify(combo87000)
);
verificar(
    "ambos métodos encuentran el combo de 61.000",
    JSON.stringify(a.comboRegalo(catalogo, 61000)) === JSON.stringify(combo61000) &&
        JSON.stringify(a.comboRegaloMap(catalogo, 61000)) === JSON.stringify(combo61000)
);
verificar(
    "ambos métodos devuelven null si no hay combinación o el catálogo está vacío",
    a.comboRegalo(catalogo, 10000) === null &&
        a.comboRegaloMap(catalogo, 10000) === null &&
        a.comboRegalo([], 87000) === null &&
        a.comboRegaloMap([], 87000) === null
);

const estrellasEsperadas = {
    Medellín: "Origen Huila 500 g",
    Bogotá: "Origen Nariño 250 g",
    Cali: "Prensa francesa",
    Pereira: "Origen Huila 500 g",
};
verificar(
    "productoEstrellaPorCiudad devuelve la estrella del Día 1",
    JSON.stringify(a.productoEstrellaPorCiudad(ventas)) ===
        JSON.stringify(estrellasEsperadas)
);
verificar(
    "productoEstrellaPorCiudad desempata por primera aparición y omite cantidad cero",
    JSON.stringify(a.productoEstrellaPorCiudad([
        { ciudad: "Cali", producto: "Café A", cantidad: 1 },
        { ciudad: "Cali", producto: "Café B", cantidad: 1 },
        { ciudad: "cali ", producto: "Café C", cantidad: 0 },
    ])) === JSON.stringify({ Cali: "Café A" })
);
verificar(
    "productoEstrellaPorCiudad acepta un arreglo vacío",
    JSON.stringify(a.productoEstrellaPorCiudad([])) === "{}"
);
verificar(
    "primerClienteUnico devuelve C04 y maneja entradas sin únicos",
    a.primerClienteUnico(ventas) === "C04" &&
        a.primerClienteUnico([]) === null &&
        a.primerClienteUnico([
            { cliente: "C01" },
            { cliente: "C01" },
        ]) === null
);

const semanaSeptiembreBruta = a.mejorSemanaBruta(ventasDiariasSeptiembre, 7);
const semanaSeptiembre = a.mejorSemana(ventasDiariasSeptiembre, 7);
verificar(
    "mejorSemana coincide con fuerza bruta para septiembre",
    JSON.stringify(semanaSeptiembre) === JSON.stringify(semanaSeptiembreBruta)
);
verificar(
    "mejorSemana de septiembre inicia el día 24 y suma 3.670",
    JSON.stringify(semanaSeptiembre) === JSON.stringify({ total: 3670, diaInicio: 24 })
);
const diasGenerados100k = Array.from(
    { length: 100000 },
    () => Math.floor(Math.random() * 801) + 100
);
const semanaGeneradaBruta = a.mejorSemanaBruta(diasGenerados100k, 7);
const semanaGenerada = a.mejorSemana(diasGenerados100k, 7);
verificar(
    "mejorSemana coincide con fuerza bruta para 100.000 días generados",
    JSON.stringify(semanaGenerada) === JSON.stringify(semanaGeneradaBruta)
);
verificar(
    "mejorSemana maneja ventanas inválidas",
    a.mejorSemana([], 1) === null &&
        a.mejorSemana(ventasDiariasSeptiembre, 31) === null &&
        a.mejorSemanaBruta(ventasDiariasSeptiembre, 0) === null
);

const par100000 = a.parMasCercano(catalogo, 100000);
const par140000 = a.parMasCercano(catalogo, 140000);
verificar(
    "parMasCercano devuelve pares dentro de presupuesto",
    par100000 !== null && par100000.total <= 100000 &&
        par140000 !== null && par140000.total <= 140000
);
verificar(
    "parMasCercano devuelve los pares óptimos pedidos",
    JSON.stringify(par100000) === JSON.stringify({
        productos: ["Filtros de papel x100", "Origen Huila 1 kg"],
        precios: [18000, 79000],
        total: 97000,
    }) && JSON.stringify(par140000) === JSON.stringify({
        productos: ["Origen Sierra 500 g", "Prensa francesa"],
        precios: [45000, 95000],
        total: 140000,
    })
);
verificar(
    "parMasCercano devuelve null si el presupuesto no alcanza",
    a.parMasCercano(catalogo, 40000) === null &&
        a.parMasCercano([], 100000) === null
);
verificar(
    "parMasCercano no modifica el catálogo",
    catalogo[0].producto === "Origen Nariño 250 g"
);
const entradaReporteReal = cargarEntrada(undefined);
const reporteIntegrado = construirReporte(
    entradaReporteReal.ventas,
    entradaReporteReal.serieDiaria,
    entradaReporteReal.fuente
);
verificar(
    "reporte integrado contiene las secciones v1.0",
    reporteIntegrado.cantidadVentas === ventas.length &&
        reporteIntegrado.recurrentes.length > 0 &&
        Object.keys(reporteIntegrado.estrellasPorCiudad).length > 0 &&
        reporteIntegrado.comboRegalo.total === 87000 &&
        reporteIntegrado.clienteParaCupon === "C04" &&
        reporteIntegrado.semana.diaInicio === 24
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