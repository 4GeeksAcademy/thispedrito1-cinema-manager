import "./style.css";

type Sala = number[][];

const FILAS = 8;
const COLUMNAS = 10;

// Crea una sala de cine de 8x10 con todos los asientos libres (0).
function inicializarSala(): Sala {
  const sala: Sala = [];

  for (let fila = 0; fila < FILAS; fila += 1) {
    const filaAsientos: number[] = [];
    for (let columna = 0; columna < COLUMNAS; columna += 1) {
      filaAsientos.push(0);
    }
    sala.push(filaAsientos);
  }

  return sala;
}

// Recorre la matriz y muestra una versión en consola con L (libre) y X (ocupado).
function mostrarSala(sala: Sala): void {
  console.log("---------- MAPA DE ASIENTOS ----------");

  let encabezadoColumnas = "     ";
  for (let columna = 0; columna < COLUMNAS; columna += 1) {
    encabezadoColumnas += `${columna + 1}`.padStart(3, " ");
  }
  console.log(encabezadoColumnas);

  for (let fila = 0; fila < FILAS; fila += 1) {
    let lineaFila = `Fila ${fila + 1}`.padEnd(5, " ");
    for (let columna = 0; columna < COLUMNAS; columna += 1) {
      const estadoAsiento = sala[fila][columna] === 0 ? "L" : "X";
      lineaFila += estadoAsiento.padStart(3, " ");
    }
    console.log(lineaFila);
  }

  console.log("--------------------------------------");
}

// Intenta reservar un asiento validando coordenadas y disponibilidad.
function reservarAsiento(sala: Sala, fila: number, columna: number): string {
  const filaInterna = fila - 1;
  const columnaInterna = columna - 1;

  if (
    filaInterna < 0 ||
    filaInterna >= FILAS ||
    columnaInterna < 0 ||
    columnaInterna >= COLUMNAS
  ) {
    return `Error: la posición F${fila} C${columna} está fuera de rango.`;
  }

  if (sala[filaInterna][columnaInterna] === 1) {
    return `Error: el asiento F${fila} C${columna} ya está ocupado.`;
  }

  sala[filaInterna][columnaInterna] = 1;
  return `Reserva exitosa: asiento F${fila} C${columna} confirmado.`;
}

// Cuenta asientos libres y ocupados en toda la sala.
function obtenerReporte(sala: Sala): string {
  let asientosDisponibles = 0;
  let asientosOcupados = 0;

  for (let fila = 0; fila < FILAS; fila += 1) {
    for (let columna = 0; columna < COLUMNAS; columna += 1) {
      if (sala[fila][columna] === 0) {
        asientosDisponibles += 1;
      } else {
        asientosOcupados += 1;
      }
    }
  }

  const totalAsientos = FILAS * COLUMNAS;
  return `Reporte final: ${asientosDisponibles} libres, ${asientosOcupados} ocupados, ${totalAsientos} en total.`;
}

// Busca dos asientos contiguos libres en cada fila, de forma horizontal.
function buscarContiguos(sala: Sala): string {
  for (let fila = 0; fila < FILAS; fila += 1) {
    for (let columna = 0; columna < COLUMNAS - 1; columna += 1) {
      if (sala[fila][columna] === 0 && sala[fila][columna + 1] === 0) {
        return `Par contiguo encontrado en F${fila + 1}: C${columna + 1} y C${columna + 2}.`;
      }
    }
  }

  return "No hay pares de asientos contiguos disponibles.";
}

// Dibuja el encabezado con numeración de columnas.
function crearEncabezadoColumnas(): string {
  let html = '<div class="fila"><div class="etiqueta-fila">Fila</div>';

  for (let columna = 0; columna < COLUMNAS; columna += 1) {
    html += `<div class="etiqueta-columna">${columna + 1}</div>`;
  }

  html += "</div>";
  return html;
}

// Dibuja el mapa completo usando botones para permitir clic y reserva.
function crearMapaAsientos(sala: Sala): string {
  let html = '<section class="mapa">';
  html += crearEncabezadoColumnas();

  for (let fila = 0; fila < FILAS; fila += 1) {
    html += `<div class="fila"><div class="etiqueta-fila">F${fila + 1}</div>`;

    for (let columna = 0; columna < COLUMNAS; columna += 1) {
      const libre = sala[fila][columna] === 0;
      const claseEstado = libre ? "asiento-libre" : "asiento-ocupado";
      const etiquetaEstado = libre ? "L" : "X";

      html += `<button class="asiento ${claseEstado}" data-fila="${fila + 1}" data-columna="${columna + 1}" type="button" aria-label="Fila ${fila + 1}, columna ${columna + 1}">${etiquetaEstado}</button>`;
    }

    html += "</div>";
  }

  html += "</section>";
  return html;
}

// Renderiza toda la interfaz y actualiza mensaje, reporte y sugerencia contigua.
function renderizarInterfaz(sala: Sala, mensaje: string): void {
  const app = document.querySelector<HTMLElement>("#app");

  if (!app) {
    return;
  }

  app.innerHTML = `
    <section class="cine">
      <h1 class="titulo">Gestor de Asientos de Cine</h1>
      <p class="subtitulo">Haz clic en un asiento libre para reservarlo.</p>
      <div class="pantalla">Pantalla</div>

      <div class="leyenda">
        <span class="leyenda-item"><span class="muestra muestra-libre"></span>Libre</span>
        <span class="leyenda-item"><span class="muestra muestra-ocupado"></span>Ocupado</span>
      </div>

      ${crearMapaAsientos(sala)}

      <section class="panel">
        <p class="mensaje">${mensaje}</p>
        <p class="contiguos">${buscarContiguos(sala)}</p>
        <p class="reporte">${obtenerReporte(sala)}</p>
      </section>
    </section>
  `;

  // Vincula los clics de cada asiento para ejecutar la reserva en la matriz.
  const botones = app.querySelectorAll<HTMLButtonElement>(".asiento");
  for (let indice = 0; indice < botones.length; indice += 1) {
    const boton = botones[indice];
    boton.addEventListener("click", () => {
      const fila = Number(boton.dataset.fila);
      const columna = Number(boton.dataset.columna);
      const resultado = reservarAsiento(sala, fila, columna);
      renderizarInterfaz(sala, resultado);
    });
  }
}

const salaCine = inicializarSala();

// Se mantiene salida de consola para depuración y para respetar el contexto original.
mostrarSala(salaCine);

renderizarInterfaz(
  salaCine,
  "Selecciona un asiento disponible para registrar una reserva."
);
