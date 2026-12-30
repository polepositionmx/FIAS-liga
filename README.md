# FIAS · Contratos y mercado (Ultra, Mega y Super)

Página web estática. Se publica con GitHub Pages: sube **todo el contenido de esta carpeta** (con todas sus subcarpetas) a la raíz del repositorio.

## Estructura
- `index.html` — estructura de la aplicación (ver el mapa de abajo).
- `js/dialogos.js` — **textos** de las reuniones: frases por situación, personalidad del jefe y del piloto. Solo texto, fácil de ampliar.
- `js/reuniones.js` — **motor de reuniones y decisiones**: negociación, ofertas, renovaciones, retención, ultimátums, quejas… Todo por código, sin IA.
- `js/respaldo.js` — respaldo de la sesión (exportar e importar JSON).
- `.nojekyll` — evita que GitHub procese la página con Jekyll.

Los archivos de `js/` son scripts clásicos: funcionan en GitHub Pages y también abriendo `index.html` con doble clic.

## Tu sesión
Se guarda en el navegador (localStorage), no en el repositorio. Cambiar estos archivos **no la borra**, mientras uses la misma dirección web.
Antes de actualizar: menú → **💾 Respaldo de la sesión** → *Descargar respaldo*.
Para restaurar en otro navegador o dispositivo: la misma pantalla → *Importar*.

## IA (solo lectura de capturas)
Menú → **🔑 IA alternativa (Gemini)** → pega tu clave (se guarda solo en ese navegador, nunca en el repositorio).
La IA se usa **únicamente** para leer capturas de resultados y libros contables. Reuniones, ofertas, negociaciones y contratos los decide `js/reuniones.js`.

## Cómo funciona una reunión
1. Cada reunión tiene un *tipo* (Retención, Renovación, Oferta, Propuesta de representante, Sueldo, Ultimátum, Accidentes, Rendimiento, Duelo interno, Cláusula, Futuro, Felicitación, Evolución del coche, Queja).
2. Jefe y piloto tienen personalidad (jefe: ahorrador, leal, impaciente, agresivo · piloto: ambicioso, leal, orgulloso, prudente).
3. En las negociaciones (Renovación, Oferta, Propuesta, Retención, Sueldo) cada ronda usa un argumento distinto sacado de los datos reales: ECM, rendimiento frente al coche, valor de mercado, tope de nómina, interés de otros equipos, cláusulas, compañero.
4. Resultados posibles: firma cordial · firma ajustada · piden tiempo · acuerdo en cifras pero sin firma · ruptura · ruptura hostil. Retención y Sueldo cambian sueldo y años del contrato actual.
5. En las charlas (ultimátum, accidentes, etc.) el piloto pide algo (coche, plazo, datos, apoyo, igualdad con su compañero, sueldo), el jefe lo concede o lo niega según su carácter, y eso fija la moral resultante.
6. Lo que escribas en «Intervenir» también cuenta: «gracias», «un bono», «última oferta», «cláusula», «otras ofertas», «un año más»…

## Graduados de Fórmula Mega (prioridad de academia)
**Todos** los pilotos de Mega con 40 puntos (Súper Licencia) pueden fichar por **cualquier** equipo de Ultra que tenga un asiento por cubrir (tasa de 25.000 € por punto).

- **Academia = prioridad, no exclusividad.** Un piloto de la academia de Red Bull, Mercedes, Williams o APX GP lo ficha **automáticamente** su jefe al pasar la semana (desde la R4), pero solo si su equipo lo requiere (un titular con mala temporada o uno claramente mejor disponible) y si el graduado no es peor que el piloto al que sustituye. Se firman 2 años con el sueldo sugerido.
- **Otros equipos también pueden ficharlo** con el botón manual de «Graduados». Si lo hace una escudería distinta a la de su academia, el piloto **sale de su academia** (queda indicado en el fichaje y en las Actas).
- Los pilotos de canteras independientes siguen disponibles para cualquier equipo.
- Un fichaje se puede deshacer con *Anular fichaje*.

## Ampliar los textos
Abre `js/dialogos.js`. Cada línea puede llevar condición: `"sobreCoche|Sacas {pos} puestos más de lo que da el coche."`. Las banderas y variables disponibles están listadas al inicio del archivo.

## Mapa de archivos (dónde tocar cada cosa)
- `index.html` — solo la estructura; carga lo demás en orden (**no cambies el orden**).
- `css/estilos.css` — estilos. `css/fuentes.css` — fuentes.
- `datos/partida.js` — partida incluida con la página. `img/` — logos.
- `js/contratos.js` — equipos, pilotos, contratos y negociación.
- `js/ecm-y-guardado.js` — ECM, guardado y copia .html.
- `js/mercado-y-economia.js` — representantes, contabilidad y liquidaciones.
- `js/inicio-e-informe.js` — inicio, cambios sin fijar, evolución e informe.
- `js/lineup-ultra.js` — line-up de Ultra.
- `js/categorias-datos.js`, `categorias-lineups.js`, `categorias-vistas.js` — Mega y Super (ascensos, line-ups, rumores, pantallas).
- `js/graduados.js` — Mega → Ultra.
- `js/carreras-y-vistas.js`, `resultados.js`, `eventos.js` — pantallas principales, carga de resultados y botones.
- `js/prensa-y-reuniones.js`, `reuniones.js`, `dialogos.js` — prensa y reuniones.
- `js/comisarios-fias.js`, `motores.js`, `ia-gemini.js`, `respaldo.js`.
- `js/arranque.js` — inicio de la app.
- `simulador/` — simulador de motores y aerodinámica.

La **💾 Copia .html** funciona en la página publicada; abriendo con doble clic usa el respaldo de la sesión.
