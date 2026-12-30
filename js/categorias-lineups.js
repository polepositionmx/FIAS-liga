/* Cambio de temporada de la cantera: el line-up lo deciden ECM, licencia y edad */
const RN = [
  ["🇪🇸", "Hugo Lucas Bruno Iker", "Navarro Ortega Vidal Serrano"],
  ["🇲🇽", "Diego Emiliano Santiago Leonardo", "Salazar Cárdenas Ibarra Quintero"],
  ["🇮🇹", "Luca Enzo Marco Nico", "Bianchi Ferraro Moretti Greco"],
  ["🇫🇷", "Jules Théo Hugo Noah", "Laurent Girard Mercier Fontaine"],
  ["🇬🇧", "Archie Freddie Oscar Harvey", "Bennett Hawkins Ellis Porter"],
  ["🇯🇵", "Ren Haruto Sota Yuki", "Mori Hayashi Kondo Fujita"],
  ["🇧🇷", "Caio Davi Rafael Thiago", "Moraes Barbosa Teixeira Nogueira"],
  ["🇩🇪", "Jonas Felix Finn Emil", "Becker Hartmann Vogel Krüger"],
];

const yr = (k) => CS(k).yr || +CT[k].t.slice(1),
  done = (k) => R(k).filter(Boolean).length >= CT[k].gp.length;

function plan() {
  const out = [],
    seats = {},
    mk = {};
  for (const k of ["super", "mega"]) {
    const E2 = ecmAll(k);
    mk[k] = E2.map((p) => ({ ...p, next: p.a + 1, e: p.e ?? 6, sin: p.e == null }));
    seats[k] = Array(CT[k].teams.length * 2).fill(null);
  }
  const stay = (k, p, why) => (seats[k][p.i] = { ...p, why }),
    bye = (k, p, why) => out.push({ k, n: p.n, t: p.t, why });
  const grads = new Set((S.grad || []).filter((g) => !g.old).map((g) => g.n)),
    up = [];
  mk.mega.forEach((p) => {
    if (grads.has(p.i)) bye("mega", p, "sube a Fórmula Ultra");
    else if (p.next >= 27) bye("mega", p, `${p.next} años: demasiado mayor para Mega`);
    else if (p.e < 5.5 && p.next >= 23) bye("mega", p, `ECM ${p.e.toFixed(1)} con ${p.next} años`);
    else if (p.e < 3.5) bye("mega", p, `ECM ${p.e.toFixed(1)}`);
    else stay("mega", p, p.e < 5.5 ? "Se queda a prueba" : "Se queda");
  });
  mk.super.forEach((p) => {
    if (p.ok && p.e >= 5.5) up.push(p);
    else keep(p);
  });
  function keep(p, extra = "") {
    if (p.next >= 19) bye("super", p, extra + `${p.next} años: demasiado mayor para Super`);
    else if (p.e < 5.5 && p.next >= 18) bye("super", p, extra + `ECM ${p.e.toFixed(1)} con ${p.next} años`);
    else stay("super", p, extra + (p.e < 5.5 ? "Se queda a prueba" : "Se queda"));
  }
  const M = CT.mega.teams,
    S2 = seats.mega,
    free = (t) => [t * 2, t * 2 + 1].find((i) => !S2[i]);
  /* primero nivel 1; dentro de cada nivel, ECM y puntos */
  up.sort((a, b) => a.lv - b.lv || b.e - a.e || b.pts - a.pts).forEach((p) => {
    const acad = CT.super.teams[p.t][3],
      dn = DEST[acad],
      own = dn ? M.findIndex((t) => t[0] == dn) : -1;
    let i,
      why = "";
    if (own >= 0) {
      i = free(own);
      why = "Prioridad de academia";
      if (i == null) {
        const w = [S2[own * 2], S2[own * 2 + 1]]
          .filter((x) => x && !x.from && !x.sin && x.e < p.e)
          .sort((a, b) => a.e - b.e)[0];
        if (w) {
          i = w.i;
          bye("mega", w, `su academia sube a ${p.n}`);
        }
      }
    }
    if (i == null) {
      i = S2.findIndex((x) => !x);
      why = p.lv == 1 ? "Promoción prioritaria" : "Promoción a prueba";
    }
    if (i < 0) return keep(p, "Sin asiento en Mega. ");
    S2[i] = { ...p, from: "super", why: "⬆ Sube de Super · " + why };
  });
  const used = new Set([...mk.super, ...mk.mega].map((p) => p.n));
  for (const k of ["super", "mega"])
    seats[k].forEach((x, i) => {
      if (x) return;
      let h = hsh(k + yr(k) + "-" + i),
        n,
        f;
      do {
        const c = RN[h % RN.length],
          a = c[1].split(" "),
          b = c[2].split(" ");
        n = a[(h >>> 4) % 4] + " " + b[(h >>> 8) % 4];
        f = c[0];
        h = (h + 7919) >>> 0;
      } while (used.has(n) && (n += ""));
      used.add(n);
      seats[k][i] = { n, f, next: k == "super" ? 15 : 18, rookie: 1, why: "🆕 Piloto nuevo" };
    });
  return { seats, out };
}

