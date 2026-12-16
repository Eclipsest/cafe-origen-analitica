
| MiniReto | Qué se construyó | Estrategia aplicada |
| ---: | --- | --- |
| 1 | Estructura inicial y exploración del conjunto de ventas. | Identificar campos, volumen y casos borde antes de calcular. |
| 2 | Indicadores básicos y trazas manuales. | Descomponer cálculos y comprobarlos con ejemplos pequeños. |
| 3 | Versiones con ciclos y métodos; agrupaciones. | Comparar resultados equivalentes y usar métodos cuando aclaran la transformación. |
| 4 | Primer reporte de ventas v0.1. | Integrar indicadores en tablas legibles. |
| 5 | Generador e instrumentación de operaciones. | Predecir crecimiento, contar operaciones y medir tamaños crecientes. |
| 6 | Búsqueda original de clientes recurrentes. | Implementar fuerza bruta, trazar parejas y medir su crecimiento. |
| 7 | Consulta por ciudad encadenada y de una pasada. | Comparar recorridos y arreglos intermedios según memoria disponible. |
| 8 | Informe de rendimiento v0.2. | Clasificar tiempo/espacio, proyectar desde mediciones, ordenar riesgos y solicitar revisión. |
| 9 | Alternativas de clientes recurrentes con Set y Map. | Guardar vistos o frecuencias para evitar comparaciones repetidas. |
| 10 | Combo de regalo, producto estrella y cliente único. | Usar Map para complementos/frecuencias y dos recorridos para respetar el orden de entrada. |
| 11 | Mejor semana y par bajo presupuesto. | Reutilizar la suma de ventana y ordenar una copia para mover dos punteros. |
| 12 | Reporte integrado v1.0 y documentación de entrega. | Componer funciones optimizadas, leer `process.argv`, medir versiones y verificar desde clon limpio. |

## Mediciones de entrega v1.0

`src/medirReporte.js` lanzó cada versión como proceso separado, incluyó generación y salida capturada, y calculó la mediana de tres ejecuciones:

| Ventas | v0.1 | v1.0 | Diferencia |
| ---: | ---: | ---: | ---: |
| 10.000 | 119,908 ms | 127,440 ms | v1.0 +6,3 % |
| 100.000 | 198,793 ms | 239,084 ms | v1.0 +20,3 % |

El v1.0 tarda más porque añade clientes recurrentes, producto estrella, combo de regalo, cliente para cupón y mejor semana. Aun así, el reporte de 100.000 ventas quedó muy por debajo del límite de cinco segundos. No se afirma una reducción de tiempo frente a v0.1: la mejora es que responde más preguntas manteniendo la latencia objetivo. El reporte final no ejecuta las funciones de fuerza bruta.

| MiniReto | Qué se construyó | Estrategia aplicada |
| ---: | --- | --- |
| 1 | Estructura inicial y exploración del conjunto de ventas. | Identificar campos, volumen y casos borde antes de calcular. |
| 2 | Indicadores básicos y trazas manuales. | Descomponer cálculos y comprobarlos con ejemplos pequeños. |
| 3 | Versiones con ciclos y métodos; agrupaciones. | Comparar resultados equivalentes y usar métodos cuando aclaran la transformación. |
| 4 | Primer reporte de ventas v0.1. | Integrar indicadores en tablas legibles. |
| 5 | Generador e instrumentación de operaciones. | Predecir crecimiento, contar operaciones y medir tamaños crecientes. |
| 6 | Búsqueda original de clientes recurrentes. | Implementar fuerza bruta, trazar parejas y medir su crecimiento. |
| 7 | Consulta por ciudad encadenada y de una pasada. | Comparar recorridos y arreglos intermedios según memoria disponible. |
| 8 | Informe de rendimiento v0.2. | Clasificar tiempo/espacio, proyectar desde mediciones, ordenar riesgos y solicitar revisión. |
| 9 | Alternativas de clientes recurrentes con Set y Map. | Guardar vistos o frecuencias para evitar comparaciones repetidas. |
| 10 | Combo de regalo, producto estrella y cliente único. | Usar Map para complementos/frecuencias y dos recorridos para respetar el orden de entrada. |
| 11 | Mejor semana y par bajo presupuesto. | Reutilizar la suma de ventana y ordenar una copia para mover dos punteros. |
| 12 | Reporte integrado v1.0 y documentación de entrega. | Componer funciones optimizadas, leer `process.argv`, medir versiones y verificar desde clon limpio. |

El reporte final usa agregaciones lineales o constantes respecto a las ventas; las soluciones por fuerza bruta se conservan para comparar y probar, pero no se invocan desde la entrega v1.0.
## Diccionario de datos

