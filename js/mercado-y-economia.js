/* Representantes: buscar uno (casi siempre nuevo) y que muevan a su piloto en las rondas clave */
const AGN = ["Carlo", "Mateo", "Sofía", "Ingrid", "Dmitri", "Laura", "Henrik", "Paula", "Yusuf", "Elena"],
  AGS = [
    "Vidal",
    "Brandt",
    "Okafor",
    "Moretti",
    "Lindqvist",
    "Duarte",
    "Kessler",
    "Arano",
    "Novak",
    "Pruitt",
  ];

const AG = (i) => S.ag?.[i]?.n || P[i][6],
  agSk = (i) => S.ag?.[i]?.sk || (/^Sin (registro|agente)$/.test(AG(i)) ? 0 : 2),
  hasAg = (i) => !/^Sin (registro|agente)$/.test(AG(i)) && AG(i) != TPN[S.d[i].t];

function findAgent(i) {
  S.ag = S.ag || {};
  const pool = [...new Set(P.map((q) => q[6]))].filter(
    (n) => !/^Sin (registro|agente)$/.test(n) && !TPN.includes(n),
  );
  if (pool.length && rnd() < 0.08) {
    const n = pool[Math.floor(rnd() * pool.length)];
    S.ag[i] = { n, sk: 2, tipo: "ya en activo", r: S.ronda };
    S.log.unshift(`${P[i][0]} consigue que ${n}, un representante ya en activo, lo lleve.`);
  } else {
    const n = AGN[Math.floor(rnd() * 10)] + " " + AGS[Math.floor(rnd() * 10)],
      sk = 1 + Math.floor(rnd() * 3);
    S.ag[i] = { n, sk, tipo: "nuevo", r: S.ronda };
    S.log.unshift(`${P[i][0]} contrata a un representante nuevo: ${n}.`);
  }
}

function shop() {
  const n = S.ronda;
  S.prop = [];
  if (n < 4 || !KEY.includes(n)) return;
  P.forEach((_, i) => {
    if (!hasAg(i) || !open_(i)) return;
    const sk = agSk(i);
    TM.map((_, t) => t)
      .filter((t) => t != S.d[i].t && targets(t).includes(i))
      .map((t) => ({ t, s: Math.round(value(i) * (1 + 0.04 * sk) * 10) / 10 }))
      .filter((x) => x.s <= Math.max(FOC[foco(x.t)], 1))
      .slice(0, sk >= 3 ? 2 : 1)
      .forEach((x) => {
        if (S.calls.length >= 4 || S.calls.some((c) => c.t == x.t || c.p == i)) return;
        S.calls.push({
          t: x.t,
          p: i,
          pr: 9,
          k: "Propuesta de representante",
          topic: `${AG(i)} ofrece a ${P[i][0]} a ${TM[x.t][0]} y pide una reunión`,
          deal: 1,
        });
        S.last[i] = n;
        S.chat[x.t] = [];
      });
  });
}

function acceptProp(k) {
  const x = (S.prop || [])[k];
  if (!x || signed(x.p)) return;
  register(x.p, x.t, x.s, x.y);
  S.prop = S.prop.filter((z) => z.p != x.p);
  S.log.unshift(`${P[x.p][0]} firma con ${TM[x.t][0]} por ${f(x.s)} gracias a ${x.a}.`);
}

/* El representante contacta equipos para su piloto: cada uno acepta o rechaza la reunión según asientos, presupuesto e interés.
   Las reuniones aceptadas quedan en la sala del equipo y le permiten firmarlo esa semana aunque no estuviera entre sus 3 objetivos. */