function closeSeason() {
  const { seats, out } = plan();
  (S.grad || []).forEach((g) => {
    if (!g.old) {
      g.nm = gname(g);
      g.old = 1;
    }
  });
  for (const k of ["super", "mega"]) {
    const o = S.cat[k],
      T = table(k);
    (o.hist = o.hist || []).push({
      t: yr(k),
      ro: drs(k).map((d) => d.n),
      r: o.r,
      campeon: T.P[0].n,
      equipo: CT[k].teams[T.T[0].i][0],
      bajas: out.filter((x) => x.k == k).map((x) => x.n),
    });
    const s = seats[k];
    o.ro = CT[k].teams.map((_, t) => [0, 1].map((j) => [s[t * 2 + j].n, s[t * 2 + j].f]));
    o.ag = {};
    o.fl = {};
    o.adj = {};
    s.forEach((x, i) => (o.ag[i] = x.next));
    o.rk = s.map((x, i) => (x.rookie ? i : -1)).filter((i) => i >= 0);
    o.yr = yr(k) + 1;
    o.r = [];
    o.gp = Object.fromEntries(Object.entries(o.gp || {}).map(([i, g]) => [i, { n: g.n, d: "" }]));
  }
  S.log.unshift("Temporada de cantera cerrada: nuevas parrillas de Fórmula Super y Fórmula Mega.");
}

/* Movimientos de la cantera para Rumores y negociaciones */
/* Asiento libre en Ultra: lo ocupa un graduado de Mega (primero el de la academia propia, después por ECM) */
window.gFill = () => {
  const free = gAll().sort((a, b) => (b.e ?? 0) - (a.e ?? 0)),
    res = {},
    open = TM.map((_, t) => 2 - window.luOf(t).length),
    take = (t, x) => {
      (res[t] = res[t] || []).push(x);
      open[t]--;
      free.splice(free.indexOf(x), 1);
    };
  TM.forEach((_, t) => {
    [...free].forEach((x) => {
      if (open[t] > 0 && ownT(CT.mega.teams[x.t][3]) == t) take(t, x);
    });
  });
  TM.forEach((_, t) => {
    while (open[t] > 0 && free.length) take(t, free[0]);
  });
  return res;
};

function catMoves(only) {
  const { seats, out } = plan(),
    ready = done("super") && done("mega");
  const card = (c, n, a, b) =>
    `<div class="rmc" style="--c:${c}"><div><b>${E(n)}</b></div><div style="margin:6px 0">${a}</div><div class="m">${E(b)}</div></div>`;
  return [only]
    .map((k) => {
      const C = CT[k],
        tn = (i) => C.teams[i][0],
        L = [];
      seats[k].forEach((x, i) => {
        const t = i >> 1;
        if (x && x.from)
          L.push(
            card(C.teams[t][1], x.n, `⬆ ${E(CT.super.teams[x.t][0])} → ${E(tn(t))}`, x.why.replace("⬆ ", "")),
          );
        else if (x && x.rookie && ready)
          L.push(card(C.teams[t][1], x.n, `🆕 Llega a ${E(tn(t))}`, x.next + " años"));
      });
      out
        .filter((x) => x.k == k)
        .forEach((x) =>
          L.push(
            card(
              C.teams[x.t][1],
              x.n,
              `${x.why == "sube a Fórmula Ultra" ? "⬆" : "⬇"} Deja ${E(tn(x.t))}`,
              x.why,
            ),
          ),
        );
      return `<h2>${C.n} · T${yr(k) + 1}</h2><p class="sub">${ready ? "Confirmado." : `Rumores: pueden cambiar (${R(k).filter(Boolean).length}/${C.gp.length} carreras jugadas).`}</p>${L.length ? `<div class="rmg">${L.join("")}</div>` : '<p class="m">Sin movimientos por ahora.</p>'}`;
    })
    .join("");
}

