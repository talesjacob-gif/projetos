// Tuba uterina em três camadas: o órgão aberto ao comprido, a parede cortada de través e o epitélio de perto. Modelos esquemáticos feitos por código.
import * as THREE from 'three';
import { tecido } from './materiais.js';
import { V, sorteio, peca, varias } from './celulas.js';
import { VOLTA, curva, suave, junta, meiaConta, coluna, tubo, folha, fita, pintadas, posta, aoLongo, longeDe, vasoCortado, epitelio } from './formas.js';

const DUAS = Math.PI / 2;

/** A tuba inteira, aberta pela frente: a luz fica larga na ampola e as pregas crescem até as fímbrias. */
export function criarTuba() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(31); fora.add(g); g.rotation.set(0.16, -0.2, 0);
  const eixo = curva([V(-1.02, -0.16, 0), V(-0.9, 0.24, 0), V(-0.6, 0.6, 0), V(-0.12, 0.78, 0), V(0.38, 0.64, 0), V(0.64, 0.24, 0), V(0.56, -0.2, 0), V(0.3, -0.56, 0)]);
  const R = (t) => 0.105 + 0.15 * suave(0.28, 0.5, t) + 0.17 * suave(0.8, 1.04, t) + 0.006 * Math.sin(t * 46), dentro = (t) => R(t) - 0.066 + 0.022 * suave(0.28, 0.5, t) + 0.014 * suave(0.8, 1, t);
  const lugar = (t, a, r, z = 0) => { const p = eixo.getPointAt(t), d = eixo.getTangentAt(t); return V(p.x - d.y * Math.cos(a) * r, p.y + d.x * Math.cos(a) * r, z - Math.sin(a) * r); };
  const ISTMO = [0, 0.34], AMPOLA = [0.34, 0.8], FUNIL = [0.8, 1], entre = ([a, b], t) => a + (b - a) * t;

  for (const [id, faixa, pele, carne, n] of [['istmo_tuba', ISTMO, '#dd9680', '#cb6a5e', 50], ['ampola_tuba', AMPOLA, '#e8a68d', '#d6796a', 80], ['infundibulo_tuba', FUNIL, '#e3948c', '#cf6a6c', 34]]) {
    g.add(peca(id, folha((t, k) => lugar(entre(faixa, t), k * Math.PI, R(entre(faixa, t))), n, 20), tecido(pele, { escala: 7, relevo: 0.05 })));
    for (const a of [0, Math.PI]) { // a face do corte: músculo, com a serosa por fora
      g.add(peca(id, folha((t, k) => { const u = entre(faixa, t); return lugar(u, a, dentro(u) + (R(u) - dentro(u)) * k, -0.004); }, n, 2), tecido(carne, { escala: 16, relevo: 0.1, amplo: true })));
      g.add(peca(id, tubo(Array.from({ length: 18 }, (_, i) => lugar(entre(faixa, i / 17), a, R(entre(faixa, i / 17)) - 0.004)), () => 0.0135, n, 7, 1, false), tecido('#f6ded0', { escala: 14, relevo: 0.04 })));
    }
    const fusos = [];
    for (let t = faixa[0] + 0.004; t < faixa[1] - 0.004; t += 0.0115) for (const a of [0, Math.PI]) { const w = R(t) - dentro(t); for (let k = dentro(t) + 0.014; k < R(t) - 0.018; k += 0.0155) { const u = t + (s() - 0.5) * 0.007, p = lugar(u, a, k + (s() - 0.5) * 0.004), d = eixo.getTangentAt(u); fusos.push(posta(p.x, p.y, 0, Math.atan2(d.y, d.x) + (k > R(t) - w * 0.35 ? 0 : (s() - 0.5) * 0.5), 0.0145, 0.005, 0.006)); } }
    g.add(pintadas(id, meiaConta(6, 2), fusos, '#eda08c', s));
  }
  // o começo, cortado junto do útero
  g.add(peca('istmo_tuba', folha((t, k) => lugar(0, k * Math.PI, dentro(0) + (R(0) - dentro(0)) * t), 2, 20), tecido('#cb6a5e', { escala: 16, relevo: 0.1 })));

  // ----- mucosa: o fundo da luz e as pregas, que sobem ao longo dela -----
  g.add(peca('tb_pregas', folha((t, k) => lugar(t, k * Math.PI, dentro(t) - 0.002), 150, 18), tecido('#b9434f', { escala: 8, relevo: 0.06 })));
  const claras = [], escuras = [];
  const prega = (a0, de, alta, n, fase) => folha((t, k) => { // sobe da parede até a crista, ondulada, e desce do outro lado
    const u = de + (1 - de) * t, f = Math.abs(k - 0.5) * 2, h = alta * (0.3 + 0.7 * suave(0.3, 0.56, u)) * (0.3 + 0.7 * Math.sin(a0)) * Math.min(1, t * 14 + 0.05) * (1 + 0.1 * Math.sin(u * 150 + fase)), r = dentro(u);
    const onda = (0.05 * Math.sin(u * 62 + fase) + 0.06 * Math.sin(u * 165 + fase * 2) * suave(0.3, 0.5, u)) * (1 - f * f);
    return lugar(u, a0 + onda + (k - 0.5) * 0.17, (r - 0.005) * (1 - h * Math.sqrt(1 - f ** 3)), 0);
  }, n, 8);
  for (let i = 0; i < 15; i++) { const a = 0.16 + (i / 14) * (Math.PI - 0.32), curta = i % 2; (curta ? escuras : claras).push(prega(a, curta ? 0.3 : 0.01, curta ? 0.44 : 0.68, 230, i * 1.7)); }
  g.add(peca('tb_pregas', junta(claras), tecido('#ee8f8b', { escala: 15, relevo: 0.07 })), peca('tb_pregas', junta(escuras), tecido('#dd6a78', { escala: 15, relevo: 0.07 })));

  // ----- fímbrias: a borda do funil se abre em franjas -----
  const fim = eixo.getPointAt(1), T = eixo.getTangentAt(1), franjas = [[], []], nervuras = [];
  const franja = (a, r0, comp, larg, tom) => { // abre-se para os lados e para a frente, como pétalas
    const d = lugar(1, a, 1).sub(fim), abre = V(d.x, d.y, d.z * 0.35), lado = d.clone().cross(T).addScaledVector(abre, 0.9 * Math.cos(a)).normalize(), b = s() * 6, fora = r0 / R(1), c = curva([0, 0.25, 0.5, 0.75, 1].map((k) => fim.clone().addScaledVector(d, r0 * 0.96).addScaledVector(T, -0.03).addScaledVector(abre, comp * (0.25 * k + 0.55 * k * k) * fora).addScaledVector(T, comp * (1.05 * k - 0.25 * k * k)).addScaledVector(lado, comp * 0.1 * Math.sin(k * 4 + b) * k)));
    const w = (t) => larg * (0.62 + 0.55 * Math.sin(Math.min(1, t * 1.02) * Math.PI) ** 0.7) * (1 + 0.16 * Math.sin(t * 21 + b)) * (t > 0.85 ? Math.sqrt(Math.max(0.03, (1 - t) / 0.15)) : 1);
    franjas[tom].push(fita(c, () => lado, w, (t) => 0.016 + 0.014 * (1 - t), 30, 10));
    for (const k of [-0.5, 0, 0.5]) nervuras.push(tubo([0.03, 0.3, 0.6, 0.88].map((t) => { const q = c.getTangentAt(t), l = lado.clone().addScaledVector(q, -lado.dot(q)).normalize(), cima = q.clone().cross(l); if (cima.z < 0) cima.negate(); return c.getPointAt(t).addScaledVector(l, k * w(t)).addScaledVector(cima, (0.016 + 0.014 * (1 - t)) * 0.86); }), (t) => 0.009 * (1 - 0.5 * t), 14, 5));
  };
  for (let i = 0; i < 17; i++) franja(-0.2 + (i / 16) * (Math.PI + 0.4), R(1), 0.34 + s() * 0.13, 0.058, i % 2);
  for (let i = 0; i < 11; i++) franja((i + 0.5) / 11 * Math.PI, R(1) * 0.72, 0.25 + s() * 0.1, 0.046, (i + 1) % 2);
  g.add(peca('fimbrias', junta(franjas[0]), tecido('#e2707c', { escala: 12, relevo: 0.06 })), peca('fimbrias', junta(franjas[1]), tecido('#ef8d8b', { escala: 12, relevo: 0.06 })), peca('fimbrias', junta(nervuras), tecido('#f7a7a0', { escala: 12 })));
  return { grupo: fora };
}

