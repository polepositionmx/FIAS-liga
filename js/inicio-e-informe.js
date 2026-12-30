/* 2) Inicio: qué hacer ahora */
function todo() {
  const el = document.getElementById("todo");
  if (!el || !S || !S.d) return;
  const n = S.ronda,
    ends = P.map((_, i) => i).filter((i) => S.d[i].f <= 8),
    free = ends.filter((i) => open_(i)),
    rs = P.map((_, i) => i).filter((i) => risk(i)),
    b = (S.book || []).at(-1),
    L = [];
  L.push(
    `🏁 Próxima carrera: <b>${GP[n] || "fin de temporada"}</b> (R${n + 1}). Sube el resultado en Contratos → Temporada.`,
  );
  L.push(
    S.calls && S.calls.length
      ? `🤝 ${S.calls.length} reuniones pendientes: ${S.calls.map((c) => TM[c.t][0] + " con " + P[c.p][0]).join("; ")}.`
      : `🤝 Sin reuniones pendientes${nextKey() ? ". Próxima ronda tras la R" + nextKey() : ""}.`,
  );
  if (S.audit) L.push(`🧾 Auditoría ${esc(S.audit.v || "")} aplicada al capital (R${S.audit.r}).`);
  L.push(`📝 ${ends.length} pilotos terminan contrato en T8, ${free.length} sin acuerdo.`);
  if (rs.length) L.push(`⚠️ Cláusulas en riesgo: ${rs.map((i) => P[i][0]).join(", ")}.`);
  if (b) {
    const g = b.f.map((x, t) => [x, t]).sort((a, c) => c[0] - a[0]);
    L.push(
      `💶 Última liquidación (R${b.r}): ${TM[g[0][1]][0]} ${g[0][0] >= 0 ? "+" : ""}${f(g[0][0])}, ${TM[g.at(-1)[1]][0]} ${f(g.at(-1)[0])}.`,
    );
  }
  el.innerHTML = `<div style="background:var(--card,#161b27);border:1px solid #2b3347;border-radius:14px;padding:14px 16px;margin:0 0 14px"><b>Qué hacer ahora</b>${L.map((x) => `<div style="margin-top:8px">${x}</div>`).join("")}</div>`;
}

/* 3) Cambios sin fijar: compara con lo que lleva dentro el HTML (o con la última copia/fijado) */
const sk = (o) =>
  JSON.stringify(o, (k, v) =>
    k == "at"
      ? undefined
      : v && typeof v == "object" && !Array.isArray(v)
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((x) => [x, v[x]]),
          )
        : v,
  );

const curKey = () => {
  let m = "";
  try {
    m = sk(JSON.parse(window.SIMDB));
  } catch (e) {}
  return sk(S) + m;
};

const seedKey = () => {
  try {
    return sk(JSON.parse(SEEDJ.estado)) + sk(JSON.parse(SEEDJ.motores));
  } catch (e) {
    return "\0";
  }
};

function updDirty() {
  const el = document.getElementById("dirty");
  if (!el || baseKey == null) return;
  const k = curKey(),
    d = k != baseKey && k != expKey;
  el.hidden = !d;
  window.DIRTY = d;
}

addEventListener("beforeunload", (e) => {
  if (window.DIRTY) {
    e.preventDefault();
    e.returnValue = "";
  }
});

/* Evolución del ECM y del coche */
function backfill() {
  if (S.eh) return;
  S.eh = {};
  const keep = S.d.map((d) => [d.r, d.pts, d.g]),
    car = CAR.slice();
  for (let k = 1; k <= S.ronda; k++) {
    S.d.forEach((d, i) => {
      d.r = keep[i][0].slice(0, k);
      d.g = keep[i][2] && keep[i][2].slice(0, k);
      d.pts = d.r.reduce((a, x) => a + (x ? PTS[x - 1] || 0 : 0), 0);
    });
    ((S.ch && S.ch[k]) || car).forEach((c, t) => (CAR[t] = c));
    S.eh[k] = P.map((_, i) => +ecm(i).toFixed(1));
  }
  S.d.forEach((d, i) => {
    [d.r, d.pts, d.g] = keep[i];
  });
  car.forEach((c, t) => (CAR[t] = c));
}

