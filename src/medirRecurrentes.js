const { performance } = require("node:perf_hooks");
const { generarVentas } = require("./generador");
const {
    clientesRecurrentes,
    clientesRecurrentesSet,
    clientesRecurrentesMap,
} = require("./analitica");

const tamanos = [1000, 10000, 100000];
const resultados = [];

function mediana(valores) {
    const ordenados = [...valores].sort((a, b) => a - b);
    return ordenados[Math.floor(ordenados.length / 2)];
}

let tiempoOriginal10000;
const funciones = [
    ["original", clientesRecurrentes],
    ["Set", clientesRecurrentesSet],
    ["Map", clientesRecurrentesMap],
];

function medir(nombre, funcion, ventas, repeticiones = 3) {
    const tiempos = [];

    for (let repeticion = 1; repeticion <= repeticiones; repeticion += 1) {
        const etiqueta = `${nombre} n=${ventas.length} ejecución=${repeticion}`;
        console.time(etiqueta);
        const inicio = performance.now();
        funcion(ventas);
        console.timeEnd(etiqueta);
        tiempos.push(performance.now() - inicio);
    }

    return mediana(tiempos);
}

for (const n of tamanos) {
    const ventas = generarVentas(n);
    const fila = { ventas: n };

    for (const [nombre, funcion] of funciones) {
        if (nombre === "original" && n === 100000) {
            const estimacionMs = tiempoOriginal10000 * (n / 10000) ** 2;
            fila.original = `Omitida; proyección ${(estimacionMs / 1000).toFixed(2)} s`;
            continue;
        }

        const tiempoMs = medir(`${nombre} clientes recurrentes`, funcion, ventas);
        fila[nombre] = `${tiempoMs.toFixed(3)} ms`;

        if (nombre === "original" && n === 10000) {
            tiempoOriginal10000 = tiempoMs;
        }

        if (n === 100000 && (nombre === "Set" || nombre === "Map") && tiempoMs >= 1000) {
            console.error(`${nombre} superó el objetivo de un segundo: ${tiempoMs.toFixed(3)} ms`);
            process.exitCode = 1;
        }
    }

    resultados.push(fila);
}

console.table(resultados);