/** A ampola cortada de través: pregas ramificadas que quase fecham a luz, e a parede fina em volta. */
export function criarParedeDaTuba() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(41); fora.add(g); g.rotation.set(0.15, -0.28, 0);
  const torto = (a) => 1 + 0.03 * Math.sin(2 * a + 1) + 0.018 * Math.sin(3 * a), em = (a, r) => [Math.cos(a) * r * torto(a), Math.sin(a) * r * torto(a)], FIM = 1.15, LONGA = 1.05, CIRC = 0.9, MUC = 0.82, FUNDO = 0.62;
  const faixa = (r0, r1, z) => folha((t, k) => { const [x, y] = em(t * VOLTA, r0 + (r1 - r0) * k); return V(x, y, z); }, 140, 2), cano = (r, z0, z1) => folha((t, k) => { const [x, y] = em(t * VOLTA, r); return V(x, y, z0 + (z1 - z0) * k); }, 140, 4), anel = (r, z, e) => new THREE.TubeGeometry(curva(Array.from({ length: 70 }, (_, i) => { const [x, y] = em(i / 70 * VOLTA, r); return V(x, y, z); }), true), 170, e, 7, true);
  g.add(peca('tb_serosa', cano(FIM, -0.01, -FUNDO), tecido('#ecc3b2', { escala: 6, relevo: 0.06 })), peca('tb_serosa', folha((t, k) => { const [x, y] = em(t * VOLTA, FIM * k); return V(x, y, -FUNDO); }, 60, 2), tecido('#d9a294', { escala: 6 })), peca('tb_serosa', anel(FIM - 0.006, -0.006, 0.019), tecido('#fae6da', { escala: 14, relevo: 0.04 })),
    peca('tb_longitudinal', faixa(LONGA - 0.005, FIM - 0.01, -0.02), tecido('#d99a8a', { escala: 13, relevo: 0.1, amplo: true })), peca('tb_circular', faixa(CIRC, LONGA - 0.005, -0.016), tecido('#b9525a', { escala: 13, relevo: 0.1, amplo: true })), peca('tb_lamina', faixa(MUC, CIRC, -0.012), tecido('#f0c3b0', { escala: 13, relevo: 0.08, amplo: true })));

  const vasos = [[0.5, 1], [1.45, 0], [2.5, 1], [3.5, 0], [4.35, 1], [5.5, 0]].map(([a, arteria]) => [...em(a, 1.088), arteria]);
  for (const [x, y, arteria] of vasos) g.add(peca('tb_serosa', new THREE.TorusGeometry(arteria ? 0.024 : 0.03, arteria ? 0.011 : 0.006, 8, 20).translate(x, y, 0), tecido(arteria ? '#d2323b' : '#4f72bf', { escala: 12 })), peca('tb_serosa', new THREE.CircleGeometry(0.027, 18).translate(x, y, -0.002), tecido(arteria ? '#7d1b26' : '#2c3f78', { escala: 12 })));
  const feixes = [], circular = [], soltas = [];
  for (let r = LONGA + 0.016; r < FIM - 0.022; r += 0.019) for (let i = 0, n = Math.round(r * VOLTA / 0.021); i < n; i++) { const a = (i + s() * 0.5) / n * VOLTA, [x, y] = em(a, r); if (Math.sin(a * 21 + r * 9) < -0.62 || vasos.some(([u, v]) => Math.hypot(x - u, y - v) < 0.05)) continue; feixes.push(posta(x, y, -0.014, 0, 0.0085 + s() * 0.002)); } // cortadas de través: pontinhos
  for (let r = CIRC + 0.012; r < LONGA - 0.014; r += 0.0165) for (let i = 0, n = Math.round(r * VOLTA / 0.074), a0 = s(); i < n; i++) { const a = (i + a0) / n * VOLTA, [x, y] = em(a, r); circular.push(posta(x, y, -0.01, a + DUAS + (s() - 0.5) * 0.12, 0.034, 0.0072, 0.008)); } // ao comprido: fusos
  g.add(pintadas('tb_longitudinal', meiaConta(6, 2), feixes, '#c9616a', s), pintadas('tb_circular', meiaConta(7, 2), circular, '#ea8f86', s));

  // ----- pregas: um tronco por prega, com ramos dos dois lados, sem encostar nas vizinhas -----
  const ALTO = 0.04, LARG = 0.027, ramos = [], sobra = (x, y, menos) => { let m = Infinity; ramos.forEach((r, i) => { if (i !== menos) for (let k = 1; k < r.p.length; k++) m = Math.min(m, longeDe(x, y, r.p[k - 1], r.p[k]) - r.c); }); return m; };
  const crescer = (p0, dir, comp, c, mae) => { // avança enquanto houver espaço para ela e para as células dela
    const p = [p0]; let a = dir; const vira = (s() - 0.5) * 2.4;
    for (let l = 0; l < comp; l += 0.03) { a += (vira * 0.03 + (s() - 0.5) * 0.12); const u = p.at(-1), x = u[0] + Math.cos(a) * 0.03, y = u[1] + Math.sin(a) * 0.03; if (sobra(x + Math.cos(a) * ALTO, y + Math.sin(a) * ALTO, mae) < c + ALTO * 2 + 0.012 || Math.hypot(x, y) > MUC - ALTO * 2.6 && l > 0.1) break; p.push([x, y]); }
    return p;
  };
  for (let i = 0; i < 9; i++) { const a = (i + (s() - 0.5) * 0.25) / 9 * VOLTA, p = crescer(em(a, MUC + 0.01), a + Math.PI + (s() - 0.5) * 0.3, [0.74, 0.5, 0.62][i % 3], 0.02, -1); ramos.push({ p, c: 0.02 }); }
  for (let nivel = 0, de = 0; nivel < 2; nivel++) { const ate = ramos.length; for (let m = de; m < ate; m++) { const { p } = ramos[m]; for (let k = nivel ? 2 : 4, l = m % 2 ? 1 : -1; k < p.length - 1; k += nivel ? 3 : 2, l = -l) { const a = Math.atan2(p[k][1] - p[k - 1][1], p[k][0] - p[k - 1][0]) + l * (1.0 + s() * 0.3), r = crescer(p[k], a, nivel ? 0.16 : 0.3, 0.0115, m); if (r.length > 3) ramos.push({ p: r, c: 0.0115 }); } } de = ate; }
  const celulas = [], nucleos = [], lamina = [], parede = [], capilares = [], tecidoSolto = [];
  const celula = (x, y, a) => { celulas.push(posta(x, y, 0, a, LARG * 0.48, ALTO * 0.5, 0.016)); nucleos.push(posta(x + Math.sin(a) * ALTO * 0.1, y - Math.cos(a) * ALTO * 0.1, 0.0125, a, LARG * 0.25, ALTO * 0.22, 0.009)); };
  const chapa = (A, B, c, z) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), x = -dy / l * c, y = dx / l * c, e = 0.25; return new THREE.ShapeGeometry(new THREE.Shape([[A[0] - dx * e + x, A[1] - dy * e + y], [B[0] + dx * e + x, B[1] + dy * e + y], [B[0] + dx * e - x, B[1] + dy * e - y], [A[0] - dx * e - x, A[1] - dy * e - y]].map(([u, v]) => new THREE.Vector2(u, v)))).translate(0, 0, z); };
  ramos.forEach(({ p, c }, i) => {
    for (let k = 1; k < p.length; k++) lamina.push(chapa(p[k - 1], p[k], c + 0.004, -0.004));
    for (const l of [-1, 1]) {
      for (const [x, y, dx, dy] of aoLongo(p, LARG)) { const nx = -dy * l, ny = dx * l, u = x + nx * (c + ALTO * 0.5), v = y + ny * (c + ALTO * 0.5); if (sobra(u, v, i) < ALTO * 0.5 || Math.hypot(u, v) > (MUC - ALTO * 0.8) * torto(Math.atan2(v, u))) continue; celula(u, v, Math.atan2(ny, nx) - DUAS); }
      const w = c + ALTO * 0.86; // a prega continua para o fundo
      parede.push(folha((t, k) => { const j = Math.min(p.length - 2, Math.floor(t * (p.length - 1))), f = t * (p.length - 1) - j, [ax, ay] = p[j], [bx, by] = p[j + 1], n = Math.hypot(bx - ax, by - ay); return V(ax + (bx - ax) * f - (by - ay) / n * l * w, ay + (by - ay) * f + (bx - ax) / n * l * w, -0.012 - k * (FUNDO - 0.06)); }, p.length * 2, 1));
    }
    const [ax, ay] = p.at(-2), [bx, by] = p.at(-1), a = Math.atan2(by - ay, bx - ax); // a ponta é arredondada
    for (const k of [-1.15, -0.4, 0.4, 1.15]) celula(bx + Math.cos(a + k) * (c + ALTO * 0.5), by + Math.sin(a + k) * (c + ALTO * 0.5), a + k - DUAS);
    parede.push(folha((t, k) => V(bx + Math.cos(a - DUAS + t * Math.PI) * (c + ALTO * 0.86), by + Math.sin(a - DUAS + t * Math.PI) * (c + ALTO * 0.86), -0.012 - k * (FUNDO - 0.06)), 8, 1));
    if (c > 0.015) for (const [x, y] of aoLongo(p, 0.085)) capilares.push(posta(x, y, 0.002, 0, 0.0105, 0.0105, 0.008)); // a lâmina própria tem muitos vasos
    for (const [x, y, dx, dy] of aoLongo(p, 0.04)) tecidoSolto.push(posta(x + dy * 0.006, y - dx * 0.006, -0.001, Math.atan2(dy, dx), 0.011, 0.0032, 0.004));
  });
  for (let i = 0, n = Math.round(MUC * VOLTA / LARG); i < n; i++) { const a = i / n * VOLTA, [x, y] = em(a, MUC - ALTO * 0.5); if (sobra(x, y, -1) > ALTO * 0.6) celula(x, y, a + DUAS); }
  for (let r = MUC + 0.014; r < CIRC - 0.008; r += 0.02) for (let i = 0, n = Math.round(r * VOLTA / 0.06), a0 = s(); i < n; i++) { const a = (i + a0) / n * VOLTA, [x, y] = em(a, r); (i % 9 ? tecidoSolto : capilares).push(i % 9 ? posta(x, y, -0.008, a + DUAS + (s() - 0.5) * 0.8, 0.016, 0.0045, 0.005) : posta(x, y, -0.008, 0, 0.013, 0.013, 0.01)); }
  g.add(peca('tb_lamina', junta(lamina), tecido('#f5cdb8', { escala: 12, relevo: 0.06 })), pintadas('tb_lamina', meiaConta(6, 2), tecidoSolto, '#c98474', s), varias('tb_lamina', meiaConta(8, 3), tecido('#d2323b', { escala: 2 }), capilares),
    peca('tb_epitelio', cano(MUC - ALTO * 0.9, -0.012, -FUNDO + 0.02), tecido('#a53f50', { escala: 9, relevo: 0.06 })), peca('tb_epitelio', junta(parede), tecido('#b74d5e', { escala: 9, relevo: 0.07 })), peca('tb_epitelio', folha((t, k) => { const [x, y] = em(t * VOLTA, MUC * k); return V(x, y, -FUNDO + 0.03); }, 60, 2), tecido('#5e1f2d', { escala: 9 })),
    pintadas('tb_epitelio', coluna(8, 2), celulas, '#f08a94', s), varias('tb_epitelio', meiaConta(6, 2), tecido('#8d2f5e', { escala: 2 }), nucleos));
  return { grupo: fora };
}

