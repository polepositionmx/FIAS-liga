(async () => {
  const use = async (n) => {
    try {
      return window.claude
        ? await window.claude.use(n)
        : n == "sample" && window.geminiSample
          ? window.geminiSample()
          : null;
    } catch (e) {
      return null;
    }
  };
  db = await use("db");
  let est = null,
    mot = null;
  if (db) {
    try {
      const s = await db.doc("liga/estado").get();
      if (s.exists) est = s.data().j;
    } catch (e) {
      canSave = false;
    }
    try {
      const s = await db.doc("liga/motores").get();
      if (s.exists && (s.data().rev || 0) >= MREV) mot = s.data().j;
    } catch (e) {
      canSave = false;
    }
  }
  window.HAD = db ? est != null : !!LS.get("fu_t8_estado");
  if (est == null && canSave) est = db ? SEEDJ?.estado || null : pickSaved("fu_t8_estado", "estado");
  if (mot == null && canSave) mot = db ? SEEDJ?.motores || null : pickSaved("fu_t8_motores", "motores", MREV);
  if (est) {
    try {
      S = Object.assign(fresh(), JSON.parse(est));
      applyNP();
    } catch (e) {}
  }
  if (mot) window.SIMDB = mot;
  const lsOk = LS.set("fu_t8_test", 1);
  $("#st").textContent = !canSave
    ? "No se pudo leer lo guardado; no se sobrescribirá. Recarga la página."
    : db
      ? "Datos tras la R" +
        S.ronda +
        ". Los cambios se guardan solos en Claude. Usa 📌 Fijar para que queden dentro de la página descargable."
      : lsOk
        ? "Datos tras la R" +
          S.ronda +
          ". Los cambios se guardan solos en este navegador. Usa 💾 Copia .html para llevarte todo en un archivo."
        : "Datos tras la R" + S.ronda + ". Este navegador no guarda: usa 💾 Copia .html.";
  if (await use("artifact")) $("#pin").hidden = false;
  await new Promise((done) => {
    simReady = done;
    setTimeout(done, 3000);
    const fr = document.createElement("iframe");
    fr.id = "sim_";
    fr.title = "Motores y aerodinámica";
    fr.srcdoc = SIM;
    $("#wrap").appendChild(fr);
  });
  simReady = () => {};
  ensure();
  if (!S.calls) agenda();
  prensa().last ??= S.log[0] ?? "";
  loadGrids();
  applyGP();
  window.BASEPEND = 1;
  $("#menu").insertAdjacentHTML("afterbegin", '<div id="todo" style="grid-column:1/-1;width:100%"></div>');
  $("#dl").insertAdjacentHTML(
    "beforebegin",
    '<span id="dirty" class="risk" hidden>● Cambios sin fijar</span>',
  );
  setInterval(updDirty, 2000);
  todo();
  $("#dl").insertAdjacentHTML(
    "afterend",
    '<button id="rep" title="Descarga un informe con resultados, contratos, fichajes y saldos">📄 Exportar temporada</button>',
  );
  save();
  draw();
  sample = await use("sample");
  if (sample) {
    try {
      const l = await sample.limits();
      imgLim = l.images || false;
    } catch (e) {}
  }
  draw();
})();
