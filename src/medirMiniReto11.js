const { performance } = require("node:perf_hooks");
const { mejorSemanaBruta, mejorSemana } = require("./analitica");

const dias = Array.from(
    { length: 100000 },
    () => Math.floor(Math.random() * 801) + 100
);

function medir(nombre, funcion, repeticiones = 3) {
    const tiempos = [];
    let resultado;

    for (let repeticion = 1; repeticion <= repeticiones; repeticion += 1) {
        const etiqueta = `${nombre} (100.000 días), ejecución ${repeticion}`;
        console.time(etiqueta);
        const inicio = performance.now();
        resultado = funcion(dias, 7);
        tiempos.push(performance.now() - inicio);
        console.timeEnd(etiqueta);
    }

    tiempos.sort((primero, segundo) => primero - segundo);
    return { resultado, medianaMs: Number(tiempos[1].toFixed(3)) };
}

const bruta = medir("mejorSemanaBruta", mejorSemanaBruta);
const deslizante = medir("mejorSemana", mejorSemana);
const coinciden =
    bruta.resultado.total === deslizante.resultado.total &&
    bruta.resultado.diaInicio === deslizante.resultado.diaInicio;

console.table([
    { función: "mejorSemanaBruta", n: dias.length, medianaMs: bruta.medianaMs },
    { función: "mejorSemana", n: dias.length, medianaMs: deslizante.medianaMs },
]);
console.log("Resultados coinciden:", coinciden);
if (!coinciden) process.exitCode = 1;