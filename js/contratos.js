function blankScan() {
  return { order: [], st: {}, pole: -1, fl: -1, msg: "", touched: 0, ack: 0, reading: 0 };
}

const SHELL = ["header", "#menu", "main", "#wrap"].map((q) => document.querySelector(q).outerHTML).join(""),
  HEADX = ["meta[name=viewport]", "title", 'meta[name="claude:search"]']
    .map((q) => document.querySelector(q).outerHTML)
    .join("");

const TPN = [
  "Jax Sterling",
  "Elena Vance",
  "Maximillian Sterling",
  "Carlos Manotti",
  "Matteo Sartori",
  "Arthur Penhaligon",
  "Klaus Von Heiner",
  "Alaric Thorne",
  "Benoît Moreau",
  "Silas Thorne",
  "Marcus Vance",
  "Arthur Pendleton",
];

const TM = [
  ["Red Bull", 323.84, "#3671c6"],
  ["Audi", 132.85, "#f50537"],
  ["Aston Martin", 150.12, "#229971"],
  ["Cadillac", 187.91, "#e8ecf3"],
  ["Ferrari", 194.93, "#e8002d"],
  ["Williams", 133.93, "#64c4ff"],
  ["Mercedes", 75.7, "#27f4d2"],
  ["McLaren", 92.7, "#ff8000"],
  ["Alpine", 127.87, "#0093cc"],
  ["Ultra FU", 76.34, "#66ff22"],
  ["Haas", 42.37, "#b6babd"],
  ["APX GP", 36.2, "#a0561a"],
];

/* nombre, equipo, salario, fin, resultados (0=OUT), puntos, agente, cláusulas, riesgo: p=puesto máximo del equipo, e=ECM mínimo */
const P = [
  [
    "Henning Floene",
    0,
    10.5,
    10,
    "1,1,2",
    69,
    "Lars Floene",
    "Prioridad P1. Salida libre si Red Bull no queda P1 o P2.",
    { p: 2 },
  ],
  [
    "Nico Hernandez",
    0,
    5.5,
    9,
    "2,2,1",
    64,
    "Carlos Manotti",
    "-10% si >3 DNF propios. +3 M€ si es campeón.",
  ],
  [
    "Isaac Cota",
    1,
    7,
    9,
    "0,3,4",
    28,
    "Carlos Manotti",
    "Cobro reducido por desarrollo. Salida libre si Audi no es Top 2.",
    { p: 2 },
  ],
  [
    "Dani Martí",
    1,
    4,
    9,
    "0,7,0",
    6,
    "Javi Martí",
    "Multa 0,3 M€ por GP con >3 pts de sanción. Blindaje 35%.",
  ],
  ["Enej Loznar", 2, 6.5, 10, "0,0,21", 0, "Marko Horvat", "Imagen exclusiva Cronos. +2 M€ por victoria."],
  [
    "Angel Felix",
    2,
    4.8,
    10,
    "11,16,12",
    0,
    "Diego Felix",
    "Liderazgo aero. Salida libre si Aston cae bajo P4.",
    { p: 4 },
  ],
  [
    "Emanuele Barreca",
    3,
    3.8,
    10,
    "0,13,6",
    8,
    "Giuseppe Barreca",
    "Q3 en 8 GPs. +1,5 M€ si puntúa en >10 carreras.",
  ],
  [
    "Jack Thompson",
    3,
    2.5,
    9,
    "14,0,8",
    4,
    "Hank Thompson",
    "Renovar exige ECM ≥7,5. +0,5 M€ por Top 5 en EE. UU.",
    { e: 7.5 },
  ],
  ["Jaroslaw Kubica", 4, 3.5, 9, "3,14,9", 17, "Tomasz Kubica", "Mentoría de chasis. +1,5 M€ por podio."],
  [
    "Alonso Gutiérrez",
    4,
    2.2,
    10,
    "0,5,3",
    25,
    "Carlos Manotti",
    "Rescisión sin pago si se confirma fraude (Apex Global). Paridad con Kubica.",
  ],
  [
    "Oleksy Korsia",
    5,
    8.5,
    10,
    "10,8,14",
    5,
    "Viktor Korsia",
    "Rotura 100% + 15%. Salida si Williams cae >4 puestos.",
    { p: 9 },
  ],
  [
    "Liam Lawson",
    5,
    5.5,
    10,
    "7,0,16",
    6,
    "Bruce Lawson",
    "Sin revisión a la baja. Puede pedir aumento con 3 podios.",
  ],
  [
    "Gorten Teskant",
    6,
    3.8,
    9,
    "0,15,18",
    0,
    "Marek Teskant",
    "Caso C: despido al 35%. +0,5 M€ por vuelta rápida.",
    { e: 5.5 },
  ],
  [
    "Nico Peraltti",
    6,
    2,
    8,
    "5,11,17",
    10,
    "Carlos Manotti",
    "ECM ≥8 en R10 o despido. Si cumple: T9-T10 a 3,5 M€.",
    { e: 8 },
  ],
  [
    "Perceval André",
    7,
    7,
    9,
    "0,0,11",
    0,
    "Jean-Luc Vasseur",
    "Debe liderar los puntos del equipo. +2 M€ por victoria.",
  ],
  [
    "Alessandro Conti",
    7,
    5.5,
    9,
    "15,0,7",
    6,
    "Matteo Conti",
    "Tope salarial. Salida libre si McLaren cae bajo P6.",
    { p: 6 },
  ],
  [
    "Mikael Kaisanlahti",
    8,
    3.5,
    9,
    "13,0,19",
    0,
    "Jari Kaisanlahti",
    "Co-financiado por Apex Sim. Salida si Alpine cae a P10.",
    { p: 9 },
  ],
  [
    "Marco Agnese",
    8,
    2.5,
    8,
    "9,0,13",
    2,
    "Sin agente",
    "-15% si >2 DNF propios. Mercado abierto desde R12.",
  ],
  [
    "Louis Rodrigo",
    9,
    2.2,
    8,
    "0,10,20",
    1,
    "Arthur Pendleton",
    "Contrato de transición. Libre en T9, sin tanteo.",
  ],
  ["Danillo Mori", 9, 2, 8, "0,12,15", 0, "Enzo Mori", "Retención 0,5 M€ por DNF; bono con 0 DNF propios."],
  [
    "Miika Kaisanlahti",
    10,
    1.5,
    9,
    "12,17,10",
    1,
    "Jari Kaisanlahti",
    "Sueldo cubierto por Phoenix. Paridad con Mikael.",
  ],
  ["Mattias Barth", 10, 1.2, 8, "8,9,0", 6, "Sin registro", "Renovar exige ECM ≥7.", { e: 7 }],
  ["Ramon Chad", 11, 4.5, 9, "4,6,0", 20, "Sir Arthur Chad", "Líder técnico. Prioridad en piezas."],
  ["Joshua Pearce", 11, 1, 8, "6,4,5", 30, "Sin registro", "Con ECM ≥7 renueva T9-T10 a 2 M€.", { e: 7 }],
];

