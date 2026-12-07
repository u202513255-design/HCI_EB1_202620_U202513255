/* =========================================================
   RUTA VERDE — LÓGICA NATIVA DE LA APLICACIÓN MÓVIL
   ========================================================= */

let aforo = 18;
let ingresos = 24;
let salidas = 6;
let solicitudes = 3;
let tramo = 2;
let puntosEco = 240;
let co2Ahorrado = 4.8;
let alcanciaTotal = 142.5;

// Cambio de perfil / vista dentro de la app
function switchScreen(screenId) {
  document.querySelectorAll('.app-screen').forEach((sec) => {
    sec.classList.toggle('active', sec.id === screenId);
  });

  document.querySelectorAll('.profile-opt').forEach((opt) => {
    opt.classList.toggle('active', opt.dataset.target === screenId);
  });

  closeAllSheets();
}

// Gestión de Bottom Sheets dentro del dispositivo
function openSheet(sheetId) {
  const overlay = document.getElementById('sheet-overlay');
  overlay.classList.remove('hidden');
  document.querySelectorAll('.bottom-sheet').forEach((s) => s.classList.add('hidden'));
  const target = document.getElementById(sheetId);
  if (target) target.classList.remove('hidden');
}

function closeAllSheets() {
  document.getElementById('sheet-overlay').classList.add('hidden');
  document.querySelectorAll('.bottom-sheet').forEach((s) => s.classList.add('hidden'));
}

function closeSheetOnBg(e) {
  if (e.target.id === 'sheet-overlay') {
    closeAllSheets();
  }
}

// Toast interno
let toastTimeout = null;
function showToast(msg) {
  const toast = document.getElementById('app-toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ---------------- CHOFER ----------------
function cambiarAforo(delta) {
  if (delta > 0 && aforo < 30) {
    aforo++;
    ingresos++;
    showToast('+1 subida registrada');
  } else if (delta < 0 && aforo > 0) {
    aforo--;
    salidas++;
    showToast('-1 bajada registrada');
  }
  document.getElementById('aforo-val').textContent = aforo;
  document.getElementById('ingresos-val').textContent = `+${ingresos}`;
  document.getElementById('salidas-val').textContent = `-${salidas}`;
}

function aprobarParada(btn, codigo) {
  btn.textContent = '✓ Listo';
  btn.disabled = true;
  btn.style.background = '#2E7D32';
  btn.style.color = '#FFFFFF';
  if (solicitudes > 0) {
    solicitudes--;
    document.getElementById('badge-req').textContent = solicitudes;
  }
  document.getElementById('parada-val').textContent = codigo;
  showToast(`Parada ${codigo} confirmada`);
}

function avanzarTramo() {
  tramo = tramo >= 4 ? 1 : tramo + 1;
  const puntos = {
    1: 'translate(34, 112)',
    2: 'translate(96, 72)',
    3: 'translate(160, 28)',
    4: 'translate(266, 24)',
  };
  document.getElementById('chofer-bus-pin').setAttribute('transform', puntos[tramo]);
  document.getElementById('tramo-label').textContent = `Tramo ${tramo}/4 • En ruta`;
  showToast(`Avanzando al tramo ${tramo}`);
}

function confirmarDesvio() {
  document.getElementById('tramo-label').textContent = 'Vía Verde • -4 min';
  closeAllSheets();
  showToast('Desvío Ruta Disponible activado');
}

// ---------------- PASAJERO ----------------
function toggleTracking(activo) {
  document.getElementById('tracking-desc').textContent = activo
    ? 'Activo • Calculando ahorro de CO₂'
    : 'Pausado por el usuario';
  showToast(activo ? 'Seguimiento de ruta activado' : 'Seguimiento pausado');
}

function actualizarDestino(destino) {
  if (destino.trim()) {
    showToast(`Ruta trazada hacia ${destino}`);
  }
}

function abordarBus(placa, ruta, co2, pts) {
  puntosEco += pts;
  co2Ahorrado = +(co2Ahorrado + co2).toFixed(1);
  refrescarEco();
  showToast(`Bus ${placa} (${ruta}) • -${co2} kg CO₂ (+${pts} pts)`);
}

function canjear(costo, premio) {
  if (puntosEco < costo) {
    showToast('Puntos insuficientes');
    return;
  }
  puntosEco -= costo;
  refrescarEco();
  closeAllSheets();
  showToast(`Canjeado: ${premio}`);
}

function refrescarEco() {
  document.getElementById('eco-header-pill').textContent = `🌱 ${puntosEco} pts • ${co2Ahorrado} kg CO₂`;
  document.getElementById('sheet-pts-val').textContent = `${puntosEco} puntos`;
}

// ---------------- ADULTO MAYOR ----------------
const mensajesEstacion = {
  A: 'Estación A: Acceso con rampa para Silla de Ruedas.',
  B: 'Estación B: Acceso preferencial para Muletas.',
  C: 'Estación C: Señales visuales y guía sonora activadas.',
};

function elegirEstacion(letra) {
  document.querySelectorAll('.senior-station-item').forEach((el) => el.classList.remove('selected'));
  const target = document.getElementById(`btn-est-${letra}`);
  if (target) target.classList.add('selected');
  const msg = mensajesEstacion[letra];
  showToast(msg);
  leerVoz(msg);
}

function hablarEstacion(letra) {
  const textos = {
    A: 'La Estación A tiene rampa nivelada para silla de ruedas a 120 metros.',
    B: 'La Estación B cuenta con apoyo directo para muletas y asientos techados.',
    C: 'He activado las señales sonoras y luminosas en la Estación C.',
  };
  document.getElementById('voice-reply').textContent = `"${textos[letra]}"`;
  elegirEstacion(letra);
}

function leerVoz(texto) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'es-PE';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }
}

function aportar(monto) {
  alcanciaTotal = +(alcanciaTotal + monto).toFixed(2);
  document.getElementById('alcancia-monto').textContent = `S/ ${alcanciaTotal.toFixed(2)}`;
  closeAllSheets();
  showToast(`Gracias por aportar S/ ${monto.toFixed(2)}`);
}