* **id**: `Number` — Identificador único de cada registro de venta.
* **cliente**: `String` — Código o identificador del cliente (ej. "C01", "C02").
* **producto**: `String` — Nombre, variedad, origen y presentación del producto o accesorio.
* **ciudad**: `String` — Ciudad de destino o ubicación de la transacción.
* **cantidad**: `Number` — Número de unidades del producto adquiridas.
* **precio**: `Number` — Valor monetario unitario o total del producto en pesos colombianos.[cite: 1]

## Casos borde detectados

* **Inconsistencia de formato en ciudades (mayúsculas y espacios sobrantes):**
  * **Decisión:** Quitar espacios al inicio y al final, y convertir los nombres a minúsculas antes de comparar o agrupar. Así, `"Bogotá"` y `"Bogotá "` quedan en el mismo grupo. Esta normalización no corrige diferencias de ortografía ni agrega tildes.

* **Repetición de códigos de cliente (`C01`, `C02`, `C03`):**
  * **Decisión:** Mantener los registros porque un mismo cliente puede realizar múltiples compras en distintos momentos (no es un error de clave primaria, ya que cada venta tiene su propio `id`). Se utilizará este campo para agrupar compras y calcular la frecuencia o el valor total por cliente.

* **Registro con cantidad en cero (`id: 8`, `cantidad: 0`):**
  * **Decisión:** Excluir el registro del cálculo de ingresos y unidades vendidas (o filtrarlo como venta nula/cancelada), ya que una transacción de 0 unidades no representa una venta efectiva y distorsionaría el promedio de ventas.

## Verificación manual (Tablas de traza)

## Predicción antes de medir operaciones
### Predicción para tamaños crecientes

Antes de ejecutar `src/medir.js`, predigo que al multiplicar `n` por 10, `totalVendido` y `totalPorCiudad` multiplicarán sus operaciones por 10. `ventaMayor` cuenta una comprobación inicial y dos operaciones por venta, así que su conteo es `2n + 1` y el factor se acercará a 10. `primeraVentaInstrumentada` cuenta una operación fija, por lo que su conteo no crecerá.

| Función | Operaciones previstas | Factor al multiplicar `n` por 10 | Complejidad prevista |
| --- | ---: | ---: | --- |
| `totalVendidoInstrumentado` | `n` | `10×` | `O(n)` |
| `ventaMayorInstrumentada` | `2n + 1` | Aproximadamente `10×` | `O(n)` |
| `totalPorCiudadInstrumentado` | `2n` | `10×` | `O(n)` |
| `primeraVentaInstrumentada` | `1` | `1×` | `O(1)` |

La instrumentación cuenta visitas y comparaciones/decisiones declaradas por cada algoritmo; no cuenta las operaciones aritméticas ni la normalización de texto. Ninguna de estas cuatro funciones tiene ciclos anidados, por lo que no se predice `O(n²)`.

**Predicción:** Si `n` se multiplica por 10, el número de operaciones de `totalVendido`, `ventaMayor` y `totalPorCiudad` se multiplicará aproximadamente por 10, porque las tres funciones recorren las ventas una sola vez. `totalVendido` cuenta una operación por elemento; `ventaMayor` cuenta una visita y una comparación por elemento, además de la comprobación inicial de arreglo vacío; y `totalPorCiudad` cuenta una visita y una comprobación de agrupación por elemento.

Cada función instrumentada recibe un contador con la forma `{ operaciones: 0 }`. Se suma 1 por cada elemento visitado y por cada comparación o decisión indicada arriba; los cálculos aritméticos y la normalización de texto no se cuentan.

**Medición:** Con las 12 ventas actuales se contaron 12 operaciones en `totalVendido`, 25 en `ventaMayor` y 24 en `totalPorCiudad`. Al repetir las ventas 10 veces (120 elementos), los conteos fueron 120, 241 y 240, respectivamente. Los factores observados son 10×, 9,64× y 10×; el conteo adicional fijo de `ventaMayor` es su comprobación inicial de arreglo vacío.

## Medición con tamaños crecientes

Se ejecutó `node src/medir.js` con los tamaños solicitados. Los conteos coinciden con las fórmulas previstas:

| `n` | `totalVendido` | `ventaMayor` | `totalPorCiudad` | `primeraVenta` |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 100 | 201 | 200 | 1 |
| 1.000 | 1.000 | 2.001 | 2.000 | 1 |
| 10.000 | 10.000 | 20.001 | 20.000 | 1 |
| 100.000 | 100.000 | 200.001 | 200.000 | 1 |

Al aumentar `n` diez veces, `totalVendido` y `totalPorCiudad` aumentan exactamente diez veces. `ventaMayor` sigue la fórmula `2n + 1`; sus factores entre filas son aproximadamente 9,96, 10,00 y 10,00, y el término fijo no cambia su clase lineal. `primeraVenta` conserva una operación para todos los tamaños. Por tanto, las funciones medidas se clasifican como `O(n)`, `O(n)`, `O(n)` y `O(1)`, respectivamente; ninguna de estas cuatro es `O(n²)`. El código confirma el resultado: tres funciones recorren `ventas` una vez y `primeraVentaInstrumentada` solo comprueba/accede al primer elemento.

