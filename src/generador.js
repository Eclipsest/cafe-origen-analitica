const productos = [
  { producto: "Origen Huila 500 g", precio: 42000 },
  { producto: "Origen Nariño 250 g", precio: 26000 },
  { producto: "Prensa francesa", precio: 95000 },
  { producto: "Origen Sierra 500 g", precio: 45000 },
  { producto: "Molino manual", precio: 120000 },
];

const ciudades = ["Medellín", "Bogotá", "Cali", "Pereira"];

function enteroAleatorio(minimo, maximo) {
  return Math.floor(Math.random() * (maximo - minimo + 1)) + minimo;
}

function generarVentas(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError("El tamaño debe ser un entero mayor o igual a cero.");
  }

  const ventas = [];
  const clientesDisponibles = Math.max(1, Math.floor(n / 3));

  for (let indice = 0; indice < n; indice += 1) {
    const producto = productos[enteroAleatorio(0, productos.length - 1)];
    const ciudad = ciudades[enteroAleatorio(0, ciudades.length - 1)];
    const numeroCliente = enteroAleatorio(1, clientesDisponibles);
    const dia = String((indice % 30) + 1).padStart(2, "0");

    ventas.push({
      id: indice + 1,
      fecha: `2026-09-${dia}`,
      cliente: `C${String(numeroCliente).padStart(2, "0")}`,
      producto: producto.producto,
      ciudad,
      cantidad: enteroAleatorio(1, 5),
      precio: producto.precio,
    });
  }

  return ventas;
}

module.exports = { generarVentas };
