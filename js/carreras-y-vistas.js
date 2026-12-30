/* Editar una carrera ya guardada: recalcula posiciones, puntos, ECM y el capital (ajuste de premios) */
let editR = 0,
  edTxt = "",
  edErr = "",
  edPo = -1,
  edFl = -1;

const nmz = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function parseRes(txt) {
  const L = txt
    .split("\n")
    .filter((x) => x.trim())
    .map((x) => {
      const out = /^\s*(out|dnf)\b/i.test(x),
        q = nmz(x.replace(/^\s*(\d+[.)]?|out|dnf)\s*/i, "")),
        m = P.map((p, i) => i).filter((i) => nmz(P[i][0]).includes(q));
      return { out, i: m.length == 1 ? m[0] : -1, x };
    });
  const bad = L.find((l) => l.i < 0);
  if (bad || L.length != 24 || new Set(L.map((l) => l.i)).size != 24)
    return { err: bad ? `No reconozco o es ambiguo: ${bad.x}` : "Deben ser 24 pilotos distintos." };
  return { L };
}

function prefill(k) {
  const fin = P.map((_, i) => i)
      .filter((i) => S.d[i].r[k - 1])
      .sort((a, b) => S.d[a].r[k - 1] - S.d[b].r[k - 1]),
    out = P.map((_, i) => i).filter((i) => !S.d[i].r[k - 1]);
  return [...fin.map((i) => P[i][0]), ...out.map((i) => "OUT " + P[i][0])].join("\n");
}

function saveEdit() {
  const k = editR,
    res = parseRes(edTxt);
  if (res.err) {
    edErr = res.err;
    draw();
    return;
  }
  const L = res.L,
    hasPf = !!(S.pf && S.pf[k]);
  change(() => {
    const pq = () => (S.pf && S.pf[k]) || [-1, -1],
      prz = () =>
        TM.map((_, t) =>
          mates(t).reduce((a, i) => {
            const x = S.d[i].r[k - 1];
            return a + (x ? PAY[x - 1] : 0) + (pq()[0] == i) + (pq()[1] == i);
          }, 0),
        ),
      old = prz();
    S.d.forEach((d) => {
      const x = d.r[k - 1];
      if (x) d.pts -= PTS[x - 1] || 0;
    });
    if (hasPf) {
      const p = pq();
      if (p[0] >= 0) S.d[p[0]].pts--;
      if (p[1] >= 0) S.d[p[1]].pts--;
    }
    L.forEach((l, j) => {
      const d = S.d[l.i];
      d.r[k - 1] = l.out ? 0 : j + 1;
      if (!l.out) d.pts += PTS[j] || 0;
    });
    if (hasPf) {
      S.pf[k] = [edPo, edFl];
      if (edPo >= 0) S.d[edPo].pts++;
      if (edFl >= 0) S.d[edFl].pts++;
    }
    const dl = prz().map((x, t) => +(x - old[t]).toFixed(2));
    if (dl.some((x) => x)) (S.book = S.book || []).push({ r: k, f: dl, ap: 0, adj: 1 });
    if (S.lib) delete S.lib[k];
    S.eh = null;
    backfill();
    S.log.unshift(
      `Resultado de ${GP[k - 1].slice(GP[k - 1].indexOf(" ") + 1)} (R${k}) editado${dl.some((x) => x) ? ": premios ajustados en el capital" : ""}.`,
    );
  });
  editR = 0;
  edErr = "";
}

