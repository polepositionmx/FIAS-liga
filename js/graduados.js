/* ===== Graduados de Mega → Ultra ===== */
const ownT = (m) => {
  m = String(m).replace(/ \(.*\)/, "");
  const n = /Red Bull/.test(m)
    ? "Red Bull"
    : /Mercedes/.test(m)
      ? "Mercedes"
      : /Williams/.test(m)
        ? "Williams"
        : /APX/.test(m)
          ? "APX GP"
          : "";
  return n ? TM.findIndex((x) => x[0] == n) : -1;
};

const gAll = () => ecmAll("mega").filter((x) => x.ok && !(S.grad || []).some((g) => !g.old && g.n == x.i));

const gSal = (x) => Math.round((1 + 0.3 * (x.e == null ? 5 : x.e)) * 10) / 10,
  gFee = (x) => +(x.pts * 0.025).toFixed(2);

const gTeams = (x) => {
  const o = ownT(CT.mega.teams[x.t][3]),
    op = TM.map((_, t) => t).filter((t) => slots(t).length);
  return op.sort((a, b) => (b == o) - (a == o));
};

window.gname = (g) => g.nm || CT.mega.teams[g.n >> 1][4][g.n & 1][0];

window.gradTag = (i) => {
  const g = (S.grad || []).find((x) => x.out == i);
  return g ? `<br><b class="risk">↪ Lo sustituye el graduado ${E(window.gname(g))} en la T9</b>` : "";
};

const gradLineHtml = (i) => {
  const g = (S.grad || []).find((x) => x.out == i);
  return g ? `<p class="fzv">Sustituido en la T9 por el graduado ${E(gname(g))} (Fórmula Mega).</p>` : "";
};

const gradDoc = (n) => {
  const g = (S.grad || []).find((x) => !x.old && x.n == n);
  return g
    ? `<p class="fzv"><b>GRADUADO.</b> Ficha por ${E(TM[g.t][0])} para la T9: ${f(g.s)} al año · ${g.y} año(s). Tasa de graduación ${f(g.fee)}. Ocupa el lugar de ${E(P[g.out][0])}.${g.leave ? ` Sale de la academia de ${E(TM[g.own][0])}.` : ""}</p>`
    : '<p class="fzv">Sin traspaso a Fórmula Ultra todavía.</p>';
};

window.gradHtml = () => {
  const op = S.ronda >= 4,
    L = gAll().sort((a, b) => (b.e ?? 0) - (a.e ?? 0)),
    G = S.grad || [];
  return `<section><h2>🎓 Graduados de Fórmula Mega</h2><p class="m">Cualquier piloto de Mega con 40 puntos (Súper Licencia) puede fichar por cualquier equipo de Ultra que tenga un asiento por cubrir. La tasa es de 25.000 € por punto. Si el graduado viene de la academia de una escudería, esa escudería tiene prioridad (su jefe lo ficha solo al pasar la semana si el piloto que tiene rinde mal o hay uno claramente mejor, y el graduado no es peor que quien sustituye), pero no es exclusiva: si ficha por otra escudería, deja su academia.${op ? "" : " Se habilita desde la R4."}</p>${G.map((g) => `<div class="d ok">🎓 ${E(gname(g))} → ${TM[g.t][0]}: ${f(g.s)}, ${g.y} año(s) · tasa ${f(g.fee)} · ocupa el lugar de ${E(P[g.out][0])}</div>`).join("")}${
    L.length
      ? L.map((x) => {
          const ts = gTeams(x),
            own = ownT(CT.mega.teams[x.t][3]),
            sal = gSal(x);
          return `<div class="line" style="flex-wrap:wrap;gap:8px"><span>${x.f} <b>${E(x.n)}</b> <span class="m">${E(CT.mega.teams[x.t][0])} · ${x.a} años · ${x.pts} pts · ECM ${x.e == null ? "—" : x.e.toFixed(1)}${own >= 0 ? " · academia de " + E(TM[own][0]) : ""}</span></span><span class="m">Tasa ${f(gFee(x))} · sueldo sugerido ${f(sal)}</span>${ts.length && op ? ts.map((t) => `<button data-gf="${x.i}|${t}|${sal}">Fichar para ${E(TM[t][0])}${own == t ? " (prioridad de su academia)" : own >= 0 ? " (deja la academia de " + E(TM[own][0]) + ")" : ""}</button>`).join("") : `<span class="m">${ts.length ? "Mercado cerrado" : "Ningún equipo tiene asiento por cubrir"}</span>`}</div>`;
        }).join("")
      : '<p class="m">Ningún piloto de Mega ha llegado a los 40 puntos.</p>'
  }</section>`;
};

