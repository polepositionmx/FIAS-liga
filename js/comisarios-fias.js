let fz = { f: null, t: null, d: null, q: "" },
  fzOn = 0;

/* ===== Libros contables por carrera ===== */
const libCalc = (r) => {
  const pf = (S.pf || {})[r] || [-1, -1],
    rec = (S.book || []).filter((b) => b.r === r);
  return TM.map((_, t) => {
    const pil = mates(t).map((i) => {
        const x = S.d[i].r[r - 1];
        return {
          n: P[i][0],
          s: S.d[i].s,
          pos: x,
          premio: x ? PAY[x - 1] : 2,
          cargo: x ? 0 : 2,
          bono: (i == pf[0]) + (i == pf[1]),
        };
      }),
      calc = pil.reduce((a, p) => a + p.premio - p.cargo + p.bono - p.s, FEE[t] - 5),
      total = rec.length ? rec.reduce((a, b) => a + b.f[t], 0) : r == 3 ? AUD[t][1] : calc;
    return { fee: FEE[t], pil, ajuste: +(total - calc).toFixed(2), total: +total.toFixed(2) };
  });
};

const libSave = (r) => {
  S.lib = S.lib || {};
  S.lib[r] = libCalc(r);
};

function libSaldo(r, t) {
  const A = S.audit && S.audit.rows && S.audit.rows[t],
    a = A && Number.isFinite(A.fin) ? S.audit.r : 3;
  let v = a == 3 && !(A && S.audit.r == 3) ? AUD[t][0] : A.fin;
  for (let k = a + 1; k <= r; k++) v += S.lib[k][t].total;
  for (let k = r + 1; k <= a; k++) v -= S.lib[k][t].total;
  return +v.toFixed(2);
}

function libHtml(r) {
  for (let k = 1; k <= Math.max(3, S.ronda, r); k++) if (!S.lib[k] && k <= S.ronda) libSave(k);
  return S.lib[r]
    .map((e, t) => {
      const fin = libSaldo(r, t),
        otros = r == S.ronda ? +(TM[t][1] - fin).toFixed(2) : 0,
        fila = (c, i, g) => `<tr><th>${c}</th><td>${i}</td><td>${g}</td></tr>`;
      return fzSheet(
        `FIAS/T8/LC-R${r}-${String(t + 1).padStart(2, "0")}`,
        `Libro contable · ${TM[t][0]}`,
        fzBadge("ul", t),
        `<h2>R${r} · GP ${bnd(GP[r - 1])}</h2><table class="fzk fzt2"><tr><th>Concepto</th><th>Ingreso (M€)</th><th>Gasto (M€)</th></tr>${fila("Total antes del GP", f(+(fin - e.total).toFixed(2)), "")}${fila("Patrocinio", f(e.fee), "")}${fila("Cuota FIAS (OpEx)", "", f(5))}${e.pil.map((p) => fila(`${esc(p.n)} · ${p.pos ? "P" + p.pos : "DNF"}`, f(p.premio), p.cargo ? f(p.cargo) + " (DNF)" : "") + (p.bono ? fila("Bono pole / vuelta rápida", f(p.bono), "") : "") + fila(`Salario de ${esc(p.n)}`, "", f(p.s))).join("")}${e.ajuste ? fila("Ajuste registrado", f(e.ajuste), "") : ""}${fila("Resultado del GP", f(e.total), "")}${fila("TOTAL DE LA ESCUDERÍA DESPUÉS DEL GP", `<b>${f(fin)}</b>`, "")}${otros ? fila("Otros movimientos posteriores (desarrollo, motor)", f(otros), "") + fila("Capital actual", `<b>${f(TM[t][1])}</b>`, "") : ""}</table>`,
      )
        .replace(`tras la R${S.ronda}`, `GP de la R${r}`)
        .replace("Piloto / Agente", "Tesorería");
    })
    .join("");
}

function fzLib() {
  S.lib = S.lib || {};
  let nuevo = 0;
  for (let r = 1; r <= S.ronda; r++)
    if (!S.lib[r]) {
      libSave(r);
      nuevo = 1;
    }
  if (nuevo) save();
  return `<h3>Libros contables</h3><p><button data-libdl>Descargar todos (.html)</button></p>${Array.from({ length: S.ronda }, (_, k) => `<details><summary>R${k + 1} ${bnd(GP[k])}</summary>${libHtml(k + 1)}</details>`).join("")}`;
}

