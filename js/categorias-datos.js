const SP = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1],
  MP = [22, 18, 15, 12, 10, 8, 6, 4, 2, 1];

const CT = {
  super: {
    n: "Fórmula Super",
    t: "T2",
    lic: 30,
    licN: "Licencia de Promoción → Mega",
    pts: SP,
    q: [1],
    gp: [cat_FL.sc + " Escocia", "🇬🇧 Gran Bretaña", "🇸🇬 Singapur", "🇲🇽 Tijuana", "🇦🇪 Abu Dabi"],
    teams: [
      [
        "Apex Karting & Dev",
        "#ff6a00",
        "ak",
        "Independiente",
        [
          ["Matteo Rossi Jr.", "🇮🇹"],
          ["Carlos Benitez", "🇪🇸"],
        ],
      ],
      [
        "Dandelion Youth Racing",
        "#ffd000",
        "dy",
        "Independiente",
        [
          ["Chen Wei", "🇨🇳"],
          ["Hiroto Takahashi", "🇯🇵"],
        ],
      ],
      [
        "Ironclad Motorsport",
        "#6b7785",
        "ic",
        "Independiente",
        [
          ["Karl Kallas", "🇪🇪"],
          ["Erik Holm", "🇸🇪"],
        ],
      ],
      [
        "Mercedes Junior Team",
        "#00d2be",
        "mj",
        "Mercedes-AMG",
        [
          ["Oliver Thorne", "🇬🇧"],
          ["Maximilian Schmidt", "🇩🇪"],
        ],
      ],
      [
        "Nova Star Racing",
        "#8a3ffc",
        "ns",
        "Independiente",
        [
          ["Mason Clark", "🇺🇸"],
          ["Callum Wright", "🇬🇧"],
        ],
      ],
      [
        "Pinnacle Junior Team",
        "#e00000",
        "pj",
        "Independiente",
        [
          ["Piotr Kowalski", "🇵🇱"],
          ["Noah Steiner", "🇨🇭"],
        ],
      ],
      [
        "Red Bull Junior Team",
        "#2a4bd0",
        "rb",
        "Red Bull Racing",
        [
          ["Liam Vance", "🇦🇺"],
          ["Maximilian Weber", "🇦🇹"],
        ],
      ],
      [
        "Titan Motosport",
        "#c9a227",
        "ti",
        "Independiente",
        [
          ["Daan Van Der Meer", "🇳🇱"],
          ["Jonas Lindqvist", "🇳🇴"],
        ],
      ],
      [
        "Velocity Speed Academy",
        "#2ee000",
        "vs",
        "Independiente",
        [
          ["Gabriel Silva", "🇧🇷"],
          ["Diego Fernandez", "🇲🇽"],
        ],
      ],
      [
        "Vortex Racing Academy",
        "#1a6bff",
        "vx",
        "Independiente",
        [
          ["Marc Vance", "🇨🇦"],
          ["Loris Moreau", "🇧🇪"],
        ],
      ],
    ],
  },
  mega: {
    n: "Fórmula Mega",
    t: "T6",
    lic: 40,
    licN: "Súper Licencia → Ultra",
    pts: MP,
    q: [3, 2, 1],
    gp: [
      "🇦🇿 Azerbaiyán",
      "🇮🇹 Italia",
      "🇬🇧 Gran Bretaña",
      "🇲🇽 Tijuana",
      "🇦🇹 Austria",
      "🇸🇬 Singapur",
      "🇨🇦 Canadá",
      "🇦🇪 Abu Dabi",
    ],
    teams: [
      [
        "APX GP Junior",
        "#a8651e",
        "ap",
        "APX GP",
        [
          ["Hiroshi Tanaka", "🇯🇵"],
          ["Oliver Vance", "🇬🇧"],
        ],
      ],
      [
        "B-MAX Racing Team",
        "#e00000",
        "bm",
        "Independiente",
        [
          ["Felipe Andrade", "🇧🇷"],
          ["Mateo Rossi", "🇲🇽"],
        ],
      ],
      [
        "CryptoTower Racing Team",
        "#c01818",
        "cr",
        "Independiente",
        [
          ["Nicklas Storm", "🇸🇪"],
          ["Dale Lacaster", "🇮🇹"],
        ],
      ],
      [
        "HELM Motosports",
        "#1a1aff",
        "he",
        "Independiente",
        [
          ["Leo Dubois", "🇫🇷"],
          ["Viktor Nilsson", "🇸🇪"],
        ],
      ],
      [
        "Honda Formula Dream Project",
        "#e8ecf3",
        "ho",
        "Red Bull Racing (convenio)",
        [
          ["Przemyslaw Pieniazek", "🇵🇱"],
          ["Kenta Sato", "🇯🇵"],
        ],
      ],
      [
        "Kick Alfa Romeo Dream Team",
        "#d01010",
        "ka",
        "Independiente",
        [
          ["Matthieu Dolce", "🇫🇷"],
          ["Eduardo Beltran", "🇲🇽"],
        ],
      ],
      [
        "RN-Sports",
        "#6b7280",
        "rn",
        "Independiente",
        [
          ["Abdullah Al-Mutawaa", "🇦🇪"],
          ["Lars Bergkvist", "🇸🇪"],
        ],
      ],
      [
        "Sauber Mercedes Petronas Team",
        "#00e5d0",
        "sm",
        "Mercedes-AMG (afiliado)",
        [
          ["Gordon Lest", "🇩🇪"],
          ["Mateo Fernández", "🇲🇽"],
        ],
      ],
      [
        "TOM'S",
        "#b01818",
        "to",
        "Independiente",
        [
          ["Eirik Solberg", "🇳🇴"],
          ["Kenji Sato Jr.", "🇯🇵"],
        ],
      ],
      [
        "Nova Williams Junior",
        "#0a8cff",
        "wi",
        "Williams Racing",
        [
          ["Ethan Bennett", "🇬🇧"],
          ["Callum Vance", "🇨🇦"],
        ],
      ],
    ],
  },
};