### Checklist del ejercicio

- [x] `src/generador.js` genera `n` ventas con campos del Día 1 y valores dentro de los rangos pedidos.
- [x] `totalVendidoInstrumentado`, `ventaMayorInstrumentada` y `totalPorCiudadInstrumentado` cuentan visitas y comparaciones/decisiones.
- [x] La predicción para multiplicar `n` por 10 quedó registrada antes de ejecutar la medición.
- [x] `src/medir.js` mide `n = 100`, `1.000`, `10.000` y `100.000` y muestra la tabla.
- [x] `primeraVentaInstrumentada` sirve como referencia de complejidad constante.
- [x] Predicciones y resultados se compararon y las cuatro funciones se clasificaron con justificación.

## MiniReto — Clientes recurrentes

### Traza y predicción antes de medir

Para cinco ventas con clientes `[C01, C02, C01, C03, C02]`, el ciclo exterior compara cada posición con las posteriores:

| Índice `i` | Índices `j` comparados | Comparaciones de clientes | Acumulado |
| ---: | --- | ---: | ---: |
| 0 | 1, 2, 3, 4 | 4 | 4 |
| 1 | 2, 3, 4 | 3 | 7 |
| 2 | 3, 4 | 2 | 9 |
| 3 | 4 | 1 | 10 |
| 4 | Ninguno | 0 | 10 |

La función devuelve `[C01, C02]`. En general, los ciclos anidados hacen `n(n - 1) / 2` comparaciones entre clientes: `O(n²)`. Al duplicar `n`, ese conteo se acerca a cuatro veces el anterior.

Antes de medir, predigo que los tiempos de `src/medirRecurrentes.js` crecerán aproximadamente cuatro veces al duplicar el tamaño de entrada. La tabla medirá las medianas de tres ejecuciones para 1.000, 2.000, 4.000, 8.000 y 16.000 ventas; la generación queda fuera del tiempo.

### Costo de `includes`

`recurrentes.includes(cliente)` también compara elementos del arreglo de resultados. Solo se llama cuando coincide el cliente de una pareja. Con la distribución del generador, el número de parejas coincidentes crece aproximadamente de forma lineal y estas búsquedas agregan un costo que también puede ser cuadrático; los ciclos anidados ya garantizan `O(n²)`. En el peor caso para entradas arbitrarias, se pueden acumular muchos clientes recurrentes antes de procesar muchas parejas de otro cliente, y `includes` puede recorrer una lista de tamaño `O(n)` por cada una de `O(n²)` coincidencias. Por eso el peor caso estricto de esta implementación puede llegar a `O(n³)`, aunque las mediciones del generador pueden mostrar el patrón cuadrático de los ciclos.

### Resultados de tiempo y proyecciones

Medición con Node.js v22.22.1 y el generador `src/generador.js`. Para cada tamaño hasta 16.000 se tomó la mediana de tres ejecuciones; la generación de las ventas quedó fuera del cronómetro. Los tiempos dependen del equipo y de la distribución aleatoria de clientes.

| Ventas (`n`) | Tiempo medido | Factor frente al tamaño anterior |
| ---: | ---: | ---: |
| 1.000 | 2,939 ms | — |
| 2.000 | 11,641 ms | 3,96× |
| 4.000 | 42,072 ms | 3,61× |
| 8.000 | 203,497 ms | 4,84× |
| 16.000 | 844,707 ms | 4,15× |
| 100.000 | 42,392 s (una ejecución) | — |

Los cuatro primeros factores fluctúan, pero están alrededor de 4× al duplicar `n`, en línea con el patrón cuadrático de los ciclos anidados. La proyección cuadrática desde 16.000 fue `0,844707 s × (100.000 / 16.000)² = 32,996 s`, menor que el límite de dos minutos; por eso se ejecutó 100.000 y se midieron 42,392 s.

Desde la medición real de 100.000, la proyección para un millón es `42,392242 s × (1.000.000 / 100.000)² = 4.239,224 s`, aproximadamente 70,7 minutos. Es una estimación, no una ejecución. La variación entre proyección y medida de 100.000 confirma que el crecimiento es una guía, no un cronómetro exacto.

### Diagnóstico para la gerente

Con un millón de compras, el método actual podría tardar alrededor de una hora, porque vuelve a comparar compras del historial entre sí y además busca clientes repetidos en una lista. Conviene cambiarlo por una estrategia que registre clientes ya vistos, para que el reporte siga respondiendo rápido cuando el historial crezca.

### Checklist de cumplimiento

