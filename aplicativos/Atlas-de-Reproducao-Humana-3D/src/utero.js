// Útero em três camadas: o órgão cortado de frente, o endométrio em corte e as células dele. Modelos esquemáticos feitos por código.
import * as THREE from 'three';
import { tecido } from './materiais.js';
import { V, sorteio, peca, varias } from './celulas.js';
import { VOLTA, curva, suave, junta, meiaConta, coluna, tubo, folha, pintadas, posta, aoLongo, longeDe, vasoCortado, epitelio } from './formas.js';

const DUAS = Math.PI / 2;

/** O útero cortado de frente: a parede muscular grossa, a cavidade em triângulo e o canal do colo. */
export function criarUtero() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(61); fora.add(g); g.rotation.set(0.12, -0.26, 0); g.position.set(0, 0.04, 0);
  // os três contornos do lado direito, do alto até o orifício do colo, no mesmo passo u
  const linha = (pts) => { const c = curva(pts.map(([x, y]) => V(x, y, 0))); return (u) => c.getPoint(u); };
  const parede = linha([[0, 1.1], [0.36, 1.07], [0.62, 0.93], [0.745, 0.68], [0.7, 0.36], [0.56, 0.02], [0.41, -0.28], [0.345, -0.48], [0.365, -0.7], [0.36, -0.94], [0.2, -1.1]]);
  const mucosa = linha([[0, 0.66], [0.2, 0.675], [0.41, 0.76], [0.425, 0.66], [0.335, 0.42], [0.225, 0.08], [0.125, -0.24], [0.085, -0.46], [0.135, -0.7], [0.1, -0.93], [0.055, -1.1]]);
  const luz = linha([[0, 0.53], [0.16, 0.55], [0.36, 0.705], [0.335, 0.62], [0.22, 0.38], [0.125, 0.06], [0.06, -0.24], [0.045, -0.46], [0.085, -0.7], [0.058, -0.93], [0.03, -1.12]]);
  const ISTMO = 0.6, COLO = 0.72, lados = [1, -1], deLado = (p, l) => V(p.x * l, p.y, p.z), corpoAte = (a, b, f, n, m) => lados.map((l) => folha((t, k) => deLado(f(a + (b - a) * t, k), l), n, m));
  const concha = (c, k0, fundo, a, b) => folha((t, k) => { const p = c(a + (b - a) * t), w = Math.max(0, p.x) * k0; return V(Math.cos(k * Math.PI) * w, p.y + (p.y > 0 ? 1 : -1) * (k0 - 1) * 0.5, -Math.sin(k * Math.PI) * w * fundo); }, Math.round(70 * (b - a)) + 4, 36); // a metade de trás
  g.add(peca('ut_perimetrio', concha(parede, 1.02, 0.78, 0, ISTMO), tecido('#d98e86', { escala: 5, relevo: 0.06 })), peca('istmo_utero', concha(parede, 1.02, 0.78, ISTMO, COLO), tecido('#d78f84', { escala: 5, relevo: 0.06 })), peca('colo_utero', concha(parede, 1.02, 0.78, COLO, 1), tecido('#e6b3a6', { escala: 6, relevo: 0.06 })));
  const beira = lados.map((l) => tubo(Array.from({ length: 44 }, (_, i) => deLado(parede(i / 43 * COLO * 0.975), l).multiplyScalar(1.006)), () => 0.017, 110, 8, 1, false));
  g.add(peca('ut_perimetrio', junta(beira), tecido('#f8ded3', { escala: 14, relevo: 0.04 })));
  for (const [id, a, b, cor, n] of [['ut_miometrio', 0, ISTMO, '#b9555a', 90], ['istmo_utero', ISTMO, COLO, '#c6716a', 24], ['colo_utero', COLO, 1, '#e3b09c', 40]]) g.add(peca(id, junta(corpoAte(a, b, (u, k) => mucosa(u).lerp(parede(u), k).setZ(-0.012), n, 6)), tecido(cor, { escala: 13, relevo: 0.11, amplo: true })));
  g.add(peca('ut_endometrio', junta(corpoAte(0, COLO, (u, k) => luz(u).lerp(mucosa(u), k).setZ(-0.006), 90, 3)), tecido('#e27f83', { escala: 15, relevo: 0.09, amplo: true })), peca('colo_utero', junta(corpoAte(COLO, 1, (u, k) => luz(u).lerp(mucosa(u), k).setZ(-0.006), 34, 3)), tecido('#ea9c8d', { escala: 15, relevo: 0.08, amplo: true })));

  // ----- músculo: feixes que se cruzam em várias direções -----
  const feixes = { ut_miometrio: [], istmo_utero: [], colo_utero: [] }, arqueadas = (u) => mucosa(u).lerp(parede(u), 0.56 + 0.05 * Math.sin(u * 60));
  for (const l of lados) for (let u = 0.004; u < 0.985; u += 0.0092) {
    const A = mucosa(u), B = parede(u), w = A.distanceTo(B), T = parede(Math.min(1, u + 0.01)).sub(parede(Math.max(0, u - 0.01))), id = u < ISTMO ? 'ut_miometrio' : u < COLO ? 'istmo_utero' : 'colo_utero';
    for (let k = 0.018 / w; k < 1 - 0.02 / w; k += 0.0205 / w) {
      if (id === 'ut_miometrio' && Math.abs(k - 0.56) * w < 0.03) continue; // lugar dos vasos
      const p = A.clone().lerp(B, k + (s() - 0.5) * 0.02), cruza = Math.sin(p.x * 13 + 1) * Math.sin(p.y * 11) , a = Math.atan2(T.y, T.x) + (k > 0.8 || k < 0.14 ? 0 : cruza * 1.5) + (s() - 0.5) * 0.25;
      if (id === 'colo_utero' && s() < 0.45) continue; // no colo há pouco músculo
      feixes[id].push(posta(p.x * l, p.y, -0.004, l * a, 0.0215, 0.0068, 0.0085));
    }
  }
  g.add(pintadas('ut_miometrio', meiaConta(6, 2), feixes.ut_miometrio, '#e58a80', s, { varia: 0.1 }), pintadas('istmo_utero', meiaConta(6, 2), feixes.istmo_utero, '#e9a08f', s, { varia: 0.1 }), pintadas('colo_utero', meiaConta(6, 2), feixes.colo_utero, '#f6d9c6', s));
  const vermelhos = [], azuis = [];
  for (const l of lados) {
    vermelhos.push(tubo(Array.from({ length: 46 }, (_, i) => { const u = 0.03 + i / 45 * 0.55; return deLado(arqueadas(u), l).setZ(0.006); }), (t) => 0.0135 - 0.004 * t, 170, 7));
    azuis.push(tubo(Array.from({ length: 40 }, (_, i) => { const u = 0.05 + i / 39 * 0.5, p = mucosa(u).lerp(parede(u), 0.64 + 0.04 * Math.sin(u * 47 + 2)); return deLado(p, l).setZ(0.002); }), () => 0.012, 130, 7));
    for (let i = 0; i < 11; i++) { const u = 0.05 + i * 0.048, A = mucosa(u), B = arqueadas(u); vermelhos.push(tubo([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => deLado(B.clone().lerp(A, k * 1.12).add(V((k % 0.4 > 0.1 ? 1 : -1) * 0.008, (k % 0.4 > 0.1 ? -1 : 1) * 0.006, 0)), l).setZ(0.008)), (t) => 0.0085 - 0.004 * t, 22, 6)); } // radiais, até o endométrio
  }
  g.add(peca('ut_miometrio', junta(vermelhos), tecido('#d2323b', { escala: 12 })), peca('ut_miometrio', junta(azuis), tecido('#4f72bf', { escala: 12 })));

  // ----- endométrio: glândulas no corte e a cavidade forrada, com as bocas delas -----
  const glandulas = [], bocas = [];
  for (const l of lados) for (let u = 0.012; u < 0.58; u += 0.0125) { const A = luz(u), B = mucosa(u), d = B.clone().sub(A), w = d.length(); if (w < 0.045 || Math.hypot(B.x - 0.4, B.y - 0.73) < 0.055) continue; glandulas.push(tubo([0.02, 0.25, 0.5, 0.75, 0.93].map((k, i) => deLado(A.clone().addScaledVector(d, k).add(V(-d.y, d.x, 0).multiplyScalar((i % 2 ? 1 : -1) * 0.045)), l).setZ(0.001)), () => 0.0052, 12, 5)); }
  const cava = (u, k) => { const p = luz(u), q = k * Math.PI; return V(Math.cos(q) * Math.max(0.0, p.x), p.y, -(Math.sin(q) ** 0.6) * Math.min(0.17, p.x * 1.5) - 0.004); };
  g.add(peca('ut_endometrio', junta(glandulas), tecido('#fbd0c0', { escala: 12 })), peca('ut_cavidade', folha((t, k) => cava(t * COLO, k), 90, 26), tecido('#c9505f', { escala: 11, relevo: 0.09 })), peca('colo_utero', folha((t, k) => cava(COLO + (1 - COLO) * t, k), 30, 20), tecido('#d77a74', { escala: 11, relevo: 0.06 })));
  for (let y = -0.02; y < 0.6; y += 0.042) for (let x = -0.3; x < 0.31; x += 0.042) { const u = x + (Math.round(y / 0.042) % 2) * 0.021, largo = 0.09 + 0.3 * suave(-0.05, 0.62, y); if (Math.abs(u) < largo * 0.72) bocas.push(posta(u, y, -0.158, 0, 0.0075 + s() * 0.002, 0.0075, 0.005)); }
  g.add(varias('ut_cavidade', meiaConta(8, 2), tecido('#7a1f33', { escala: 2 }), bocas));
  // pregas do canal do colo, oblíquas, como folhas de palmeira
  const pregas = []; for (let i = 0; i < 9; i++) for (const l of lados) { const y = -0.56 - i * 0.05, w = 0.03 + 0.035 * Math.sin((i + 1) / 10 * Math.PI); pregas.push(tubo([V(0.004 * l, y - 0.045, -0.05), V(w * 0.6 * l, y - 0.015, -0.045), V(w * l, y + 0.02, -0.02)], () => 0.0085, 8, 5)); }
  g.add(peca('colo_utero', junta(pregas), tecido('#f3ab9e', { escala: 12 })));

  // ----- começo das tubas: saem do alto, dos dois lados, com a luz ligada à cavidade -----
  const paredes = [], luzes = [], canais = [];
  for (const l of lados) {
    const c = curva([[0.35, 0.695], [0.43, 0.745], [0.52, 0.8], [0.68, 0.885], [0.84, 0.955], [0.99, 0.93]].map(([x, y]) => V(x * l, y, 0))), lugar = (t, a, r) => { const p = c.getPointAt(t), d = c.getTangentAt(t); return V(p.x - d.y * Math.cos(a) * r, p.y + d.x * Math.cos(a) * r, -Math.sin(a) * r); }, R = (t) => 0.056 + 0.01 * Math.sin(t * 4);
    paredes.push(folha((t, k) => lugar(0.4 + 0.6 * t, k * Math.PI, R(t)), 26, 14)); luzes.push(folha((t, k) => { const p = lugar(t, k * Math.PI, 0.011 + 0.008 * suave(0.2, 0.5, t)), f = suave(0.38, 0.5, t); return p.setZ(p.z * f + 0.0075 - 0.003 * f); }, 40, 8));
    canais.push(folha((t, k) => lugar(0.06 + 0.42 * t, Math.PI * k, 0.033).setZ(0.0055), 24, 6)); // dentro da parede do útero ela é mais fina, e os vasos passam na frente
    for (const a of [0, Math.PI]) canais.push(folha((t, k) => lugar(0.4 + 0.6 * t, a, 0.018 + (R(t) - 0.018) * k).add(V(0, 0, 0.003)), 26, 2));
    canais.push(folha((t, k) => lugar(1, k * Math.PI, 0.019 + (R(1) - 0.019) * t), 2, 14));
  }
  g.add(peca('istmo_tuba', junta(paredes), tecido('#e0a08c', { escala: 9, relevo: 0.05 })), peca('istmo_tuba', junta(canais), tecido('#d4796b', { escala: 15, relevo: 0.09 })), peca('istmo_tuba', junta(luzes), tecido('#8e2c3c', { escala: 12 })));
  return { grupo: fora };
}