const editBox = () => {
  const n = S.ronda;
  if (n < 1) return "";
  const k = editR,
    pf = k && S.pf && S.pf[k],
    pl = (id, v) =>
      `<select id="${id}"><option value="-1">Sin dato</option>${P.map((p, i) => `<option value="${i}"${v == i ? " selected" : ""}>${esc(p[0])}</option>`).join("")}</select>`;
  return `${placeBox()}<section><h2>Editar una carrera</h2><div class="row"><select id="er"><option value="0">Elige la carrera…</option>${GP.slice(
    0,
    n,
  )
    .map(
      (g, i) =>
        `<option value="${i + 1}"${k == i + 1 ? " selected" : ""}>R${i + 1} ${esc(g.slice(g.indexOf(" ") + 1))}</option>`,
    )
    .join(
      "",
    )}</select></div>${k ? `<p class="m">Un piloto por línea en orden de llegada; pon OUT delante de los abandonos. Al guardar se recalculan los puntos, el ECM y el capital de los equipos (ajuste de premios).</p><textarea id="etx" rows="14">${esc(edTxt)}</textarea>${pf ? `<div class="row">Pole ${pl("epo", edPo)} Vuelta rápida ${pl("efl", edFl)}</div>` : `<p class="m">La pole y la vuelta rápida de esta ronda no están registradas: sus puntos se conservan.</p>`}<div style="color:#ff7a75">${esc(edErr)}</div><div class="row"><button class="red" id="esave">Guardar cambios</button><button id="ecancel">Cancelar</button></div>` : ""}</section>`;
};

document.addEventListener("input", (e) => {
  if (e.target.id == "etx") edTxt = e.target.value;
  else if (e.target.id == "gnm") gTxt = e.target.value;
});

document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.id == "gsel") {
    gSel = +el.value;
    gTxt = "";
    draw();
  } else if (el.id == "er") {
    editR = +el.value;
    edTxt = editR ? prefill(editR) : "";
    edErr = "";
    const p = S.pf && S.pf[editR];
    edPo = p ? p[0] : -1;
    edFl = p ? p[1] : -1;
    draw();
  } else if (el.id == "epo") edPo = +el.value;
  else if (el.id == "efl") edFl = +el.value;
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id == "gsave") {
    const t = (gTxt || GP[gSel]).trim();
    if (t) {
      const v = /\s/.test(t) ? t : "🏁 " + t;
      change(() => {
        S.gpx = S.gpx || {};
        S.gpx[gSel] = v;
        S.log.unshift(`Sede de la R${gSel + 1} cambiada a ${v.slice(v.indexOf(" ") + 1)}.`);
      });
      gTxt = "";
    }
  } else if (b.id == "esave") saveEdit();
  else if (b.id == "ecancel") {
    editR = 0;
    edErr = "";
    draw();
  }
});

function offer(t) {
  const open = seats(t);
  if (open <= 0) {
    S.log.unshift(`${TPN[t]} (${TM[t][0]}): plantilla cerrada, no busco fichajes.`);
    return;
  }
  const cap =
    FOC[foco(t)] -
    mates(t)
      .filter((i) => S.d[i].f > 8)
      .reduce((a, i) => a + S.d[i].s, 0) -
    S.deals.filter((x) => x.t == t).reduce((a, x) => a + x.s, 0);
  let c = S.d
    .map((d, i) => i)
    .filter((i) => can(t, i) && (!pending(t).length || renew(t, i)))
    .map((i) => {
      const own = S.d[i].t == t,
        price = value(i),
        k = foco(t),
        sc =
          ecm(i) +
          (own ? 1 : 0) +
          (own && star(t) == i && k == "prioridad" ? 2 : 0) -
          (k == "ahorro" ? price * 0.6 : k == "equilibrado" ? price * 0.25 : 0);
      return { i, own, price, sc };
    })
    .filter((x) => x.price <= Math.max(cap, 0.5))
    .sort((a, b) => b.sc - a.sc);
  for (let n = 0; n < 3 && c.length; n++) {
    const top = c.slice(0, 3),
      w = top.map((x) => Math.exp(2 * x.sc)),
      sum = w.reduce((a, b) => a + b);
    let r = rnd() * sum,
      k = 0;
    while (k < top.length - 1 && (r -= w[k]) > 0) k++;
    const x = top[k],
      d = S.d[x.i],
      yes = Math.max(
        0.05,
        Math.min(0.95, 0.55 + (x.own ? 0.15 : (CAR[t] - CAR[d.t]) / 100) + (x.price - d.s) * 0.06),
      ),
      ok = rnd() < yes,
      y = ecm(x.i) >= 7 ? 3 : foco(t) == "ahorro" ? 1 : 2;
    S.log.unshift(
      `${TPN[t]} (${TM[t][0]}, enfoque ${foco(t)}) ofrece ${f(x.price)} por ${y} año(s) a ${P[x.i][0]}: ECM ${ecm(x.i).toFixed(1)}${x.own ? ", renovación" : ""}. Elegido con ${Math.round((w[k] / sum) * 100)}%; aceptaba con ${Math.round(yes * 100)}%. ${ok ? "FIRMA." : "Rechaza."}`,
    );
    if (ok) {
      register(x.i, t, x.price, y);
      return;
    }
    c = c.filter((z) => z != x);
  }
  S.log.unshift(`${TM[t][0]}: sin acuerdo en esta ventana.`);
}

