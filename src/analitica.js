const valorVenta = (venta) => venta.cantidad * venta.precio;

function registrarOperacion(contador) {
    contador.operaciones = (contador.operaciones ?? 0) + 1;
}

function totalVendido(ventas) {
    let total = 0;
    for (const v of ventas) total += valorVenta(v);
    return total;
}

function totalVendidoInstrumentado(ventas, contador) {
    let total = 0;
    for (const v of ventas) {
        registrarOperacion(contador);
        total += valorVenta(v);
    }
    return total;
}

function unidadesVendidas(ventas) {
    let unidades = 0;
    for (const v of ventas) unidades += v.cantidad;
    return unidades;
}

function ventaMayor(ventas) {
    if (ventas.length === 0) return null;
    let mayor = ventas[0];
    for (const v of ventas) {
        if (valorVenta(v) > valorVenta(mayor)) mayor = v;
    }
    return mayor;
}

function ventaMayorInstrumentada(ventas, contador) {
    registrarOperacion(contador);
    if (ventas.length === 0) return null;
    let mayor = ventas[0];
    for (const v of ventas) {
        registrarOperacion(contador);
        registrarOperacion(contador);
        if (valorVenta(v) > valorVenta(mayor)) mayor = v;
    }
    return mayor;
}

function primeraVentaInstrumentada(ventas, contador) {
    registrarOperacion(contador);
    return ventas.length === 0 ? null : ventas[0];
}

function clientesRecurrentes(ventas) {
    const recurrentes = [];

    for (let i = 0; i < ventas.length; i += 1) {
        for (let j = i + 1; j < ventas.length; j += 1) {
            if (
                ventas[i].cliente === ventas[j].cliente &&
                !recurrentes.includes(ventas[i].cliente)
            ) {
                recurrentes.push(ventas[i].cliente);
            }
        }
    }

    return recurrentes;
}

function clientesRecurrentesSet(ventas) {
    const vistos = new Set();
    const recurrentes = new Set();

    for (const venta of ventas) {
        if (vistos.has(venta.cliente)) {
            recurrentes.add(venta.cliente);
        } else {
            vistos.add(venta.cliente);
        }
    }

    return recurrentes.size === 0 ? [] : [...recurrentes];
}

function comprasPorCliente(ventas) {
    const compras = new Map();

    for (const venta of ventas) {
        const cantidad = compras.has(venta.cliente)
            ? compras.get(venta.cliente) + 1
            : 1;
        compras.set(venta.cliente, cantidad);
    }

    return compras;
}

function clientesRecurrentesMap(ventas) {
    const compras = comprasPorCliente(ventas);
    const recurrentes = [];

    for (const [cliente, cantidad] of compras) {
        if (cantidad > 1) recurrentes.push(cliente);
    }

    return recurrentes;
}

function comboRegalo(catalogo, valor) {
    for (let i = 0; i < catalogo.length; i += 1) {
        for (let j = i + 1; j < catalogo.length; j += 1) {
            const primero = catalogo[i];
            const segundo = catalogo[j];
            if (
                primero.producto !== segundo.producto &&
                primero.precio + segundo.precio === valor
            ) {
                return [primero.producto, segundo.producto];
            }
        }
    }

    return null;
}

function comboRegaloMap(catalogo, valor) {
    const preciosVistos = new Map();

    for (const producto of catalogo) {
        const complemento = valor - producto.precio;
        if (preciosVistos.has(complemento)) {
            const anterior = preciosVistos.get(complemento);
            if (anterior.producto !== producto.producto) {
                return [anterior.producto, producto.producto];
            }
        }

        if (!preciosVistos.has(producto.precio)) {
            preciosVistos.set(producto.precio, producto);
        }
    }

    return null;
}

