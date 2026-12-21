# Prototipos de concepto del portfolio

> **Publicación:** se publica en GitHub Pages con `.github/workflows/pages.yml`. `node scripts/build-pages.mjs` arma `dist/` copiando GSAP y las fuentes desde `node_modules` (requiere `npm ci`).

Tres prototipos para elegir una dirección creativa **con los ojos**. No son el sitio final: el contenido es de muestra y no hay nombres de clientes.

> **Estado: archivo (19/12/2026).** Decisión tomada: el sitio real sigue el **concepto A**. De **B** se retoma la historia fijada por scroll («del token al servo», la segunda sección). **C** se conserva como la estética de futuros proyectos maker, IoT y educativos. Este repositorio queda congelado como referencia; el sitio nuevo vive aparte. Ver `ADR-007` en el repositorio del sitio.

## Cómo verlos

Por qué un servidor: los prototipos usan módulos ES, que el navegador no carga desde `file://`.

```powershell
node B:\ClaudeTmp\portfolio-analysis\concepts\server.mjs
```

Luego abrí `http://127.0.0.1:3200/` (índice con los tres conceptos). En Claude Code también se puede iniciar con la configuración `portfolio-concepts` de `.claude/launch.json`. Para otro puerto: `PORT=3300 node server.mjs`.

Parámetro solo para pruebas: `?nolag` desactiva el suavizado de saltos de cuadro de GSAP (útil si la pestaña corre a pocos fps, por ejemplo en una vista oculta). No lo uses para juzgar la sensación del movimiento.

## Los conceptos

| Carpeta | Concepto | Idea | Qué probar |
|---|---|---|---|
| `a-instrumento/` | A · El sitio es un instrumento | Controlador oscuro; navegás con pads (teclas 1–4) | Nombre como «fader», cortina de celdas, pistas que se abren, sonido opcional |
| `b-token-al-gesto/` | B · Del token al gesto | Una página con scroll narrativo fijado | Eje SOFT de la tipografía con el scroll, token → botón → pantalla → servo, tarjetas a pantalla completa |
| `c-taller/` | C · El taller abierto | Papel cuadriculado, cintas y fichas | Letras que se estampan, circuito que enciende un LED, hoja diagonal entre escenas, fichas arrastrables y expandibles |

`shared/` contiene lo común: `core.js` (movimiento reducido, carga de GSAP, anuncios para lectores de pantalla), `content.js` (contenido de muestra) y `glyphs.js` (ilustraciones decorativas SVG).

## Accesibilidad incluida en los tres

- `h1` real con el nombre; enlace «Saltar al contenido»; foco visible; navegación por teclado.
- Botón **Movimiento** (completo / reducido): cambia en vivo, recuerda la elección en `localStorage` (`concepts:motion`) y parte de `prefers-reduced-motion`.
- Cambio de escena: foco al título y anuncio en una región `aria-live`.
- Sin cámara. Sonido solo en A, apagado por defecto.
- Diálogo de B: `role="dialog"`, `aria-modal`, fondo `inert`, trampa de foco, Escape y devolución del foco.

## Medido (servidor local, sin compresión)

Carga inicial aproximada: A ≈ 219 KB, B ≈ 353 KB, C ≈ 298 KB (HTML, CSS, JS y fuentes). Con gzip/brotli en producción será bastante menos. No se midió LCP, INP ni consumo en un celular real.

## Lo que NO está incluido ni verificado

- **Sensación del movimiento**: se probó en un panel de navegador integrado que corre a ~1 fps; se verificaron estados, diseño y errores, no la fluidez. Hay que verlos en una ventana visible.
- **Contenido renderizado con JavaScript**: aceptable para un prototipo; el sitio final debe generarse en el servidor o en la compilación (HTML semántico para buscadores y vistas previas).
- Sin 3D/WebGL, sin scroll suave (Lenis), sin modo con cámara, sin ES/EN.
- GSAP 3.15.1 (paquete npm `gsap`): la licencia indica «Standard no charge», pero **no se leyeron sus términos**; revisarlos antes de publicar un sitio.
- Auditoría de accesibilidad y pruebas en dispositivos reales: pendientes.

## Después de elegir

El informe `../direction/01-diagnostico-y-direccion.md` (sección 9) lista las decisiones que faltan: qué casos mostrar, variante «Design Engineer» del CV, referencias que te gustan, postulación a Awwwards, dominio, y consentimiento de los empleadores para nombrarlos.