- [x] `clientesRecurrentes` usa ciclos anidados y `recurrentes.includes`; `src/medirRecurrentes.js` mide con `console.time` y `console.timeEnd`.
- [x] Con los 12 datos del Día 1 devuelve `C01`, `C02` y `C03`.
- [x] La traza de cinco ventas cuenta 10 comparaciones y generaliza a `n(n - 1) / 2`, que es `O(n²)` para las comparaciones entre parejas.
- [x] La tabla incluye cinco tamaños duplicados: 1.000, 2.000, 4.000, 8.000 y 16.000.
- [x] Los factores de tiempo al duplicar `n` se comparan con el crecimiento cuadrático; los valores medidos rondan 4×.
- [x] La proyección para 100.000 se calculó desde 16.000 y fue menor a dos minutos, por lo que se ejecutó y midió.
- [x] La proyección para 1.000.000 se calculó desde la medición real de 100.000, no se ejecutó.
- [x] Se explica el costo adicional de `includes`: el peor caso estricto puede llegar a `O(n³)`, aunque las mediciones del generador muestran un patrón aproximadamente cuadrático.
- [x] La conclusión para la gerente explica en lenguaje de negocio por qué el reporte tarda y recomienda evitar volver a comparar compras.

### 1. Traza para totalVendido

| Venta (id) | Operación (Cantidad por Precio) | Total acumulado |
| :--- | :--- | :--- |
| Inicio | Sin operaciones previas | 0 |
| 1 | 2 por 42000 | 84000 |
| 2 | 1 por 26000 | 110000 |
| 3 | 1 por 95000 | 205000 |

* **Resultado manual:** 205000 (con los primeros 3 registros).
* **Resultado del programa:** Coincide exactamente.

---

### 2. Traza para ticketPromedio

| Venta (id) | Es cantidad mayor a 0? | Total acumulado | Ventas válidas |
| :--- | :---: | :--- | :---: |
| Inicio | Sin evaluar | 0 | 0 |
| 1 | Sí | 84000 | 1 |
| 2 | Sí | 110000 | 2 |
| 3 | Sí | 205000 | 3 |

* **Cálculo final:** 205000 dividido entre 3, que da 68333.
* **Resultado del programa:** Coincide exactamente.

### 3. Pseudocodigo

Función unidadesVendidas(ventas):
    inicializar unidades en 0
    Para cada venta v en ventas:
        unidades = unidades + v.cantidad
    Fin Para
    Retornar unidades
Fin Función
## ----- ##
Función ventaMayor(ventas):
    Si ventas está vacío (longitud == 0):
        Retornar nulo (null)

    asignar ventas[0] a la variable 'mayor'
    Para cada venta v en ventas:
        Si (v.cantidad * v.precio) > (mayor.cantidad * mayor.precio):
            mayor = v
        Fin Si
    Fin Para
    Retornar mayor
Fin Función
## ----- ##
Función ticketPromedio(ventas):
    inicializar total en 0
    inicializar validas en 0
    Para cada venta v en ventas:
        Si v.cantidad > 0:
            total = total + (v.cantidad * v.precio)
            validas = validas + 1
        Fin Si
    Fin Para
    Si validas == 0:
        Retornar 0
    Sino:
        Retornar total / validas
    Fin Si
Fin Función
## ----- ##
Función ventasPorCiudad(ventas, ciudadBuscada):
    convertir ciudadBuscada a minúsculas y quitar espacios sobrantes
    inicializar total en 0
    Para cada venta v en ventas:
        convertir v.ciudad a minúsculas y quitar espacios sobrantes
        Si la ciudad de v coincide con la ciudadBuscada:
            total = total + (v.cantidad * v.precio)
        Fin Si
    Fin Para
    Retornar total
Fin Función

## Preguntas de la sesión: métodos de arreglo y agrupaciones

### 1. totalVendidoM

* **¿Qué recorro?** Recorro todas las ventas con `reduce`.
* **¿Qué filtro?** No filtro ventas.
* **¿Qué transformo?** Cada venta se transforma en su valor: cantidad por precio.
* **¿Qué acumulo?** Acumulo el valor de cada venta en el total.
* **¿Cómo agrupo?** No agrupo; calculo un único total general.

### 2. unidadesVendidasM

* **¿Qué recorro?** Recorro todas las ventas con `map` y luego sus cantidades con `reduce`.
* **¿Qué filtro?** No filtro ventas.
* **¿Qué transformo?** Transformo cada venta en su cantidad.
* **¿Qué acumulo?** Sumo las cantidades para obtener las unidades vendidas.
* **¿Cómo agrupo?** No agrupo; calculo un único total de unidades.

### 3. ventasPorCiudadM