document.addEventListener("click", (e) => {
  if (!e.target.closest || !e.target.closest("[data-libdl]")) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        `<meta charset="utf-8"><style>body{font-family:sans-serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px;text-align:left}.bnd{height:1em}.fzs{page-break-after:always}.fzlg,.fzb img{max-height:60px;max-width:160px}.fzg{display:flex;gap:30px;margin-top:40px}</style>` +
          [...document.querySelectorAll("style")]
            .filter((x) => x.textContent.includes(".fzs"))
            .map((x) => x.outerHTML)
            .join("") +
          Array.from({ length: S.ronda }, (_, k) => libHtml(k + 1)).join(""),
      ],
      { type: "text/html" },
    ),
  );
  a.download = "libros-contables-FIAS.html";
  a.click();
});

const FZF = [
  ["ul", "📁", "Contratos · Fórmula Ultra"],
  ["mega", "📁", "Contratos · Fórmula Mega"],
  ["super", "📁", "Contratos · Fórmula Super"],
  ["ult", "⚠️", "Expedientes de ultimátum"],
  ["cl", "🚩", "Cláusulas en vigilancia"],
  ["act", "🗂️", "Actas y movimientos"],
  ["lic", "🪪", "Licencias de graduación"],
  ["lib", "📒", "Libros contables"],
  ["aud", "💶", "Auditoría salarial"],
];

const fzBadge = (k, t) =>
  `<span class="fzb">${k == "ul" ? img(t) : `<img src="${LG[CT[k].teams[t][2]]}" alt="">`}</span>`;

const fzNum = (c, i) => `FIAS/T8/${c}-${String(i + 1).padStart(3, "0")}`;

const fzRow = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;

function fzSheet(num, title, badge, body) {
  return `<div class="fzs"><div class="fzh"><img class="fzlg" src="${FZLOGO}" alt="FIAS"><div class="fzt"><div class="fzn">${num}</div><h1>${title}</h1><div class="fzm">Documento oficial · Comisión de comisarios · tras la R${S.ronda}</div></div>${badge}</div>${body}<div class="fzg"><div><i></i>Comisario FIAS</div><div><i></i>Jefe de equipo</div><div><i></i>Piloto / Agente</div></div><div class="fzst">REGISTRADO</div></div>`;
}

function fzUltra(i) {
  const d = S.d[i],
    t = d.t,
    dl = S.deals.find((x) => x.p == i),
    e = ecm(i),
    cs = e >= 8.5 ? "A · excelente" : e >= 5.5 ? "B · regular" : "C · malo",
    ul = S.ult && S.ult[i],
    bo = buyout(i),
    r = P[i][8],
    rk = risk(i),
    cl = String(P[i][7])
      .split(/(?<=\.)\s+/)
      .filter(Boolean),
    mov = (S.log || []).filter((l) => l.includes(P[i][0])).slice(0, 8),
    dnf = d.r.filter((x) => x == 0).length,
    rest = Math.max(0, d.f - 8),
    tr = r
      ? r.p
        ? `Salida libre del piloto si ${TM[t][0]} queda fuera del P${r.p}. Posición actual del equipo: P${rank(t) + 0}.`
        : r.e
          ? `Condición de ECM: ${r.e}. ECM actual ${e.toFixed(2)}.`
          : ""
      : "";
  const body = `<h2>I · Partes</h2><table class="fzk">${fzRow("Piloto", `${cat_FL[i] || ""} <b>${E(P[i][0])}</b>`)}${fzRow("Edad", AGE[i] + " años")}${fzRow("Escudería", E(TM[t][0]))}${fzRow("Jefe de equipo", E(TPN[t]))}${fzRow("Agente", E(AG(i)))}</table>
 <h2>II · Condiciones económicas y vigencia</h2><table class="fzk">${fzRow("Salario anual", f(d.s))}${fzRow("Vigencia", "T8 – T" + d.f + ` (${rest ? rest + " temporada(s) tras la actual" : "termina esta temporada"})`)}${fzRow("Coste de ficharlo antes de tiempo", bo ? f(bo) : "No aplica: queda libre al terminar la temporada")}${fzRow("Rescisión del club por Caso C", "35% del salario restante · " + f(d.s * rest * 0.35))}</table>
 <h2>III · Cláusulas particulares</h2><ol class="fzc">${cl.map((c) => `<li>${E(c)}</li>`).join("")}</ol>${tr ? `<p class="fzv">${E(tr)}</p>` : ""}${rk ? `<p class="fzv fzr">${E(rk)}</p>` : ""}
 <h2>IV · Evaluación deportiva</h2><table class="fzk">${fzRow("ECM actual", `<b>${e.toFixed(2)}</b> · Caso ${cs}`)}${fzRow("Puntos", d.pts)}${fzRow("Abandonos", dnf + " en " + d.r.length + " carreras")}${fzRow("Ultimátum", ul ? `Emitido en T${ul}. ${e >= 5.5 ? "El piloto ya mejoró." : "Sigue en Caso C: rescindible a partir de T" + (ul + 1) + " al 35%."}` : "Sin ultimátum")}</table>
 <h2>V · Acuerdos y movimientos</h2>${dl ? `<p class="fzv">${E(dealTxt(dl))}</p>` : '<p class="fzv">Sin acuerdos pendientes para la T9.</p>'}${gradLineHtml(i)}${mov.length ? `<ul class="fzl">${mov.map((l) => `<li>${E(l)}</li>`).join("")}</ul>` : '<p class="fzv">Sin movimientos registrados.</p>'}`;
  return fzSheet(fzNum("UL", i), "Contrato de piloto · Ficha de registro", fzBadge("ul", t), body);
}

