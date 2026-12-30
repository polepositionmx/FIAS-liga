/* Calibración: 6 = cumple lo esperado (Caso B). Eficiencia: posición media (OUT cuenta 24). Coche: +0,4 por puesto sobre lo que da el coche. Economía: premio menos sueldo por carrera. Hitos: mejor resultado o puesto en el campeonato */
/* Frente al coche: por encima de lo esperado, hacer pleno (ganar saliendo primero) siempre llega a 10; por debajo, cada puesto resta 0,3 */
const carPts = (i, o) => 6 + o * (o < 0 ? 0.3 : Math.max(0.6, 4 / Math.max(0.5, expected(S.d[i].t) - 1)));

function parts(i) {
  if (!S.d[i].r.length) return [6, 6, 6, 6];
  const d = S.d[i],
    b = best(i),
    st = standing(i);
  return [
    cl((10 * (24.5 - avg(i))) / 23.5 + Math.max(-2, Math.min(2, gain(i) / 3))),
    cl(carPts(i, (avgG(i) == null ? over(i) : over(i) * 0.5 + qOver(i) * 0.5) + ((S.mo && S.mo[i]) || 0))),
    cl(6 + (inc(i) - d.s) / 3.5),
    Math.max(
      b == 1 ? 10 : b <= 3 ? 7.5 : b <= 5 ? 6 : b <= 10 ? 4 : 0,
      st <= 3 ? 8 : st <= 6 ? 6.5 : st <= 10 ? 5 : 0,
      Object.values(S.pf || {}).some((p) => p[0] == i) ? 7 : 0,
      Object.values(S.pf || {}).some((p) => p[1] == i) ? 5 : 0,
    ),
  ];
}

const ecm = (i) => {
  const x = parts(i);
  return cl(0.4 * x[0] + 0.3 * x[1] + 0.2 * x[2] + 0.1 * x[3]);
};

const teamPts = (t) => S.d.reduce((a, d) => a + (d.t == t ? d.pts : 0), 0);

const rank = (t) => 1 + TM.filter((_, j) => teamPts(j) > teamPts(t)).length;

const mates = (t) => S.d.map((d, i) => i).filter((i) => S.d[i].t == t);

const payroll = (t) => mates(t).reduce((a, i) => a + S.d[i].s, 0);

const proj = (t) =>
  TM[t][1] + (mates(t).reduce((a, i) => a + inc(i), 0) + FEE[t] - 5 - payroll(t)) * Math.max(0, 24 - S.ronda);

const foco = (t) => S.foco[t]?.k || "equilibrado",
  K = Object.keys(FOC);

function decide(t) {
  const n = TM.filter((_, j) => proj(j) > proj(t)).length,
    w = K.map((_, k) => Math.exp(-2 * Math.abs(k - n / 3.7))),
    s = w.reduce((a, b) => a + b);
  let r = rnd() * s,
    k = 0;
  while (k < 3 && (r -= w[k]) > 0) k++;
  S.foco[t] = {
    k: K[k],
    why: `Con ${f(TM[t][1])} de capital y ${f(proj(t))} proyectados, elegí enfoque ${K[k]} (probabilidad ${Math.round((w[k] / s) * 100)}%).`,
  };
}

const ensure = () => {
  S.chat = S.chat || {};
  let n = 0;
  TM.forEach((_, t) => {
    if (!S.foco[t]?.k) {
      decide(t);
      n++;
    }
  });
  return n;
};

const star = (t) => mates(t).sort((a, b) => ecm(b) - ecm(a))[0];

const value = (i) => Math.max(0.5, Math.round((S.d[i].s * 0.7 + Math.max(0, ecm(i) - 4) * 1.3) * 10) / 10);

const buyout = (i) => S.d[i].s * Math.max(0, S.d[i].f - 8) * 1.15;

const signed = (i) => S.deals.find((x) => x.p == i);

const dealTxt = (d) =>
    d.t == S.d[d.p].t
      ? `Renovó para la T9: ${f(d.s)} al año · ${d.y} año(s), hasta T${8 + d.y}`
      : `Ficha por ${TM[d.t][0]} en la T9: ${f(d.s)} al año · ${d.y} año(s)`,
  dealTag = (i) => {
    const d = S.deals.find((x) => x.p == i);
    return (d ? `<br><b class="ok">✔ ${dealTxt(d)}</b>` : "") + (window.gradTag ? window.gradTag(i) : "");
  };

