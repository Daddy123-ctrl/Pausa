const $ = (id) => document.getElementById(id);
const aHex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

async function huella(pin, sal) {
  const clave = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sal), iterations: 200000 }, clave, 256);
  return aHex(new Uint8Array(bits));
}

async function mostrar() {
  const { modo, intentos } = await chrome.storage.local.get(["modo", "intentos"]);
  const familiar = modo === "familiar";
  $("estado").textContent = familiar
    ? `Modo familiar activo. Intentos bloqueados el último día con actividad: ${intentos || 0}.`
    : "Modo personal activo. Crea un PIN para activar el modo familiar.";
  $("repetir").hidden = familiar;
  $("accion").textContent = familiar ? "Volver al modo personal" : "Activar modo familiar";
  $("pin").value = $("repetir").value = "";
}

const decir = (texto) => { $("mensaje").textContent = texto; };
let familiar = false;

function ver(vista) {
  ["puerta", "panel"].forEach((id) => { $(id).hidden = id !== vista; });
  decir("");
}

function abrirPuerta(crear) {
  $("titulo").textContent = crear ? "Crea tu PIN" : "Escribe tu PIN";
  $("ayuda").textContent = crear ? "Protege tu lista con 4 a 8 números. Activa el modo familiar." : "Modo familiar activo.";
  $("grupoRepetir").hidden = !crear;
  $("omitir").hidden = !crear;
  $("pin").value = $("repetir").value = "";
  ver("puerta");
  $("pin").focus();
}

async function abrirPanel() {
  const { modo, intentos } = await chrome.storage.local.get(["modo", "intentos"]);
  familiar = modo === "familiar";
  $("estado").textContent = familiar
    ? `Modo familiar. Intentos bloqueados el último día con actividad: ${intentos || 0}.`
    : "Modo personal.";
  $("cambiar").textContent = familiar ? "Volver al modo personal" : "Activar modo familiar con PIN";
  $("salir").hidden = !familiar;
  ver("panel");
  pintarLista();
}

async function entrar(evento) {
  evento.preventDefault();
  const pin = $("pin").value;
  if (!$("grupoRepetir").hidden) {
    if (!/^\d{4,8}$/.test(pin)) return decir("El PIN debe tener de 4 a 8 números.");
    if (pin !== $("repetir").value) return decir("Los dos PIN no coinciden.");
    const sal = aHex(crypto.getRandomValues(new Uint8Array(16)));
    await chrome.storage.local.set({ modo: "familiar", sal, pinHuella: await huella(pin, sal), fallos: 0 });
  } else {
    const d = await chrome.storage.local.get(["sal", "pinHuella", "fallos", "espera"]);
    if (Date.now() < (d.espera || 0)) return decir("Demasiados intentos. Espera un minuto.");
    if (await huella(pin, d.sal) !== d.pinHuella) {
      const fallos = (d.fallos || 0) + 1;
      await chrome.storage.local.set(fallos >= 5 ? { fallos: 0, espera: Date.now() + 60000 } : { fallos });
      return decir("PIN incorrecto.");
    }
    await chrome.storage.local.set({ fallos: 0 });
  }
  abrirPanel();
}

async function guardar(lista) {
  await chrome.storage.local.set({ lista });
  pintarLista();
}

async function pintarLista() {
  const { lista = [] } = await chrome.storage.local.get("lista");
  $("vacia").hidden = lista.length > 0;
  $("lista").replaceChildren(...lista.map((texto) => {
    const ficha = document.createElement("li");
    const quitar = document.createElement("button");
    quitar.textContent = "✕";
    quitar.setAttribute("aria-label", `Quitar ${texto}`);
    quitar.addEventListener("click", () => guardar(lista.filter((x) => x !== texto)));
    ficha.append(texto, quitar);
    return ficha;
  }));
}

function limpiar(valor) {
  const texto = valor.trim().toLowerCase();
  if (texto.includes(".")) {
    try {
      const sitio = new URL(texto.includes("://") ? texto : `https://${texto}`).hostname.replace(/^www\./, "");
      return sitio.includes(".") ? sitio : "";
    } catch { return ""; }
  }
  const palabra = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /^[a-z0-9]{3,}$/.test(palabra) ? palabra : "";
}

async function agregar(evento) {
  evento.preventDefault();
  const nuevo = limpiar($("nuevo").value);
  if (!nuevo) return decir("Escribe un sitio (ejemplo.com) o una palabra de 3 letras o más.");
  const { lista = [] } = await chrome.storage.local.get("lista");
  $("nuevo").value = "";
  decir(`Agregaste "${nuevo}".`);
  guardar([...new Set([...lista, nuevo])]);
}

$("formPin").addEventListener("submit", entrar);
$("formAgregar").addEventListener("submit", agregar);
$("omitir").addEventListener("click", abrirPanel);
$("salir").addEventListener("click", () => abrirPuerta(false));
$("cambiar").addEventListener("click", async () => {
  if (!familiar) return abrirPuerta(true);
  await chrome.storage.local.set({ modo: "personal" });
  abrirPanel();
});

document.addEventListener("visibilitychange", () => { if (document.hidden && familiar) abrirPuerta(false); });
chrome.storage.local.get("modo").then(({ modo }) => {
  familiar = modo === "familiar";
  abrirPuerta(!familiar);
});