function fzCat(k, n) {
  const C = CT[k],
    x = ecmAll(k).find((p) => p.i == n),
    tm = C.teams[x.t],
    nv = ["Sin carreras", "Nivel 1", "Nivel 2", "Nivel 3"];
  const m = tm[3].replace(/ \(.*\)/, ""),
    dest =
      m == "Independiente"
        ? "Libre (cantera independiente)"
        : k == "mega"
          ? "Prioridad: " + m
          : "Prioridad: " + (DEST[m] || m);
  const body = `<h2>I · Partes</h2><table class="fzk">${fzRow("Piloto", `${x.f} <b>${E(x.n)}</b>`)}${fzRow("Edad", x.a + " años")}${fzRow("Categoría", C.n + " · T" + yr(k))}${fzRow("Equipo", E(tm[0]))}${fzRow("Academia matriz", E(tm[3]))}</table>
 <h2>II · Condiciones</h2><table class="fzk">${fzRow("Contrato", "1 temporada · piloto de " + x.a + " años. Los contratos multianuales están prohibidos.")}${fzRow("Salario", "No aplica: categoría de formación sin dinero")}${fzRow("Destino prioritario", E(dest))}</table>
 <h2>III · Licencia</h2><table class="fzk">${fzRow(E(C.licN), `${x.pts} / ${C.lic} puntos · ${x.ok ? "<b>CUMPLE</b>" : "no cumple todavía"}`)}${fzRow("Victorias / podios", x.w + " / " + x.pd)}${fzRow("Carreras disputadas", R(k).filter(Boolean).length + " de " + C.gp.length)}</table>
 <h2>IV · Evaluación (Marco Neutro 40/30/30)</h2><table class="fzk">${fzRow("ECM", x.e == null ? "Sin carreras" : `<b>${x.e.toFixed(1)}</b> · ${nv[x.lv]}`)}${fzRow("Rendimiento / Trayectoria / Identidad", x.e == null ? "—" : `${x.p1.toFixed(1)} / ${x.p2.toFixed(1)} / ${x.p3.toFixed(1)}`)}${fzRow("Ajuste del director", (ADJ(k)[x.i] || 0) + " puntos")}</table><h2>V · Graduación</h2>${k == "mega" ? gradDoc(x.i) : '<p class="fzv">Promoción a Fórmula Mega: se decide al cumplir la Licencia de Promoción.</p>'}`;
  return fzSheet(
    fzNum(k == "mega" ? "MG" : "SP", n),
    "Ficha de registro · Piloto de formación",
    fzBadge(k, x.t),
    body,
  );
}

function fzDoc(id) {
  const a = id.split(":");
  return a[0] == "u" ? fzUltra(+a[1]) : fzCat(a[1], +a[2]);
}