* **¿Qué recorro?** Recorro las ventas para buscar las de la ciudad indicada.
* **¿Qué filtro?** Con `filter`, dejo solo las ventas cuya ciudad coincide con la ciudad buscada, después de quitar espacios sobrantes y convertir ambas a minúsculas.
* **¿Qué transformo?** Transformo cada venta que pasó el filtro en su valor: cantidad por precio.
* **¿Qué acumulo?** Sumo los valores de las ventas filtradas.
* **¿Cómo agrupo?** No creo grupos; calculo el total de una ciudad específica.

### 4. totalPorCiudad(ventas)

* **¿Qué recorro?** Recorro todas las ventas con `reduce`.
* **¿Qué filtro?** No filtro ventas.
* **¿Qué transformo?** Normalizo la ciudad quitando espacios sobrantes y convirtiéndola a minúsculas; también calculo el valor de cada venta.
* **¿Qué acumulo?** Sumo el valor de la venta en el total que ya corresponde a su ciudad.
* **¿Cómo agrupo?** Uso la ciudad normalizada como clave de un objeto. Las ventas con la misma clave quedan en el mismo grupo.

### 5. unidadesPorProducto(ventas)

* **¿Qué recorro?** Recorro todas las ventas con `reduce`.
* **¿Qué filtro?** No filtro ventas.
* **¿Qué transformo?** Quito espacios sobrantes del nombre del producto para usarlo como clave y tomo la cantidad de la venta.
* **¿Qué acumulo?** Sumo las cantidades de cada producto.
* **¿Cómo agrupo?** Uso el nombre del producto como clave de un objeto y acumulo allí sus unidades.

### 6. topProductosPorValor(ventas, k)

* **¿Qué recorro?** Recorro todas las ventas con `reduce` y luego las entradas de los totales por producto para ordenarlas.
* **¿Qué filtro?** No filtro ventas al calcular los totales; después de ordenar, selecciono los primeros `k` productos con `slice`.
* **¿Qué transformo?** Normalizo el nombre quitando espacios sobrantes y calculo el valor de cada venta (cantidad por precio). Al final, devuelvo los nombres de los productos seleccionados.
* **¿Qué acumulo?** Sumo el valor generado por cada producto.
* **¿Cómo agrupo?** Agrupo por nombre de producto en un objeto. Para ordenar, creo una copia de sus entradas, así no modifico el arreglo original de ventas.

## MiniReto — Combos de regalo y frecuencias

### Catálogo y traza del complemento

`src/catalogo.js` guarda los ocho productos como objetos con `producto` y `precio`. La traza de `comboRegaloMap(catalogo, 87000)` muestra cómo el Map conserva precios anteriores y consulta el complemento antes de guardar el producto actual:

| Producto actual | Precio | Complemento buscado | ¿Ya está en el Map? | Acción |
| --- | ---: | ---: | --- | --- |
| Origen Nariño 250 g | 26.000 | 61.000 | No | Guarda Nariño a 26.000. |
| Origen Huila 500 g | 42.000 | 45.000 | No | Guarda Huila a 42.000. |
| Origen Sierra 500 g | 45.000 | 42.000 | Sí | Devuelve Huila 500 g y Sierra 500 g. |

Consultar antes de guardar evita combinar un producto consigo mismo. La fuerza bruta prueba pares distintos (`i < j`), hasta `m(m - 1) / 2` pares y tiempo `O(m²)`; la versión Map consulta el complemento y guarda cada producto en un solo recorrido, tiempo `O(m)` esperado y memoria `O(m)`. Las pruebas también comprueban 61.000 (Nariño y Taza), un valor imposible y un catálogo vacío.

### Conteo por ciudad y primer cliente único

`productoEstrellaPorCiudad(ventas)` usa un Map por ciudad y un Map interno de frecuencias por producto. Normaliza ciudad con `trim()` y minúsculas; no cuenta ventas con cantidad cero porque no representan compras efectivas según la decisión de casos borde del proyecto. Si hay empate, gana el producto que apareció primero en el historial: el recorrido de cada Map preserva el orden de inserción y solo se reemplaza el máximo cuando el conteo es estrictamente mayor. Con el Día 1 devuelve Medellín → Origen Huila 500 g, Bogotá → Origen Nariño 250 g, Cali → Prensa francesa y Pereira → Origen Huila 500 g.

`primerClienteUnico(ventas)` recorre dos veces: primero cuenta las compras por cliente en un Map y luego vuelve a las ventas en orden para devolver el primero con conteo uno. Con el Día 1 devuelve `C04`; con una entrada vacía o sin clientes únicos devuelve `null`.

### Complejidad