const opt = (a, v) =>
  a.map(([k, l]) => `<option value="${k}"${k == v ? " selected" : ""}>${esc(l)}</option>`).join("");

const tOpt = (v) =>
    opt(
      TM.map((t, i) => [i, t[0]]),
      v,
    ),
  pOpt = (v) =>
    opt(
      P.map((p, i) => [i, p[0]]),
      v,
    );

const img = (t) => `<img class="logo" src="${LOGO[t]}" alt="${TM[t][0]}">`;

function teamView(t) {
  const head = `<button data-tab="Equipos">← Todos los equipos</button><div class="row">${img(t)}<div><h2>${TM[t][0]}</h2><div class="m">Jefe: ${TPN[t]}</div></div></div><div class="row">${["Plantilla", "Sala de reuniones"].map((n) => `<button data-view="${n}" class="${view == n ? "on" : ""}">${n}</button>`).join("")}</div>`;
  if (view == "Plantilla")
    return (
      head +
      `<section><b>Decisión de ${TPN[t]}</b><p>${esc(S.foco[t].why)} Mi piloto prioritario es ${P[star(t)][0]}.</p><div class="m">Nómina ${f(payroll(t))} · máximo que quiere pagar en la temporada 9: ${f(FOC[foco(t)])}<br>Fuerza del coche: ${CAR[t]} puntos (el mejor tiene ${Math.max(...CAR)})${simInfo(t)}${audInfo(t)}</div>${mates(
        t,
      )
        .map((i) => {
          const s = status(t, i);
          return `<div class="line"><span>${P[i][0]}: ${s.why}</span><b class="${["buscar", "duda"].includes(s.k) ? "risk" : "ok"}">${{ intocable: "Intocable", seguro: "Se queda", renovar: "Renovar", duda: "En duda", buscar: "Busco relevo" }[s.k]}</b></div>`;
        })
        .join(
          "",
        )}<p class="m">Con solo ${S.ronda} carreras, mi opinión puede cambiar.</p><button id="re">Pedir que reevalúe</button></section><div class="grid" style="margin-top:14px">` +
      mates(t)
        .map(
          (i) =>
            `<section><h2>${P[i][0]}</h2><button data-pilot="${i}">Ver ficha</button>${nota(i)}<div class="m">${carTxt(i)} · ${S.d[i].pts} puntos · Agente: ${AG(i)}</div><div class="row"><label>Millones € al año <input type="number" step=".1" data-s="${i}" value="${S.d[i].s}"></label><label>Contrato hasta la temporada <input type="number" min="8" max="11" data-f="${i}" value="${S.d[i].f}"></label></div>${signed(i) ? `<p class="ok">✔ ${dealTxt(signed(i))}</p>` : ""}<p>${esc(P[i][7])}</p><div class="risk">${risk(i)}</div><div class="m">${buyout(i) ? "Ficharlo antes de que acabe cuesta " + f(buyout(i)) : signed(i) ? "Contrato actual hasta T" + S.d[i].f + "; ya tiene acuerdo para la T9" : "Queda libre al terminar esta temporada"}</div></section>`,
        )
        .join("") +
      `</div>`
    );
  const call = callOf(t),
    p = call ? call.p : mates(t)[0],
    c = call ? S.chat[t] || [] : [],
    off = !busy && call ? "" : "disabled";
  const last =
    c
      .at(-1)
      ?.c.trim()
      .split("\n")
      .filter((x) => x.includes(":"))
      .pop()
      ?.split(":")[0] || "";
  const ag = AG(p),
    dual = ag == TPN[t],
    col = TM[t][2],
    who_ = last.replace(/\*/g, "").trim();
  const person = (x, n, role, suit) => {
      const on = who_ && n.includes(who_);
      return `<g transform="translate(${x} 0)"><rect x="-44" y="150" width="88" height="110" rx="22" fill="#0c0f16" stroke="#3a4359" stroke-width="3"/><path d="M-40 262q0-62 40-62t40 62z" fill="${suit}"/><path d="M-9 201l9 20 9-20z" fill="#f1f3f8"/><circle cy="180" r="22" fill="#c99a7a"/><path d="M-22 178q2-27 22-26t22 26q-12-16-44 0z" fill="#2a1d16"/>${on ? `<circle cy="180" r="31" fill="none" stroke="${col}" stroke-width="4"/><circle cx="31" cy="152" r="13" fill="#fff"/><path d="M25 152h1m5 0h1m5 0h1" stroke="#111" stroke-width="3" stroke-linecap="round"/>` : ""}</g>`;
    },
    plate = (x, n, role) =>
      `<g transform="translate(${x} 0)"><rect x="-88" y="316" width="176" height="40" rx="7" fill="#f1f3f8"/><text y="333" text-anchor="middle" font-size="14" font-weight="700" fill="#0e1118">${esc(n)}</text><text y="349" text-anchor="middle" font-size="12" fill="#4a5266">${role}</text></g>`,
    seats_ = !call
      ? [[300, TPN[t], "Jefe de equipo", "#39425a"]]
      : dual
        ? [
            [165, P[p][0], "Piloto", col],
            [435, TPN[t], "Jefe y agente", "#39425a"],
          ]
        : [
            [105, P[p][0], "Piloto", col],
            [300, TPN[t], "Jefe de equipo", "#39425a"],
            [495, ag, "Agente", "#5a4a39"],
          ],
    win = (x) =>
      `<g transform="translate(${x} 34)"><rect width="104" height="112" fill="#0a1830" stroke="#4a546e" stroke-width="5"/><path d="M0 112V70h18V52h20v34h16V40h22v40h12V62h16v50z" fill="#1d2f52"/><path d="M24 62h5m39-12h5m-13 20h5M8 82h5m77-8h5" stroke="#ffd66b" stroke-width="4"/><path d="M52 0v112" stroke="#4a546e" stroke-width="3"/></g>`,
    mesa = `<svg class="sala" viewBox="0 0 600 366" role="img" aria-label="Sala de reuniones de ${TM[t][0]}"><rect width="600" height="366" fill="#232b3f"/><path d="M0 0h600L560 24H40z" fill="#151a27"/><path d="M0 0l40 24v226L0 300zM600 0l-40 24v226l40 50z" fill="#1a2030"/><path d="M40 250h520l40 50v66H0v-66z" fill="#12151e"/>${win(60)}${win(436)}<rect x="196" y="38" width="208" height="104" rx="10" fill="#0e1118" stroke="${col}" stroke-width="4"/><image href="${LOGO[t]}" x="214" y="48" width="172" height="84" style="filter:drop-shadow(0 0 2px #fff)"/><path d="M180 24h240l-14 8H194z" fill="#fff6d5"/>${seats_.map((s) => person(...s)).join("")}<path d="M96 242h408l66 56H30z" fill="#7a5236"/><path d="M110 250h380l48 40H62z" fill="#8b6041"/><path d="M30 298h540v14H30z" fill="#4a2f1e"/><ellipse cx="300" cy="271" rx="52" ry="17" fill="#2b1d16" stroke="${col}" stroke-width="3"/><image href="${LOGO[t]}" x="270" y="258" width="60" height="26" preserveAspectRatio="none" style="filter:drop-shadow(0 0 1.5px #fff)"/>${seats_
      .filter((s) => s[0] != 300)
      .map(
        ([x]) =>
          `<path d="M${x - 26} 285l8-24h40l6 24z" fill="#c9ced9"/><path d="M${x - 32} 286h66v5h-66z" fill="#8d94a5"/><path d="M${x + 42} 268h12l-2 20h-8z" fill="#bfe6ff" opacity=".8"/>`,
      )
      .join("")}${seats_.map((s) => plate(s[0], s[1], s[2])).join("")}</svg>`;
  const bubbles = c
    .filter((m) => m.c !== "Reunión en curso…" || busy)
    .map((m) =>
      m.u
        ? `<div class="say"><b>Tú</b>${esc(m.c)}</div>`
        : m.c
            .split("\n")
            .filter((x) => x.trim())
            .map((x) => {
              const y = x.replace(/\*/g, ""),
                k = y.indexOf(":");
              return `<div class="say">${k > 0 && k < 50 ? `<b>${esc(y.slice(0, k))}</b>${esc(y.slice(k + 1).trim())}` : esc(y)}</div>`;
            })
            .join(""),
    )
    .join("");
  return (
    head +
    `<section style="--c:${TM[t][2]}"><div class="row">${call ? `<div><b>${TPN[t]} citó a ${P[p][0]}</b><div class="m">${call.k}: ${call.topic}</div>${call.ended ? (call.fx != null ? `<div class="ok">Reunión concluida · efectos: ${esc(call.fx)}${S.mo && S.mo[p] ? ` · moral de ${esc(P[p][0])}: ${S.mo[p] > 0 ? "+" : ""}${S.mo[p]}` : ""}</div>` : `<div class="risk">Reunión concluida · ${busy ? "aplicando acuerdos…" : "acuerdos sin aplicar"}</div>`) : `<div class="m">Ronda ${call.rounds || 0} de ${MAXR}</div>`}</div></div><div class="row"><button class="red" id="sim" ${off || call.ended || (call.rounds || 0) >= MAXR ? "disabled" : ""}>${c.length ? "Continuar reunión" : "Empezar reunión"}</button>${call.ended && call.fx == null ? `<button id="apply" ${busy ? "disabled" : ""}>Aplicar acuerdos</button>` : ""}` : `<div><b>Hoy ${TPN[t]} no ha citado a nadie</b><div class="m">Los jefes solo convocan en momentos clave del año o ante una urgencia (ultimátum, abandonos seguidos).${nextKey() ? ` Próxima ronda de reuniones: tras la R${nextKey()} (${GP[nextKey() - 1]?.slice(GP[nextKey() - 1].indexOf(" ") + 1) || ""}).` : ""}</div></div>`}</div>
<div class="mt"><div class="mt1">${mesa}</div><div class="mt2"><div id="chat">${bubbles}</div><textarea id="msg" rows="2" placeholder="Intervén si quieres: pregunta o propón algo">${esc(draft[t] || "")}</textarea><div class="row"><button id="send" ${off || (call && call.ended) ? "disabled" : ""}>Intervenir</button></div><p class="m">${S.ronda < 4 ? "Se puede charlar ya; las firmas se abren en la ronda 4." : ""} Reuniones y decisiones por reglas del juego (sin IA).</p></div></div></section>
${[
  ["Renovaciones que decide " + TPN[t], mates(t).filter(open_)],
  ["En la mira y terminan contrato: se puede negociar", targets(t)],
  ["En seguimiento: aún tienen contrato", watch(t)],
]
  .map(
    ([title, L]) =>
      `<h2 style="margin:18px 0 8px">${title}</h2><div class="grid">${L.map((i) => `<section><b>${P[i][0]}</b><div class="m">${TM[S.d[i].t][0]}, contrato hasta la temporada ${S.d[i].f}</div>${nota(i)}<div class="ok">${carTxt(i)}</div><div class="m">Vale cerca de ${f(value(i))}</div>${S.d[i].t == t ? `<p class="${renew(t, i) ? "ok" : "risk"}">${renew(t, i) ? "Quiere renovarlo" : "No desea renovarlo"}</p>` : ""}</section>`).join("") || '<p class="m">Nadie por ahora.</p>'}</div>`,
  )
  .join("")}`
  );
}

