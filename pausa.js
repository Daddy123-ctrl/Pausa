const preguntas = [
  "¿Qué estabas sintiendo justo antes de buscar esto?",
  "¿Cómo quieres sentirte dentro de una hora?",
  "¿Qué puedes hacer en los próximos 10 minutos?",
  "¿A quién podrías escribirle ahora?",
  "¿Por qué decidiste instalar esta pausa?"
];
const ideas = [
  "Sal a caminar 10 minutos.",
  "Deja el celular en otra habitación y toma un vaso de agua.",
  "Llama o escríbele a alguien que aprecies.",
  "Date una ducha o prepara algo de comer."
];
const alAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];
const $ = (id) => document.getElementById(id);

async function iniciar() {
  const hoy = new Date().toLocaleDateString("sv");
  const datos = await chrome.storage.local.get(["dia", "intentos", "total", "modo"]);
  const intentos = datos.dia === hoy ? datos.intentos + 1 : 1;
  const total = (datos.total || 0) + 1;
  await chrome.storage.local.set({ dia: hoy, intentos, total });

  if (datos.modo === "familiar") {
    ["tiempo", "respuesta", "seguir", "contador"].forEach((id) => { $(id).hidden = true; });
    $("pregunta").textContent = "Esta página no está disponible. Si viste algo que te dejó dudas, puedes hablarlo con alguien de confianza.";
    return;
  }

  $("pregunta").textContent = alAzar(preguntas);
  $("contador").textContent = `Pausas de hoy: ${intentos}. En total: ${total}.`;

  let segundos = Math.min(30 + (intentos - 1) * 15, 180);
  $("tiempo").textContent = segundos;
  const reloj = setInterval(() => {
    segundos--;
    $("tiempo").textContent = segundos;
    if (segundos <= 0) {
      clearInterval(reloj);
      $("seguir").disabled = false;
    }
  }, 1000);
}

$("seguir").addEventListener("click", () => { $("idea").textContent = alAzar(ideas); });
iniciar();