/** O endométrio em corte, depois da ovulação: glândulas em saca-rolhas, artérias espirais e a camada basal, que fica depois da menstruação. */
export function criarEndometrio() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(71); fora.add(g); g.rotation.set(0.3, -0.34, 0); g.position.set(0, 0.02, 0.15);
  const W = 0.86, P = 0.62, BASE = -0.5, MIO = -0.78, FIM = -1.14, topo = (x) => 0.88 + 0.03 * Math.sin(x * 5 + 1) + 0.015 * Math.sin(x * 11), limite = (x) => BASE + 0.02 * Math.sin(x * 6), juncao = (x) => MIO + 0.035 * Math.sin(x * 4.4 + 1);
  // blocos: três camadas, com a frente cortada
  const bloco = (id, de, ate, cor) => { const n = 40, xs = Array.from({ length: n + 1 }, (_, i) => -W + i / n * 2 * W), f = new THREE.Shape([...xs.map((x) => new THREE.Vector2(x, ate(x))), ...xs.reverse().map((x) => new THREE.Vector2(x, de(x)))]); return peca(id, new THREE.ExtrudeGeometry(f, { depth: P, bevelEnabled: false }).translate(0, 0, -P - 0.02), tecido(cor, { escala: 11, relevo: 0.1, amplo: true })); };
  const ALTO = 0.052, LARG = 0.03, raso = (x) => topo(x) - ALTO * 0.5;
  g.add(bloco('en_funcional', limite, (x) => topo(x) - ALTO, '#d9857f'), bloco('en_basal', juncao, (x) => limite(x) - 0.002, '#b9606a'), bloco('ut_miometrio', () => FIM, (x) => juncao(x) - 0.002, '#b9555a'));

  // ----- glândulas: retas no alto, tortuosas no meio, com ramos na base -----
  const MEIA = 0.021, caminhos = [], GLANDULAS = [[-0.66, -0.7], [-0.2, -0.72], [0.25, -0.69], [0.68, -0.71]];
  GLANDULAS.forEach(([x0, y1], i) => { const p = [], y0 = topo(x0) - 0.01; for (let k = 0; k <= 90; k++) { const t = k / 90, y = y0 + (y1 - y0) * t, amp = 0.052 * suave(0.1, 0.34, t) * (1 - 0.72 * suave(0.72, 0.86, t)); p.push([x0 + amp * Math.sin(t * 28 + i * 2), y]); } caminhos.push(p); });
  const perto = (x, y, menos = -1) => { let m = Infinity; caminhos.forEach((p, i) => { if (i !== menos) for (let k = 1; k < p.length; k++) if (Math.abs(p[k][1] - y) < 0.16) m = Math.min(m, longeDe(x, y, p[k - 1], p[k])); }); return m; };
  const celulas = [], nucleos = [], pisos = [], secrecao = [];
  const celula = (x, y, a) => { celulas.push(posta(x, y, 0.002, a, LARG * 0.48, ALTO * 0.5, 0.019)); nucleos.push(posta(x + Math.sin(a) * ALTO * 0.12, y - Math.cos(a) * ALTO * 0.12, 0.017, a, LARG * 0.26, ALTO * 0.21, 0.01)); };
  caminhos.forEach((p, i) => {
    for (const l of [-1, 1]) for (const [u, v, dx, dy] of aoLongo(p.map(([x, y], k) => { const A = p[Math.max(0, k - 1)], B = p[Math.min(p.length - 1, k + 1)], n = Math.hypot(B[0] - A[0], B[1] - A[1]); return [x - (B[1] - A[1]) / n * l * (MEIA + ALTO * 0.5), y + (B[0] - A[0]) / n * l * (MEIA + ALTO * 0.5)]; }), LARG)) { const nx = -dy * l, ny = dx * l; let m = Infinity; for (let k = 1; k < p.length; k++) m = Math.min(m, longeDe(u, v, p[k - 1], p[k])); if (m < MEIA + ALTO * 0.42 || v > raso(u) - ALTO * 0.3) continue; celula(u, v, Math.atan2(-ny, -nx) - DUAS); }
    const [bx, by] = p.at(-1); for (const k of [-0.9, 0, 0.9]) celula(bx + Math.sin(k) * (MEIA + ALTO * 0.5), by - Math.cos(k) * (MEIA + ALTO * 0.5), k);
    const c = p.map(([x, y]) => V(x, y, 0)); pisos.push(folha((t, k) => { const f = t * (c.length - 1), j = Math.min(c.length - 2, Math.floor(f)), a = c[j], b = c[j + 1], n = Math.hypot(b.x - a.x, b.y - a.y); return V(a.x + (b.x - a.x) * (f - j) - (b.y - a.y) / n * (k - 0.5) * 2 * (MEIA + 0.012), a.y + (b.y - a.y) * (f - j) + (b.x - a.x) / n * (k - 0.5) * 2 * (MEIA + 0.012), -0.012); }, 180, 2));
    for (const [x, y] of aoLongo(p, 0.027)) if (s() < 0.7) secrecao.push(posta(x + (s() - 0.5) * 0.014, y, -0.008, 0, 0.008 + s() * 0.006, 0.008, 0.008));
  });
  // superfície: uma camada de células, com as bocas das glândulas; continua para o fundo
  for (const [x, , dx, dy] of aoLongo(Array.from({ length: 60 }, (_, i) => { const x = -W + i / 59 * 2 * W; return [x, topo(x)]; }), LARG)) if (GLANDULAS.every(([u]) => Math.abs(u - x) > MEIA + ALTO * 0.6)) celula(x, raso(x), Math.atan2(dy, dx));
  const cume = [], bocas = [], fundas = [[-0.42, -0.2], [0.03, -0.3], [0.47, -0.17], [-0.7, -0.42], [0.72, -0.44], [0.3, -0.5], [-0.15, -0.49]];
  for (let z = -0.045, f = 1; z > -P; z -= 0.036, f++) for (let x = -W + 0.02 + (f % 2) * 0.02; x < W - 0.01; x += 0.04) { const d = Math.min(...fundas.map(([u, w]) => Math.hypot(u - x, w - z)), ...GLANDULAS.map(([u]) => Math.hypot(u - x, z))); if (d > 0.05) cume.push(new THREE.Matrix4().compose(V(x, topo(x) - ALTO * 0.55, z), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -DUAS), V(0.0205, 0.0205, ALTO * 0.55))); }
  for (const [x, z] of fundas) bocas.push(new THREE.Matrix4().compose(V(x, topo(x) - ALTO * 0.86, z), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -DUAS), V(0.045, 0.045, 0.006)));
  g.add(peca('en_glandulas', junta(pisos), tecido('#8f2f48', { escala: 12 })), varias('en_glandulas', meiaConta(7, 2), tecido('#ffdf9c', { escala: 2 }), secrecao), pintadas('en_glandulas', coluna(8, 2), celulas, '#f2849a', s), varias('en_glandulas', meiaConta(6, 2), tecido('#7f2a63', { escala: 2 }), nucleos),
    pintadas('en_epitelio', meiaConta(7, 2), cume, '#f4929f', s), varias('en_epitelio', meiaConta(12, 2), tecido('#7a2139', { escala: 2 }), bocas));

  // ----- artérias: as espirais sobem quase até o alto; as retas param na camada basal -----
  const espirais = [], retas = [], radiais = [], ocupa = [];
  for (const [x0, alto, v] of [[-0.43, 0.56, 1], [0.03, 0.62, -1], [0.475, 0.53, 1]]) {
    const pts = [], voltas = 9; for (let k = 0; k <= voltas * 9; k++) { const t = k / (voltas * 9), a = t * voltas * VOLTA * v, r = 0.06 * Math.min(1, t * 6) * (1 - 0.3 * t), y = -0.62 + (alto + 0.62) * t; pts.push(V(x0 + Math.sin(a) * r, y + Math.cos(a) * r * 0.25, 0.022 + Math.cos(a) * 0.032)); }
    espirais.push(tubo(pts, (t) => 0.0185 - 0.007 * t, 300, 7)); ocupa.push([[x0, -0.62], [x0, alto]]);
    for (const l of [-1, 0, 1]) espirais.push(tubo([V(x0, alto, 0.02), V(x0 + l * 0.05, alto + 0.07, 0.012), V(x0 + l * 0.095 + 0.008, alto + 0.15, 0.004)], (t) => 0.0095 - 0.003 * t, 12, 6));
    radiais.push(tubo([V(x0 - 0.03, FIM + 0.1, 0.01), V(x0 + 0.022, -0.92, 0.014), V(x0 - 0.016, -0.8, 0.014), V(x0 + 0.004, -0.6, 0.016)], () => 0.0195, 26, 8)); ocupa.push([[x0, FIM], [x0, -0.6]]);
    retas.push(tubo([V(x0 + 0.004, -0.79, 0.014), V(x0 + 0.06 * v, -0.73, 0.012), V(x0 + 0.1 * v, -0.64, 0.01), V(x0 + 0.105 * v, -0.555, 0.006)], (t) => 0.0125 - 0.004 * t, 20, 7)); ocupa.push([[x0, -0.79], [x0 + 0.1 * v, -0.66]], [[x0 + 0.1 * v, -0.66], [x0 + 0.105 * v, -0.55]]);
  }
  radiais.push(tubo([-0.84, -0.6, -0.43, -0.2, 0.03, 0.25, 0.475, 0.7, 0.84].map((x, i) => V(x, FIM + 0.1 + (i % 2 ? 0.022 : -0.012), 0.008)), () => 0.027, 80, 9));
  g.add(peca('en_espirais', junta(espirais), tecido('#d92f39', { escala: 12 })), peca('en_retas', junta(retas), tecido('#f0703f', { escala: 12 })), peca('ut_miometrio', junta(radiais), tecido('#b3202d', { escala: 12 })));

  // ----- células do estroma e músculo -----
  const cheias = [], densas = [], nF = [], nB = [], musculo = [], livre = (x, y, f) => ocupa.every(([a, b], i) => longeDe(x, y, a, b) > f + (b[1] > 0 ? 0.05 : 0.0));
  const espalhar = (de, ate, r, f) => { const c = r * 2.1; for (let y = -0.9, i = 0; y < 0.9; y += c * 0.87, i++) for (let x = -W + r + (i % 2) * r; x < W - r; x += c) { const u = x + (s() - 0.5) * r * 0.7, v = y + (s() - 0.5) * r * 0.7; if (v > de(u) && v < ate(u) && livre(u, v, 0.022 + r) && perto(u, v) > MEIA + ALTO + r * 0.7) f(u, v); } }; // lado a lado, fora das glândulas e dos vasos
  espalhar((x) => limite(x) + 0.02, (x) => topo(x) - ALTO - 0.02, 0.0165, (x, y) => { const a = s() * 3; cheias.push(posta(x, y, -0.014, a, 0.0165, 0.0125, 0.012)); nF.push(posta(x, y, -0.005, a, 0.0068, 0.006, 0.005)); });
  espalhar((x) => juncao(x) + 0.014, (x) => limite(x) - 0.01, 0.0115, (x, y) => { const a = s() * 3; densas.push(posta(x, y, -0.014, a, 0.013, 0.0078, 0.01)); nB.push(posta(x, y, -0.007, a, 0.0068, 0.0046, 0.005)); });
  for (let y = FIM + 0.016; y < MIO + 0.02; y += 0.019) for (let x = -W + 0.03 + s() * 0.03; x < W - 0.02; x += 0.05) { if (y > juncao(x) - 0.014 || Math.abs(y - FIM - 0.105) < 0.046 || !livre(x, y, 0.026)) continue; musculo.push(posta(x, y, -0.012, Math.sin(x * 6) * Math.sin(y * 14) * 0.7 + (s() - 0.5) * 0.15, 0.026, 0.0075, 0.009)); }
  g.add(pintadas('en_funcional', meiaConta(7, 2), cheias, '#f4ad9c', s), varias('en_funcional', meiaConta(5, 2), tecido('#a8456f', { escala: 2 }), nF), pintadas('en_basal', meiaConta(6, 2), densas, '#ee9f9a', s), varias('en_basal', meiaConta(5, 2), tecido('#7c2453', { escala: 2 }), nB), pintadas('ut_miometrio', meiaConta(6, 2), musculo, '#e58a80', s, { varia: 0.1 }));
  return { grupo: fora };
}