const fzDRow = (id, fl, n, sub, r) =>
  `<button class="fzr" data-fzd="${id}"><span>📄</span><span class="fzrn">${fl} <b>${E(n)}</b><small>${E(sub)}</small></span><span class="fzrr">${r}</span></button>`;

function fzAll() {
  const o = [];
  S.d.forEach((d, i) =>
    o.push({
      id: "u:" + i,
      fl: cat_FL[i] || "",
      n: P[i][0],
      sub: TM[d.t][0] + " · Fórmula Ultra",
      r: f(d.s) + " · T" + d.f,
    }),
  );
  ["mega", "super"].forEach((k) =>
    drs(k).forEach((d) =>
      o.push({
        id: "c:" + k + ":" + d.i,
        fl: d.f,
        n: d.n,
        sub: CT[k].teams[d.t][0] + " · " + CT[k].n,
        r: d.a + " años · " + table(k).P.find((p) => p.i == d.i).pts + " pts",
      }),
    ),
  );
  return o;
}

function fzMain() {
  const q = nz(fz.q);
  if (fz.d) return `<button class="fzbk" data-fzx="1">← Cerrar documento</button>${fzDoc(fz.d)}`;
  if (q) {
    const r = fzAll().filter((x) => nz(x.n + " " + x.sub).includes(q));
    return `<h3>Resultados para «${E(fz.q)}» (${r.length})</h3>${r.map((x) => fzDRow(x.id, x.fl, x.n, x.sub, x.r)).join("") || '<p class="fzv">Sin resultados.</p>'}`;
  }
  const F = fz.f,
    L = S.log || [];
  if (!F) {
    const cl = S.d.filter((_, i) => risk(i)).length;
    return `<h3>Resumen del registro</h3><div class="fzk4"><div><b>${S.d.length + 40}</b>pilotos registrados</div><div><b>${Object.keys(S.ult || {}).length}</b>ultimátums</div><div><b>${cl}</b>cláusulas en riesgo</div><div><b>${(S.deals || []).length}</b>acuerdos para la T9</div></div><p class="fzv">Elige una carpeta a la izquierda o busca a un piloto arriba. Cada documento se abre como una hoja oficial con el logo de la FIAS y el del equipo.</p>`;
  }
  if (F == "ul" || F == "mega" || F == "super") {
    const nt = F == "ul" ? TM.length : CT[F].teams.length;
    if (fz.t == null)
      return `<h3>${FZF.find((x) => x[0] == F)[2]}</h3><div class="fzg2">${Array.from({ length: nt }, (_, t) => `<button class="fzf2" data-fzt="${t}">${fzBadge(F, t)}<b>${E(F == "ul" ? TM[t][0] : CT[F].teams[t][0])}</b><small>${F == "ul" ? mates(t).length : 2} contratos</small></button>`).join("")}</div>`;
    const t = +fz.t,
      rows =
        F == "ul"
          ? mates(t).map((i) =>
              fzDRow("u:" + i, cat_FL[i] || "", P[i][0], "Contrato hasta T" + S.d[i].f, f(S.d[i].s)),
            )
          : drs(F)
              .filter((d) => d.t == t)
              .map((d) =>
                fzDRow(
                  "c:" + F + ":" + d.i,
                  d.f,
                  d.n,
                  "Contrato de 1 temporada · " + d.a + " años",
                  table(F).P.find((p) => p.i == d.i).pts + " pts",
                ),
              );
    return `<button class="fzbk" data-fzt="">← Carpetas de equipos</button><h3>${E(F == "ul" ? TM[t][0] : CT[F].teams[t][0])}</h3>${rows.join("")}`;
  }
  if (F == "ult") {
    const u = Object.keys(S.ult || {});
    return `<h3>Expedientes de ultimátum (${u.length})</h3><p class="fzv">Piloto con contrato multianual y ECM menor a 5,5: se le avisa y solo puede rescindirse si no mejora la temporada siguiente.</p>${u.map((i) => fzDRow("u:" + i, cat_FL[i] || "", P[i][0], TM[S.d[i].t][0] + " · ECM " + ecm(+i).toFixed(2), ecm(+i) >= 5.5 ? "Mejoró" : "Sigue mal")).join("") || '<p class="fzv">Sin expedientes.</p>'}`;
  }
  if (F == "cl") {
    const c = S.d.map((_, i) => i).filter((i) => risk(i) || P[i][8]);
    return `<h3>Cláusulas en vigilancia (${c.length})</h3>${c.map((i) => fzDRow("u:" + i, cat_FL[i] || "", P[i][0], P[i][7], risk(i) ? "⚠ En riesgo" : "Vigilada")).join("")}`;
  }
  if (F == "act")
    return `<h3>Actas y movimientos (${L.length})</h3>${L.map((l) => {
      const k = rkind(l);
      return `<div class="fza">${k[1]} <b>${k[2]}</b><div>${E(l)}</div></div>`;
    }).join("")}`;
  if (F == "lic")
    return ["mega", "super"]
      .map((k) => {
        const C = CT[k],
          r = ecmAll(k);
        return `<h3>${C.n} · ${C.licN} (${C.lic} pts)</h3><table class="fzk fzt2"><tr><th>Piloto</th><th>Equipo</th><th>Pts</th><th>ECM</th><th>Estado</th></tr>${r.map((x) => `<tr><td>${x.f} ${E(x.n)}</td><td>${E(C.teams[x.t][0])}</td><td>${x.pts}</td><td>${x.e == null ? "—" : x.e.toFixed(1)}</td><td>${x.ok ? "✔ cumple" : x.pts + "/" + C.lic}</td></tr>`).join("")}</table>`;
      })
      .join("");
  if (F == "lib") return fzLib();
  if (F == "aud")
    return `<h3>Auditoría salarial · nómina por equipo</h3><table class="fzk fzt2"><tr><th>Equipo</th><th>Nómina</th><th>Máx. que quiere pagar T9</th><th>Estado</th></tr>${TM.map(
      (_, t) => {
        const p = payroll(t),
          m = FOC[foco(t)];
        return `<tr><td>${E(TM[t][0])}</td><td>${f(p)}</td><td>${f(m)}</td><td>${p > m ? "⚠ Supera su máximo" : "✔ Dentro"}</td></tr>`;
      },
    ).join("")}</table>`;
  return "";
}