const seats = (t) => pending(t).length + slots(t).length;

function risk(i) {
  const r = P[i][8];
  if (!r) return "";
  if (r.p && rank(S.d[i].t) > r.p) return "⚠ Cláusula de salida en riesgo";
  if (r.e && ecm(i) < r.e) return `⚠ ECM ${ecm(i).toFixed(1)}, necesita ${r.e}`;
  return "";
}

const MREV = 2;

const LS = {
  get: (k) => {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch (e) {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return localStorage.getItem(k) !== null;
    } catch (e) {
      return false;
    }
  },
};

const SEEDJ = (() => {
  try {
    return document.getElementById("seed")
      ? JSON.parse(document.getElementById("seed").textContent)
      : window.SEED || null;
  } catch (e) {
    return null;
  }
})();

const pickSaved = (k, sk, rv = 0) =>
  [
    ((x) => (x && (x.rev || 0) >= rv ? x : null))(LS.get(k)),
    SEEDJ && SEEDJ[sk] ? { at: SEEDJ.at || 0, j: SEEDJ[sk] } : null,
  ]
    .filter((x) => x && x.j)
    .sort((a, b) => (b.at || 0) - (a.at || 0))[0]?.j || null;

async function save() {
  try {
    pulso();
  } catch (e) {
    console.error(e);
  }
  if (!canSave) return;
  S.at = Date.now();
  if (db) {
    try {
      await db.doc("liga/estado").set({ j: JSON.stringify(S) });
    } catch (e) {
      $("#st").textContent = "No se pudo guardar el último cambio.";
    }
  } else if (!LS.set("fu_t8_estado", { at: S.at, j: JSON.stringify(S) }))
    $("#st").textContent = "Este navegador no deja guardar: usa 💾 Copia .html para no perder nada.";
}

function buildHtml() {
  expKey = curKey();
  const seed = JSON.stringify({
    at: Date.now(),
    estado: JSON.stringify(S),
    motores: window.SIMDB || null,
  }).replace(/</g, "\\u003c");
  return (
    '<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8">' +
    HEADX +
    window.EXTCSS() +
    "</head><body>" +
    SHELL +
    '\n<script type="application/json" id="seed">' +
    seed +
    "<\/script>\n" +
    window.EXTS() +
    "</body></html>"
  );
}

async function exportCopy() {
  if (!window.COPIA_LISTA()) {
    $("#st").textContent =
      "La copia .html funciona en la página publicada (GitHub Pages). Abriendo con doble clic usa 💾 Respaldo de la sesión.";
    return;
  }
  const html = buildHtml(),
    fn = "contratos-t8-" + new Date().toISOString().slice(0, 10) + ".html",
    blob = new Blob([html], { type: "text/html" });
  try {
    const dl = window.claude ? await window.claude.use("downloads") : null;
    if (dl) {
      await dl.save({ filename: fn, data: blob });
      $("#st").textContent = "Copia guardada: " + fn;
      return;
    }
  } catch (e) {
    if (e && e.code == "declined") return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fn;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  $("#st").textContent = "Copia descargada: " + fn;
}

async function pin() {
  const st = $("#st");
  let art = null;
  try {
    art = window.claude ? await window.claude.use("artifact") : null;
  } catch (e) {}
  if (!art) {
    st.textContent = "Aquí no se puede fijar: usa 💾 Copia .html.";
    return;
  }
  st.textContent = "Fijando los datos en la página… se recargará sola.";
  await save();
  try {
    await art.publish(buildHtml());
  } catch (e) {
    st.textContent =
      (e && e.code == "not_writer") || (e && e.code == "not_granted")
        ? "Solo el dueño de la página puede fijar los datos."
        : e && e.code == "conflict"
          ? "La página ya cambió; se recargará."
          : "No se pudo fijar (" + ((e && e.code) || "error") + "). Usa 💾 Copia .html.";
  }
}

function change(fn) {
  hist.push(JSON.stringify(S));
  fn();
  save();
  draw();
}
