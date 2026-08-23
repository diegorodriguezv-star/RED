/* ============================================================
   SCORM 1.2 — Envoltorio de comunicación con el LMS
   Recurso: Circuito Vivo — La Misión de Chispa
   ------------------------------------------------------------
   Localiza el objeto API expuesto por el LMS (Moodle, Blackboard,
   Canvas, SCORM Cloud...) recorriendo la jerarquía de ventanas,
   abre la sesión y expone funciones de lectura/escritura sobre
   el modelo de datos CMI.

   Si el recurso se ejecuta fuera de un LMS (por ejemplo, abierto
   directamente en el navegador para revisión), el envoltorio
   entra en "modo autónomo": no falla, registra en consola y el
   juego sigue siendo plenamente jugable.
   ============================================================ */

var SCORM = (function () {
  "use strict";

  var API = null;              // referencia al objeto API del LMS
  var iniciado = false;        // ¿LMSInitialize devolvió "true"?
  var terminado = false;
  var MAX_PADRES = 10;         // profundidad máxima de búsqueda

  /* --------------------------------------------------------
     1. Localización del objeto API
     SCORM 1.2 exige buscar la variable window.API en la ventana
     padre y, si no aparece, en la ventana que abrió esta (opener).
     -------------------------------------------------------- */
  function buscarEnVentana(ventana, profundidad) {
    var nivel = 0;
    while (ventana.API == null && ventana.parent != null && ventana.parent !== ventana) {
      nivel++;
      if (nivel > profundidad) { return null; }
      ventana = ventana.parent;
    }
    return ventana.API || null;
  }

  function obtenerAPI() {
    var encontrada = null;
    try {
      encontrada = buscarEnVentana(window, MAX_PADRES);
      if (encontrada == null && window.opener != null && typeof window.opener !== "undefined") {
        encontrada = buscarEnVentana(window.opener, MAX_PADRES);
      }
    } catch (e) {
      encontrada = null;   // acceso entre dominios bloqueado
    }
    return encontrada;
  }

  /* --------------------------------------------------------
     2. Apertura de la sesión de comunicación
     -------------------------------------------------------- */
  function iniciar() {
    if (iniciado) { return true; }
    API = obtenerAPI();

    if (API == null) {
      console.info("[SCORM] No se encontró la API del LMS. Ejecución en modo autónomo.");
      return false;
    }

    var r = API.LMSInitialize("");
    iniciado = (r.toString() === "true");

    if (iniciado) {
      // Si el LMS aún no marcó estado, lo dejamos "incomplete"
      if (leer("cmi.core.lesson_status") === "not attempted") {
        escribir("cmi.core.lesson_status", "incomplete");
      }
      // Escala de puntaje declarada al LMS
      escribir("cmi.core.score.min", "0");
      escribir("cmi.core.score.max", "100");
      guardar();
      console.info("[SCORM] Sesión iniciada con el LMS.");
    } else {
      console.warn("[SCORM] LMSInitialize devolvió false. Código:", API.LMSGetLastError());
    }
    return iniciado;
  }

  /* --------------------------------------------------------
     3. Lectura y escritura del modelo de datos CMI
     -------------------------------------------------------- */
  function leer(elemento) {
    if (!iniciado || API == null) { return ""; }
    var valor = API.LMSGetValue(elemento);
    var err = API.LMSGetLastError().toString();
    if (err !== "0") {
      console.warn("[SCORM] Error al leer " + elemento + " → " + API.LMSGetErrorString(err));
    }
    return valor;
  }

  function escribir(elemento, valor) {
    if (!iniciado || API == null) { return false; }
    var ok = API.LMSSetValue(elemento, String(valor)).toString() === "true";
    if (!ok) {
      console.warn("[SCORM] Error al escribir " + elemento + " → " +
                   API.LMSGetErrorString(API.LMSGetLastError()));
    }
    return ok;
  }

  function guardar() {
    if (!iniciado || API == null) { return false; }
    return API.LMSCommit("").toString() === "true";
  }

  /* --------------------------------------------------------
     4. Cierre ordenado de la sesión
     -------------------------------------------------------- */
  function finalizar() {
    if (!iniciado || terminado || API == null) { return false; }
    guardar();
    var ok = API.LMSFinish("").toString() === "true";
    terminado = true;
    iniciado = false;
    console.info("[SCORM] Sesión finalizada.");
    return ok;
  }

  /* --------------------------------------------------------
     5. Atajos de alto nivel usados por el juego
     -------------------------------------------------------- */

  // Reporta el puntaje bruto sobre 100 y decide aprobado/reprobado.
  function reportarPuntaje(puntos, notaMinima) {
    escribir("cmi.core.score.raw", Math.round(puntos));
    if (puntos >= notaMinima) {
      escribir("cmi.core.lesson_status", "passed");
    }
    guardar();
  }

  function marcarCompletado(aprobado) {
    escribir("cmi.core.lesson_status", aprobado ? "passed" : "failed");
    guardar();
  }

  // suspend_data permite reanudar la partida en una sesión posterior.
  function guardarProgreso(objeto) {
    var cadena = JSON.stringify(objeto);
    if (cadena.length > 4000) {           // límite de SCORM 1.2
      console.warn("[SCORM] suspend_data excede 4096 caracteres; se recorta.");
      cadena = cadena.substring(0, 4000);
    }
    escribir("cmi.suspend_data", cadena);
    escribir("cmi.core.exit", "suspend");
    guardar();
  }

  function recuperarProgreso() {
    var cadena = leer("cmi.suspend_data");
    if (!cadena) { return null; }
    try { return JSON.parse(cadena); }
    catch (e) { console.warn("[SCORM] suspend_data corrupto."); return null; }
  }

  // Registra cada intento como interacción evaluable (cmi.interactions).
  function registrarInteraccion(indice, id, tipo, respuesta, resultado) {
    var base = "cmi.interactions." + indice + ".";
    escribir(base + "id", id);
    escribir(base + "type", tipo);
    escribir(base + "student_response", respuesta);
    escribir(base + "result", resultado);       // "correct" | "wrong"
    guardar();
  }

  function nombreEstudiante() {
    var n = leer("cmi.core.student_name");
    if (!n) { return ""; }
    // El LMS entrega "Apellido, Nombre": lo volteamos para saludar.
    var p = n.split(",");
    return (p.length === 2) ? (p[1].trim() + " " + p[0].trim()) : n;
  }

  function disponible() { return iniciado; }

  // Cierre de la sesión aunque el estudiante cierre la pestaña.
  window.addEventListener("beforeunload", function () { finalizar(); });
  window.addEventListener("pagehide", function () { finalizar(); });

  return {
    iniciar: iniciar,
    leer: leer,
    escribir: escribir,
    guardar: guardar,
    finalizar: finalizar,
    reportarPuntaje: reportarPuntaje,
    marcarCompletado: marcarCompletado,
    guardarProgreso: guardarProgreso,
    recuperarProgreso: recuperarProgreso,
    registrarInteraccion: registrarInteraccion,
    nombreEstudiante: nombreEstudiante,
    disponible: disponible
  };
})();