function agentShop(i) {
  const n = S.ronda,
    a = AG(i),
    sk = agSk(i),
    own = S.d[i].t;
  S.shop = S.shop || {};
  S.calls = S.calls || [];
  S.last = S.last || {};
  S.inv = (S.inv || []).filter((x) => x.r === n);
  if (!hasAg(i) || !open_(i) || (S.shop[i] && S.shop[i].r === n)) return;
  const price = Math.round(value(i) * (1 + 0.04 * sk) * 10) / 10,
    res = [],
    capm = sk >= 3 ? 3 : 2;
  let acc = 0;
  const cand = TM.map((_, t) => t)
    .filter((t) => t != own)
    .map((t) => ({ t, k: (targets(t).includes(i) ? 2 : fits(t, i) ? 1 : 0) + rnd() * 0.9 }))
    .sort((x, y) => y.k - x.k)
    .slice(0, 3 + 2 * sk)
    .map((x) => x.t);
  cand.forEach((t) => {
    const inRad = targets(t).includes(i),
      fit = fits(t, i),
      lim = Math.max(FOC[foco(t)], 1),
      e = ecm(i);
    let ok = 0,
      why,
      p = 0;
    if (callOf(t)) why = "ya tiene otra reunión esta semana";
    else if (seats(t) <= 0) why = "no tiene asiento libre: su alineación está cubierta";
    else if (price > lim)
      why = `su presupuesto por piloto (${f(lim)} M€) no llega a lo que pide (${f(price)} M€)`;
    else {
      p =
        (inRad ? 0.72 : fit ? 0.28 : 0.06) +
        (sk - 2) * 0.08 +
        Math.max(-0.12, Math.min(0.12, (e - 6) * 0.04));
      const fc = foco(t);
      if (fc == "ahorro" && price > 8) p -= 0.1;
      if (fc == "estrella" && e >= 7) p += 0.06;
      p = Math.max(0.03, Math.min(0.92, p));
      if (rnd() < p) {
        if (acc >= capm) why = "le interesa, pero no tiene hueco en su agenda esta semana";
        else {
          ok = 1;
          acc++;
          why = inRad
            ? "le interesa: lo tiene en su lista de objetivos"
            : fit
              ? "lo escucha: encaja con un asiento que quiere cubrir, aunque no era su prioridad"
              : "acepta una reunión exploratoria";
        }
      } else
        why = inRad
          ? "prefiere esperar a ver otras opciones"
          : fit
            ? "tiene otras prioridades para ese asiento"
            : "no tiene un asiento que encaje con su perfil";
    }
    res.push({ t, ok, why, p: Math.round(p * 100) });
    if (ok) {
      S.calls.push({
        t,
        p: i,
        pr: 9,
        k: "Propuesta de representante",
        topic: `${a} ofrece a ${P[i][0]} a ${TM[t][0]} y pide una reunión`,
        deal: 1,
      });
      S.chat[t] = [];
      S.inv.push({ t, p: i, r: n });
    }
  });
  S.shop[i] = { r: n, a, res };
  S.last[i] = n;
  S.log.unshift(
    `${a} mueve el nombre de ${P[i][0]}: ${acc} reunión(es) concertada(s) de ${res.length} equipos contactados.`,
  );
}

const agentBox = (i) => {
  const a = AG(i),
    none = /^Sin (registro|agente)$/.test(a),
    own = !none && !hasAg(i),
    n = S.ronda,
    sk = agSk(i),
    sh = S.shop && S.shop[i],
    done = !!sh && sh.r === n;
  const inv = new Set((sh ? sh.res : []).filter((x) => x.ok).map((x) => x.t)),
    pr = (S.calls || []).filter((c) => c.p == i && c.k == "Propuesta de representante" && !inv.has(c.t));
  const line = (x) => {
    const c = (S.calls || []).find((c) => c.t == x.t && c.p == i && c.k == "Propuesta de representante");
    return `<div class="line"><span>${x.ok ? "✅" : "❌"} <b>${esc(TM[x.t][0])}</b> ${x.ok ? "acepta una reunión" : "la rechaza"} · ${esc(x.why)} <span class="m">(interés ${x.p || 0}%)</span></span>${x.ok ? (c && !c.done ? `<button data-invite="${x.t}">Ir a la sala</button>` : `<span class="m">${c ? "reunión realizada" : "caducada"}</span>`) : ""}</div>`;
  };
  return `<section><h2>Representante</h2><p>${none ? "Sin representante: nadie mueve su nombre en el mercado." : `<b>${esc(a)}</b>${S.ag?.[i]?.tipo ? " · " + S.ag[i].tipo : ""} · influencia ${agSk(i)}/3`}</p>${none ? `<button data-findag="${i}">Buscar representante</button>` : ""}
${own ? `<div class="m">Su representante es el jefe de su propio equipo: no puede ofrecerlo a otros.</div>` : ""}
${!none && !own && !open_(i) ? `<div class="m">Con contrato vigente, su agente no negocia.</div>` : ""}
${!none && !own && open_(i) ? (done ? `<div class="m">${esc(a)} ya movió su nombre en la R${n}. Podrá intentarlo de nuevo tras la próxima carrera.</div>` : `<button class="red" data-shop="${i}">📣 Que ${esc(a)} le busque equipo</button><div class="m">Contacta a ${3 + 2 * sk} equipos. Cada uno acepta o rechaza la reunión según sus asientos libres, su presupuesto y el interés que tenga en él. Las reuniones aceptadas aparecen en la sala del equipo y caducan al pasar de semana.${n < 4 ? " Las firmas abren en la R4: antes solo habrá acuerdo verbal." : ""}</div>`) : ""}
${sh && sh.res.length ? `<div class="m" style="margin-top:10px">Último intento de ${esc(sh.a || a)} (R${sh.r}):</div>${sh.res.map(line).join("")}` : ""}
${pr.map((c) => `<div class="line"><span>${esc(a)} negocia con ${TM[c.t][0]}: reunión pendiente</span><button data-invite="${c.t}">Ir a la sala</button></div>`).join("")}</section>`;
};

