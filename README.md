# Pausa

Extensión para navegadores basados en Chromium (Chrome y Brave) que bloquea sitios y búsquedas de contenido adulto y ofrece un momento para decidir.

## Funciones

- **Modo personal:** pantalla de pausa con cuenta regresiva (30 s, sube 15 s por intento, máximo 3 min), pregunta de reflexión y sugerencia de otra actividad.
- **Modo familiar:** bloqueo con un mensaje tranquilo, protegido con PIN.
- **Lista propia:** agrega o quita sitios y palabras.
- **Privacidad:** los datos se guardan en el navegador. No se almacena lo que se busca.

## Instalación

1. Descarga o clona este repositorio.
2. Abre `chrome://extensions` o `brave://extensions`.
3. Activa el **Modo de desarrollador**.
4. Pulsa **Cargar descomprimida** y elige la carpeta que contiene `manifest.json`.
5. En **Detalles**, permite la extensión en modo incógnito o privado.

## Uso

Haz clic en el icono de la extensión para abrir la configuración, crear el PIN y editar tu lista.

## Tecnologías

HTML, CSS y JavaScript con Manifest V3, `declarativeNetRequest`, `chrome.storage` y Web Crypto (PBKDF2).

## Limitaciones

- Se puede desactivar o eliminar desde el navegador; el PIN no lo impide.
- La lista base es corta y las palabras solo se revisan en los buscadores reconocidos.
- Los resultados pueden verse un instante antes de la pausa.
- No hay recuperación del PIN.
- No funciona en Chrome para celular.

Para proteger a menores, complementa con un DNS familiar y cuentas supervisadas.

## Próximos pasos

- Ampliar la lista base de dominios.
- Guía de configuración para padres.
