# Rendimiento del motor de analítica

## Alcance y método

Este informe clasifica las funciones de `src/analitica.js` y las utilidades de `src/generador.js`. Se excluyen los scripts de presentación y prueba. `n` es el número de ventas; `q` las coincidencias de un filtro; `c` las ciudades distintas; `p` los productos distintos; y `r` los clientes recurrentes.

Los tiempos se midieron con Node.js v22.22.1 y `performance.now()`, sobre un mismo conjunto generado de 10.000 ventas. Se hicieron cinco ejecuciones por función y se informa la mediana; la generación se realizó antes del cronómetro. Por su corta duración, los valores pequeños varían con el equipo y la carga del proceso. La generación de 10.000 ventas se midió aparte, también con cinco ejecuciones.

La columna de operaciones muestra conteos explícitos de las versiones instrumentadas cuando existen. Para las demás, la evidencia es la mediana en milisegundos. La memoria es espacio adicional, sin contar la entrada que recibe la función.

## Complejidad y evidencia

### Funciones optimizadas de clientes recurrentes

| Función | Qué hace | Tiempo | Espacio | Justificación y evidencia |
| --- | --- | --- | --- | --- |
| `clientesRecurrentesSet` | Encuentra clientes que aparecen más de una vez. | `O(n)` esperado | `O(u + r)`, peor caso `O(n)` | Un recorrido con `Set.has`/`Set.add`; 1,120 ms a 10.000 y 11,773 ms a 100.000. |
| `comprasPorCliente` | Cuenta las compras de cada cliente. | `O(n)` esperado | `O(u)`, peor caso `O(n)` | Un recorrido con `Map.has`/`get`/`set`; su costo temporal está incluido en la medición de `clientesRecurrentesMap`. |
| `clientesRecurrentesMap` | Devuelve clientes con conteo mayor que uno. | `O(n + u)`, esperado; `O(n)` | `O(u + r)`, peor caso `O(n)` | Cuenta ventas y recorre las claves del mapa; 1,495 ms a 10.000 y 11,067 ms a 100.000. |