const spark = (v, lb, c) => {
  if (v.length < 2) return `<div class="m">Sin historial aún: aparece tras la próxima carrera.</div>`;
  const w = 260,
    h = 76,
    mn = Math.min(...v),
    r = Math.max(...v) - mn || 1,
    pt = v.map((y, k) => [10 + (k * (w - 20)) / (v.length - 1), h - 16 - ((y - mn) / r) * (h - 34)]);
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px"><polyline fill="none" stroke="${c}" stroke-width="2" points="${pt.map((q) => q.join(",")).join(" ")}"/>${pt.map((q, k) => `<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="${c}"/><text x="${q[0]}" y="${q[1] - 6}" font-size="9" text-anchor="middle" fill="currentColor">${v[k]}</text><text x="${q[0]}" y="${h - 3}" font-size="8" text-anchor="middle" fill="currentColor" opacity=".6">${lb[k]}</text>`).join("")}</svg>`;
};

const ecmChart = (i) => {
  if (S.ehv !== 2) {
    S.eh = null;
    S.ehv = 2;
  }
  backfill();
  const ks = Object.keys(S.eh || {})
    .map(Number)
    .sort((a, b) => a - b);
  return `<section><h2>Evolución del ECM</h2>${spark(
    ks.map((k) => (k == S.ronda ? +ecm(i).toFixed(1) : S.eh[k][i])),
    ks.map((k) => "R" + k),
    "#2ee59d",
  )}<div class="m">Historial calculado con la fórmula actual; la última ronda es el ECM de hoy. Moral tras reuniones: ${(S.mo && S.mo[i] > 0 ? "+" : "") + ((S.mo && S.mo[i]) || 0)} (cada punto equivale a un puesto de rendimiento en el ECM).</div>${qInfo(i)}</section>`;
};

window.carSpark = (name) => {
  const t = tid(name),
    ks = Object.keys(S.ch || {})
      .map(Number)
      .sort((a, b) => a - b);
  return t < 0
    ? ""
    : `<div class="m">Fuerza del coche por ronda</div>` +
        spark(
          ks.map((k) => S.ch[k][t]),
          ks.map((k) => "R" + k),
          "#00d2ff",
        );
};

/* Mercado: filtros y comparador */
let mf = { ecm: 0, sal: 99, age: 99, lib: "all" },
  cmp = [];

const cmpTable = () => {
  const R = [
    ["Equipo", (i) => TM[S.d[i].t][0]],
    ["Edad", (i) => AGE[i]],
    ["ECM", (i) => ecm(i).toFixed(1)],
    ["Sueldo", (i) => f(S.d[i].s)],
    ["Contrato", (i) => (open_(i) ? "libre" : "hasta T" + S.d[i].f)],
    ["Puntos", (i) => S.d[i].pts],
    ["Pos. media", (i) => avg(i).toFixed(1)],
    ["Vs coche", (i) => over(i).toFixed(1)],
    ["Representante", (i) => esc(AG(i))],
  ];
  return `<div style="overflow-x:auto"><table style="width:100%;margin-top:10px"><tr><th></th>${cmp.map((i) => `<th>${esc(P[i][0])}</th>`).join("")}</tr>${R.map(([l, g]) => `<tr><td class="m">${l}</td>${cmp.map((i) => `<td>${g(i)}</td>`).join("")}</tr>`).join("")}</table></div>`;
};