| Función | Tiempo | Espacio adicional | Justificación |
| --- | --- | --- | --- |
| `comboRegalo` | `O(m²)` | `O(1)` | Prueba pares de productos con dos ciclos; solo conserva índices y referencias temporales. |
| `comboRegaloMap` | `O(m)` esperado | `O(m)` | Un recorrido y búsquedas promedio constantes en el Map de precios vistos. |
| `productoEstrellaPorCiudad` | `O(n)` esperado | `O(n)` | Cuenta ventas en Maps anidados y recorre las frecuencias para elegir un máximo por ciudad. |
| `primerClienteUnico` | `O(n)` esperado | `O(u)` | Un Map guarda un conteo por cliente distinto; dos recorridos siguen siendo lineales. |

`src/verificar.js` confirma los combos de 87.000 y 61.000, los casos sin solución y vacío, la estrella por ciudad con una prueba de empate, y `C04` como primer cliente único. Las operaciones de Map se consideran constantes en promedio.

## MiniReto — Clientes recurrentes con Set y Map

### Método de resolución

1. **Entender:** la entrada es un arreglo de ventas con `cliente`; la salida es una lista sin duplicados de clientes con más de una compra. El orden de salida no es requisito. El objetivo es procesar 100.000 ventas en menos de un segundo.
2. **Ejemplos y casos borde:** con los datos del Día 1 las salidas ordenadas son `C01`, `C02`, `C03`. Con `[]` o una venta por cliente, el resultado es `[]`. Si un cliente repite varias veces, debe aparecer una sola vez. Las pruebas comparan Día 1 y 5.000 ventas generadas.
3. **Fuerza bruta:** `clientesRecurrentes` compara cada posición con todas las posteriores, es decir, `n(n - 1) / 2` pares y tiempo `O(n²)` por los ciclos. Además, `includes` recorre la lista de salida cuando coincide una pareja y puede elevar el peor caso estricto a `O(n³)`. La versión se mantiene como referencia, no se ejecuta en 100.000.
4. **Optimizar:** guardar clientes vistos permite detectar la segunda compra sin comparar parejas. Una segunda estructura conserva solo recurrentes; alternativamente, un `Map` cuenta compras y al final filtra los conteos mayores que uno.
5. **Implementar:** `clientesRecurrentesSet` usa `has` y `add` en dos `Set`. `comprasPorCliente` usa `has`, `get` y `set` para contar; `clientesRecurrentesMap` obtiene de ese mapa los clientes con más de una compra.
6. **Probar y analizar:** `src/verificar.js` compara copias ordenadas para Día 1 y 5.000 ventas. `src/medirRecurrentes.js` usa `console.time` y registra la mediana de tres ejecuciones, con generación de datos fuera del cronómetro.

### Mediciones

Medianas de tres ejecuciones con Node.js v22.22.1; las ventas se generan antes de medir. Los tiempos pequeños varían entre ejecuciones y por la distribución aleatoria de clientes.

| Ventas | Fuerza bruta | Set | Map |
| ---: | ---: | ---: | ---: |
| 1.000 | 2,951 ms | 0,244 ms | 0,454 ms |
| 10.000 | 319,112 ms | 1,120 ms | 1,495 ms |
| 100.000 | Omitida; proyección cuadrática 31,91 s | 11,773 ms | 11,067 ms |

Al pasar de 1.000 a 10.000, la fuerza bruta aumentó cerca de 108 veces, consistente con crecimiento cuadrático y con el costo adicional de `includes`; Set y Map aumentaron cerca de 4,6 y 3,3 veces. Al pasar de 10.000 a 100.000, las nuevas versiones aumentaron aproximadamente 10,5 y 7,4 veces, alrededor del crecimiento lineal esperado. Ambas procesaron 100.000 ventas en menos de un segundo. La versión original no se ejecutó en ese tamaño: `319,112 ms × (100.000 / 10.000)² = 31,91 s` supera el límite razonable.

### Intercambio entre tiempo y memoria

Set y Map requieren memoria adicional proporcional al número de clientes distintos `u` (y a los recurrentes `r`), `O(u + r)`, que en el peor caso es `O(n)`. El método original conserva solo la lista de salida, `O(r)`, pero repite comparaciones y búsquedas, con costo temporal mucho mayor. Para este reporte se elige `clientesRecurrentesMap` porque además de identificar recurrentes deja disponible el número de compras por cliente; `clientesRecurrentesSet` queda como alternativa más directa cuando solo interesa saber si un cliente ya apareció. Ambos cumplen el objetivo de tiempo y el costo extra de memoria es razonable para 100.000 ventas.

## MiniReto — Memoria para consultas por ciudad

### Dos formas de sumar por ciudad

`totalCiudadCadena(ventas, ciudad)` normaliza las ciudades con el primer `map`, conserva coincidencias con `filter`, convierte esas ventas a valores con el segundo `map` y suma con `reduce`. Recorre el arreglo original dos veces completas (`map` y `filter`); los últimos dos recorridos procesan hasta `n` coincidencias. En el peor caso son cuatro etapas de hasta `n` elementos y crea tres arreglos intermedios: el normalizado, el filtrado y el de valores.

