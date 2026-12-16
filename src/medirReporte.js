const { spawnSync } = require("node:child_process");
const { performance } = require("node:perf_hooks");
const path = require("node:path");

const tamanos = [10000, 100000];
const scripts = [
    ["v0.1", path.join(__dirname, "reporteV01.js")],
    ["v1.0", path.join(__dirname, "reporte.js")],
];

function mediana(valores) {
    const ordenados = [...valores].sort((primero, segundo) => primero - segundo);
    return ordenados[Math.floor(ordenados.length / 2)];
}

function medirProceso(script, n, repeticion) {
    const etiqueta = `${script.version} reporte n=${n}, ejecución=${repeticion}`;
    console.time(etiqueta);
    const inicio = performance.now();
    const proceso = spawnSync(process.execPath, [script.ruta, String(n)], {
        encoding: "utf8",
        maxBuffer: 2 * 1024 * 1024,
    });
    const tiempoMs = performance.now() - inicio;
    console.timeEnd(etiqueta);

    if (proceso.error) throw proceso.error;
    if (proceso.status !== 0) {
        throw new Error(`${script.version} falló para n=${n}: ${proceso.stderr}`);
    }

    return { tiempoMs, bytesSalida: Buffer.byteLength(proceso.stdout) };
}

const resultados = [];
for (const n of tamanos) {
    const mediciones = {};
    for (const [version, ruta] of scripts) {
        const script = { version, ruta };
        const ejecuciones = Array.from({ length: 3 }, (_, indice) =>
            medirProceso(script, n, indice + 1)
        );
        mediciones[version] = mediana(ejecuciones.map((ejecucion) => ejecucion.tiempoMs));
    }

    resultados.push({
        ventas: n,
        v0_1_ms: Number(mediciones["v0.1"].toFixed(3)),
        v1_0_ms: Number(mediciones["v1.0"].toFixed(3)),
        mejora: `${(mediciones["v0.1"] / mediciones["v1.0"]).toFixed(2)}x`,
    });
}

console.log("Mediana de tres ejecuciones; incluye arranque de Node, generación y salida capturada.");
console.table(resultados);