const FL = "🇳🇴 🇲🇽 🇲🇽 🇪🇸 🇸🇮 🇲🇽 🇮🇹 🇺🇸 🇵🇱 🇲🇽 🇺🇦 🇳🇿 🇨🇿 🇲🇽 🇫🇷 🇮🇹 🇫🇮 🇮🇹 🇬🇧 🇮🇹 🇫🇮 🇸🇪 🇬🇧 🇬🇧".split(" "),
  AGE = [23, 22, 28, 26, 23, 27, 29, 26, 32, 26, 31, 30, 31, 23, 27, 24, 28, 33, 30, 24, 24, 23, 30, 19];

const SORT = {
  ecm: ["Mejor ECM", (i) => ecm(i)],
  pts: ["Más puntos", (i) => S.d[i].pts],
  sal: ["Mayor sueldo", (i) => S.d[i].s],
  joya: ["Rinde más que su coche", (i) => over(i)],
  fin: ["Terminan contrato antes", (i) => -S.d[i].f],
};

function pilotView() {
  const ids = P.map((p, i) => i);
  if (driver == null)
    return `<div class="row"><label>Ordenar por <select id="sort">${opt(
      Object.entries(SORT).map(([k, v]) => [k, v[0]]),
      sortBy,
    )}</select></label></div><div class="grid">${ids
      .sort((a, b) => SORT[sortBy][1](b) - SORT[sortBy][1](a))
      .map((i) => {
        const d = S.d[i];
        return `<button class="card pc" data-pilot="${i}" style="--c:${TM[d.t][2]}"><div class="top">${img(d.t)}<div><b>${FL[i]} ${P[i][0]}</b><div class="m">${AGE[i]} años · ${d.pts} puntos</div></div><span class="big">${ecm(i).toFixed(1)}</span></div><div class="line"><span>${f(d.s)} al año</span>${signed(i) ? `<span class="ok">${signed(i).t == d.t ? "Renovó hasta T" + (8 + signed(i).y) : "Ficha por " + TM[signed(i).t][0] + " (T9)"}</span>` : `<span class="${d.f <= 8 ? "risk" : "m"}">${d.f <= 8 ? "Termina esta temporada" : "Hasta la temporada " + d.f}</span>`}</div></button>`;
      })
      .join("")}</div>`;
  const i = driver,
    d = S.d[i],
    t = d.t,
    x = parts(i),
    n = ecm(i),
    fans = TM.map((_, k) => k).filter((k) => k != t && radar(k).includes(i)),
    offers = S.log.filter((l) => l.includes(P[i][0])),
    deal = signed(i);
  return `<button data-tab="Pilotos">← Todos los pilotos</button><div style="--c:${TM[t][2]};display:grid;gap:14px;margin-top:12px">
<section class="pc"><div class="top">${img(t)}<div><h2>${FL[i]} ${P[i][0]}</h2><div class="m">${AGE[i]} años · ${TM[t][0]} · Agente: ${AG(i)}</div></div><span class="big">${n.toFixed(1)}</span></div></section>
${ecmChart(i)}${agentBox(i)}<section><h2>Contrato</h2><div class="row"><button data-rum="${i}">📰 Ver rumores de ${esc(P[i][0])}</button></div><div class="years">${[8, 9, 10, 11].map((y) => `<span class="${y <= d.f || (signed(i) && signed(i).t == d.t && y <= 8 + signed(i).y) ? "y" : ""}">T${y}</span>`).join("")}</div><div class="row"><label>Millones € al año <input type="number" step=".1" data-s="${i}" value="${d.s}"></label><label>Hasta la temporada <input type="number" min="8" max="11" data-f="${i}" value="${d.f}"></label></div><p>${esc(P[i][7])}</p><div class="risk">${risk(i)}</div><div class="m">${buyout(i) ? "Ficharlo antes de que acabe cuesta " + f(buyout(i)) : signed(i) ? "Contrato actual hasta T" + S.d[i].f + "; ya tiene acuerdo para la T9" : "Queda libre al terminar esta temporada"}</div>${deal ? `<p class="ok">✔ ${dealTxt(deal)}</p>` : ""}</section>
<section><h2>ECM estimado: ${n >= 8.5 ? "Caso A, excelente" : n >= 5.5 ? "Caso B, regular" : "Caso C, malo"}</h2><p class="m">${n >= 8.5 ? "Renovación con aumento y ofertas de cualquier equipo." : n >= 5.5 ? "Renovación sin aumento o con recorte." : "Su equipo puede rescindirlo; pocas ofertas."}</p>${[
    ["Eficiencia en carrera", 40],
    ["Rendimiento frente al coche", 30],
    ["Impacto económico", 20],
    ["Hitos de la temporada", 10],
  ]
    .map(
      ([name, w], k) =>
        `<div class="m">${name} (${w}%): ${x[k].toFixed(1)}</div><div class="bar"><i style="width:${x[k] * 10}%"></i></div>`,
    )
    .join("")}<div class="ok">${carTxt(i)}</div></section>
<section><h2>Carrera a carrera</h2><div class="tiles">${d.r.map((r, k) => `<div class="tile ${!r ? "out" : r < 4 ? "pod" : ""}">${bnd(GP[k].split(" ")[0])}<div>${GP[k].slice(GP[k].indexOf(" ") + 1)}</div>R${k + 1}<b>${r ? "P" + r : S.rs?.[k + 1]?.[i] || "OUT"}</b>${d.g && d.g[k] > 0 ? `<small class="m" style="display:block;margin-top:2px">salió P${d.g[k]}${r ? ` (${d.g[k] - r > 0 ? "+" : ""}${d.g[k] - r})` : ""}</small>` : ""}</div>`).join("")}</div><p class="m">Genera ${f(inc(i))} de premio por carrera y su sueldo es ${f(d.s)} (la auditoría lo descuenta en cada carrera).</p></section>
<section><h2>Quién lo quiere</h2>${fans.map((k) => `<div class="line"><span>${TM[k][0]} · ${TPN[k]}</span><button data-invite="${k}">Ir a su sala</button></div>`).join("") || '<p class="m">Ningún otro equipo lo tiene en la mira.</p>'}<div class="row"><button data-invite="${t}">Ir a la sala de su equipo</button></div>${offers.map((l) => `<div class="line m">${esc(l)}</div>`).join("")}</section></div>`;
}