| Función | Qué hace | Tiempo | Espacio | Justificación basada en el código | Evidencia con 10.000 ventas |
| --- | --- | --- | --- | --- | --- |
| `valorVenta` | Multiplica cantidad por precio. | `O(1)` | `O(1)` | Una multiplicación y un escalar de retorno. | 0,209 ms en 10.000 llamadas. |
| `registrarOperacion` | Incrementa el contador de instrumentación. | `O(1)` | `O(1)` adicional | Actualiza una propiedad del contador recibido; no crea una colección. | No se midió aisladamente. |
| `totalVendido` | Suma el valor de todas las ventas. | `O(n)` | `O(1)` | Un ciclo y un acumulador. | 0,204 ms. |
| `totalVendidoInstrumentado` | Suma el valor y cuenta visitas. | `O(n)` | `O(1)` adicional | Un ciclo; el contador se recibe del llamador. | 0,293 ms; 10.000 operaciones. |
| `unidadesVendidas` | Suma las unidades. | `O(n)` | `O(1)` | Un ciclo y un acumulador. | 0,338 ms. |
| `ventaMayor` | Busca la venta de mayor valor. | `O(n)` | `O(1)` | Un ciclo conserva únicamente la venta máxima. | 0,380 ms. |
| `ventaMayorInstrumentada` | Busca la venta máxima y cuenta visitas/comparaciones. | `O(n)` | `O(1)` adicional | Un ciclo y contador del llamador. | 0,344 ms; 20.001 operaciones, incluida la comprobación inicial de entrada vacía. |
| `primeraVentaInstrumentada` | Devuelve la primera venta. | `O(1)` | `O(1)` adicional | Consulta longitud e índice cero; no recorre la entrada. | 1 operación; el tiempo quedó bajo la resolución del cronómetro (0,000 ms). |
| `clientesRecurrentes` | Busca códigos de cliente repetidos. | `O(n³)` en el peor caso; alrededor de `O(n²)` con el generador | `O(r)`, peor caso `O(n)` | Los ciclos comparan parejas (`O(n²)`). `includes` puede recorrer la lista de recurrentes por cada pareja coincidente; en el peor orden de entrada añade otro factor lineal. La salida guarda hasta `r` códigos. | 309,618 ms. Los ciclos hacen 49.995.000 comparaciones de parejas; `includes` añade comparaciones. |
| `ticketPromedio` | Calcula total y promedio de ventas válidas. | `O(n)` | `O(1)` | Un ciclo usa dos acumuladores escalares. | 0,269 ms. |
| `ventasPorCiudad` | Suma ventas de una ciudad. | `O(n)` | `O(1)` | Un ciclo compara cada ciudad normalizada y acumula el valor. | 0,401 ms. |
| `totalCiudadCadena` | Normaliza, filtra, convierte a valores y suma una ciudad. | `O(n)` | `O(n)` | `map`, `filter`, segundo `map` y `reduce`: cuatro etapas lineales y tres arreglos intermedios de hasta `n` elementos. `O(4n)` se simplifica a `O(n)`. | 0,668 ms. |
| `totalCiudadUnaPasada` | Suma una ciudad en un único ciclo. | `O(n)` | `O(1)` | Un `for...of`, un acumulador y ningún arreglo intermedio. | 0,381 ms. |
| `ventasDelDia` | Devuelve ventas de una fecha. | `O(n)` | `O(q)`, peor caso `O(n)` | `filter` inspecciona todas las ventas y crea un arreglo con `q` coincidencias. | 0,116 ms. |
| `totalVendidoM` | Suma ventas con `reduce`. | `O(n)` | `O(1)` | `reduce` conserva un único acumulador; no crea arreglos. | 0,198 ms. |
| `unidadesVendidasM` | Extrae cantidades y las suma. | `O(n)` | `O(n)` | `map` crea un arreglo de `n` cantidades antes de `reduce`. | 0,142 ms. |
| `ventasPorCiudadM` | Filtra una ciudad y suma sus ventas. | `O(n)` | `O(q)`, peor caso `O(n)` | `filter` crea `q` ventas y `map` otro arreglo de `q` valores. | 0,301 ms. |
| `totalPorCiudad` | Agrupa ingresos por ciudad. | `O(n)` | `O(c)`, peor caso `O(n)` | Un `reduce` recorre ventas y conserva un acumulado por ciudad distinta. | 0,678 ms. |
| `totalPorCiudadInstrumentado` | Agrupa ingresos y cuenta operaciones. | `O(n)` | `O(c)` adicional | Un ciclo produce un objeto con una entrada por ciudad y actualiza el contador externo. | 0,719 ms; 20.000 operaciones. |
| `unidadesPorProducto` | Agrupa unidades por producto. | `O(n)` | `O(p)`, peor caso `O(n)` | Un `reduce` crea un acumulado por producto distinto. | 0,290 ms. |
| `topProductosPorValor` | Agrupa ingresos, ordena y devuelve los primeros `k`. | `O(n + p log p)` | `O(p)`, peor caso `O(n)` | Recorre ventas para agrupar; `Object.entries` crea pares de productos que luego se ordenan y transforman. | 0,308 ms; la muestra generada contiene cinco productos posibles. |
| `enteroAleatorio` | Genera un entero dentro de un rango. | `O(1)` | `O(1)` | Calcula un valor escalar con `Math.random` y `Math.floor`. | Incluido en la medición del generador. |
| `generarVentas` | Crea un arreglo de `n` ventas. | `O(n)` | `O(n)` | Un ciclo crea y guarda cada registro de venta. | 2,992 ms para generar 10.000 ventas. |

Las mediciones son evidencia de esta ejecución, no garantías de latencia. En funciones de pocos microsegundos, resolución del reloj, calentamiento del motor JavaScript y carga del equipo pueden alterar el orden relativo.

## Proyección a 1.000.000 de ventas