const marketTools = () => {
  const ids = P.map((_, i) => i)
      .filter(
        (i) =>
          ecm(i) >= mf.ecm &&
          S.d[i].s <= mf.sal &&
          AGE[i] <= mf.age &&
          (mf.lib == "all" || (mf.lib == "free") == !!open_(i)),
      )
      .sort((a, b) => ecm(b) - ecm(a)),
    inp = (k, l) =>
      `<label>${l} <input data-mf="${k}" type="number" step="any" value="${mf[k]}" style="width:70px"></label>`,
    so = (v, l) => `<option value="${v}"${mf.lib == v ? " selected" : ""}>${l}</option>`;
  return `<section><h2>Filtros y comparador</h2><div class="row">${inp("ecm", "ECM mín.")}${inp("sal", "Sueldo máx.")}${inp("age", "Edad máx.")}<label>Contrato <select data-mf="lib">${so("all", "Todos")}${so("free", "Libres")}${so("held", "Con contrato")}</select></label></div>${ids.map((i) => `<div class="line"><span>${esc(P[i][0])} · ${TM[S.d[i].t][0]} · ${AGE[i]} años · ECM ${ecm(i).toFixed(1)} · ${f(S.d[i].s)} · ${open_(i) ? "libre" : "hasta T" + S.d[i].f}</span><button data-cmp="${i}">${cmp.includes(i) ? "Quitar" : "Comparar"}</button></div>`).join("") || '<p class="m">Nadie cumple los filtros.</p>'}${cmp.length > 1 ? cmpTable() : '<p class="m">Marca 2 o 3 pilotos para compararlos.</p>'}</section>`;
};

const histBox = () =>
  `<section><h2>Historial de fichajes</h2>${S.deals.map((x) => `<div class="d">R${x.r ?? "–"} · ${esc(P[x.p][0])}: ${TM[S.d[x.p].t][0]} → ${TM[x.t][0]} · ${f(x.s)} · ${x.y} año(s) · agente ${esc(AG(x.p))}</div>`).join("") || '<p class="m">Aún no hay fichajes.</p>'}<h2 style="margin-top:12px">Representantes nuevos</h2>${
    Object.entries(S.ag || {})
      .map(([i, a]) => `<div class="d">R${a.r ?? "–"} · ${esc(P[i][0])} → ${esc(a.n)} (${a.tipo})</div>`)
      .join("") || '<p class="m">Ninguno todavía.</p>'
  }</section>`;