function draw() {
  applyGP();
  todo();
  $("#nav").innerHTML =
    ["Equipos", "Pilotos", "Mercado", "Temporada", "Line-up"]
      .map((n) => `<button data-tab="${n}" class="${n == tab ? "on" : ""}">${n}</button>`)
      .join("") +
    `<button id="undo" ${hist.length && !busy ? "" : "disabled"}>Deshacer</button><button data-page="rum">📰 Ver rumores</button>`;
  const open = S.ronda >= 4;
  let h = "";
  if (tab == "Equipos")
    h =
      team == null
        ? `<p class="m">Toca un equipo para ver su plantilla y entrar a su sala.</p><div class="grid">` +
          TM.map(
            (tm, t) =>
              `<button class="card" data-team="${t}" style="--c:${tm[2]}"><div class="top">${img(t)}<div><h2>${tm[0]}</h2><div class="m">${TPN[t]}<br>Enfoque ${foco(t)}<br><span class="${slots(t).length ? "risk" : "ok"}">${slots(t).length ? "Busca fichaje" : "No busca fichajes"}</span></div></div></div>${mates(
                t,
              )
                .map(
                  (i) =>
                    `<div class="line"><span>${P[i][0]}${risk(i) ? ' <span class="risk">⚠</span>' : ""}</span><span class="m">${f(S.d[i].s)} al año, hasta T${S.d[i].f}${dealTag(i)}</span></div>`,
                )
                .join("")}</button>`,
          ).join("") +
          `</div>`
        : teamView(team);
  if (tab == "Pilotos") h = pilotView();
  if (tab == "Line-up") h = lineupView();
  if (tab == "Mercado")
    h = `<section><h2>Mercado T9</h2><p class="m">${open ? "Negociaciones abiertas." : "Las firmas se habilitan desde la R4. Carga el resultado de la R4 en Resultados."} Los jefes bot ofrecen a pilotos que acaban contrato en T8, según su tope y enfoque, con sorteo entre sus 3 favoritos.</p><div class="row"><button class="red" id="all" ${open ? "" : "disabled"}>Que decidan todos</button><select id="one">${tOpt(0)}</select><button id="go" ${open ? "" : "disabled"}>Que decida este</button></div><p class="m">Terminan contrato: ${
      S.d
        .map((d, i) => (d.f <= 8 && !signed(i) ? P[i][0] : ""))
        .filter(Boolean)
        .join(", ") || "nadie"
    }</p>${S.deals.map((x) => `<div class="d ok">${P[x.p][0]} → ${TM[x.t][0]}: ${f(x.s)}, ${x.y} año(s)</div>`).join("")}</section>${marketTools()}${window.gradHtml ? window.gradHtml() : ""}${histBox()}<section><h2>Actas</h2>${S.log.map((l) => `<div class="d">${esc(l)}</div>`).join("") || '<p class="m">Aún no hay ofertas.</p>'}</section>`;
  if (tab == "Temporada") {
    const n = S.ronda,
      done = n >= 24;
    h =
      `<div class="cal">${GP.map((g, i) => `<div class="gp ${i < n ? "done" : i == n ? "next" : ""}"><b>${bnd(g.split(" ")[0])}</b>R${i + 1}<br>${g.slice(g.indexOf(" ") + 1)}</div>`).join("")}</div>` +
      (S.pend
        ? `<section><h2>Ronda ${n} guardada</h2><p>El paddock tiene cosas que decidir antes de ${done ? "cerrar el año" : GP[n]}.</p><button class="red" id="week">Pasar a la semana siguiente</button></section>`
        : done
          ? `<section><h2>Temporada terminada</h2></section>`
          : resSection(n)) +
      editBox() +
      (S.news
        ? `<section style="margin-top:14px;border-top:5px solid var(--red)"><div class="news">${esc(S.news[0])}</div>${S.news
            .slice(1)
            .map((x) => `<div class="line"><span>${esc(x)}</span></div>`)
            .join("")}</section>`
        : "");
  }
  $("#v").innerHTML = `<div style="display:grid;gap:12px">${h}</div>`;
  const c = $("#chat");
  if (c) c.scrollTop = 1e6;
}

