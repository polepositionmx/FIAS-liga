/* Line-up T9: solo fichajes y renovaciones confirmados (acuerdos firmados o contratos vigentes más allá de T8) */
const lineup = (t) => {
  const mv = new Set((S.deals || []).map((x) => x.p)),
    r = [];
  P.forEach((_, i) => {
    if (S.d[i].t == t && S.d[i].f >= 9 && !mv.has(i)) r.push(i);
  });
  (S.deals || []).forEach((x) => {
    if (x.t == t && !r.includes(x.p)) r.push(x.p);
  });
  (S.grad || []).forEach((g, k) => {
    if (g.t == t) r.push("g" + k);
  });
  return r.filter((x) => typeof x != "number" || !(S.grad || []).some((g) => g.out == x)).slice(0, 2);
};

window.luOf = lineup;

const luAvatar = (c, ok) =>
  `<svg viewBox="0 0 100 100"><path d="M8 100q0-34 42-34t42 34z" fill="${ok ? c : "#0c0f16"}"/><circle cx="50" cy="38" r="23" fill="${ok ? "#c9a27e" : "#0c0f16"}"/>${ok ? `<path d="M27 34q4-21 24-21t23 21q-12-9-24-7t-23 7z" fill="#2b1d14"/><path d="M40 64l10 12 10-12z" fill="#fff"/>` : `<text x="50" y="50" font-size="32" font-weight="800" text-anchor="middle" fill="#7d879c">?</text>`}</svg>`;

const luSlot = (t, i) => {
  const ok = i != null,
    n = ok
      ? (typeof i != "string" ? P[i][0] : i[0] == "p" ? i.slice(1) : window.gname(S.grad[+i.slice(1)])).split(
          " ",
        )
      : [];
  return `<div class="lu-s">${luAvatar(TM[t][2], ok)}<div class="lu-n" style="background:${TM[t][2]}2e;border-top:3px solid ${TM[t][2]}"><small>${ok ? esc(n[0]) + (typeof i == "string" ? (i[0] == "p" ? " 🎓 previsto" : " 🎓") : "") : "&nbsp;"}</small><b>${ok ? esc(n.slice(1).join(" ").toUpperCase()) : "?"}</b></div></div>`;
};

const luBlock = (t) => {
  const l = lineup(t);
  return `<div class="lu-b" style="border-color:${TM[t][2]}"><img src="${LOGO[t]}" alt="${esc(TM[t][0])}"><div class="lu-r">${luSlot(t, l[0])}${luSlot(t, l[1])}</div></div>`;
};

const lineupView = () => {
  const all = TM.map((_, t) => t),
    n = all.reduce((a, t) => a + lineup(t).length, 0);
  return `<style>.lu{display:grid;grid-template-columns:1fr minmax(190px,.7fr) 1fr;gap:12px;align-items:center}.lu-c{text-align:center}.lu-col{display:grid;grid-template-rows:repeat(6,minmax(0,1fr));gap:8px;height:calc(100vh - 150px);min-height:540px}.lu-b{display:grid;grid-template-columns:70px 1fr;gap:10px;align-items:center;border-left:5px solid;background:var(--card,#161b27);border-radius:12px;padding:6px 8px;height:100%;min-height:0;box-sizing:border-box}.lu-b img{width:64px;height:40px;object-fit:contain}.lu-r{display:grid;grid-template-columns:1fr 1fr;gap:8px;height:100%;min-height:0}.lu-s{display:flex;flex-direction:column;min-height:0;height:100%}.lu-s svg{flex:1;min-height:0;width:100%;background:#ffffff0a;border-radius:8px}.lu-n{text-align:center;border-radius:0 0 8px 8px;padding:2px 4px;line-height:1.1}.lu-n small{display:block;font-size:.68rem;opacity:.8}.lu-n b{font-size:.82rem}@media(max-width:900px){.lu{grid-template-columns:1fr}.lu-col{height:auto;min-height:0}.lu-b{height:140px}}</style><section><div class="lu"><div class="lu-col">${all.slice(0, 6).map(luBlock).join("")}</div><div class="lu-c"><svg viewBox="0 0 260 62" width="100%" style="max-width:240px"><path d="M8 54L38 8h22L30 54z" fill="#e10600"/><path d="M40 54L70 8h12L52 54z" fill="#e10600" opacity=".65"/><text x="94" y="30" font-size="22" font-weight="900" font-style="italic" fill="currentColor">FÓRMULA</text><text x="94" y="56" font-size="27" font-weight="900" font-style="italic" fill="#e10600">ULTRA</text></svg><h1 style="margin:10px 0 2px;line-height:1.05">T9<br>DRIVER<br>LINE-UP</h1><p class="m">${n} de 24 plazas confirmadas</p></div><div class="lu-col">${all.slice(6).map(luBlock).join("")}</div></div>${window.u9Box ? window.u9Box() : ""}<p class="m" style="margin-top:12px">Solo se muestran fichajes y renovaciones confirmados para T9: acuerdos firmados y pilotos con contrato vigente más allá de T8. Las plazas sin confirmar muestran ?.</p></section>`;
};