Para las funciones lineales se extrapola el tiempo medido con 10.000 ventas multiplicándolo por `1.000.000 / 10.000 = 100`. Se supone que el formato de datos y la cantidad de categorías se mantienen comparables. `clientesRecurrentes` usa como base la ejecución real de 100.000 ventas (42,392242 s) y el patrón observado con el generador; su proyección no representa el peor caso arbitrario.

| Función / consulta | Evidencia base | Proyección para 1.000.000 | Modelo |
| --- | ---: | ---: | --- |
| `totalVendido` | 0,204 ms / 10.000 | 20,4 ms | Lineal, ×100 |
| `totalVendidoInstrumentado` | 0,293 ms / 10.000 | 29,3 ms | Lineal, ×100 |
| `unidadesVendidas` | 0,338 ms / 10.000 | 33,8 ms | Lineal, ×100 |
| `ventaMayor` | 0,380 ms / 10.000 | 38,0 ms | Lineal, ×100 |
| `ventaMayorInstrumentada` | 0,344 ms / 10.000 | 34,4 ms | Lineal, ×100 |
| `ticketPromedio` | 0,269 ms / 10.000 | 26,9 ms | Lineal, ×100 |
| `ventasPorCiudad` | 0,401 ms / 10.000 | 40,1 ms | Lineal, ×100 |
| `totalCiudadCadena` | 0,668 ms / 10.000 | 66,8 ms | Lineal, ×100; memoria `O(n)` |
| `totalCiudadUnaPasada` | 0,381 ms / 10.000 | 38,1 ms | Lineal, ×100; memoria `O(1)` |
| `ventasDelDia` | 0,116 ms / 10.000 | 11,6 ms | Lineal, ×100 |
| `totalVendidoM` | 0,198 ms / 10.000 | 19,8 ms | Lineal, ×100 |
| `unidadesVendidasM` | 0,142 ms / 10.000 | 14,2 ms | Lineal, ×100 |
| `ventasPorCiudadM` | 0,301 ms / 10.000 | 30,1 ms | Lineal, ×100; memoria proporcional a coincidencias |
| `totalPorCiudad` | 0,678 ms / 10.000 | 67,8 ms | Lineal, ×100; categorías comparables |
| `totalPorCiudadInstrumentado` | 0,719 ms / 10.000 | 71,9 ms | Lineal, ×100; categorías comparables |
| `unidadesPorProducto` | 0,290 ms / 10.000 | 29,0 ms | Lineal, ×100; productos comparables |
| `topProductosPorValor` | 0,308 ms / 10.000 | 30,8 ms | Lineal aproximado si `p=5` se mantiene; de otro modo incluye `p log p` |
| `generarVentas` | 2,992 ms / 10.000 | 299,2 ms | Lineal, ×100; generación aparte del análisis |
| `valorVenta` | 0,209 ms / 10.000 llamadas | 20,9 ms / 1.000.000 llamadas | Una llamada es `O(1)` |
| `primeraVentaInstrumentada` | 1 operación, independiente de `n` | Tiempo constante; bajo resolución en la medición | `O(1)` |
| `clientesRecurrentes` | 42,392242 s / 100.000 | 4.239,224 s (aprox. 70,7 min) | Extrapolación ×100 del comportamiento observado |

Los tiempos proyectados de las funciones lineales son órdenes de magnitud estimados desde una muestra pequeña; no incluyen la lectura de datos, arranque del proceso ni salida del reporte. Para `clientesRecurrentes`, la ejecución con 10.000 ventas tardó 309,618 ms y con 100.000 tardó 42,392242 s. La proyección de un millón usa la segunda medición y factor 100; como el peor caso del algoritmo es `O(n³)`, una entrada con una distribución adversa puede tardar mucho más.

## Comparación de reporte v0.1 y v1.0