/* 1) Contabilidad: premio por posición + bono pole/VR (1 M€ c/u) + fee sponsor − OpEx 5 − nómina. DNF: premio 2 − cargo 2 = 0 (según la auditoría de Le Mans) */
const FEE = [4.5, 5.4, 3.25, 3.48, 4.2, 3.22, 4.6, 6.75, 1.2, 1.44, 1.5, 2];

function flows(r) {
  const pf = (S.pf || {})[r] || [-1, -1];
  return TM.map(
    (_, t) =>
      FEE[t] -
      5 -
      payroll(t) +
      mates(t).reduce((a, i) => {
        const x = S.d[i].r[r - 1];
        return a + (x ? PAY[x - 1] : 0) + (i == pf[0]) + (i == pf[1]);
      }, 0),
  );
}

let APPL = null,
  baseKey = null,
  expKey = null;

/* Libro contable → Motores. Cada liquidación se aplica UNA sola vez: ap:0 = pendiente, ap:1 = ya sumada al capital del simulador
   (las anteriores sin marca se consideran aplicadas). Se reintenta hasta que el simulador esté listo. */
let syncing = false;

function simApply(D) {
  const fr = document.getElementById("sim_");
  if (!fr || !fr.contentWindow) return false;
  try {
    if (!fr.contentWindow.eval("typeof S!=='undefined'&&Array.isArray(S.teams)")) return false;
    fr.contentWindow.eval(
      `(D=>{S.teams.forEach(x=>{const t=${JSON.stringify(KEYS)}.findIndex(k=>x.name.includes(k));if(t>=0&&D[t])x.cash=+(x.cash+D[t]).toFixed(2)});render()})(${JSON.stringify(D)})`,
    );
    simChanged(fr.contentWindow.eval("JSON.stringify(S)"));
    return true;
  } catch (e) {
    return false;
  }
}

function syncBook() {
  if (syncing) return;
  const pend = (S.book || []).filter((b) => b.ap === 0);
  if (!pend.length) return;
  const D = TM.map((_, t) => +pend.reduce((a, b) => a + b.f[t], 0).toFixed(2));
  syncing = true;
  try {
    if (simApply(D)) {
      pend.forEach((b) => (b.ap = 1));
      save();
    }
  } finally {
    syncing = false;
  }
}

/* Auditoría importada desde Motores (.docx): fija el flujo oficial de esa ronda como ya aplicado */
function auditCtx(r) {
  return {
    keys: KEYS,
    ronda: S.ronda,
    applied: TM.map(
      (_, t) =>
        +(S.book || [])
          .filter((b) => b.r === r && b.ap !== 0)
          .reduce((a, b) => a + b.f[t], 0)
          .toFixed(2),
    ),
  };
}

function auditIn(info) {
  const r = info.ronda > 0 ? info.ronda : S.ronda,
    fl = TM.map(() => 0),
    rows = {};
  (info.rows || []).forEach((x) => {
    const t = tid(x.n);
    if (t >= 0) {
      fl[t] = +(+x.fl).toFixed(2);
      rows[t] = { fl: fl[t], fin: +x.fin };
    }
  });
  S.book = S.book || [];
  const ent = { r, f: fl, ap: 1, aud: info.v || 1 },
    k = S.book.findIndex((b) => b.r === r);
  if (k >= 0) S.book[k] = ent;
  else S.book.push(ent);
  S.book.sort((a, b) => a.r - b.r);
  if (S.lib) delete S.lib[r];
  S.audit = { v: info.v || "", r, gp: info.gp || "", rows, at: Date.now() };
  S.log.unshift(
    `Auditoría ${info.v || ""} (R${r}) aplicada: capital de las escuderías actualizado desde el libro contable.`,
  );
  save();
  draw();
}