/* Informe de temporada */
async function saveAs(txt, fn, type) {
  const blob = new Blob([txt], { type });
  try {
    const dl = window.claude ? await window.claude.use("downloads") : null;
    if (dl) {
      await dl.save({ filename: fn, data: blob });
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
}

function reportHtml() {
  const T = (h, rows) =>
      `<table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`,
    ids = P.map((_, i) => i).sort((a, b) => S.d[b].pts - S.d[a].pts),
    bk = S.book || [];
  return `<!DOCTYPE html><html lang="es"><meta charset="utf-8"><title>Temporada T8 · R${S.ronda}</title><style>body{font:14px system-ui;max-width:1000px;margin:24px auto;padding:0 16px}table{border-collapse:collapse;width:100%;margin:8px 0 22px}td,th{border:1px solid #bbb;padding:4px 7px;text-align:left;font-size:13px}th{background:#eee}h2{margin-top:26px}</style><h1>Fórmula Ultra · Temporada T8</h1><p>Informe tras la ronda ${S.ronda} (${esc(GP[S.ronda - 1] || "")}), ${new Date().toLocaleDateString("es")}.</p>
<h2>Clasificación, resultados y ECM</h2>${T(
    ["#", "Piloto", "Equipo", "Pts", "ECM", ...S.d[0].r.map((_, k) => "R" + (k + 1))],
    ids.map((i, k) => [
      k + 1,
      esc(P[i][0]),
      TM[S.d[i].t][0],
      S.d[i].pts,
      ecm(i).toFixed(1),
      ...S.d[i].r.map((x, k) => x || S.rs?.[k + 1]?.[i] || "OUT"),
    ]),
  )}
<h2>Contratos</h2>${T(
    ["Piloto", "Equipo", "Sueldo", "Hasta", "Representante", "Cláusula"],
    ids.map((i) => [
      esc(P[i][0]),
      TM[S.d[i].t][0],
      f(S.d[i].s),
      "T" + S.d[i].f,
      esc(AG(i)),
      esc(P[i][7] || ""),
    ]),
  )}
<h2>Fichajes T9</h2>${
    S.deals.length
      ? T(
          ["Ronda", "Piloto", "De", "A", "Sueldo", "Años"],
          S.deals.map((x) => [x.r ?? "–", esc(P[x.p][0]), TM[S.d[x.p].t][0], TM[x.t][0], f(x.s), x.y]),
        )
      : "<p>Sin fichajes.</p>"
  }
<h2>Tesorería</h2>${T(
    ["Equipo", "Capital actual", ...bk.map((b) => "Flujo R" + b.r)],
    TM.map((tm, t) => [tm[0], f(tm[1]), ...bk.map((b) => (b.f[t] >= 0 ? "+" : "") + f(b.f[t]))]),
  )}</html>`;
}

const exportReport = () => saveAs(reportHtml(), "temporada-t8-R" + S.ronda + ".html", "text/html");

/* Parrilla: cada carrera guarda la posición de salida (S.d[i].g). Pesa en el ECM: clasificación frente al coche y puestos ganados en carrera */
const avgG = (i) => {
  const g = (S.d[i].g || []).filter((x) => x > 0);
  return g.length ? g.reduce((a, b) => a + b, 0) / g.length : null;
};

const qOver = (i) => {
  const a = avgG(i);
  return a == null ? 0 : expected(S.d[i].t) - a;
};

const gain = (i) => {
  const d = S.d[i],
    v = d.r.map((x, k) => (x && d.g && d.g[k] > 0 ? d.g[k] - x : null)).filter((x) => x != null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
};

const qInfo = (i) => {
  const g = (S.d[i].g || []).filter((x) => x > 0);
  if (!g.length) return "";
  const a = avgG(i),
    n = gain(i);
  return `<div class="m">Parrilla media P${a.toFixed(1)} (Q3 ${g.filter((x) => x <= 10).length} · Q2 ${g.filter((x) => x > 10 && x <= 16).length} · Q1 ${g.filter((x) => x > 16).length}) · gana ${n >= 0 ? "+" : ""}${n.toFixed(1)} puestos por carrera de media.</div>`;
};

const GRIDS = {
  1: "Henning Floene:1,Nico Hernandez:2,Jaroslaw Kubica:3,Ramon Chad:7,Nico Peraltti:11,Joshua Pearce:14,Liam Lawson:9,Mattias Barth:4,Marco Agnese:13,Oleksy Korsia:21,Angel Felix:19,Miika Kaisanlahti:18,Mikael Kaisanlahti:23,Jack Thompson:17,Alessandro Conti:22,Isaac Cota:16,Emanuele Barreca:5,Alonso Gutierrez:6,Dani Marti:20,Perceval Andre:24,Enej Loznar:10,Louis Rodrigo:8,Gorten Teskant:12,Danillo Mori:15",
  2: "Henning Floene:2,Nico Hernandez:1,Isaac Cota:5,Joshua Pearce:4,Alonso Gutierrez:6,Ramon Chad:3,Dani Marti:8,Oleksy Korsia:7,Mattias Barth:10,Louis Rodrigo:11,Nico Peraltti:14,Danillo Mori:12,Emanuele Barreca:16,Jaroslaw Kubica:13,Gorten Teskant:19,Angel Felix:15,Miika Kaisanlahti:21,Perceval Andre:9,Marco Agnese:18,Enej Loznar:17,Mikael Kaisanlahti:24,Jack Thompson:23,Alessandro Conti:22,Liam Lawson:20",
  3: "Nico Hernandez:1,Henning Floene:3,Alonso Gutierrez:2,Isaac Cota:15,Joshua Pearce:5,Emanuele Barreca:12,Alessandro Conti:6,Jack Thompson:8,Jaroslaw Kubica:4,Miika Kaisanlahti:11,Perceval Andre:16,Angel Felix:19,Marco Agnese:17,Oleksy Korsia:20,Danillo Mori:21,Liam Lawson:9,Nico Peraltti:24,Gorten Teskant:13,Mikael Kaisanlahti:22,Louis Rodrigo:18,Enej Loznar:14,Dani Marti:23,Mattias Barth:7,Ramon Chad:10",
  4: "Henning Floene:1,Ramon Chad:3,Emanuele Barreca:2,Isaac Cota:12,Danillo Mori:8,Oleksy Korsia:13,Dani Marti:7,Perceval Andre:5,Gorten Teskant:14,Nico Hernandez:9,Mikael Kaisanlahti:15,Alessandro Conti:17,Mattias Barth:16,Liam Lawson:23,Miika Kaisanlahti:18,Alonso Gutierrez:6,Enej Loznar:21,Louis Rodrigo:20,Marco Agnese:24,Angel Felix:19,Jaroslaw Kubica:11,Jack Thompson:22,Joshua Pearce:10,Nico Peraltti:4",
};

function loadGrids() {
  if (S.sn) return;
  let ch = 0;
  Object.entries(GRIDS).forEach(([k, txt]) => {
    if (+k > S.ronda) return;
    txt.split(",").forEach((x) => {
      const [n, g] = x.split(":"),
        i = find(n);
      if (i < 0) return;
      const d = S.d[i];
      d.g = d.g || [];
      if (!d.g[k - 1]) {
        while (d.g.length < k - 1) d.g.push(0);
        d.g[k - 1] = +g;
        ch = 1;
      }
    });
  });
  S.pf = S.pf || {};
  Object.entries({
    1: ["Henning Floene", "Isaac Cota"],
    2: ["Nico Hernandez", "Isaac Cota"],
    3: ["Nico Hernandez", "Nico Hernandez"],
  }).forEach(([k, v]) => {
    if (!S.sn && +k <= S.ronda && !S.pf[k]) {
      S.pf[k] = v.map(find);
      ch = 1;
    }
  });
  if (ch) {
    S.eh = null;
    save();
  }
}

/* Sede de las carreras (editable). Por esta vez, R5 pasa de Hockenheim a Riffa */
const bnd = (t) =>
  String(t).replace(/\u{1F3F4}[\u{E0061}-\u{E007A}]+\u{E007F}|[\u{1F1E6}-\u{1F1FF}]{2}/gu, (f) => {
    const c = [...f],
      tag = f.codePointAt(0) == 0x1f3f4,
      k = tag
        ? c
            .slice(1, -1)
            .map((x) => String.fromCharCode(x.codePointAt(0) - 0xe0000))
            .join("")
            .replace(/^gb/, "gb-")
        : c.map((x) => String.fromCharCode(x.codePointAt(0) - 0x1f1e6 + 97)).join("");
    return `<img class="bnd" src="https://flagcdn.com/w80/${k}.png" alt="${k.toUpperCase()}">`;
  });

const GP0 = [...GP];
let gSel = 4,
  gTxt = "";

function applyGP() {
  if (!S || !S.d) return;
  if (!S.gpx) S.gpx = { 4: "🇧🇭 Riffa" };
  GP.forEach((_, i) => {
    GP[i] = S.gpx[i] || GP0[i];
  });
}

const placeBox = () =>
  `<section><h2>Sede de las carreras</h2><div class="row"><select id="gsel">${GP.map((g, i) => `<option value="${i}"${gSel == i ? " selected" : ""}>R${i + 1} ${esc(g)}</option>`).join("")}</select><input id="gnm" value="${esc(gTxt || GP[gSel])}" style="width:220px" placeholder="🇧🇭 Riffa"><button class="red" id="gsave">Guardar sede</button></div><p class="m">Pon la bandera y el nombre, por ejemplo «🇧🇭 Riffa». Cambia el calendario, el informe y los avisos.</p></section>`;