function productoEstrellaPorCiudad(ventas) {
    const frecuenciasPorCiudad = new Map();

    for (const venta of ventas) {
        if (venta.cantidad <= 0) continue;

        const ciudadNormalizada = venta.ciudad.trim().toLowerCase();
        if (!frecuenciasPorCiudad.has(ciudadNormalizada)) {
            const ciudadVisible =
                ciudadNormalizada.charAt(0).toUpperCase() + ciudadNormalizada.slice(1);
            frecuenciasPorCiudad.set(ciudadNormalizada, {
                nombre: ciudadVisible,
                productos: new Map(),
            });
        }

        const productos = frecuenciasPorCiudad.get(ciudadNormalizada).productos;
        productos.set(venta.producto, (productos.get(venta.producto) || 0) + 1);
    }

    const estrellas = {};
    for (const { nombre, productos } of frecuenciasPorCiudad.values()) {
        let productoEstrella = null;
        let aparicionesMaximas = 0;

        for (const [producto, apariciones] of productos) {
            if (apariciones > aparicionesMaximas) {
                productoEstrella = producto;
                aparicionesMaximas = apariciones;
            }
        }

        estrellas[nombre] = productoEstrella;
    }

    return estrellas;
}

function primerClienteUnico(ventas) {
    const compras = new Map();

    for (const venta of ventas) {
        const cantidad = compras.has(venta.cliente)
            ? compras.get(venta.cliente) + 1
            : 1;
        compras.set(venta.cliente, cantidad);
    }

    for (const venta of ventas) {
        if (compras.get(venta.cliente) === 1) return venta.cliente;
    }

    return null;
}

function mejorSemanaBruta(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) return null;

    let mejorTotal = -Infinity;
    let mejorInicio = 0;

    for (let inicio = 0; inicio <= dias.length - k; inicio += 1) {
        let total = 0;
        for (let offset = 0; offset < k; offset += 1) {
            total += dias[inicio + offset];
        }

        if (total > mejorTotal) {
            mejorTotal = total;
            mejorInicio = inicio;
        }
    }

    return { total: mejorTotal, diaInicio: mejorInicio + 1 };
}

function mejorSemana(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) return null;

    let totalActual = 0;
    for (let indice = 0; indice < k; indice += 1) {
        totalActual += dias[indice];
    }

    let mejorTotal = totalActual;
    let mejorInicio = 0;

    for (let indice = k; indice < dias.length; indice += 1) {
        totalActual += dias[indice] - dias[indice - k];
        if (totalActual > mejorTotal) {
            mejorTotal = totalActual;
            mejorInicio = indice - k + 1;
        }
    }

    return { total: mejorTotal, diaInicio: mejorInicio + 1 };
}

function parMasCercano(precios, presupuesto) {
    if (precios.length < 2) return null;

    const ordenados = [...precios].sort((primero, segundo) => {
        const precioPrimero = typeof primero === "number" ? primero : primero.precio;
        const precioSegundo = typeof segundo === "number" ? segundo : segundo.precio;
        return precioPrimero - precioSegundo;
    });
    const precioDe = (elemento) =>
        typeof elemento === "number" ? elemento : elemento.precio;
    const nombreDe = (elemento) =>
        typeof elemento === "number" ? elemento : elemento.producto;

    let izquierda = 0;
    let derecha = ordenados.length - 1;
    let mejorPar = null;

    while (izquierda < derecha) {
        const primero = ordenados[izquierda];
        const segundo = ordenados[derecha];
        const precioPrimero = precioDe(primero);
        const precioSegundo = precioDe(segundo);
        const total = precioPrimero + precioSegundo;

        if (total <= presupuesto) {
            if (mejorPar === null || total > mejorPar.total) {
                mejorPar = {
                    productos: [nombreDe(primero), nombreDe(segundo)],
                    precios: [precioPrimero, precioSegundo],
                    total,
                };
            }
            izquierda += 1;
        } else {
            derecha -= 1;
        }
    }

    return mejorPar;
}

function ticketPromedio(ventas) {
    let total = 0;
    let validas = 0;
    for (const v of ventas) {
        if (v.cantidad > 0) {
            total += valorVenta(v);
            validas++;
        }
    }
    return validas === 0 ? 0 : total / validas;
}

function ventasPorCiudad(ventas, ciudad) {
    const buscada = ciudad.trim().toLowerCase();
    let total = 0;
    for (const v of ventas) {
        if (v.ciudad.trim().toLowerCase() === buscada) total += valorVenta(v);
    }
    return total;
}

