# Café Origen Analytics

Motor de analítica de ventas para el equipo comercial de Café Origen. El reporte integra indicadores, clientes, productos y planificación semanal en una sola ejecución de Node.js, sin dependencias externas.

## Requisitos

- Node.js 18 o posterior.
- No se requieren paquetes npm.

## Ejecutar el reporte

Desde la raíz del repositorio:

```bash
node src/reporte.js
```

Sin argumento, usa las ventas reales del Día 1 y los totales diarios de septiembre. Para crear un historial de prueba de un tamaño específico:

```bash
node src/reporte.js 100000
```

El argumento debe ser un entero no negativo. El generador usa productos y precios definidos, ciudades fijas y clientes, cantidades y fechas aleatorios dentro de los rangos del proyecto.

## Qué responde

- ¿Cuánto se vendió, cuántas unidades y cuál fue el ticket promedio?
- ¿Cuál fue la venta de mayor valor?
- ¿Cómo se distribuyen los ingresos por ciudad y las unidades por producto?
- ¿Qué tres productos generaron más ingresos?
- ¿Qué clientes compraron más de una vez?
- ¿Cuál es el producto más vendido por ciudad?
- ¿Qué combo de dos productos suma el valor de una tarjeta de $87.000?
- ¿A qué cliente de compra única se le puede enviar un cupón?
- ¿Cuál fue la mejor semana consecutiva de siete días?

## Verificación y mediciones

Ejecuta la batería de equivalencia y casos borde:

```bash
node src/verificar.js
```

Mediciones reproducibles:

```bash
node src/medir.js
node src/medirRecurrentes.js
node src/medirMiniReto11.js
node src/medirReporte.js
```

`medirReporte.js` compara el cálculo del reporte v0.1 con el proceso completo v1.0 en 10.000 y 100.000 ventas. La línea base `reporteV01.js` se conserva solo para esa comparación.

## Estructura

```text
src/
	analitica.js          Indicadores, Map/Set, ventanas y búsqueda de pares
	catalogo.js           Productos y precios
	datos.js              Ventas del Día 1
	datosDiarios.js       Totales diarios de septiembre
	explorar.js           Inspección rápida de la muestra
	generador.js          Historiales sintéticos
	medir.js              Contadores de operaciones del MiniReto 5
	medirMiniReto11.js     Tiempos de ventana deslizante
	medirRecurrentes.js   Comparación de fuerza bruta, Set y Map
	medirReporte.js       Comparación de reporte v0.1 y v1.0
	reporte.js            Punto de entrada del reporte v1.0
	reporteV01.js         Línea base histórica para mediciones
	verificar.js          Pruebas y casos borde
README.md               Guía de ejecución
RENDIMIENTO.md          Complejidad, evidencia y proyecciones
bitacora.md             Trazas, decisiones y resumen de MiniRetos
```

## Rendimiento

Las complejidades, mediciones, proyecciones y riesgos están documentados en [RENDIMIENTO.md](RENDIMIENTO.md). La bitácora [bitacora.md](bitacora.md) reúne las trazas y decisiones de desarrollo.