const MAXR = 4,
  DEALK = ["Renovación", "Oferta", "Propuesta de representante"];

const BYE =
  /(damos por (terminad|concluid|cerrad)|se (levanta|cierra) la (sesi[oó]n|reuni[oó]n)|reuni[oó]n (terminada|concluida|cerrada)|nos vemos (en|la|el)|hasta (luego|pronto|la pr[oó]xima)|adi[oó]s)/i;

/* ===== Modo clásico: reuniones, prensa y mensajes por reglas y plantillas ===== */
const PERS = ["ahorrador", "leal", "impaciente", "agresivo"],
  PF = { ahorrador: [0.92, 0.8], leal: [1.12, 0.92], impaciente: [1.02, 0.9], agresivo: [1.18, 0.86] };

const persona = (t) => PERS[[...TM[t][0]].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 4];

const IAERR = ["rate_limited", "network", "invalid_json", "not_granted"],
  r1 = (n) => Math.round(n * 10) / 10,
  uno = (a) => a[Math.floor(rnd() * a.length)];

const useIA = (c) => false;
/* las reuniones ya no usan IA: las lleva MEET */
/* Un reintento; si vuelve a fallar con un error previsto, devuelve null (sigue en clásico) */
async function conIA(fn) {
  for (let n = 0; n < 2; n++) {
    try {
      return await fn();
    } catch (e) {
      if (!IAERR.includes(e && e.code)) throw e;
    }
  }
  return null;
}

/* Reuniones: el motor vive en js/reuniones.js (+ textos en js/dialogos.js). Aquí solo se conecta. */
const ronda = (t, i, c, rn, d) => MEET.ronda(t, i, c, rn, d),
  cierre = (t, i, c) => MEET.cierre(t, i, c);
