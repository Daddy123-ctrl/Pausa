const PALABRAS = ["porn", "porno", "pornografia", "xxx", "xvideos", "xnxx", "xhamster", "pornhub", "hentai","erome","brazzers","bangbros","naughtyamerica","sex","sexo"];
const BUSCADORES = /(^|\.)(google\.[a-z.]+|bing\.com|search\.brave\.com|ecosia\.org|startpage\.com|duckduckgo\.com|yahoo\.com|youtube\.com)$/;

function estaBloqueada(direccion, lista = []) {
  const url = new URL(direccion);
  if (!/^https?:$/.test(url.protocol)) return false;
  const sitio = url.hostname.replace(/^www\./, "");
  if (lista.some((x) => x.includes(".") && (sitio === x || sitio.endsWith(`.${x}`)))) return true;
  if (!BUSCADORES.test(url.hostname)) return false;
  const texto = ["q", "p", "query", "search_query"]
    .map((clave) => url.searchParams.get(clave) || "")
    .join(" ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return texto.split(/[^a-z0-9]+/).some((palabra) => PALABRAS.includes(palabra) || lista.includes(palabra));
}

chrome.tabs.onUpdated.addListener(async (tabId, cambio) => {
  if (!cambio.url) return;
  const { lista } = await chrome.storage.local.get("lista");
  if (estaBloqueada(cambio.url, lista)) {
    chrome.tabs.update(tabId, { url: chrome.runtime.getURL("pausa.html") });
  }
});
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