const PAY = [35, 30, 25, 22, 20, 18, 16, 14, 12, 10, 8.5, 8, 7.5, 7, 6.5, 6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2],
  PTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

const CAR = [58, 8, 23, 23, 20, 15, 30, 10, 10, 15, 15, 25];

const GP =
  "🇦🇿 Azerbaiyán,🇺🇸 Miami,🇫🇷 Le Mans,🇸🇬 Singapur,🇩🇪 Hockenheim,🇮🇹 Emilia-Romaña,🇦🇹 Austria,🇨🇳 China,🇬🇧 Gran Bretaña,🇧🇭 Baréin,🇳🇨 Nueva Caledonia,🇭🇺 Hungría,🇨🇦 Canadá,🇲🇾 Malasia,🇲🇽 Tijuana,🇯🇵 Japón,🇺🇸 EE. UU.,🇺🇸 Daytona,🇮🇹 Italia,🇧🇪 Bélgica,🇲🇽 México,🇲🇽 Valle de Guadalupe,🇧🇷 Brasil,🇦🇪 Abu Dabi".split(
    ",",
  );

const expected = (t) => 2 * CAR.filter((c) => c > CAR[t]).length + 1.5,
  over = (i) => expected(S.d[i].t) - avg(i);

const nota = (i) => {
  const n = ecm(i);
  return `<div class="m">Rendimiento ${n.toFixed(1)} de 10: ${n >= 8.5 ? "excelente" : n >= 5.5 ? "regular" : "malo"}</div><div class="bar"><i style="width:${n * 10}%;background:${n >= 8.5 ? "var(--ok)" : n >= 5.5 ? "var(--warn)" : "var(--red)"}"></i></div>`;
};

const carTxt = (i) => {
  const o = Math.round(over(i));
  return o > 0
    ? `Rinde ${o} puestos por encima de su coche`
    : o < 0
      ? `Rinde ${-o} puestos por debajo de su coche`
      : "Rinde lo que da su coche";
};

const open_ = (i) => S.d[i].f <= 8 && !signed(i),
  merit = (i) => over(i) + ecm(i);

const others = (t) =>
  S.d
    .map((d, i) => i)
    .filter((i) => S.d[i].t != t && !signed(i))
    .sort((a, b) => merit(b) - merit(a));

const budget = (t, out) =>
  FOC[foco(t)] -
  mates(t)
    .filter((k) => k != out)
    .reduce((a, k) => a + S.d[k].s, 0);

const better = (t, out, min) =>
  others(t).filter(
    (c) => ecm(c) >= min && value(c) <= Math.max(budget(t, out), 1) && CAR[S.d[c].t] - CAR[t] <= 25,
  );

const renew = (t, i) =>
  S.d[i].t == t &&
  open_(i) &&
  (ecm(i) >= 6.5 || ((ecm(i) >= 5.5 || over(i) >= 3) && !better(t, i, ecm(i) + 1.5).some(open_)));