/** As células do endométrio na boca de uma glândula, com o estroma e uma artéria espiral cortada. */
export function criarCelulasDoEndometrio() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(83); fora.add(g); g.rotation.set(0.3, -0.28, 0); g.position.set(0, 0.06, 0.25);
  const X = -0.34, RAIO = 0.3, pts = [], W = 1.02, FIM = -1.02, TOPO = 0.5, ombro = 0.12; // a superfície desce e vira o fundo da glândula
  const ir = (x, y) => pts.push([x, y]);
  for (let x = -W; x < X - RAIO - ombro; x += 0.03) ir(x, TOPO);
  for (let k = 0; k <= 6; k++) ir(X - RAIO - ombro + Math.sin(k / 6 * DUAS) * ombro, TOPO - ombro + Math.cos(k / 6 * DUAS) * ombro);
  for (let y = TOPO - ombro - 0.04; y > -0.3; y -= 0.04) ir(X - RAIO + 0.02 * Math.sin(y * 9), y);
  for (let k = 0; k <= 16; k++) ir(X - Math.cos(k / 16 * Math.PI) * RAIO, -0.3 - Math.sin(k / 16 * Math.PI) * RAIO);
  for (let y = -0.27; y < TOPO - ombro; y += 0.04) ir(X + RAIO + 0.02 * Math.sin(y * 9), y);
  for (let k = 0; k <= 6; k++) ir(X + RAIO + ombro - Math.cos(k / 6 * DUAS) * ombro, TOPO - ombro + Math.sin(k / 6 * DUAS) * ombro);
  for (let x = X + RAIO + ombro + 0.03; x <= W; x += 0.03) ir(x, TOPO + 0.02 * Math.sin((x - X - RAIO - ombro) * 6));
  const C = { id: 'ee_ciliada', alto: 0.205, cor: '#f2a0a0', nucleo: 0.45, corNucleo: '#a83a6c', graos: 6, grao: 0.07, comprido: true, onde: [0.66, 0.9], corGrao: '#d2564f', cilios: 25, cilio: 0.1, corCilio: '#ffeedd' };
  const S = { id: 'ee_secretora', alto: 0.215, cupula: true, cor: '#f6b3a8', nucleo: 0.42, corNucleo: '#8f3a7c', graos: 11, grao: 0.085, onde: [0.06, 1.0], corGrao: '#ffe7ae', microvilos: 25 };
  const FILAS = 4, FUNDO = 0.17, animar = epitelio(g, s, pts, { passo: 0.118, filas: FILAS, fundo: FUNDO, tipo: (i, f) => ((i + f * 2) % 6 === 2 ? 'C' : 'S'), quais: { C, S } });
  const gotas = []; for (let i = 0; i < 60; i++) { const y = -0.3 + s() * 1.12, x = X + 0.02 * Math.sin(y * 9) + (s() - 0.5) * 0.05; gotas.push(posta(x, y, -s() * FILAS * FUNDO * 0.8, 0, 0.01 + s() * 0.011)); }
  g.add(varias('ee_secrecao', new THREE.SphereGeometry(1, 10, 7), tecido('#ffd98a', { escala: 2 }), gotas));

  const P = FILAS * FUNDO, chao = new THREE.Shape([...pts.map(([x, y]) => new THREE.Vector2(x, y)), new THREE.Vector2(W, FIM), new THREE.Vector2(-W, FIM)]);
  g.add(peca('ee_estroma', new THREE.ExtrudeGeometry(chao, { depth: P, bevelEnabled: false }).translate(0, 0, -P - 0.02), tecido('#eeb0a6', { escala: 6, relevo: 0.1, amplo: true })), peca('ee_estroma', tubo(pts.filter((_, i) => i % 2 === 0).map(([x, y]) => V(x, y, -0.014)), () => 0.0125, 170, 7), tecido('#d98aa0', { escala: 12 })));
  const A = [0.52, -0.28], fora1 = vasoCortado(g, 'en_espirais', ...A, 0.13, s, { musculo: 3 });
  const perto = (x, y) => { let m = Infinity; for (let k = 1; k < pts.length; k++) m = Math.min(m, longeDe(x, y, pts[k - 1], pts[k])); return m; }, dentroDaGlandula = (x, y) => y > TOPO || (Math.abs(x - X) < RAIO && y > -0.3) || Math.hypot(x - X, y + 0.3) < RAIO;
  const cheias = [], nC = [], finas = [], nFi = [], postos = [];
  for (let i = 0; i < 9000; i++) { // perto da artéria, células cheias (deciduais); longe dela, fibroblastos finos
    const x = (s() * 2 - 1) * (W - 0.07), y = FIM + 0.06 + s() * (TOPO - FIM - 0.1), d = Math.hypot(x - A[0], y - A[1]) - fora1, cheia = d < 0.24, r = cheia ? 0.058 : 0.046;
    if (d < r * 0.95 || dentroDaGlandula(x, y) || postos.some(([u, v, q]) => Math.hypot(u - x, v - y) < (q + r) * 0.93) || perto(x, y) < r + 0.012) continue;
    postos.push([x, y, r]); const a = cheia ? s() * 3 : (s() - 0.5) * 1.6;
    if (cheia) { cheias.push(posta(x, y, -0.014, a, r, r * 0.84, 0.045)); nC.push(posta(x, y, 0.016, a, r * 0.42, r * 0.38, 0.022)); } else { finas.push(posta(x, y, -0.014, a, r * 1.12, r * 0.42, 0.024)); nFi.push(posta(x, y, 0.002, a, r * 0.44, r * 0.24, 0.014)); }
  }
  g.add(pintadas('ee_estroma', meiaConta(12, 4), cheias, '#f3b18c', s), varias('ee_estroma', meiaConta(9, 3), tecido('#a8456f', { escala: 2 }), nC), pintadas('ee_estroma', meiaConta(9, 3), finas, '#e08a84', s), varias('ee_estroma', meiaConta(8, 3), tecido('#7c2453', { escala: 2 }), nFi));
  return { grupo: fora, animar };
}