let cat_K = "super",
  cat_tab = "camp",
  rd = 0,
  msg = "";
const $c = () => document.querySelector("#cat");

const E = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

const R = (k) => {
  S.cat = S.cat || {};
  return (S.cat[k] = S.cat[k] || { r: [] }).r;
};

const CS = (k) => (S.cat && S.cat[k]) || {},
  gpn = (k, i) => ((CS(k).gp || {})[i] || {}).n || CT[k].gp[i],
  gpd = (k, i) => ((CS(k).gp || {})[i] || {}).d || "",
  pfl = (k, n, d) => (CS(k).fl || {})[n] || d;

const AGEX = [
    "Matthieu Dolce",
    "Przemyslaw Pieniazek",
    "Lars Bergkvist",
    "Abdullah Al-Mutawaa",
    "Nicklas Storm",
  ],
  hsh = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7),
  AGR = {
    "Kenta Sato": [22, 25],
    "Leo Dubois": [22, 25],
    "Dale Lacaster": [26, 28],
    "Gordon Lest": [26, 28],
  },
  dage = (k, n) =>
    k == "super"
      ? 15 + (hsh(n) % 3)
      : AGR[n]
        ? AGR[n][0] + (hsh(n) % (AGR[n][1] - AGR[n][0] + 1))
        : AGEX.includes(n)
          ? 22 + (hsh(n) % 3)
          : 18 + (hsh(n) % 2),
  cat_page = (k, i, n) => (CS(k).ag || {})[i] || dage(k, n);

const drs = (k) =>
  CT[k].teams.flatMap((t, i) =>
    (CS(k).ro ? CS(k).ro[i] : t[4]).map((p, j) => ({
      i: i * 2 + j,
      n: p[0],
      f: pfl(k, i * 2 + j, p[1]),
      a: cat_page(k, i * 2 + j, p[0]),
      t: i,
    })),
  );

const nz = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function cat_who(k, s) {
  const q = nz(s),
    D = drs(k);
  let m = D.filter((d) => nz(d.n) == q);
  if (!m.length) m = D.filter((d) => q && (nz(d.n).includes(q) || q.includes(nz(d.n))));
  return m.length == 1 ? m[0].i : -1;
}

function table(k) {
  const C = CT[k],
    P = drs(k).map((d) => ({ ...d, pts: 0, w: 0, pd: 0 })),
    T = C.teams.map(() => 0);
  R(k).forEach((r) => {
    if (!r) return;
    const add = (i, x) => {
      P[i].pts += x;
      T[P[i].t] += x;
    };
    (r.o || []).forEach((i, pos) => {
      add(i, C.pts[pos] || 0);
      if (pos == 0) P[i].w++;
      if (pos < 3) P[i].pd++;
    });
    (r.q || []).forEach((i, pos) => add(i, C.q[pos] || 0));
    if (r.v != null && r.v >= 0) add(r.v, 1);
  });
  return {
    P: [...P].sort((a, b) => b.pts - a.pts || b.w - a.w || a.i - b.i),
    T: T.map((p, i) => ({ i, p })).sort((a, b) => b.p - a.p || a.i - b.i),
  };
}

const lg = (k, i, b) => `<img class="clg${b ? " big" : ""}" src="${LG[CT[k].teams[i][2]]}" alt="">`;