/** O epitélio de perto: células ciliadas, secretoras e intercalares sobre a lâmina própria. Os cílios batem para o lado do útero. */
export function criarCelulasDaTuba() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(53); fora.add(g); g.rotation.set(0.34, -0.3, 0); g.position.set(0, 0.06, 0.25);
  const base = (x) => -0.12 + 0.05 * Math.sin(x * 2.3 + 0.6), pts = Array.from({ length: 50 }, (_, i) => { const x = -1.02 + i / 49 * 2.04; return [x, base(x)]; }), FILAS = 4, FUNDO = 0.2, ORDEM = 'CSSCSICSSS'; // 30% ciliadas, 60% secretoras
  const animar = epitelio(g, s, pts, { passo: 0.186, filas: FILAS, fundo: FUNDO, tipo: (i, f) => ORDEM[(i + f * 4) % 10], quais: {
    C: { id: 'te_ciliada', alto: 0.62, cor: '#f2a0a0', nucleo: 0.52, corNucleo: '#a83a6c', graos: 20, grao: 0.05, comprido: true, onde: [0.6, 0.9], corGrao: '#d2564f', cilios: 36, cilio: 0.24, corCilio: '#ffeedd' },
    S: { id: 'te_secretora', alto: 0.66, cupula: true, cor: '#f3bf72', nucleo: 0.36, corNucleo: '#8f4a86', graos: 34, grao: 0.062, onde: [0.55, 1.02], corGrao: '#fff0c2', microvilos: 36 },
    I: { id: 'te_intercalar', alto: 0.6, larg: 0.78, cor: '#a97fb4', nucleo: 0.45, corNucleo: '#4e2a63' } } });
  const gotas = []; for (let i = 0; i < 26; i++) { const x = -0.95 + s() * 1.9; gotas.push(posta(x, base(x) + 0.86 + s() * 0.22, -s() * FILAS * FUNDO * 0.9, 0, 0.012 + s() * 0.016)); }
  g.add(varias('te_secretora', new THREE.SphereGeometry(1, 10, 7), tecido('#ffe3a1', { escala: 2 }), gotas));

  // lâmina própria: tecido frouxo, com vasos
  const P = FILAS * FUNDO, FIM = -0.95, chao = new THREE.Shape([...pts.map(([x, y]) => new THREE.Vector2(x, y - 0.012)), new THREE.Vector2(1.02, FIM), new THREE.Vector2(-1.02, FIM)]);
  g.add(peca('te_lamina', new THREE.ExtrudeGeometry(chao, { depth: P, bevelEnabled: false }).translate(0, 0, -P - 0.02), tecido('#eeb7a6', { escala: 6, relevo: 0.1, amplo: true })), peca('te_lamina', tubo(pts.filter((_, i) => i % 4 === 0 || i === 49).map(([x, y]) => V(x, y - 0.02, -0.012)), () => 0.016, 70, 7), tecido('#d98aa0', { escala: 12 })));
  const V1 = vasoCortado(g, 'te_vasos', 0.36, -0.56, 0.15, s), V2 = vasoCortado(g, 'te_vasos', -0.62, -0.43, 0.1, s), longe = (x, y, f) => Math.hypot(x - 0.36, y + 0.56) > V1 + f && Math.hypot(x + 0.62, y + 0.43) > V2 + f;
  const celulas = [], nucleos = [], fibras = [], postos = [];
  for (let i = 0; i < 900 && celulas.length < 46; i++) { const x = -0.92 + s() * 1.84, y = FIM + 0.06 + s() * (base(x) - FIM - 0.16); if (!longe(x, y, 0.09) || postos.some(([u, v]) => Math.hypot(u - x, (v - y) * 1.6) < 0.17)) continue; postos.push([x, y]); const a = (s() - 0.5) * 1.1; celulas.push(posta(x, y, -0.012, a, 0.085, 0.026, 0.024)); nucleos.push(posta(x, y, 0.005, a, 0.032, 0.016, 0.014)); }
  for (let i = 0; i < 30; i++) { const x = -0.95 + s() * 1.5, y = FIM + 0.05 + s() * (base(x) - FIM - 0.14), a = (s() - 0.5) * 0.9, c = [0, 0.33, 0.66, 1].map((k) => V(x + k * 0.36, y + Math.sin(a) * k * 0.2 + 0.02 * Math.sin(k * 9 + i), -0.013)); if (c.every((p) => p.x < 0.99 && p.y > FIM + 0.02 && p.y < base(p.x) - 0.05 && longe(p.x, p.y, 0.02))) fibras.push(tubo(c, () => 0.0055, 12, 5)); }
  g.add(peca('te_lamina', junta(fibras), tecido('#fbe2d3', { escala: 9 })), pintadas('te_lamina', meiaConta(9, 3), celulas, '#d9776f', s), varias('te_lamina', meiaConta(8, 3), tecido('#7d2c55', { escala: 2 }), nucleos));
  return { grupo: fora, animar };
}