function status(t, i) {
  const n = ecm(i),
    gone = signed(i) && signed(i).t != t;
  if (gone) return { k: "buscar", min: 5, why: "se va a otro equipo" };
  if (open_(i))
    return renew(t, i)
      ? { k: "renovar", why: "quiero renovarlo" }
      : { k: "buscar", min: Math.max(5, n + 0.5), why: "termina contrato y no lo renovaré" };
  if (n >= 7) return { k: "intocable", why: "rinde muy bien, no busco otro" };
  if (over(i) >= 2) return { k: "seguro", why: "saca más de lo que da el coche; el problema no es él" };
  if (n < 5.5) return { k: "buscar", min: n + 1.5, why: "rinde poco para este coche" };
  return better(t, i, n + 2.5).length
    ? { k: "duda", min: n + 2.5, why: "hay alguien claramente mejor a mi alcance" }
    : { k: "seguro", why: "cumple y no veo una mejora clara a su precio" };
}

const slots = (t) =>
  mates(t)
    .filter((i) => (window.resc ? window.resc(i) : 1))
    .filter((i) => !S.deals.some((x) => x.out == i || (x.p == i && x.t == t)))
    .filter((i) => ["buscar", "duda"].includes(status(t, i).k))
    .sort((a, b) => ecm(a) - ecm(b));

const fits = (t, c) => slots(t).some((o) => better(t, o, status(t, o).min).includes(c));

const targets = (t) =>
    others(t)
      .filter((c) => open_(c) && fits(t, c))
      .slice(0, 3),
  watch = (t) =>
    others(t)
      .filter((c) => S.d[c].f > 8 && fits(t, c))
      .slice(0, 3),
  radar = (t) => [...targets(t), ...watch(t)];

const pending = (t) => mates(t).filter((i) => renew(t, i));

const can = (t, i) =>
  open_(i) &&
  (renew(t, i) ||
    targets(t).includes(i) ||
    (S.inv || []).some((x) => x.t == t && x.p == i && x.r == S.ronda));

function register(p, t, s, y) {
  const d = { p, t, s, y, r: S.ronda };
  if (S.d[p].t != t) {
    const out = slots(t)[0];
    if (out != null) {
      d.out = out;
      const o = S.d[out];
      if (o.f > 8) {
        S.log.unshift(`${TM[t][0]} rescinde a ${P[out][0]} pagando el 35% (${f(o.s * (o.f - 8) * 0.35)}).`);
        o.f = 8;
      }
    }
  }
  S.deals.push(d);
}

const FOC = { estrella: 22, prioridad: 17, equilibrado: 12, ahorro: 7 };

const fresh = () => ({
  ronda: 3,
  foco: {},
  chat: {},
  d: P.map((p) => ({ t: p[1], s: p[2], f: p[3], r: p[4].split(",").map(Number), pts: p[5] })),
  deals: [],
  log: [],
});

/* Temporada nueva: por dentro la actual sigue siendo "T8"; S.sn desplaza solo los rótulos */
function applyNP() {
  Object.entries(S.np || {}).forEach(([i, x]) => {
    P[i] = [x.n, S.d[i].t, x.s, 8, "", 0, "Sin agente", "", {}];
    FL[i] = x.fl;
  });
  (S.age || []).forEach((a, i) => (AGE[i] = a));
}

const seen = new WeakMap();

function relabel(root) {
  if (!S.sn) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (seen.get(n) === n.data || !/\bT\d+/.test(n.data)) continue;
    const el = n.parentElement;
    if (!el || el.closest("script,style,[data-nt]") || /Mega|Super/.test(n.data)) continue;
    const v = n.data.replace(/\bT(\d+)/g, (m, x) => (+x >= 8 ? "T" + (+x + S.sn) : m));
    seen.set(n, v);
    n.data = v;
  }
}

new MutationObserver(() => relabel(document.body)).observe(document.documentElement, {
  childList: true,
  subtree: true,
  characterData: true,
});

let S = fresh(),
  hist = [],
  tab = "Equipos",
  team = null,
  view = "Plantilla",
  who = {},
  draft = {},
  db = null,
  sample = null,
  canSave = true,
  busy = false,
  driver = null,
  sortBy = "ecm",
  scan = blankScan();

const $ = (s) => document.querySelector(s),
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"),
  f = (n) => (+n).toFixed(1) + " M€",
  cl = (n) => Math.max(0, Math.min(10, n));

const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;

const avg = (i) => {
  const r = S.d[i].r;
  return r.reduce((a, x) => a + (x || 24), 0) / r.length;
};

const inc = (i) => S.d[i].r.reduce((a, x) => a + (x ? PAY[x - 1] : 2), 0) / S.d[i].r.length;

const best = (i) => Math.min(...S.d[i].r.map((x) => x || 99)),
  standing = (i) => 1 + S.d.filter((d) => d.pts > S.d[i].pts).length;