`src/medirReporte.js` ejecuta cada versión como proceso Node independiente en el mismo tamaño de historial. Se mide el tiempo de pared desde el lanzamiento hasta que termina y se captura la salida; incluye arranque de Node, generación aleatoria y presentación del reporte. Para cada tamaño se hicieron tres ejecuciones y se informa la mediana. `reporteV01.js` conserva el comportamiento del reporte anterior como referencia; v1.0 incluye además clientes recurrentes, estrellas, combo, cupón y mejor semana.

| Historial | v0.1 mediana | v1.0 mediana | Diferencia relativa v1.0 |
| ---: | ---: | ---: | ---: |
| 10.000 ventas | 119,908 ms | 127,440 ms | +6,3 % |
| 100.000 ventas | 198,793 ms | 239,084 ms | +20,3 % |

En esta ejecución v1.0 tarda algo más porque calcula y presenta más análisis; no se presenta como una reducción de tiempo frente a v0.1. Aun así, el proceso completo con 100.000 ventas tarda alrededor de 0,24 s, muy por debajo del límite de cinco segundos. Las funciones usadas por el reporte son lineales o constantes respecto a las ventas; el ranking ordena solo los productos distintos (`O(n + p log p)`), y `p` es cinco en el generador. No hay un recorrido cuadrático en el camino del reporte final.

## Riesgos

Ordenados por impacto al crecer el historial, considerando tiempo, memoria adicional y mediciones:

1. **`clientesRecurrentes` original:** mayor riesgo si se usa en producción. Con el generador pasó de 319,112 ms en 10.000 a una proyección de 31,91 s para 100.000; una ejecución anterior midió 42,392242 s. Compara `n(n-1)/2` parejas y `includes` agrega búsquedas; el peor caso estricto puede ser cúbico. Las alternativas Set y Map medidas quedan por debajo de un segundo para 100.000 ventas.
2. **`totalCiudadCadena`, `unidadesVendidasM` y `ventasPorCiudadM`:** tiempo lineal, pero crean arreglos proporcionales a `n` o a las coincidencias; presionan memoria en servidores limitados.
3. **`totalPorCiudad`, `unidadesPorProducto` y `topProductosPorValor`:** el tiempo es lineal más el ordenamiento de productos; memoria proporcional a categorías distintas. El costo aumenta si las claves dejan de ser pocas.
4. **Recorridos lineales con memoria constante:** sumas, máximo, promedio y consultas por ciudad/fecha tardan más al crecer `n`, pero conservan pocos escalares y su crecimiento es predecible.
5. **Operaciones constantes:** `valorVenta`, `registrarOperacion` y `primeraVentaInstrumentada` no aumentan el trabajo por el tamaño del historial.

## Plan de optimización

La primera prioridad era `clientesRecurrentes`: volvía a comparar parejas y buscaba resultados con `includes`. Esa optimización ya se implementó con `Set` y `Map`; la versión cuadrática queda como referencia.

| Variante | Tiempo medido (10.000) | Tiempo medido (100.000) | Proyección (1.000.000) | Tiempo esperado | Memoria adicional |
| --- | ---: | ---: | ---: | --- | --- |
| Original | 319,112 ms | Omitido; proyección 31,91 s | 3.191,12 s (aprox. 53,2 min), desde 10.000 con modelo cuadrático | `O(n²)` típico de los datos generados; hasta `O(n³)` en el peor caso por `includes` | `O(r)`; peor caso `O(n)` |
| `clientesRecurrentesSet` | 1,120 ms | 11,773 ms | 117,73 ms, desde 100.000 con modelo lineal | `O(n)` esperado | `O(u + r)`, peor caso `O(n)` |
| `comprasPorCliente` | Incluida en la medición de Map | Incluida en la medición de Map | No se proyecta aisladamente | `O(n)` esperado | `O(u)`, peor caso `O(n)` |
| `clientesRecurrentesMap` | 1,495 ms | 11,067 ms | 110,67 ms, desde 100.000 con modelo lineal | `O(n + u)`, esperado; `O(n)` | `O(u + r)`, peor caso `O(n)` |