function totalCiudadCadena(ventas, ciudad) {
    const buscada = ciudad.trim().toLowerCase();

    return ventas
        .map((v) => ({ ...v, ciudad: v.ciudad.trim().toLowerCase() }))
        .filter((v) => v.ciudad === buscada)
        .map(valorVenta)
        .reduce((total, valor) => total + valor, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
    const buscada = ciudad.trim().toLowerCase();
    let total = 0;

    for (const v of ventas) {
        if (v.ciudad.trim().toLowerCase() === buscada) {
            total += valorVenta(v);
        }
    }

    return total;
}

function ventasDelDia(ventas, fecha) {
    return ventas.filter((v) => v.fecha === fecha);
}

const totalVendidoM = (ventas) =>
    ventas.reduce((acc, v) => acc + valorVenta(v), 0);

const unidadesVendidasM = (ventas) =>
    ventas.map((v) => v.cantidad).reduce((acc, c) => acc + c, 0);

const ventasPorCiudadM = (ventas, ciudad) => {
    const buscada = ciudad.trim().toLowerCase();
    return ventas
        .filter((v) => v.ciudad.trim().toLowerCase() === buscada)
        .map(valorVenta)
        .reduce((acc, valor) => acc + valor, 0);
};

function totalPorCiudad(ventas) {
    return ventas.reduce((grupos, v) => {
        const clave = v.ciudad.trim().toLowerCase();
        grupos[clave] = (grupos[clave] || 0) + valorVenta(v);
        return grupos;
    }, {});
}

function totalPorCiudadInstrumentado(ventas, contador) {
    const grupos = {};
    for (const v of ventas) {
        registrarOperacion(contador);
        const clave = v.ciudad.trim().toLowerCase();
        registrarOperacion(contador);
        grupos[clave] = (grupos[clave] || 0) + valorVenta(v);
    }
    return grupos;
}

function unidadesPorProducto(ventas) {
    return ventas.reduce((grupos, v) => {
        const clave = v.producto.trim();
        grupos[clave] = (grupos[clave] || 0) + v.cantidad;
        return grupos;
    }, {});
}

function topProductosPorValor(ventas, k) {
    const totales = ventas.reduce((grupos, v) => {
        const clave = v.producto.trim();
        grupos[clave] = (grupos[clave] || 0) + valorVenta(v);
        return grupos;
    }, {});

    return [...Object.entries(totales)]
        .sort((a, b) => b[1] - a[1])
        .slice(0, k)
        .map(([producto]) => producto);
}

module.exports = {
    valorVenta,
    totalVendido,
    totalVendidoInstrumentado,
    unidadesVendidas,
    ventaMayor,
    ventaMayorInstrumentada,
    primeraVentaInstrumentada,
    clientesRecurrentes,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap,
    comboRegalo,
    comboRegaloMap,
    productoEstrellaPorCiudad,
    primerClienteUnico,
    mejorSemanaBruta,
    mejorSemana,
    parMasCercano,
    ticketPromedio,
    ventasPorCiudad,
    totalCiudadCadena,
    totalCiudadUnaPasada,
    ventasDelDia,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
    totalPorCiudad,
    totalPorCiudadInstrumentado,
    unidadesPorProducto,
    topProductosPorValor,
};

if (require.main === module) {
    const ventas = require("./datos"); // dentro del bloque: sin variables globales

    const muestra = ventas;
    const uno = [muestra[0]];
    const vacio = [];

    const casos = { "completo": muestra, "un elemento": uno, "vacío": vacio };
    for (const [nombre, datos] of Object.entries(casos)) {
        console.log(`\n--- ${nombre} ---`);
        console.log("totalVendido:    ", totalVendido(datos));
        console.log("unidadesVendidas:", unidadesVendidas(datos));
        console.log("ventaMayor:      ", ventaMayor(datos));
        console.log("ticketPromedio:  ", ticketPromedio(datos));
        console.log("ventasPorCiudad: ", ventasPorCiudad(datos, "Medellín"));
    }

    console.log("\n--- Agrupaciones y ranking ---");
    console.log(totalPorCiudad(ventas));
    console.log(unidadesPorProducto(ventas));
    console.log(topProductosPorValor(ventas, 3));
    console.log("primer id:", ventas[0].id); // debe seguir siendo 1
}