const gradCards = () => {
  const G = S.grad || [];
  return G.length
    ? `<h2>🎓 Graduados fichados</h2><p class="sub">Pilotos de Fórmula Mega que suben a Ultra la próxima temporada.</p><div class="rmg">${G.map((g, k) => `<div class="rmc" style="--c:${TM[g.t][2]}"><div>🎓 <b>${E(gname(g))}</b></div><div style="margin:6px 0">${E(CT.mega.teams[g.n >> 1][0])} → <span class="rmt" style="--c:${TM[g.t][2]}">${E(TM[g.t][0])}</span></div><div class="m">${f(g.s)} al año · ${g.y} año(s) · tasa ${f(g.fee)} · ocupa el lugar de ${E(P[g.out][0])}${g.auto ? " · <b>prioridad de academia (automático)</b>" : ""}${g.leave ? " · <b>deja la academia de " + E(TM[g.own][0]) + "</b>" : ""}</div><div style="margin-top:10px"><button data-ganu="${k}">Anular fichaje</button></div></div>`).join("")}</div>`
    : "";
};

const gRedraw = () => {
  if (typeof save == "function") save();
  if (typeof cat_page != "undefined" && cat_page == "rum") rumDraw();
  else window.draw();
};

function doGrad(n, t, s, y, auto) {
  const x = ecmAll("mega").find((p) => p.i == n),
    out = slots(t)[0];
  if (!x || out == null || (S.grad || []).some((g) => !g.old && g.n == n)) return false;
  const o = S.d[out];
  if (o.f > 8) {
    S.log.unshift(`${TM[t][0]} rescinde a ${P[out][0]} pagando el 35% (${f(o.s * (o.f - 8) * 0.35)}).`);
    o.f = 8;
  }
  const fee = gFee(x),
    own = ownT(CT.mega.teams[x.t][3]),
    leave = own >= 0 && own != t ? 1 : 0;
  S.grad = S.grad || [];
  S.grad.push({ k: "mega", n, t, s, y, out, r: S.ronda, fee, auto: auto ? 1 : 0, own, leave });
  S.log.unshift(
    `${TM[t][0]} ficha al graduado ${x.n} (Fórmula Mega, ${CT.mega.teams[x.t][0]}): ${f(s)} · ${y} año(s). Tasa de graduación ${f(fee)} (25.000 € × ${x.pts} pts). Ocupa el lugar de ${P[out][0]}.${leave ? ` Sale de la academia de ${TM[own][0]}.` : ""}`,
  );
  return true;
}

function signGrad(n, t, s, y) {
  if (doGrad(n, t, s, y, 0)) gRedraw();
}

/* Prioridad de academia: al pasar la semana (desde la R4), cada jefe cuyo filial de Mega tenga un graduado (40 pts) lo ficha solo si le queda un asiento por cubrir */
window.gradAuto = () => {
  if (!(S.ronda >= 4)) return 0;
  let c = 0;
  gAll()
    .sort((a, b) => (b.e ?? 0) - (a.e ?? 0))
    .forEach((x) => {
      const t = ownT(CT.mega.teams[x.t][3]);
      if (t < 0 || !slots(t).length) return;
      const sal = gSal(x),
        out = slots(t)[0];
      if (x.e != null && x.e < ecm(out)) return;
      if (doGrad(x.i, t, sal, 2, 1)) {
        c++;
        S.log.unshift(
          `${TPN[t]} (${TM[t][0]}) activa la prioridad de su academia: ${x.n} (${CT.mega.teams[x.t][0]}) llega con la Súper Licencia (${x.pts} pts, ECM ${x.e == null ? "—" : x.e.toFixed(1)}) y ${P[out][0]} deja el asiento libre.`,
        );
      }
    });
  return c;
};

function anuGrad(k) {
  const g = (S.grad || [])[k];
  if (!g) return;
  const o = S.d[g.out];
  if (o && o.f < P[g.out][3]) o.f = P[g.out][3];
  S.log.unshift(
    `Fichaje anulado: graduado ${gname(g)} → ${TM[g.t][0]}; ${P[g.out][0]} conserva su contrato.`,
  );
  S.grad.splice(k, 1);
  gRedraw();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-gf]");
  if (b) {
    const [n, t, s] = b.dataset.gf.split("|").map(Number);
    signGrad(n, t, s, 2);
    return;
  }
  const a = e.target.closest && e.target.closest("[data-ganu]");
  if (a) anuGrad(+a.dataset.ganu);
});

/* Una reunión concluida se archiva sola cuando sales de la sala (cambias de vista, equipo, pestaña o página) */
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest && e.target.closest("[data-view],[data-tab],[data-team],[data-page],#home");
    if (!b || typeof S == "undefined" || !S.calls) return;
    let ch = 0;
    S.calls.forEach((c) => {
      if (c.ended && c.fx != null && !c.done) {
        c.done = true;
        ch = 1;
      }
    });
    if (ch && typeof save == "function") save();
  },
  true,
);

window.catDraw = (k) => {
  if (k == "ia") return window.iaDraw();
  if (k == "fias") {
    return fzDraw();
  }
  fzOn = 0;
  if (k == "rum") return rumDraw();
  cat_K = k;
  rd = 0;
  W = null;
  cat_draw();
};
window.catTable = table;
window.catEcm = ecmAll;
window.catSet = (k, r) => {
  cat_K = k;
  S.cat[k].r = r;
};