function fzDraw() {
  fzOn = 1;
  $c().innerHTML = `<style>.fz{background:#e8ecf3;color:#14213d;border-radius:14px;padding:0 0 18px;font-family:Georgia,serif}.fz *{box-sizing:border-box}.fz .fzhd{background:#fff;border-bottom:4px solid #0b2a5b;border-radius:14px 14px 0 0;padding:14px 20px;display:flex;align-items:center;gap:18px;flex-wrap:wrap}.fz .fzhd img{height:62px}.fz .fzhd h1{margin:0;font-size:1.25rem;color:#0b2a5b;letter-spacing:.04em}.fz .fzhd small{color:#5a6784}.fz .fzhd input{margin-left:auto;padding:9px 12px;border:1px solid #b9c3d6;border-radius:8px;min-width:230px;font:inherit;background:#fff;color:#14213d}.fz .fzhd button{background:#0b2a5b;color:#fff;border:0;border-radius:8px;padding:9px 14px;cursor:pointer;font:inherit}.fz .fzbd{display:grid;grid-template-columns:240px 1fr;gap:16px;padding:16px 20px}@media(max-width:760px){.fz .fzbd{grid-template-columns:1fr}}.fz .fzsd button{display:block;width:100%;text-align:left;background:#fff;border:1px solid #cfd7e6;border-radius:10px;padding:10px 12px;margin-bottom:8px;cursor:pointer;color:#14213d;font:inherit}.fz .fzsd button.on{background:#0b2a5b;color:#fff;border-color:#0b2a5b}.fz h3{color:#0b2a5b;margin:4px 0 10px}.fz .fzr{display:flex;width:100%;align-items:center;gap:12px;text-align:left;background:#fff;border:1px solid #cfd7e6;border-radius:10px;padding:10px 14px;margin-bottom:8px;cursor:pointer;color:#14213d;font:inherit}.fz .fzr:hover{border-color:#0b2a5b}.fz .fzrn{flex:1}.fz .fzrn small{display:block;color:#5a6784}.fz .fzrr{color:#0b2a5b;font-weight:700;white-space:nowrap}.fz .fzg2{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}.fz .fzf2{background:#fff;border:1px solid #cfd7e6;border-radius:12px;padding:14px;cursor:pointer;color:#14213d;font:inherit;display:flex;flex-direction:column;gap:6px;align-items:flex-start}.fz .fzb{display:inline-flex;align-items:center;background:#0d1220;border-radius:10px;padding:7px 10px}.fz .fzb img{height:46px;width:auto;max-width:96px;object-fit:contain}.fz .fzbk{background:none;border:0;color:#0b2a5b;cursor:pointer;font:inherit;margin-bottom:10px;text-decoration:underline}.fz .fzk4{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.fz .fzk4 div{background:#fff;border:1px solid #cfd7e6;border-radius:10px;padding:12px}.fz .fzk4 b{display:block;font-size:1.7rem;color:#0b2a5b}.fz .fzv{color:#44506b;font-size:.92rem}.fz .fzr.x{}.fz .fza{background:#fff;border:1px solid #cfd7e6;border-radius:10px;padding:10px 14px;margin-bottom:8px}.fz .fza div{color:#44506b;font-size:.9rem}.fz .fzs{position:relative;background:#fff;max-width:820px;margin:0 auto;padding:34px 44px 30px;box-shadow:0 6px 28px #0b2a5b33;border:1px solid #cfd7e6}.fz .fzh{display:flex;align-items:center;gap:18px;border-bottom:3px double #0b2a5b;padding-bottom:14px;margin-bottom:10px}.fz .fzlg{height:64px}.fz .fzt{flex:1;text-align:center}.fz .fzt h1{margin:2px 0;font-size:1.15rem;color:#0b2a5b;text-transform:uppercase;letter-spacing:.05em}.fz .fzn{font-size:.78rem;color:#5a6784;letter-spacing:.12em}.fz .fzm{font-size:.74rem;color:#5a6784}.fz .fzs h2{font-size:.95rem;color:#0b2a5b;border-bottom:1px solid #cfd7e6;padding-bottom:3px;margin:20px 0 8px}.fz .fzk{width:100%;border-collapse:collapse}.fz .fzk th,.fz .fzk td{padding:6px 8px;border-bottom:1px solid #eef1f6;text-align:left;vertical-align:top;font-size:.92rem}.fz .fzk th{width:36%;color:#44506b;font-weight:600}.fz .fzt2 th{width:auto;background:#eef1f6}.fz .fzc{margin:4px 0 4px 20px;padding:0}.fz .fzc li{margin:4px 0}.fz .fzl{margin:4px 0 0 18px;padding:0;font-size:.86rem;color:#44506b}.fz .fzs .fzv{margin:6px 0}.fz .fzr{}.fz .fzv.fzr{color:#a4161a;font-weight:700}.fz .fzg{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin-top:44px;text-align:center;font-size:.8rem;color:#44506b}.fz .fzg i{display:block;border-top:1px solid #14213d;margin-bottom:4px}.fz .fzst{position:absolute;right:34px;bottom:96px;border:3px solid #1c7c3b;color:#1c7c3b;padding:4px 12px;font-weight:700;letter-spacing:.14em;transform:rotate(-12deg);opacity:.65;border-radius:6px}</style>
 <div class="fz"><div class="fzhd"><img src="${FZLOGO}" alt="FIAS"><div><h1>ZONA DE COMISARIOS</h1><small>Federation Internazionale of Auto Sport · Registro oficial</small></div><input id="fz-q" placeholder="Buscar piloto o equipo…" value="${E(fz.q)}"><button data-page="menu">← Volver al menú</button></div>
 <div class="fzbd"><div class="fzsd"><button class="${!fz.f && !fz.q ? "on" : ""}" data-fzf="">🏛️ Inicio</button>${FZF.map((x) => `<button class="${fz.f == x[0] && !fz.q ? "on" : ""}" data-fzf="${x[0]}">${x[1]} ${x[2]}</button>`).join("")}</div><div>${fzMain()}</div></div></div>`;
}

document.addEventListener("click", (e) => {
  const b =
    fzOn &&
    e.target.closest &&
    e.target.closest("#cat [data-fzf],#cat [data-fzt],#cat [data-fzd],#cat [data-fzx]");
  if (!b) return;
  const d = b.dataset;
  if (d.fzf != null) fz = { f: d.fzf || null, t: null, d: null, q: "" };
  else if (d.fzt != null) {
    fz.t = d.fzt === "" ? null : d.fzt;
    fz.d = null;
  } else if (d.fzd != null) fz.d = d.fzd;
  else fz.d = null;
  fzDraw();
});
