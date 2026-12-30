/* HTML y estilos del simulador */
const SIM = `<!DOCTYPE html>
<html lang="es">
<head>§0§
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Simulador de Motores y Aerodinámica T8 · Fórmula Ultra</title>
<style>
:root{--bg:#0b0e14;--bg2:#151922;--red:#e10600;--ok:#00e676;--blue:#00e5ff;--tx:#e8ecf3;--mut:#8b94a7;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);color-scheme:dark}
*{box-sizing:border-box}
html{scroll-padding-top:env(safe-area-inset-top,0px)}
body{margin:0;background:var(--bg) repeating-linear-gradient(45deg,#ffffff05 0 4px,transparent 4px 8px);color:var(--tx);font-family:"Segoe UI",Roboto,Arial,sans-serif;min-height:100vh}
header{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:3px solid var(--red);background:var(--bg2)}
h1{font-size:1.2rem;margin:0;letter-spacing:.06em;text-transform:uppercase;font-style:italic}
h1 span{color:var(--red)}
h2{font-size:.95rem;text-transform:uppercase;letter-spacing:.1em;color:var(--blue);margin:0 0 10px}
h3{font-size:.84rem;margin:16px 0 6px}
main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;padding:16px 20px;max-width:1350px;margin:auto}
@media(max-width:900px){main{grid-template-columns:1fr}}
.panel{background:#151922;border:1px solid #ffffff14;border-radius:14px;padding:14px}
button,select,input{font:inherit;color:var(--tx)}
button{background:#232938;border:1px solid #ffffff22;border-radius:8px;padding:8px 12px;cursor:pointer}
button:hover:not(:disabled){border-color:var(--blue)}
button.red{background:var(--red);border-color:var(--red);font-weight:700}
button.grn{background:#00e67622;border-color:var(--ok);color:var(--ok)}
button:disabled{opacity:.4;cursor:not-allowed}
select,input{background:#0b0e14;border:1px solid #ffffff2a;border-radius:8px;padding:8px;width:100%}
input[type=color]{padding:2px;height:38px}
.teams{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.card{background:var(--bg2);border:1px solid #ffffff14;border-left:5px solid var(--c);border-radius:10px;padding:10px;cursor:pointer}
.card.sel{outline:2px solid var(--blue);box-shadow:0 0 14px #00e5ff44}
.card b{display:block;font-size:.85rem}
.cash{font-size:1.05rem;color:var(--ok);font-weight:700}
.mut{color:var(--mut);font-size:.76rem}
.v{font-size:.72rem;color:var(--mut)}
.row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.row>*{flex:1;min-width:130px}
.bar{height:6px;background:#ffffff14;border-radius:3px;overflow:hidden;margin-top:4px}
.bar i{display:block;height:100%}
.tn{display:flex;align-items:center;gap:10px}
.lg{display:inline-flex;align-items:center;justify-content:center;border-radius:10px;flex:none;overflow:hidden;font-weight:800;color:#fff}
.lg img{width:92%;height:92%;object-fit:contain;filter:drop-shadow(0 0 1.5px #ffffffd0)}
.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:.82rem;min-width:860px}
th,td{padding:8px;text-align:left;border-bottom:1px solid #ffffff10;vertical-align:middle}
th{color:var(--mut);font-weight:600;text-transform:uppercase;font-size:.68rem}
tr:nth-child(-n+3) td:first-child{font-size:1.2rem}
.chip{display:inline-block;padding:2px 8px;border-radius:99px;font-size:.7rem;background:#ffffff14}
.chip.f{background:#00e67622;color:var(--ok)}.chip.c{background:#00e5ff22;color:var(--blue)}
#toasts{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));display:grid;gap:8px;z-index:50}
.toast{padding:12px 16px;border-radius:10px;font-weight:600;max-width:300px;animation:in .3s}
.toast.ok{background:#003d1f;border:1px solid var(--ok);color:var(--ok)}
.toast.bad{background:#3d0b09;border:1px solid var(--red);color:#ff7a75}
.toast.info{background:#06303a;border:1px solid var(--blue);color:var(--blue)}
@keyframes in{from{transform:translateY(12px);opacity:0}}
.modal{position:fixed;inset:0;background:#000b;display:none;align-items:center;justify-content:center;z-index:40;padding:16px}
.modal.on{display:flex}
.modal>div{background:var(--bg2);border:1px solid #ffffff22;border-radius:14px;padding:18px;width:min(440px,100%);max-height:100%;overflow:auto;display:grid;gap:8px}
textarea{width:100%;height:160px;background:#0b0e14;color:var(--tx);border:1px solid #ffffff2a;border-radius:8px;padding:8px;font-family:monospace;font-size:.75rem}
label{font-size:.78rem;color:var(--mut)}
</style>
</head>
<body>
<header>
  <h1>Fórmula <span>Ultra</span> · Motores y Aero T8</h1>
  <div class="row" style="margin:0">
    <button id="undo" onclick="undo()" disabled title="Nada que deshacer">↶ Deshacer</button>
    <button id="redo" onclick="redo()" disabled title="Nada que rehacer">↷ Rehacer</button>
    <button class="grn" onclick="openAdd()">➕ Escudería</button>
    <button onclick="openRules()">⚙️ Reglas</button>
    <button onclick="openIO()">⇅ JSON</button>
    <button class="grn" onclick="openAud()" title="Lee un libro contable .docx y actualiza el capital de las escuderías">📄 Auditoría .docx</button>
    <button class="grn" onclick="openSnap()" title="Carga el estado del ranking de eficiencia del 8/12/2026">📥 Cargar ranking T8</button>
    <button class="grn" onclick="openPer()" title="Cierra el periodo de desarrollo: guarda el historial y fija el nuevo tope">💾 Guardar periodo</button>
    <button onclick="openM('m-season')">⏭ Nueva temporada</button>
    <button onclick="openM('m-reset')">⟲ Reiniciar</button>
  </div>
</header>
<main>
  <section class="panel"><h2>Escuderías · toca una para gestionarla</h2><div class="teams" id="teams"></div></section>
  <section class="panel" id="ctl"></section>
  <section class="panel" id="rk" style="grid-column:1/-1">
    <div class="tn" style="justify-content:space-between;flex-wrap:wrap"><h2 style="margin:0">Ranking de eficiencia</h2>
      <div id="rk-ctl" style="display:flex;gap:8px;flex-wrap:wrap"><button onclick="saveJpg()" title="Guardar esta tabla como imagen JPG">📷 Guardar JPG</button>
      <select id="sortk" onchange="render()" style="width:auto"><option value="t">Orden: Motor + Aero</option><option value="m">Orden: Motor</option><option value="a">Orden: Aerodinámica</option></select></div></div>
    <div class="mut" style="margin:6px 0">Potencia = (valor inicial − valor actual) × 2. Los equipos con fábrica restan además su ventaja de motor propio (ver ⚙️ Reglas); los clientes reciben el motor con desventaja. Éxito en I+D = 50% + 3% por nivel de personal (máx. 95%). Gasto en desarrollo limitado al tope de capital (calculado sobre el capital que queda tras pagar la fábrica).</div>
    <div class="scroll"><table><thead><tr><th>#</th><th>Escudería</th><th>Motor (lastre)</th><th>Aero (restrictor)</th><th>Personal · prob. éxito</th><th>Intentos ✓/✗</th><th>Gasto de desarrollo / tope</th><th>Capital</th></tr></thead><tbody id="rank"></tbody></table></div>
  </section>
</main>
<div id="toasts"></div>

<div class="modal" id="m-eq"><div>
  <h2>✏️ Editar equipo</h2><div id="eq-name"></div>
  <label>Capital (M€)</label><input id="eq-cap" type="number" step="0.01" min="0">
  <label>Gasto de desarrollo ya hecho en la temporada (M€) · el tope es el % del capital + este gasto; pon 0 si el capital es el de antes de invertir</label><input id="eq-d" type="number" step="0.01" min="0">
  <label>Lastre del motor (kg)</label><input id="eq-b" type="number" step="0.5">
  <label>Restrictor de aerodinámica</label><input id="eq-r" type="number" step="0.5">
  <div class="row"><button onclick="closeM('m-eq')">Cancelar</button><button class="red" onclick="saveEq()">Guardar</button></div>
</div></div>

<div class="modal" id="m-rules"><div>
  <h2>⚙️ Reglas de la liga</h2>
  <label>Presets guardados</label>
  <div class="row" style="margin:0"><select id="ru-ps"></select><button onclick="loadPs()">Cargar</button><button onclick="delPs()">Borrar</button></div>
  <div class="row" style="margin:0"><input id="ru-pn" placeholder="Nombre del nuevo preset" maxlength="30"><button class="grn" onclick="savePs()">Guardar preset</button></div>
  <label>Costo base de fábrica (M€ por temporada)</label><input id="ru-base" type="number" step="0.01" min="0">
  <label>Tope de gasto en desarrollo (% del capital de inicio)</label><input id="ru-cap" type="number" step="1" min="1" max="100">
  <label>Máx. mejoras de personal por temporada (niveles, motor y aero cada uno)</label><input id="ru-smax" type="number" step="1" min="0" max="10">
  <label>Bono de fábrica: % extra de éxito en I+D de motor</label><input id="ru-cb" type="number" step="1" min="0" max="50">
  <label>Canon base del motorista (M€)</label><input id="ru-cn" type="number" step="0.5" min="0">
  <label>Canon adicional por punto de potencia del motorista (M€)</label><input id="ru-cp" type="number" step="0.5" min="0">
  <label>Desventaja del motor de cliente (kg extra de lastre)</label><input id="ru-hd" type="number" step="0.5" min="0">
  <label>Aleatoriedad en la decisión de los equipos (0 = siempre el más conveniente)</label><input id="ru-rn" type="number" step="0.5" min="0">
  <label>Cupo de clientes por motorista (0 = sin límite)</label><input id="ru-cq" type="number" step="1" min="0">
  <label>Ventaja de motor propio: kg menos de lastre para equipos con fábrica (los clientes no la reciben)</label><input id="ru-fb" type="number" step="0.5" min="0">
  <label>Lastre inicial del motor (kg)</label><input id="ru-b" type="number" step="0.5">
  <label>Restrictor inicial de aerodinámica</label><input id="ru-r" type="number" step="0.5">
  <div class="mut">Los valores iniciales se aplican a los equipos que aún no han logrado mejoras en ese apartado.</div>
  <div class="row"><button onclick="closeM('m-rules')">Cancelar</button><button class="red" onclick="saveRules()">Guardar</button></div>
</div></div>

<div class="modal" id="m-add"><div>
  <h2>➕ Nueva escudería</h2>
  <label>Nombre</label><input id="add-name" maxlength="40">
  <label>Capital inicial (M€)</label><input id="add-cap" type="number" step="0.01" min="0" value="100">
  <label>Color</label><input id="add-col" type="color" value="#e10600">
  <div class="row"><button onclick="closeM('m-add')">Cancelar</button><button class="red" onclick="saveAdd()">Crear</button></div>
</div></div>

<div class="modal" id="m-io"><div>
  <h2>⇅ Estado en JSON</h2>
  <label>Copia este texto para guardar, o pega uno y pulsa Importar</label>
  <textarea id="io-text"></textarea>
  <div class="row"><button onclick="closeM('m-io')">Cerrar</button><button onclick="copyIO()">Copiar</button><button class="red" onclick="importIO()">Importar</button></div>
</div></div>

<div class="modal" id="m-aud"><div style="width:min(780px,100%)">
  <style>#aud-rows tr:nth-child(-n+3) td:first-child{font-size:inherit}</style>
  <h2>📄 Leer auditoría financiera (.docx)</h2>
  <div class="mut">Sube el libro contable. Se lee el cuadro de tesorería (saldo de apertura, flujo neto y saldo final de cada escudería) y puedes revisar los cambios antes de aplicarlos.</div>
  <input type="file" id="aud-file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onchange="readAud(this.files[0])">
  <div id="aud-info" class="mut"></div>
  <div id="aud-mode" hidden style="display:grid;gap:6px;margin-top:4px">
    <label style="display:flex;gap:8px;align-items:flex-start;color:var(--tx)"><input type="radio" name="aud-m" value="fin" style="width:auto;margin-top:3px" onchange="audMode('fin')"><span><b>Fijar el capital al saldo final del documento</b><br><span class="v">Sustituye el capital actual por la cifra certificada.</span></span></label>
    <label style="display:flex;gap:8px;align-items:flex-start;color:var(--tx)"><input type="radio" name="aud-m" value="flow" style="width:auto;margin-top:3px" onchange="audMode('flow')"><span><b>Sumar solo el flujo neto de la carrera</b><br><span class="v">Conserva lo gastado en desarrollo o canon desde la apertura; no duplica lo que Contratos ya sumó.</span></span></label>
  </div>
  <div class="scroll"><table style="min-width:0;font-size:.74rem"><thead><tr><th>Escudería (documento)</th><th>Capital actual</th><th>Apertura doc.</th><th>Flujo neto</th><th>Saldo final doc.</th><th>Cambio</th></tr></thead><tbody id="aud-rows"></tbody></table></div>
  <div id="aud-warn" class="v"></div>
  <div class="row"><button onclick="closeM('m-aud')">Cancelar</button><button class="red" id="aud-ok" onclick="applyAud()" disabled>Aplicar al capital</button></div>
</div></div>

<div class="modal" id="m-snap"><div>
  <h2>📥 Cargar ranking T8</h2>
  <div class="mut">Carga las 12 escuderías tal como estaban en el ranking del 8/12/2026 (I+D, personal, intentos, fábricas y clientes) con el capital del libro contable T8-v5 (Le Mans) y aplica las reglas: lastre inicial 60, restrictor inicial 40, fábrica 300 M€, tope 60%. Los clientes toman el lastre de su motorista + 2,5 kg (nunca peor que 60) y se actualiza solo cuando el motorista mejora. Se puede deshacer con ↶.</div>
  <div class="scroll"><table style="min-width:0;font-size:.74rem"><thead><tr><th>Escudería</th><th>Lastre</th><th>Restrictor</th></tr></thead><tbody id="snap-rows"></tbody></table></div>
  <div class="mut">Lastre = valor que se pone en el juego (ya descontada la ventaja de motor propio).</div>
  <div class="row"><button onclick="closeM('m-snap')">Cancelar</button><button class="red" onclick="loadSnap()">Cargar</button></div>
</div></div>

<div class="modal" id="m-per"><div style="width:min(620px,100%)">
  <h2>💾 Guardar periodo de desarrollo</h2>
  <div class="mut">Cierra el periodo actual y lo guarda en el historial: gasto, tope, capital, lastre y restrictor de cada escudería. Después el gasto vuelve a 0 y el tope del siguiente periodo se calcula con el capital que tengan en este momento. Se conservan fábricas, clientes, personal, lastre y restrictor.</div>
  <label>Nombre del periodo</label><input id="per-n" maxlength="40">
  <div class="scroll"><table style="min-width:0;font-size:.74rem"><thead><tr><th>Escudería</th><th>Gasto / tope actual</th><th>Capital</th><th>Tope siguiente</th></tr></thead><tbody id="per-prev"></tbody></table></div>
  <div class="row"><button onclick="closeM('m-per')">Cancelar</button><button class="red" onclick="savePer()">Guardar y abrir nuevo periodo</button></div>
  <h3>Periodos guardados</h3>
  <div class="row" style="margin:0"><select id="per-sel" onchange="showPer()"></select><button onclick="delPer()">Borrar</button></div>
  <div class="scroll"><table style="min-width:0;font-size:.74rem"><thead><tr><th>Escudería</th><th>Gasto / tope</th><th>Capital</th><th>Lastre</th><th>Restrictor</th></tr></thead><tbody id="per-rows"></tbody></table></div>
</div></div>

<div class="modal" id="m-season"><div>
  <h2>⏭ Nueva temporada</h2><div>Cada equipo reinicia su contador de mejoras de personal, su gasto de desarrollo (el tope se recalcula con el capital actual) y su fábrica, así que hay que pagar el costo base otra vez. Se conservan lastre, restrictor y niveles de personal.</div>
  <div class="row"><button onclick="closeM('m-season')">Cancelar</button><button class="red" onclick="newSeason()">Empezar</button></div>
</div></div>

<div class="modal" id="m-reset"><div>
  <h2>⟲ Reiniciar simulador</h2><div>Se restauran las 12 escuderías con los saldos de cierre de la T7 y las reglas por defecto. Se pierden los cambios.</div>
  <div class="row"><button onclick="closeM('m-reset')">Cancelar</button><button class="red" onclick="doReset()">Reiniciar</button></div>
</div></div>

§1§
§2§</body>
</html>
`.replace(/§(\d+)§/g, (m, i) => {
  const f = SIM_CODIGO[i].toString();
  return "<script>" + f.slice(f.indexOf("{") + 1, f.lastIndexOf("}")) + "<\/script>";
});