const ultraReady = () => S.ronda >= GP.length && done("super") && done("mega");

window.u9Box = () =>
  ultraReady()
    ? '<button class="red" data-u9>Cerrar temporada (Ultra, Mega y Super)</button>'
    : `<p class="m">El cierre se activa al terminar las tres categorías: Ultra ${S.ronda}/${GP.length}, Mega ${R("mega").filter(Boolean).length}/${CT.mega.gp.length}, Super ${R("super").filter(Boolean).length}/${CT.super.gp.length}.</p>`;

function closeUltra() {
  const L = TM.map((_, t) => lineup(t)),
    kept = new Set(L.flat().filter((x) => typeof x == "number")),
    deals = S.deals || [];
  const free = S.d
      .map((_, i) => ({ i, e: ecm(i) }))
      .filter((x) => !kept.has(x.i))
      .sort((a, b) => b.e - a.e),
    fill = window.gFill();
  /* primero los graduados previstos en el line-up; lo que quede en "?" va a libres por ECM, el mejor coche elige antes */
  TM.map((_, t) => t).forEach((t) =>
    (fill[t] || []).forEach((g) => {
      S.grad = S.grad || [];
      S.grad.push({ k: "mega", n: g.i, t, s: gSal(g), y: 1, fee: gFee(g), r: S.ronda, auto: 1 });
      L[t].push("g" + (S.grad.length - 1));
    }),
  );
  TM.map((_, t) => t)
    .sort((a, b) => CAR[b] - CAR[a])
    .forEach((t) => {
      while (L[t].length < 2) {
        const c = free.shift();
        kept.add(c.i);
        L[t].push(c.i);
      }
    });
  const slots = S.d.map((_, i) => i).filter((i) => !kept.has(i)),
    old = S.d.map((d, i) => ({ n: P[i][0], t: d.t, pts: d.pts, ecm: +ecm(i).toFixed(1) })),
    age = AGE.map((a) => a + 1),
    np = { ...(S.np || {}) },
    d = [];
  L.forEach((l, t) =>
    l.forEach((x) => {
      if (typeof x == "number") {
        const o = S.d[x],
          dl = deals.find((z) => z.p == x && z.t == t);
        d[x] = {
          t,
          s: dl ? dl.s : o.s,
          f: dl ? 7 + dl.y : o.t == t && o.f > 8 ? o.f - 1 : 8,
          r: [],
          g: [],
          pts: 0,
        };
      } else {
        const g = S.grad[+x.slice(1)],
          i = slots.shift(),
          m = drs("mega")[g.n];
        np[i] = { n: m.n, fl: m.f, s: g.s };
        age[i] = m.a + 1;
        d[i] = { t, s: g.s, f: 7 + g.y, r: [], g: [], pts: 0 };
      }
    }),
  );
  (S.hist9 = S.hist9 || []).push({ t: 8 + (S.sn || 0), pilotos: old });
  Object.assign(S, {
    d,
    np,
    age,
    sn: (S.sn || 0) + 1,
    ronda: 0,
    deals: [],
    inv: [],
    mo: {},
    pf: {},
    eh: {},
    ch: {},
    ult: {},
    calls: [],
    chat: {},
    prop: [],
    book: [],
    pend: null,
    snap: null,
    last: null,
    lib: {},
    log: ["Nueva temporada: parrillas de Fórmula Ultra, Mega y Super actualizadas."],
  });
  applyNP();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-u9]");
  if (!b) return;
  if (!b.dataset.ok) {
    b.dataset.ok = 1;
    b.textContent = "Pulsa otra vez para confirmar (no se puede deshacer)";
    return;
  }
  if (!ultraReady()) return;
  closeUltra();
  const lg0 = S.log[0];
  closeSeason();
  S.grad = [];
  S.log = [lg0];
  if (typeof save == "function") save();
  document.querySelector("#home").click();
});

