const { performance } = require("node:perf_hooks");
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

const tamanos = [1000, 2000, 4000, 8000, 16000];
const resultados = [];

function mediana(valores) {
    const ordenados = [...valores].sort((a, b) => a - b);
    return ordenados[Math.floor(ordenados.length / 2)];
}

function medir(n, repeticiones = 3) {
    const ventas = generarVentas(n);
    const tiempos = [];

    for (let repeticion = 1; repeticion <= repeticiones; repeticion += 1) {
        const etiqueta = `clientesRecurrentes n=${n} ejecución=${repeticion}`;
        console.time(etiqueta);
        const inicio = performance.now();
        clientesRecurrentes(ventas);
        const tiempo = performance.now() - inicio;
        console.timeEnd(etiqueta);
        tiempos.push(tiempo);
    }

    const tiempoMs = mediana(tiempos);
    const resultado = { n, tiempoMs: Number(tiempoMs.toFixed(3)) };
    resultados.push(resultado);
    return { ...resultado, tiempoMs };
}

for (const n of tamanos) medir(n);

const referencia = resultados[resultados.length - 1];
const factor100000 = (100000 / referencia.n) ** 2;
const estimacion100000Ms = referencia.tiempoMs * factor100000;
console.log(
    `Proyección cuadrática 100.000: ${(estimacion100000Ms / 1000).toFixed(3)} s ` +
        `(desde n=${referencia.n}; ejecución permitida solo si es menor a 120 s).`
);

if (estimacion100000Ms < 120000) {
    medir(100000, 1);
} else {
    console.log("No se ejecuta n=100.000 porque la proyección alcanza o supera 120 s.");
}

const medicion100000 = resultados.find((resultado) => resultado.n === 100000);
const fuenteMillon = medicion100000 || referencia;
const estimacionMillonMs =
    fuenteMillon.tiempoMs * (1000000 / fuenteMillon.n) ** 2;
console.log(
    `Proyección cuadrática 1.000.000: ${(estimacionMillonMs / 1000).toFixed(3)} s ` +
        `(desde n=${fuenteMillon.n}).`
);
console.table(resultados);