Ambas alternativas optimizadas cumplen el límite de un segundo para 100.000 ventas. Se elige `clientesRecurrentesMap` para el reporte porque además de la lista de recurrentes deja disponible el número de compras por cliente; si solo se requiere detectar repeticiones, `Set` expresa esa intención de forma más directa. El costo de la optimización es guardar clientes distintos en memoria (`O(u)`), en lugar de repetir comparaciones cuadráticas o búsquedas con `includes`.

## Ventana deslizante y dos punteros

| Función | Qué hace | Tiempo | Espacio | Evidencia |
| --- | --- | --- | --- | --- |
| `mejorSemanaBruta(dias, k)` | Suma cada ventana de `k` días desde cero. | `O(nk)`; `O(n)` si `k` es fijo | `O(1)` | 0,692 ms para 100.000 días y `k = 7`. |
| `mejorSemana(dias, k)` | Mantiene la suma de una ventana y actualiza al avanzar. | `O(n)` | `O(1)` | 0,137 ms para 100.000 días y `k = 7`; coincidió con fuerza bruta. |
| `parMasCercano(precios, presupuesto)` | Ordena una copia y busca el mejor par con dos punteros. | `O(p log p)` por sort y `O(p)` de recorrido | `O(p)` | Verificado con los tres presupuestos solicitados; el catálogo contiene ocho artículos. |

El sort numérico se realiza sobre una copia para preservar el catálogo original; su tiempo `O(p log p)` domina el recorrido de dos punteros. Los tiempos de las funciones de ventana son medianas de tres ejecuciones, con los 100.000 datos generados antes de medir.

## Complejidad del reporte v1.0

| Función de integración | Tiempo | Espacio adicional | Justificación |
| --- | --- | --- | --- |
| `serieDiariaGenerada` | `O(n + d log d)` | `O(d)` | Agrupa n ventas por fecha en un Map y ordena las d fechas distintas. |
| `construirReporte` | `O(n + p log p + d log d)` esperado | `O(c + p + u + r + d)` | Ejecuta recorridos lineales, agrupa por categorías, ordena p productos y conserva agregados/resultados. No invoca algoritmos cuadráticos. |
| `cargarEntrada` | `O(n)` con argumento; `O(1)` con datos precargados | `O(n)` al generar; `O(1)` al usar muestra existente | Valida `process.argv`; genera n ventas solo cuando se solicita historial sintético. |
| `mostrarReporte` | `O(c + p + 1)` sobre los resultados resumidos | `O(c + p)` temporales para las tablas | Presenta agregados y limita la muestra de recurrentes a diez códigos. |

En estas expresiones, `d` es el número de fechas y `u` los clientes distintos. Con el generador actual las fechas están limitadas a treinta y `p` a cinco productos; por eso el trabajo de agrupación del reporte se comporta como lineal respecto a `n`. La medición completa v1.0 a 100.000 ventas fue 239,084 ms (mediana de tres procesos).

## Análisis de combos y frecuencias

| Función | Qué hace | Tiempo | Espacio | Justificación |
| --- | --- | --- | --- | --- |
| `comboRegalo` | Prueba pares distintos de productos que sumen el valor objetivo. | `O(m²)` | `O(1)` | Dos ciclos comparan hasta `m(m-1)/2` pares y usan espacio temporal constante. |
| `comboRegaloMap` | Busca el precio complementario entre productos vistos. | `O(m)` esperado | `O(m)` | Un recorrido y consultas promedio constantes en el Map de precios. |
| `productoEstrellaPorCiudad` | Cuenta frecuencias de producto por ciudad y devuelve el máximo. | `O(n)` esperado | `O(n)` | Un recorrido con Maps anidados y otro sobre las frecuencias agrupadas. |
| `primerClienteUnico` | Cuenta compras por cliente y devuelve el primero con una compra. | `O(n)` esperado | `O(u)` | Dos recorridos y un Map de clientes distintos. |

Las funciones se verificaron con catálogo, Día 1 y casos borde; sus latencias no se midieron. `m` es el número de productos del catálogo, `n` las ventas y `u` los clientes distintos.