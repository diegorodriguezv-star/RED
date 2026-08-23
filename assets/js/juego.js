/* ============================================================
   CIRCUITO VIVO — La Misión de Chispa
   Lógica del juego educativo sobre circuitos eléctricos básicos
   Población objetivo: grado 6.º y 7.º (11–13 años)
   ============================================================ */

(function () {
  "use strict";

  /* ==========================================================
     1. CATÁLOGO DE COMPONENTES
     ========================================================== */
  var COMPONENTES = {
    pila:        { nombre: "Pila de 1,5 V",     simbolo: "🔋" },
    interruptor: { nombre: "Interruptor",        simbolo: "🎛️" },
    bombillo:    { nombre: "Bombillo",           simbolo: "💡" },
    resistencia: { nombre: "Resistencia",        simbolo: "🟫" },
    motor:       { nombre: "Motor pequeño",      simbolo: "⚙️" },
    timbre:      { nombre: "Timbre",             simbolo: "🔔" },
    cobre:       { nombre: "Barra de cobre",     simbolo: "🟧", conduce: true  },
    aluminio:    { nombre: "Lámina de aluminio", simbolo: "🩶", conduce: true  },
    grafito:     { nombre: "Mina de grafito",    simbolo: "✏️", conduce: true  },
    madera:      { nombre: "Palo de madera",     simbolo: "🪵", conduce: false },
    plastico:    { nombre: "Regla de plástico",  simbolo: "📏", conduce: false },
    vidrio:      { nombre: "Varilla de vidrio",  simbolo: "🧪", conduce: false }
  };

  /* ==========================================================
     2. DEFINICIÓN DE LOS CINCO NIVELES
     Cada nivel = un SCO evaluable de 20 puntos.
     Las coordenadas de las ranuras se expresan en porcentaje
     sobre un lienzo SVG de 600 × 340 para que el tablero sea
     completamente adaptable a cualquier pantalla.
     ========================================================== */
  var NIVELES = [
    {
      id: "zona-01",
      icono: "🏠",
      zona: "Zona 1 · La casa de Chispa",
      titulo: "El primer circuito cerrado",
      tema: "Circuito abierto y cerrado",
      mision: "La lámpara del cuarto de Chispa no enciende. Arma un circuito con una fuente de energía, un control de paso y un receptor. Después cierra el interruptor para que la corriente pueda circular.",
      tipo: "simple",
      piezas: ["pila", "interruptor", "bombillo", "resistencia", "motor"],
      svg:
        '<rect x="80" y="60" width="440" height="220" rx="26" class="cable"/>' +
        '<rect x="80" y="60" width="440" height="220" rx="26" class="flujo"/>',
      ranuras: [
        { id: "r1", x: 13.3, y: 50,   acepta: "pila",        etiqueta: "Fuente" },
        { id: "r2", x: 50,   y: 17.6, acepta: "interruptor", etiqueta: "Control", conmutable: true },
        { id: "r3", x: 50,   y: 82.4, acepta: "bombillo",    etiqueta: "Receptor", brillo: "brilla" }
      ],
      concepto: {
        titulo: "Circuito cerrado",
        texto: "La corriente eléctrica solo circula cuando el camino está <strong>completo y cerrado</strong>. Todo circuito necesita al menos tres partes: una <strong>fuente</strong> (la pila), un <strong>conductor</strong> (los cables) y un <strong>receptor</strong> que transforma la energía (el bombillo). El interruptor abre o cierra ese camino a voluntad."
      },
      insignia: "Primer contacto"
    },

    {
      id: "zona-02",
      icono: "🏫",
      zona: "Zona 2 · La escuela",
      titulo: "Tres bombillos en serie",
      tema: "Conexión en serie",
      mision: "El pasillo de la escuela necesita tres bombillos, pero solo hay un camino disponible para la corriente. Conéctalos uno detrás de otro y observa con atención qué le pasa al brillo.",
      tipo: "serie",
      piezas: ["pila", "bombillo", "bombillo", "bombillo", "motor", "timbre"],
      svg:
        '<rect x="80" y="60" width="440" height="220" rx="26" class="cable"/>' +
        '<rect x="80" y="60" width="440" height="220" rx="26" class="flujo"/>',
      ranuras: [
        { id: "r1", x: 13.3, y: 50,   acepta: "pila",     etiqueta: "Fuente" },
        { id: "r2", x: 30,   y: 17.6, acepta: "bombillo", etiqueta: "Lámpara 1", brillo: "brilla-bajo" },
        { id: "r3", x: 50,   y: 17.6, acepta: "bombillo", etiqueta: "Lámpara 2", brillo: "brilla-bajo" },
        { id: "r4", x: 70,   y: 17.6, acepta: "bombillo", etiqueta: "Lámpara 3", brillo: "brilla-bajo" }
      ],
      pruebaExtra: {
        boton: "Retirar la lámpara 2",
        instruccion: "El circuito funciona, pero los bombillos alumbran poco. Ahora retira una lámpara y observa qué ocurre con las otras dos.",
        resultado: "Todo el pasillo quedó a oscuras. En serie hay un único camino: si se interrumpe en un punto, se interrumpe para todos.",
        apaga: true
      },
      concepto: {
        titulo: "Conexión en serie",
        texto: "En serie los receptores comparten <strong>un solo camino</strong>. El voltaje de la pila se reparte entre ellos, por eso cada bombillo alumbra menos que si estuviera solo. Y como el camino es único, <strong>si uno falla, todos se apagan</strong>."
      },
      insignia: "Dominio del serie"
    },

    {
      id: "zona-03",
      icono: "🏥",
      zona: "Zona 3 · El hospital",
      titulo: "Iluminación que no puede fallar",
      tema: "Conexión en paralelo",
      mision: "En un hospital la luz no puede apagarse nunca por completo. Coloca un bombillo en cada rama del circuito para que cada uno tenga su propio camino hacia la pila.",
      tipo: "paralelo",
      piezas: ["pila", "bombillo", "bombillo", "resistencia", "motor"],
      svg:
        '<path d="M 100 60 H 480" class="cable"/>' +
        '<path d="M 100 280 H 480" class="cable"/>' +
        '<path d="M 100 60 V 280" class="cable"/>' +
        '<path d="M 290 60 V 280" class="cable"/>' +
        '<path d="M 480 60 V 280" class="cable"/>' +
        '<path d="M 100 60 H 480" class="flujo"/>' +
        '<path d="M 100 280 H 480" class="flujo"/>' +
        '<path d="M 290 60 V 280" class="flujo"/>' +
        '<path d="M 480 60 V 280" class="flujo"/>',
      ranuras: [
        { id: "r1", x: 16.7, y: 50, acepta: "pila",     etiqueta: "Fuente" },
        { id: "r2", x: 48.3, y: 50, acepta: "bombillo", etiqueta: "Rama A", brillo: "brilla" },
        { id: "r3", x: 80,   y: 50, acepta: "bombillo", etiqueta: "Rama B", brillo: "brilla" }
      ],
      pruebaExtra: {
        boton: "Simular falla en la rama A",
        instruccion: "El circuito ya funciona. Ahora comprueba lo importante: retira el bombillo de la rama A y observa la rama B.",
        resultado: "¡La rama B sigue encendida! Cada bombillo tiene su propio camino, así que la falla de uno no apaga al otro. Por eso los hospitales, las casas y los colegios se cablean en paralelo.",
        apagaRanura: "r2"
      },
      concepto: {
        titulo: "Conexión en paralelo",
        texto: "En paralelo cada receptor tiene <strong>su propio camino</strong> hacia la fuente. Todos reciben el voltaje completo, así que alumbran con toda su intensidad, y si uno se funde <strong>los demás siguen funcionando</strong>. Es la conexión que se usa en las instalaciones domiciliarias."
      },
      insignia: "Guardián del paralelo"
    },

    {
      id: "zona-04",
      icono: "🌳",
      zona: "Zona 4 · El parque",
      titulo: "El puente que falta",
      tema: "Conductores y aislantes",
      mision: "Al farol del parque le falta un tramo de cable. En la caja hay seis materiales distintos: solo algunos dejan pasar la corriente. Prueba con cabeza, porque cada intento cuenta.",
      tipo: "material",
      piezas: ["madera", "cobre", "vidrio", "aluminio", "plastico", "grafito"],
      svg:
        '<rect x="80" y="60" width="440" height="220" rx="26" class="cable"/>' +
        '<rect x="80" y="60" width="440" height="220" rx="26" class="flujo"/>',
      ranuras: [
        { id: "r1", x: 13.3, y: 50,   acepta: "pila",     etiqueta: "Fuente",  fijo: "pila" },
        { id: "r2", x: 50,   y: 17.6, acepta: "bombillo", etiqueta: "Farol",   fijo: "bombillo", brillo: "brilla" },
        { id: "r3", x: 50,   y: 82.4, acepta: "__conductor__", etiqueta: "Tramo faltante" }
      ],
      concepto: {
        titulo: "Conductores y aislantes",
        texto: "Los <strong>conductores</strong> (cobre, aluminio, grafito) tienen electrones libres que se mueven con facilidad y por eso cierran el circuito. Los <strong>aislantes</strong> (madera seca, plástico, vidrio) retienen sus electrones y bloquean el paso. Por eso los cables son de cobre por dentro y de plástico por fuera: uno conduce y el otro protege."
      },
      insignia: "Cazador de materiales"
    },

    {
      id: "zona-05",
      icono: "⚡",
      zona: "Zona 5 · La central eléctrica",
      titulo: "Prueba final de ingeniería",
      tema: "Reto integrador",
      mision: "Para reactivar la central debes demostrar todo lo aprendido. Responde las cinco preguntas del panel de control.",
      tipo: "quiz",
      preguntas: [
        {
          enunciado: "Chispa arma un circuito con pila, cables y bombillo, pero deja el interruptor abierto. ¿Qué ocurre?",
          opciones: [
            "El bombillo enciende con menos intensidad.",
            "El bombillo no enciende porque el circuito está abierto.",
            "La pila se descarga más rápido de lo normal.",
            "El bombillo enciende y luego se apaga solo."
          ],
          correcta: 1,
          explicacion: "Con el interruptor abierto el camino se interrumpe y la corriente no puede circular. Sin circuito cerrado no hay paso de corriente."
        },
        {
          enunciado: "En el pasillo de la escuela hay tres bombillos en serie y uno se funde. ¿Qué pasa con los otros dos?",
          opciones: [
            "Se apagan también, porque el camino se interrumpió.",
            "Alumbran con más fuerza que antes.",
            "Siguen exactamente igual que antes.",
            "Se encienden y se apagan de forma intermitente."
          ],
          correcta: 0,
          explicacion: "En serie existe un único camino para la corriente. Si se rompe en un punto, se interrumpe para todo el circuito."
        },
        {
          enunciado: "¿Por qué las instalaciones de las casas y los hospitales se hacen en paralelo?",
          opciones: [
            "Porque gasta menos cable que la conexión en serie.",
            "Porque así los bombillos alumbran más despacio.",
            "Porque cada aparato tiene su propio camino y funciona de forma independiente.",
            "Porque la pila dura mucho más tiempo."
          ],
          correcta: 2,
          explicacion: "En paralelo cada receptor recibe el voltaje completo y conserva su propio camino, así que puedes apagar la luz de un cuarto sin apagar la de los demás."
        },
        {
          enunciado: "Un cable eléctrico común tiene cobre por dentro y plástico por fuera. ¿Por qué se combinan esos dos materiales?",
          opciones: [
            "El cobre conduce la corriente y el plástico aísla y protege.",
            "El plástico conduce mejor que el cobre pero es más barato.",
            "Los dos son conductores y así la corriente viaja más rápido.",
            "El cobre solo sirve para darle peso y rigidez al cable."
          ],
          correcta: 0,
          explicacion: "El cobre es un excelente conductor y el plástico un buen aislante: juntos permiten transportar la corriente sin riesgo de contacto."
        },
        {
          enunciado: "¿Cuáles son los tres elementos mínimos que todo circuito eléctrico necesita para funcionar?",
          opciones: [
            "Interruptor, resistencia y motor.",
            "Fuente de energía, conductor y receptor.",
            "Pila, timbre y bombillo.",
            "Voltaje, corriente y resistencia."
          ],
          correcta: 1,
          explicacion: "Todo circuito requiere una fuente que entrega la energía, un conductor que la transporta y un receptor que la transforma en luz, sonido o movimiento."
        }
      ],
      concepto: {
        titulo: "Misión cumplida",
        texto: "Has recuperado la energía de toda la ciudad. Ahora sabes reconocer un <strong>circuito cerrado</strong>, distinguir una conexión <strong>en serie</strong> de una <strong>en paralelo</strong> e identificar qué materiales <strong>conducen</strong> la electricidad y cuáles la <strong>aíslan</strong>."
      },
      insignia: "Ingeniero de Chispa"
    }
  ];

  var NOTA_MINIMA = 70;
  var PUNTOS_POR_ESTRELLAS = { 3: 20, 2: 15, 1: 10 };

  /* ==========================================================
     3. ESTADO DE LA PARTIDA
     ========================================================== */
  var estado = {
    resultados: {},      // { "zona-01": {estrellas:3, puntos:20} }
    puntaje: 0,
    interaccion: 0       // índice para cmi.interactions
  };

  var nivelActual = null;
  var colocado = {};      // { idRanura: idComponente }
  var seleccion = null;   // componente elegido en la bandeja
  var intentos = 0;
  var interruptorCerrado = false;
  var esperandoExtra = false;
  var quiz = { indice: 0, aciertos: 0, respondida: false };

  /* ==========================================================
     4. ATAJOS AL DOM
     ========================================================== */
  var $ = function (id) { return document.getElementById(id); };

  var elMapa = $("mapa-niveles");
  var elTablero = $("tablero");
  var elCableado = $("cableado");
  var elRanuras = $("ranuras");
  var elBandeja = $("bandeja-lista");
  var elRetro = $("retro");
  var elVelo = $("velo");

  /* ==========================================================
     5. ARRANQUE
     ========================================================== */
  function arrancar() {
    var conectado = SCORM.iniciar();

    $("pie-estado").textContent = conectado
      ? "Conectado con la plataforma: el progreso se guarda automáticamente."
      : "Modo autónomo: no se detectó plataforma LMS, el progreso se mantiene solo en esta sesión.";

    // Reanudación de la partida desde cmi.suspend_data
    var previo = conectado ? SCORM.recuperarProgreso() : null;
    if (previo && previo.resultados) {
      estado.resultados = previo.resultados;
      estado.puntaje = previo.puntaje || 0;
      estado.interaccion = previo.interaccion || 0;
    }

    var nombre = conectado ? SCORM.nombreEstudiante() : "";
    if (nombre) {
      document.querySelector(".bajada").insertAdjacentHTML(
        "afterbegin", "<strong>" + escapar(nombre.split(" ")[0]) + "</strong>, la ciudad te necesita. "
      );
    }

    dibujarMapa();
    actualizarMarcadores();
    enlazarBotonesFijos();
  }

  function enlazarBotonesFijos() {
    $("btn-volver").addEventListener("click", irAlMapa);
    $("btn-energizar").addEventListener("click", energizar);
    $("btn-reiniciar").addEventListener("click", vaciarTablero);
    $("btn-extra").addEventListener("click", ejecutarPruebaExtra);
    $("btn-guardar").addEventListener("click", guardarManual);
    $("modal-continuar").addEventListener("click", cerrarModalYSeguir);
    $("modal-repetir").addEventListener("click", function () {
      cerrarModal();
      abrirNivel(indiceDe(nivelActual.id));
    });
    $("quiz-siguiente").addEventListener("click", siguientePregunta);
  }

  /* ==========================================================
     6. MAPA DE NIVELES
     ========================================================== */
  function dibujarMapa() {
    elMapa.innerHTML = "";

    NIVELES.forEach(function (nivel, i) {
      var hecho = estado.resultados[nivel.id];
      var bloqueado = (i > 0) && !estado.resultados[NIVELES[i - 1].id];

      var li = document.createElement("li");
      var boton = document.createElement("button");
      boton.type = "button";
      boton.className = "zona" + (hecho ? " completada" : "");
      boton.disabled = bloqueado;

      boton.innerHTML =
        '<span class="zona-num" aria-hidden="true">' + (i + 1) + '</span>' +
        '<span class="zona-icono" aria-hidden="true">' + nivel.icono + '</span>' +
        '<p class="zona-nombre">' + escapar(nivel.titulo) + '</p>' +
        '<p class="zona-tema">' + escapar(nivel.tema) + '</p>' +
        (hecho
          ? '<p class="zona-estrellas">' + estrellasTexto(hecho.estrellas) + '</p>'
          : bloqueado
            ? '<p class="zona-bloqueo">🔒 Completa la zona anterior</p>'
            : '<p class="zona-bloqueo">Disponible</p>');

      boton.setAttribute("aria-label",
        nivel.zona + ". " + nivel.titulo + ". " +
        (hecho ? "Completada con " + hecho.estrellas + " estrellas."
               : bloqueado ? "Bloqueada." : "Disponible."));

      boton.addEventListener("click", function () { abrirNivel(i); });
      li.appendChild(boton);
      elMapa.appendChild(li);
    });

    dibujarDiario();
  }

  function dibujarDiario() {
    var lista = $("diario-lista");
    var vacio = $("diario-vacio");
    var cajaInsignias = $("insignias");

    lista.innerHTML = "";
    cajaInsignias.innerHTML = "";
    var alguno = false;

    NIVELES.forEach(function (nivel) {
      if (!estado.resultados[nivel.id]) { return; }
      alguno = true;
      var li = document.createElement("li");
      li.innerHTML = "<strong>" + escapar(nivel.concepto.titulo) + ":</strong> " + nivel.concepto.texto;
      lista.appendChild(li);

      var ins = document.createElement("span");
      ins.className = "insignia";
      ins.textContent = "🏅 " + nivel.insignia;
      cajaInsignias.appendChild(ins);
    });

    vacio.hidden = alguno;
  }

  function estrellasTexto(n) {
    return "★★★".substring(0, n) + "☆☆☆".substring(0, 3 - n);
  }

  function indiceDe(id) {
    for (var i = 0; i < NIVELES.length; i++) { if (NIVELES[i].id === id) { return i; } }
    return 0;
  }

  /* ==========================================================
     7. APERTURA DE UN NIVEL
     ========================================================== */
  function abrirNivel(i) {
    nivelActual = NIVELES[i];
    colocado = {};
    seleccion = null;
    intentos = 0;
    interruptorCerrado = false;
    esperandoExtra = false;

    $("nivel-zona").textContent = nivelActual.zona;
    $("titulo-nivel").textContent = nivelActual.titulo;
    $("nivel-mision").textContent = nivelActual.mision;

    mostrarPantalla("pantalla-nivel");
    limpiarRetro();
    elTablero.classList.remove("encendido", "fallo");
    $("btn-extra").hidden = true;

    if (nivelActual.tipo === "quiz") {
      $("zona-juego").hidden = true;
      $("quiz").hidden = false;
      quiz = { indice: 0, aciertos: 0, respondida: false };
      pintarPregunta();
    } else {
      $("zona-juego").hidden = false;
      $("quiz").hidden = true;
      pintarBandeja();
      pintarTablero();
      actualizarIntentos();
    }
  }

  function mostrarPantalla(id) {
    var todas = document.querySelectorAll(".pantalla");
    for (var i = 0; i < todas.length; i++) { todas[i].classList.remove("activa"); }
    $(id).classList.add("activa");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function irAlMapa() {
    dibujarMapa();
    actualizarMarcadores();
    mostrarPantalla("pantalla-mapa");
  }

  /* ==========================================================
     8. BANDEJA DE COMPONENTES
     ========================================================== */
  function pintarBandeja() {
    elBandeja.innerHTML = "";

    nivelActual.piezas.forEach(function (idComp, i) {
      var comp = COMPONENTES[idComp];
      var li = document.createElement("li");
      var boton = document.createElement("button");
      boton.type = "button";
      boton.className = "pieza";
      boton.draggable = true;
      boton.dataset.comp = idComp;
      boton.dataset.slot = "p" + i;                 // identificador único de la copia
      boton.innerHTML =
        '<span class="pieza-simbolo" aria-hidden="true">' + comp.simbolo + '</span>' +
        '<span class="pieza-nombre">' + escapar(comp.nombre) + '</span>';
      boton.setAttribute("aria-label", "Componente " + comp.nombre + ". Selecciónalo para colocarlo.");

      boton.addEventListener("click", function () { elegirPieza(boton); });
      boton.addEventListener("dragstart", function (ev) {
        elegirPieza(boton);
        ev.dataTransfer.setData("text/plain", boton.dataset.slot);
        ev.dataTransfer.effectAllowed = "move";
      });

      li.appendChild(boton);
      elBandeja.appendChild(li);
    });
  }

  function elegirPieza(boton) {
    if (boton.classList.contains("usada")) { return; }

    var previas = elBandeja.querySelectorAll(".pieza.elegida");
    for (var i = 0; i < previas.length; i++) { previas[i].classList.remove("elegida"); }

    if (seleccion && seleccion.slot === boton.dataset.slot) {
      seleccion = null;                              // segundo clic = deseleccionar
      return;
    }

    boton.classList.add("elegida");
    seleccion = { comp: boton.dataset.comp, slot: boton.dataset.slot, nodo: boton };
    mensaje("info", "Seleccionaste " + COMPONENTES[boton.dataset.comp].nombre + ". Ahora toca la ranura donde quieres instalarlo.");
  }

  /* ==========================================================
     9. TABLERO Y RANURAS
     ========================================================== */
  function pintarTablero() {
    elCableado.innerHTML = nivelActual.svg;
    elRanuras.innerHTML = "";

    nivelActual.ranuras.forEach(function (ranura) {
      var boton = document.createElement("button");
      boton.type = "button";
      boton.className = "ranura";
      boton.style.left = ranura.x + "%";
      boton.style.top = ranura.y + "%";
      boton.dataset.ranura = ranura.id;

      if (ranura.fijo) {                             // componente preinstalado
        colocado[ranura.id] = ranura.fijo;
      }

      boton.addEventListener("click", function () { tocarRanura(ranura, boton); });
      boton.addEventListener("dragover", function (ev) {
        ev.preventDefault();
        boton.classList.add("destino");
      });
      boton.addEventListener("dragleave", function () { boton.classList.remove("destino"); });
      boton.addEventListener("drop", function (ev) {
        ev.preventDefault();
        boton.classList.remove("destino");
        tocarRanura(ranura, boton);
      });

      elRanuras.appendChild(boton);
      refrescarRanura(ranura, boton);
    });
  }

  function refrescarRanura(ranura, boton) {
    var idComp = colocado[ranura.id];

    if (idComp) {
      var comp = COMPONENTES[idComp];
      boton.classList.add("llena");
      boton.innerHTML =
        '<span class="ranura-simbolo" aria-hidden="true">' + comp.simbolo + '</span>' +
        '<span class="ranura-etiqueta">' + escapar(comp.nombre.split(" ")[0]) + '</span>' +
        (ranura.conmutable
          ? '<span class="estado-sw">' + (interruptorCerrado ? "CERRADO" : "ABIERTO") + '</span>'
          : "");
      boton.setAttribute("aria-label",
        ranura.etiqueta + ": " + comp.nombre +
        (ranura.conmutable ? ", interruptor " + (interruptorCerrado ? "cerrado" : "abierto") + ". Púlsalo para conmutar." : ". Púlsalo para retirarlo."));
      if (ranura.conmutable) { boton.classList.add("interruptor"); }
    } else {
      boton.classList.remove("llena", "interruptor", "brilla", "brilla-medio", "brilla-bajo", "correcta", "incorrecta");
      boton.innerHTML =
        '<span class="ranura-simbolo" aria-hidden="true">＋</span>' +
        '<span class="ranura-etiqueta">' + escapar(ranura.etiqueta) + '</span>';
      boton.setAttribute("aria-label", "Ranura vacía: " + ranura.etiqueta + ". Selecciona un componente y púlsala.");
    }
  }

  function tocarRanura(ranura, boton) {
    if (ranura.fijo) {
      mensaje("info", "Este componente viene instalado de fábrica y no se puede mover.");
      return;
    }

    // Conmutar el interruptor ya instalado
    if (ranura.conmutable && colocado[ranura.id] === "interruptor" && !seleccion) {
      interruptorCerrado = !interruptorCerrado;
      refrescarRanura(ranura, boton);
      mensaje("info", interruptorCerrado
        ? "Interruptor cerrado: el camino quedó completo."
        : "Interruptor abierto: el camino está cortado.");
      return;
    }

    // Retirar lo que hay
    if (colocado[ranura.id] && !seleccion) {
      liberarPieza(colocado[ranura.id]);
      delete colocado[ranura.id];
      if (ranura.conmutable) { interruptorCerrado = false; }
      refrescarRanura(ranura, boton);
      apagarTablero();
      return;
    }

    if (!seleccion) {
      mensaje("info", "Primero elige un componente de la caja.");
      return;
    }

    // Si la ranura estaba ocupada, lo anterior vuelve a la caja
    if (colocado[ranura.id]) { liberarPieza(colocado[ranura.id]); }

    colocado[ranura.id] = seleccion.comp;
    seleccion.nodo.classList.add("usada");
    seleccion.nodo.classList.remove("elegida");
    seleccion.nodo.setAttribute("aria-disabled", "true");
    seleccion = null;

    if (ranura.conmutable) { interruptorCerrado = false; }
    refrescarRanura(ranura, boton);
    apagarTablero();
    limpiarRetro();
  }

  function liberarPieza(idComp) {
    var usadas = elBandeja.querySelectorAll('.pieza.usada[data-comp="' + idComp + '"]');
    if (usadas.length) {
      usadas[0].classList.remove("usada");
      usadas[0].removeAttribute("aria-disabled");
    }
  }

  function vaciarTablero() {
    colocado = {};
    seleccion = null;
    interruptorCerrado = false;
    esperandoExtra = false;
    $("btn-extra").hidden = true;
    pintarBandeja();
    pintarTablero();
    apagarTablero();
    limpiarRetro();
  }

  function apagarTablero() {
    elTablero.classList.remove("encendido", "fallo");
    var brillantes = elRanuras.querySelectorAll(".brilla, .brilla-medio, .brilla-bajo");
    for (var i = 0; i < brillantes.length; i++) {
      brillantes[i].classList.remove("brilla", "brilla-medio", "brilla-bajo");
    }
  }

  /* ==========================================================
     10. SIMULACIÓN: ¿EL CIRCUITO FUNCIONA?
     ========================================================== */
  function energizar() {
    if (esperandoExtra) { return; }

    var faltantes = [];
    var errores = [];

    nivelActual.ranuras.forEach(function (ranura) {
      var puesto = colocado[ranura.id];
      if (!puesto) { faltantes.push(ranura.etiqueta); return; }

      if (ranura.acepta === "__conductor__") {
        if (!COMPONENTES[puesto].conduce) { errores.push({ ranura: ranura, puesto: puesto }); }
      } else if (puesto !== ranura.acepta) {
        errores.push({ ranura: ranura, puesto: puesto });
      }
    });

    // Caso A: quedan ranuras vacías → no cuenta como intento
    if (faltantes.length) {
      mensaje("info", "Todavía falta instalar: " + faltantes.join(", ") + ". Un circuito solo funciona si el camino está completo.");
      return;
    }

    // Caso B: hay componentes equivocados → intento fallido
    if (errores.length) {
      intentos++;
      elTablero.classList.add("fallo");
      setTimeout(function () { elTablero.classList.remove("fallo"); }, 400);
      marcarErrores(errores);
      mensaje("mal", explicarError(errores));
      registrar("incorrecto", errores.map(function (e) { return e.puesto; }).join("+"));
      actualizarIntentos();
      return;
    }

    // Caso C: todo correcto, pero el interruptor está abierto (no penaliza)
    var swAbierto = nivelActual.ranuras.some(function (r) { return r.conmutable; }) && !interruptorCerrado;
    if (swAbierto) {
      mensaje("info", "El circuito está bien armado, pero el interruptor sigue abierto y la corriente no puede pasar. Púlsalo para cerrarlo y vuelve a energizar.");
      return;
    }

    // Caso D: éxito
    intentos++;
    encender();
    registrar("correcto", "circuito_valido");

    if (nivelActual.pruebaExtra) {
      esperandoExtra = true;
      var btn = $("btn-extra");
      btn.hidden = false;
      btn.textContent = nivelActual.pruebaExtra.boton;
      mensaje("ok", nivelActual.pruebaExtra.instruccion);
    } else {
      mensaje("ok", "¡Corriente circulando! El circuito quedó cerrado y el receptor funciona.");
      setTimeout(cerrarNivel, 1100);
    }
    actualizarIntentos();
  }

  function marcarErrores(errores) {
    errores.forEach(function (e) {
      var nodo = elRanuras.querySelector('[data-ranura="' + e.ranura.id + '"]');
      if (nodo) {
        nodo.classList.add("incorrecta");
        setTimeout(function () { nodo.classList.remove("incorrecta"); }, 1600);
      }
    });
  }

  function explicarError(errores) {
    var e = errores[0];
    var comp = COMPONENTES[e.puesto];

    if (e.ranura.acepta === "__conductor__") {
      return "El circuito no cerró: " + comp.nombre.toLowerCase() +
             " es un material aislante, no deja pasar la corriente. Prueba con otro material.";
    }
    if (e.ranura.acepta === "pila") {
      return "En la ranura “" + e.ranura.etiqueta + "” hace falta una fuente de energía, no " + comp.nombre.toLowerCase() + ".";
    }
    if (e.ranura.acepta === "bombillo") {
      return "En la ranura “" + e.ranura.etiqueta + "” debe ir un receptor que transforme la energía en luz. " +
             comp.nombre + " no cumple esa función aquí.";
    }
    return "El componente instalado en “" + e.ranura.etiqueta + "” no corresponde. Revisa qué función cumple cada ranura.";
  }

  function encender() {
    elTablero.classList.add("encendido");
    nivelActual.ranuras.forEach(function (ranura) {
      if (!ranura.brillo) { return; }
      var nodo = elRanuras.querySelector('[data-ranura="' + ranura.id + '"]');
      if (nodo) { nodo.classList.add(ranura.brillo, "correcta"); }
    });
  }

  /* ==========================================================
     11. PRUEBA EXTRA (serie vs. paralelo)
     ========================================================== */
  function ejecutarPruebaExtra() {
    var prueba = nivelActual.pruebaExtra;
    $("btn-extra").hidden = true;
    esperandoExtra = false;

    if (prueba.apaga) {
      // Serie: se retira una lámpara y se apaga todo
      var nodo2 = elRanuras.querySelector('[data-ranura="r3"]');
      delete colocado.r3;
      if (nodo2) { refrescarRanura(nivelActual.ranuras[2], nodo2); }
      apagarTablero();
    } else if (prueba.apagaRanura) {
      // Paralelo: se retira una rama y la otra sigue encendida
      var nodo = elRanuras.querySelector('[data-ranura="' + prueba.apagaRanura + '"]');
      delete colocado[prueba.apagaRanura];
      var def = nivelActual.ranuras.filter(function (r) { return r.id === prueba.apagaRanura; })[0];
      if (nodo && def) { refrescarRanura(def, nodo); }
    }

    mensaje("ok", prueba.resultado);
    setTimeout(cerrarNivel, 1600);
  }

  /* ==========================================================
     12. QUIZ INTEGRADOR
     ========================================================== */
  function pintarPregunta() {
    var p = nivelActual.preguntas[quiz.indice];
    quiz.respondida = false;

    $("quiz-progreso").textContent = "Pregunta " + (quiz.indice + 1) + " de " + nivelActual.preguntas.length;
    $("quiz-pregunta").textContent = p.enunciado;
    $("quiz-retro").textContent = "";
    $("quiz-retro").className = "quiz-retro";
    $("quiz-siguiente").hidden = true;

    var lista = $("quiz-opciones");
    lista.innerHTML = "";
    var letras = ["A", "B", "C", "D"];

    p.opciones.forEach(function (texto, i) {
      var li = document.createElement("li");
      var boton = document.createElement("button");
      boton.type = "button";
      boton.className = "opcion";
      boton.innerHTML = '<span class="letra" aria-hidden="true">' + letras[i] + '</span><span>' + escapar(texto) + '</span>';
      boton.addEventListener("click", function () { responder(i); });
      li.appendChild(boton);
      lista.appendChild(li);
    });
  }

  function responder(elegida) {
    if (quiz.respondida) { return; }
    quiz.respondida = true;

    var p = nivelActual.preguntas[quiz.indice];
    var acierto = (elegida === p.correcta);
    if (acierto) { quiz.aciertos++; }

    var botones = $("quiz-opciones").querySelectorAll(".opcion");
    for (var i = 0; i < botones.length; i++) {
      botones[i].disabled = true;
      if (i === p.correcta) { botones[i].classList.add("acertada"); }
      if (i === elegida && !acierto) { botones[i].classList.add("errada"); }
    }

    var retro = $("quiz-retro");
    retro.className = "quiz-retro " + (acierto ? "ok" : "mal");
    retro.textContent = (acierto ? "Correcto. " : "Respuesta incorrecta. ") + p.explicacion;

    SCORM.registrarInteraccion(estado.interaccion++, nivelActual.id + "-p" + (quiz.indice + 1),
                               "choice", String(elegida), acierto ? "correct" : "wrong");

    var btn = $("quiz-siguiente");
    btn.hidden = false;
    btn.textContent = (quiz.indice === nivelActual.preguntas.length - 1)
      ? "Ver resultado final" : "Siguiente pregunta";
  }

  function siguientePregunta() {
    if (quiz.indice < nivelActual.preguntas.length - 1) {
      quiz.indice++;
      pintarPregunta();
    } else {
      cerrarNivel();
    }
  }

  /* ==========================================================
     13. CIERRE DEL NIVEL Y PUNTUACIÓN
     ========================================================== */
  function calcularEstrellas() {
    if (nivelActual.tipo === "quiz") {
      if (quiz.aciertos === 5) { return 3; }
      if (quiz.aciertos === 4) { return 2; }
      return 1;
    }
    if (intentos <= 1) { return 3; }
    if (intentos === 2) { return 2; }
    return 1;
  }

  function cerrarNivel() {
    var estrellas = calcularEstrellas();
    var puntos = PUNTOS_POR_ESTRELLAS[estrellas];

    var previo = estado.resultados[nivelActual.id];
    if (!previo || puntos > previo.puntos) {          // se conserva el mejor resultado
      estado.puntaje += puntos - (previo ? previo.puntos : 0);
      estado.resultados[nivelActual.id] = { estrellas: estrellas, puntos: puntos };
    }

    persistir();
    mostrarModal(estrellas, puntos);
  }

  function persistir() {
    SCORM.guardarProgreso({
      resultados: estado.resultados,
      puntaje: estado.puntaje,
      interaccion: estado.interaccion
    });
    SCORM.reportarPuntaje(estado.puntaje, NOTA_MINIMA);

    var todos = NIVELES.every(function (n) { return estado.resultados[n.id]; });
    if (todos) { SCORM.marcarCompletado(estado.puntaje >= NOTA_MINIMA); }
  }

  function guardarManual() {
    persistir();
    var b = $("btn-guardar");
    var original = b.innerHTML;
    b.innerHTML = "✓ Guardado";
    setTimeout(function () { b.innerHTML = original; }, 1800);
  }

  /* ==========================================================
     14. MODAL DE RESULTADO
     ========================================================== */
  function mostrarModal(estrellas, puntos) {
    var ultimo = (indiceDe(nivelActual.id) === NIVELES.length - 1);

    $("modal-estrellas").textContent = estrellasTexto(estrellas);
    $("modal-titulo").textContent = ultimo ? "¡Ciudad reactivada!" : "¡Zona con energía!";

    var detalle = (nivelActual.tipo === "quiz")
      ? "Acertaste " + quiz.aciertos + " de " + nivelActual.preguntas.length + " preguntas."
      : "Resolviste el reto en " + intentos + (intentos === 1 ? " intento." : " intentos.");

    $("modal-texto").textContent = detalle + " Ganaste " + puntos + " puntos.";
    $("modal-concepto").innerHTML =
      "<strong>" + escapar(nivelActual.concepto.titulo) + ".</strong> " + nivelActual.concepto.texto;

    $("modal-continuar").textContent = ultimo ? "Ver mi diario" : "Ir a la siguiente zona";
    elVelo.hidden = false;
    $("modal-continuar").focus();
  }

  function cerrarModal() { elVelo.hidden = true; }

  function cerrarModalYSeguir() {
    cerrarModal();
    var siguiente = indiceDe(nivelActual.id) + 1;
    if (siguiente < NIVELES.length) { abrirNivel(siguiente); }
    else { irAlMapa(); }
    actualizarMarcadores();
  }

  /* ==========================================================
     15. INDICADORES DE LA INTERFAZ
     ========================================================== */
  function actualizarMarcadores() {
    var estrellas = 0;
    var completos = 0;
    NIVELES.forEach(function (n) {
      if (estado.resultados[n.id]) {
        estrellas += estado.resultados[n.id].estrellas;
        completos++;
      }
    });

    $("ui-puntaje").textContent = estado.puntaje;
    $("ui-estrellas").innerHTML = estrellas + '<span class="de">/15</span>';

    var pct = Math.round((completos / NIVELES.length) * 100);
    $("ui-progreso-relleno").style.width = pct + "%";
    $("ui-progreso").setAttribute("aria-valuenow", pct);
  }

  function actualizarIntentos() {
    var proximas = intentos === 0 ? 3 : (intentos === 1 ? 2 : 1);
    $("ui-intentos").innerHTML =
      "Intentos usados: <strong>" + intentos + "</strong><br>" +
      "Si aciertas ahora ganas " + estrellasTexto(proximas);
  }

  /* ==========================================================
     16. UTILIDADES
     ========================================================== */
  function mensaje(tipo, texto) {
    elRetro.className = "retro " + tipo;
    elRetro.textContent = texto;
  }

  function limpiarRetro() {
    elRetro.className = "retro";
    elRetro.textContent = "";
  }

  function registrar(resultado, respuesta) {
    SCORM.registrarInteraccion(estado.interaccion++, nivelActual.id + "-armado",
                               "performance", respuesta, resultado === "correcto" ? "correct" : "wrong");
  }

  function escapar(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ========================================================== */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }
})();