function luCat() {
  const C = CT[cat_K],
    { seats, out } = plan(),
    ready = done("super") && done("mega"),
    o = S.cat[cat_K],
    H = (o.hist || []).at(-1),
    col = cat_K == "super" ? "#ff6a00" : "#1f3dff",
    S2 = seats[cat_K],
    ok = (x) => ready || !x.rookie;
  const slot = (c, x) => {
    const si = ok(x),
      n = x.n.split(" ");
    return `<div class="cl-s" title="${E(si ? x.next + " años · " + x.why : "Sin confirmar")}">${luAvatar(c, si)}<div class="cl-n" style="background:${c}2e;border-top:3px solid ${c}"><small>${si ? x.f + " " + E(n[0]) : "&nbsp;"}</small><b>${si ? E(n.slice(1).join(" ").toUpperCase()) : "?"}</b></div></div>`;
  };
  const block = (i) => {
    const t = C.teams[i];
    return `<div class="cl-b" style="border-color:${t[1]}"><img src="${LG[t[2]]}" alt="${E(t[0])}" title="${E(t[0])}"><div class="cl-r">${slot(t[1], S2[i * 2])}${slot(t[1], S2[i * 2 + 1])}</div></div>`;
  };
  return `<style data-nt>.cl{display:grid;grid-template-columns:1fr minmax(160px,.55fr) 1fr;gap:12px;align-items:center}.cl-col{display:grid;gap:8px}.cl-c{text-align:center}.cl-b{display:grid;grid-template-columns:64px 1fr;gap:8px;align-items:center;border-left:5px solid;background:var(--card,#161b27);border-radius:12px;padding:6px 8px;height:112px;box-sizing:border-box}.cl-b>img{width:60px;height:48px;object-fit:contain}.cl-r{display:grid;grid-template-columns:1fr 1fr;gap:8px;height:100%;min-height:0}.cl-s{display:flex;flex-direction:column;min-height:0;min-width:0}.cl-s svg{flex:1;min-height:0;width:100%;background:#ffffff0a;border-radius:8px}.cl-n{text-align:center;border-radius:0 0 8px 8px;padding:2px 4px;line-height:1.1;overflow-wrap:anywhere}.cl-n small{display:block;font-size:.68rem;opacity:.8}.cl-n b{font-size:.78rem}@media(max-width:900px){.cl{grid-template-columns:1fr}.cl-c{order:-1}}</style>
 <section data-nt><div class="cl"><div class="cl-col">${[0, 1, 2, 3, 4].map(block).join("")}</div><div class="cl-c"><svg viewBox="0 0 80 62" width="90" aria-hidden="true"><path d="M8 54L38 8h22L30 54z" fill="${col}"/><path d="M42 54L72 8h8L50 54z" fill="${col}" opacity=".6"/></svg><div style="font:italic 800 1.35rem/1.1 inherit;font-size:1.35rem;font-weight:800;font-style:italic">FÓRMULA<br><span style="color:${col}">${cat_K == "super" ? "SUPER" : "MEGA"}</span></div><h2 style="line-height:1.25">T${yr(cat_K) + 1}<br>DRIVER<br>LINE-UP</h2><p class="m">${S2.filter(ok).length} de ${S2.length} plazas ${ready ? "confirmadas" : "provisionales"}</p></div><div class="cl-col">${[5, 6, 7, 8, 9].map(block).join("")}</div></div>
 <p class="m">${ready ? "Line-up confirmado." : `Provisional: puede cambiar hasta que terminen Super (${R("super").filter(Boolean).length}/${CT.super.gp.length}) y Mega (${R("mega").filter(Boolean).length}/${CT.mega.gp.length}).`} Pasa el cursor sobre un piloto para ver su edad y el motivo.</p>
 <details><summary>Movimientos y motivos</summary>${S2.map((x, i) => (ok(x) ? `<p>${x.f} ${E(x.n)} <span class="m">· ${E(C.teams[i >> 1][0])} · ${x.next} años · ${E(x.why)}</span></p>` : "")).join("")}<h2>Salen de ${C.n}</h2>${
   out
     .filter((x) => x.k == cat_K)
     .map((x) => `<p>${E(x.n)} <span class="m">· ${E(x.why)}</span></p>`)
     .join("") || '<p class="m">Nadie.</p>'
 }</details>
 ${ready ? '<p class="m">Las tres categorías se cierran juntas desde el line-up de Fórmula Ultra.</p>' : ""}${H ? `<p class="m">T${H.t}: campeón ${E(H.campeon)} · equipo ${E(H.equipo)}.</p>` : ""}
 ${(o.rk || []).length ? `<h2>Renombrar pilotos nuevos</h2>${o.rk.map((i) => `<input data-rn="${i}" value="${E(drs(cat_K)[i].n)}" aria-label="Nombre del piloto nuevo">`).join(" ")}` : ""}</section>`;
}