`totalCiudadUnaPasada(ventas, ciudad)` normaliza y compara cada ciudad dentro de un único ciclo `for...of`; solo conserva la ciudad buscada y un acumulador. Hace un recorrido completo y no crea arreglos intermedios.

Las dos versiones tienen tiempo `O(n)`. La cadena puede expresarse como `O(4n)`, pero Big O ignora factores constantes: `O(4n) = O(n)`. La diferencia relevante para el servidor con memoria limitada es espacial: la cadena usa `O(n)` por sus arreglos intermedios, mientras que la versión de una pasada usa `O(1)` memoria adicional.

`src/verificar.js` genera 10.000 ventas con `src/generador.js` y confirma que ambas funciones devuelven exactamente el mismo total para Medellín. Se deja `totalCiudadUnaPasada` como la opción de uso cuando importa limitar memoria; se conserva `totalCiudadCadena` como comparación legible de los métodos de arreglo.

### Complejidad espacial del motor

La tabla considera memoria adicional y no cuenta el arreglo de entrada ni los objetos que el llamador ya posee. `n` es el número de ventas, `q` las ventas que pasan un filtro, `c` las ciudades distintas, `p` los productos distintos y `r` los clientes recurrentes.

| Función o grupo de funciones | Memoria adicional | Motivo |
| --- | --- | --- |
| `valorVenta`, `registrarOperacion`, `totalVendido`, `totalVendidoInstrumentado`, `unidadesVendidas`, `ventaMayor`, `ventaMayorInstrumentada`, `primeraVentaInstrumentada`, `ticketPromedio`, `ventasPorCiudad`, `totalCiudadUnaPasada` | `O(1)` | Conservan solo escalares, el máximo o un contador/acumulador; el contador de instrumentación lo provee el llamador. |
| `totalVendidoM` | `O(1)` | `reduce` acumula un escalar sin crear una colección. |
| `unidadesVendidasM` | `O(n)` | `map` construye un arreglo de cantidades antes de `reduce`. |
| `ventasPorCiudadM` | `O(n)` en el peor caso | `filter` y `map` crean arreglos intermedios de hasta `n` elementos. |
| `totalCiudadCadena` | `O(n)` | Crea tres arreglos; el primero también contiene copias normalizadas de las ventas. |
| `ventasDelDia` | `O(q)`, peor caso `O(n)` | `filter` devuelve las ventas de la fecha elegida. |
| `totalPorCiudad`, `totalPorCiudadInstrumentado` | `O(c)`, peor caso `O(n)` | El objeto conserva un total por cada ciudad distinta. |
| `unidadesPorProducto` | `O(p)`, peor caso `O(n)` | El objeto conserva un acumulado por producto distinto. |
| `topProductosPorValor` | `O(p)`, peor caso `O(n)` | Conserva los totales agrupados y crea entradas/pares y arreglos para ordenar y mapear los productos. |
| `clientesRecurrentes` | `O(r)`, peor caso `O(n)` | El arreglo de salida conserva los clientes repetidos. |
| `generarVentas` | `O(n)` | Construye y devuelve `n` registros. |

`totalPorCiudad` no usa `O(1)` espacial: el objeto de resultados crece con las ciudades que aparecen. `topProductosPorValor` tampoco es constante: guarda totales y ordena una colección de hasta `p` productos distintos. En el catálogo actual `c` y `p` son pequeños, pero en el peor caso ambos pueden crecer hasta `n`.

### Revisión independiente del informe

**Observación del revisor:** El informe es consistente con el código, pero las medianas de las funciones medidas a 10.000 ventas y el tiempo del generador no estaban registradas en esta bitácora, lo que hacía más difícil rastrear cómo se obtuvieron.

**Respuesta:** Añadí al informe la versión de Node.js, el uso de `performance.now()`, el conjunto común de 10.000 ventas, la mediana de cinco ejecuciones y la medición separada de la generación. Los valores por función y las proyecciones quedan en las tablas de `RENDIMIENTO.md`; las cifras de clientes recurrentes conservan además sus mediciones y proyecciones previas en esta bitácora. La revisión fue independiente y automatizada; no se presentó como revisión de una persona del equipo.

## MiniReto — Ventana deslizante y dos punteros

### Mejor semana de ventas

`mejorSemanaBruta(dias, k)` vuelve a sumar cada ventana desde cero: hay `n-k+1` inicios y se suman `k` días en cada uno. Su tiempo es `O(nk)` (o `O(n)` cuando `k` es fijo) y su espacio adicional es `O(1)`. `mejorSemana(dias, k)` suma la primera ventana y para cada avance resta el día que sale y suma el que entra; su tiempo es `O(n)` y espacio `O(1)`. Ambas devuelven `{ total, diaInicio }` con día de inicio basado en 1, conservan la primera semana en caso de empate y devuelven `null` si `k` es inválido o mayor que los datos.

