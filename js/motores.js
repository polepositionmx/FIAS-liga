/* Auditoría oficial FIAS R3 Le Mans (T8-v5): saldo final y flujo neto de la carrera, en M€ */
const AUD = [
  [393.34, 50.5],
  [226.05, 11.4],
  [186.97, -1.55],
  [220.95, 24.18],
  [224.43, 30.5],
  [149.59, -2.78],
  [152.6, 4.3],
  [121.45, 13.75],
  [149.97, 2.2],
  [141.56, 2.74],
  [143.27, 3.8],
  [150.7, 11.5],
];

const audInfo = (t) => {
  const a = S.audit && S.audit.rows && S.audit.rows[t];
  if (a && a.fin != null)
    return `<br>Libro contable ${S.audit.gp ? esc(S.audit.gp) + " " : ""}(R${S.audit.r}): saldo final ${esc(S.audit.v)} = ${f(a.fin)} · flujo de la carrera ${a.fl >= 0 ? "+" : ""}${f(a.fl)}`;
  return `<br>Libro contable Le Mans (R3): capital = saldo final T8-v5 · flujo de la carrera ${AUD[t][1] >= 0 ? "+" : ""}${f(AUD[t][1])}`;
};

window.SIMX = null;
const simInfo = (t) => {
  const o = window.SIMX;
  if (!o) return "";
  const x = o.teams.find((z) => tid(z.name) == t);
  if (!x) return "";
  const pw = (o.b0 - x.ballast + (x.factory ? o.fb : 0)) * 2,
    pa = (o.r0 - x.restr) * 2,
    pv = x.provider && o.teams.find((z) => z.id == x.provider),
    sg = (v) => (v >= 0 ? "+" : "") + v.toFixed(1);
  return `<br>Motor: ${x.factory ? "fábrica propia" : pv ? "cliente de " + esc(pv.name) : "sin motor"} (${sg(pw)}) · Aerodinámica (${sg(pa)}) · Capital ${f(x.cash)} · datos de Motores y aerodinámica`;
};

window.SIMDB = null;
let simReady = () => {},
  page = "menu";

function drivers(name) {
  const t = tid(name);
  return t < 0
    ? ""
    : mates(t)
        .map((i) => `${P[i][0]} (${ecm(i).toFixed(1)})`)
        .join(", ") + ` · nómina ${f(payroll(t))}`;
}

function simChanged(j) {
  const o = JSON.parse(j);
  window.SIMX = o;
  syncBook();
  setTimeout(() => {
    backfill();
    (S.ch = S.ch || {})[S.ronda] = CAR.slice();
  }, 100);
  if (baseKey == null && window.BASEPEND) {
    window.BASEPEND = 0;
    setTimeout(() => {
      baseKey = window.HAD ? seedKey() : curKey();
    }, 60);
  }
  o.teams.forEach((x) => {
    const t = tid(x.name);
    if (t < 0) return;
    CAR[t] = +((o.b0 - (x.ballast - (x.factory ? o.fb : 0)) + o.r0 - x.restr) * 2).toFixed(1);
    TM[t][1] = x.cash;
  });
  if (canSave && j !== window.SIMDB) {
    window.SIMDB = j;
    if (db)
      db.doc("liga/motores")
        .set({ j, rev: MREV })
        .catch(() => {
          $("#st").textContent = "No se pudo guardar el desarrollo de los coches.";
        });
    else LS.set("fu_t8_motores", { at: Date.now(), j, rev: MREV });
  }
  simReady();
  if (page == "con" && !busy && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) draw();
}

function go(x) {
  page = x;
  const cp =
    x == "mega" || x == "super" || x == "rum" || x == "fias" || x == "ia" || x == "prensa" || x == "rb";
  if (x == "menu") {
    const ic = $("#iacard");
    if (ic) ic.hidden = !!window.claude;
  }
  if (x == "menu" && window.rumBadge) window.rumBadge();
  if (window.ultCheck) window.ultCheck();
  $("#menu").hidden = x != "menu";
  $("main").hidden = !(x == "con" || cp);
  $("#v").hidden = cp;
  $("#st").hidden = cp;
  $("#cat").hidden = !cp;
  if (cp) x == "prensa" ? prensaDraw() : window.catDraw(x);
  $("#wrap").hidden = x != "sim";
  $("#nav").hidden = x != "con";
  if (x == "con") draw();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id == "home") {
    go("menu");
    todo();
  } else if (b.id == "dl") exportCopy();
  else if (b.id == "rep") exportReport();
  else if (b.id == "pin") pin();
  else if (b.dataset.page) go(b.dataset.page);
});

document.addEventListener("click", () =>
  setTimeout(() => {
    const on = (s) => {
        const x = document.querySelector(s);
        return x && x.offsetParent !== null;
      },
      h1 = document.querySelector("header h1"),
      c = document.querySelector("#cat h2");
    if (h1)
      h1.textContent =
        on("#cat h2") && /^(Fórmula (Mega|Super) · T|📰)/.test(c.textContent)
          ? c.textContent.replace("📰 ", "")
          : "Fórmula Ultra · Contratos T8";
  }, 0),
);