Para los totales diarios de septiembre, la mejor ventana es del día 24 al 30:

| Inicio | Días incluidos | Suma |
| ---: | --- | ---: |
| 1 | 320 + 410 + 280 + 390 + 510 + 620 + 700 | 3.230 |
| 2 | 410 + 280 + 390 + 510 + 620 + 700 + 300 | 3.210 |
| 3 | 280 + 390 + 510 + 620 + 700 + 300 + 290 | 3.090 |

El máximo de todo septiembre es `3.670` miles de pesos (`3.670.000` pesos), con inicio en el día 24. En los primeros 100.000 días generados, ambas versiones devolvieron el mismo resultado. La mediana de tres ejecuciones fue 0,692 ms para fuerza bruta y 0,137 ms para ventana deslizante; los datos se generaron antes de medir.

### Par más cercano al presupuesto

`parMasCercano` ordena una copia de precios en forma numérica, coloca punteros en ambos extremos y ajusta uno en cada paso: si la suma excede el presupuesto, baja el puntero derecho; si cabe, registra la mejor suma y avanza el izquierdo para intentar acercarse más.

Para presupuesto 100.000, la traza es:

| Precio izquierdo | Precio derecho | Suma | Decisión |
| ---: | ---: | ---: | --- |
| 18.000 (Filtros x100) | 120.000 (Molino) | 138.000 | Supera presupuesto; mover derecha hacia un precio menor. |
| 18.000 (Filtros x100) | 95.000 (Prensa) | 113.000 | Supera; mover derecha. |
| 18.000 (Filtros x100) | 79.000 (Huila 1 kg) | 97.000 | Cabe; guardar como mejor y mover izquierda. |
| 26.000 (Nariño) | 79.000 (Huila 1 kg) | 105.000 | Supera; mover derecha. |
| 26.000 (Nariño) | 45.000 (Sierra) | 71.000 | Cabe, no mejora 97.000; mover izquierda. |
| 35.000 (Taza) | 45.000 (Sierra) | 80.000 | Cabe, no mejora; mover izquierda. |
| 42.000 (Huila 500 g) | 45.000 (Sierra) | 87.000 | Cabe, no mejora; mover izquierda y terminar. |

El resultado es Filtros de papel x100 + Origen Huila 1 kg, total 97.000. Con 140.000 se obtiene Origen Sierra 500 g + Prensa francesa, total exacto 140.000; con 40.000 no hay par y se devuelve `null`. El catálogo original conserva su orden.

La ventana deslizante es `O(n)` tiempo y `O(1)` espacio; fuerza bruta es `O(nk)` tiempo y `O(1)` espacio. Los dos punteros recorren una vez la copia ordenada (`O(p)`); el ordenamiento domina, así que `parMasCercano` es `O(p log p)` tiempo y `O(p)` espacio por la copia.

## Depuración de errores reportados

### 1. Bogotá aparece dos veces

* **Síntoma:** La ciudad Bogotá puede aparecer como dos grupos si algunas ventas tienen espacios sobrantes.
* **Entrada que lo produce:** Dos ventas, una con `ciudad: "Bogotá"` y otra con `ciudad: "Bogotá "`.
* **Hipótesis:** Si se usa el texto original como clave, los espacios hacen que los nombres sean diferentes.
* **Prueba realizada:** Se pasaron esas dos ventas a `totalPorCiudad` y se comprobó que devuelve un solo grupo (`bogotá`) con el total de ambas ventas. La prueba está en `src/verificar.js`.
* **Causa:** Agrupar usando el nombre de ciudad sin limpiarlo separa `"Bogotá"` de `"Bogotá "`.
* **Corrección:** `totalPorCiudad` aplica `trim()` y `toLowerCase()` antes de usar la ciudad como clave.

### 2. El ticket promedio da NaN en un día sin ventas

* **Síntoma:** Al calcular el promedio de un día sin ventas puede aparecer `NaN`.
* **Entrada que lo produce:** Un arreglo vacío, como el resultado de buscar ventas para la fecha `"2026-09-07"`.
* **Hipótesis:** Si se divide el total entre la cantidad de ventas sin revisar que haya ventas, se calcula `0 / 0`, que da `NaN`.
* **Prueba realizada:** `src/verificar.js` busca las ventas del `"2026-09-07"` y comprueba que `ticketPromedio` devuelve `0`, no `NaN`.
* **Causa:** No hay ventas válidas para usar como divisor.
* **Corrección:** `ticketPromedio` devuelve `0` cuando no encuentra ventas válidas; solo divide cuando el contador es mayor que cero.

## Cierre semanal — Motor Café Origen v1.0