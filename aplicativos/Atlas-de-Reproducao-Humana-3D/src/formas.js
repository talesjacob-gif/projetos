// Formas usadas pelos órgãos e tecidos em corte: tubos que afinam, lâminas, células lado a lado. Tudo feito por código.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido } from './materiais.js';
import { V, peca, varias } from './celulas.js';

export const VOLTA = Math.PI * 2, Z = V(0, 0, 1);
export const curva = (pts, fecha = false) => new THREE.CatmullRomCurve3(pts, fecha);
export const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const junta = (g) => mergeGeometries(g.map((x) => (x.index ? x.toNonIndexed() : x)));
/** Conta redonda só do lado que se vê, virada para +Z: metade dos triângulos de uma esfera. */
export const meiaConta = (n, m) => new THREE.SphereGeometry(1, n, m, 0, VOLTA, 0, Math.PI * 0.62).rotateX(Math.PI / 2);
/** Como a meia conta, mas de cantos retos: uma célula em coluna vista no corte, de -1 a 1. */
export function coluna(n = 10, m = 3) {
  const geo = meiaConta(n, m), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), c = Math.hypot(x, y); if (c > 1e-6) { const k = c / (Math.abs(x) ** 4 + Math.abs(y) ** 4) ** 0.25; p.setXY(i, x * k, y * k); } }
  geo.computeVertexNormals(); return geo;
}
/** Tubo que muda de grossura no caminho; as pontas fecham. */
export function tubo(pts, raio, n, lados = 8, achata = 1, fecha = true) {
  const c = curva(pts), geo = new THREE.TubeGeometry(c, n, 1, lados), p = geo.attributes.position, o = V(0, 0, 0), v = V(0, 0, 0);
  for (let i = 0, k = 0; i <= n; i++) {
    c.getPointAt(i / n, o); const f = raio(i / n) * (!fecha ? 1 : i === 0 || i === n ? 0.05 : i === 1 || i === n - 1 ? 0.8 : 1);
    for (let j = 0; j <= lados; j++, k++) { v.fromBufferAttribute(p, k).sub(o).multiplyScalar(f); v.z *= achata; v.add(o); p.setXYZ(k, v.x, v.y, v.z); }
  }
  if (achata !== 1 || n < 60) geo.computeVertexNormals();
  return geo;
}
/** Malha de uma grade de pontos: `f(u, v)` com u e v de 0 a 1. */
export function folha(f, nu, nv) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); pos.push(p.x, p.y, p.z); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; idx.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const n = geo.attributes.normal, l = nv + 1; // onde a grade se fecha num ponto não há direção: vale a do vizinho
  for (let i = 0; i < n.count; i++) if (Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) < 0.5) for (const k of [i + l, i - l, i + 1, i - 1, i + l + 1, i - l - 1]) if (k >= 0 && k < n.count && Math.hypot(n.getX(k), n.getY(k), n.getZ(k)) > 0.9) { n.setXYZ(i, n.getX(k), n.getY(k), n.getZ(k)); break; }
  return geo;
}
/** Lâmina macia ao longo de um caminho: `lado(t)` é para onde ela se abre, com meia largura e meia espessura. */
export const fita = (c, lado, larg, esp, n, m = 8) => folha((t, k) => {
  const p = c.getPointAt(t), T = c.getTangentAt(t), l = lado(t).clone(); l.addScaledVector(T, -l.dot(T)).normalize();
  const a = k * VOLTA; return p.addScaledVector(l, Math.cos(a) * larg(t)).addScaledVector(T.cross(l), Math.sin(a) * esp(t));
}, n, m);
/** Peças repetidas com a cor um pouco diferente em cada uma. */
export function pintadas(id, geo, lista, base, s, { varia = 0.07, sombra = null, ...opcoes } = {}) {
  const m = varias(id, geo, tecido('#ffffff', { escala: 1.6, relevo: 0.03, ...opcoes }), lista), cor = new THREE.Color();
  lista.forEach((x, i) => m.setColorAt(i, cor.set(base).offsetHSL((s() - 0.5) * 0.02, 0, (s() - 0.5) * varia).multiplyScalar(sombra ? sombra(x.elements) : 1)));
  return m;
}
const giro = new THREE.Quaternion();
/** Matriz de uma peça no plano do corte, girada de `a`. */
export const posta = (x, y, z, a, ex, ey = ex, ez = ex) => new THREE.Matrix4().compose(V(x, y, z), giro.setFromAxisAngle(Z, a), V(ex, ey, ez));
/** Pontos a passos iguais num caminho, com a tangente: [x, y, dx, dy]. */
export function aoLongo(pts, passo) {
  const r = []; let falta = passo / 2;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay); if (!l) continue;
    for (; falta <= l; falta += passo) r.push([ax + (bx - ax) * falta / l, ay + (by - ay) * falta / l, (bx - ax) / l, (by - ay) / l]);
    falta -= l;
  }
  return r;
}
export const longeDe = (x, y, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, k = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - dx * k, y - ay - dy * k); };
/** Vaso cortado de través: a parede, a luz e as hemácias. `musculo` é quantas voltas de células musculares. */
export function vasoCortado(g, id, x, y, r, s, { musculo = 0, cor = '#d2323b', z = 0 } = {}) {
  const em = (k, a) => [x + Math.cos(a) * k, y + Math.sin(a) * k], voltas = [], dentro = [], nucleos = [], hemacias = [], passo = r * 0.2;
  const fora = r + musculo * passo + passo * 0.5;
  for (let c = 0; c < musculo; c++) { const k = r + (c + 0.55) * passo, n = Math.round(k * VOLTA / (r * 0.72)); for (let i = 0; i < n; i++) { const a = (i + c * 0.5) / n * VOLTA, [px, py] = em(k, a); voltas.push(posta(px, py, z + 0.004, a + Math.PI / 2, r * 0.37, passo * 0.47, passo * 0.5)); } }
  const n = 9; for (let i = 0; i < n; i++) { const a = i / n * VOLTA, [px, py] = em(r * 0.93, a); dentro.push(posta(px, py, z + 0.006, a + Math.PI / 2, r * 0.34, r * 0.085, r * 0.12)); nucleos.push(posta(px, py, z + 0.006 + r * 0.08, a + Math.PI / 2, r * 0.13, r * 0.06, r * 0.07)); }
  for (const [k, a] of [[0, 0], [0.5, 0.5], [0.54, 1.9], [0.5, 3.2], [0.55, 4.4], [0.52, 5.5]]) { const [px, py] = em(r * k, a); hemacias.push(new THREE.Matrix4().compose(V(px, py, z + r * 0.02 + s() * r * 0.1), new THREE.Quaternion().setFromEuler(new THREE.Euler(s() * 1.1 - 0.5, s() * 1.1 - 0.5, 0)), V(r * 0.235, r * 0.235, r * 0.1))); }
  g.add(peca(id, new THREE.CircleGeometry(fora, 36).translate(x, y, z - 0.004), tecido('#a8404a', { escala: 14 })), peca(id, new THREE.CircleGeometry(r * 0.9, 30).translate(x, y, z), tecido('#6d1a24', { escala: 14 })));
  if (musculo) g.add(pintadas(id, meiaConta(8, 3), voltas, cor, s));
  g.add(pintadas(id, meiaConta(8, 3), dentro, '#f3a79b', s), varias(id, meiaConta(6, 2), tecido('#8a2f45', { escala: 2 }), nucleos), varias(id, new THREE.SphereGeometry(1, 12, 8), tecido('#e23a3f', { escala: 2 }), hemacias));
  return fora;
}

/** Cílio: fio curvo, com a base na origem, para cima. */
const cilio = () => tubo([V(0, 0, 0), V(0.05, 0.35, 0), V(0.02, 0.7, 0), V(-0.12, 1, 0)], (t) => 0.05 * (1 - 0.55 * t), 6, 4);
/** Células em coluna, lado a lado sobre um caminho e em várias filas para o fundo. `tipos` diz de que tipo é cada uma; `quais` descreve cada tipo.
 *  Devolve quem move os cílios. */
export function epitelio(g, s, pts, { passo, filas, fundo, tipo, quais }) {
  const cortes = {}, por = {}, batem = {}, q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  for (const k of Object.keys(quais)) { por[k] = { corpos: {}, nucleos: [], nucleolos: [], graos: [], pes: [], fios: [] }; batem[k] = []; }
  const forma = (larg, cupula, afina = 0) => cortes[`${larg}${cupula}${afina}`] ??= (() => { // `afina`: quanto o alto é mais estreito que a base. Largura e altura 1, base na origem, a face do corte em z = 0
    const f = new THREE.Shape(), w = 0.5 * larg, e = 0.16; f.moveTo(-w * 0.86, 0); f.lineTo(w * 0.86, 0); f.quadraticCurveTo(w, 0, w, 0.05); f.lineTo(w, 1 - (cupula ? 0.14 : 0.05));
    if (cupula) f.bezierCurveTo(w, 1.02, w * 0.5, 1.1, 0, 1.1).bezierCurveTo(-w * 0.5, 1.1, -w, 1.02, -w, 0.86); else f.quadraticCurveTo(w, 1, w * 0.8, 1).lineTo(-w * 0.8, 1).quadraticCurveTo(-w, 1, -w, 0.95);
    f.lineTo(-w, 0.05); f.quadraticCurveTo(-w, 0, -w * 0.86, 0);
    const geo = new THREE.ExtrudeGeometry(f, { depth: 1 - e, bevelEnabled: true, bevelThickness: e / 2, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -1 + e / 2), p = geo.attributes.position; if (afina) { for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - afina * p.getY(i))); geo.computeVertexNormals(); } return geo;
  })();
  for (let fila = 0; fila < filas; fila++) aoLongo(pts, passo).forEach(([x0, y0, dx, dy], i, todas) => {
    const k = tipo(i, fila, x0, y0), t = quais[k]; if (!t) return;
    // onde a superfície se fecha sobre si, o alto das células se afunila, para uma não entrar na outra
    const vira = (o) => (o ? Math.max(0, dx * o[3] * o[4] - dy * o[2] * o[4]) : 0), antes = todas[i - 1], depois = todas[i + 1], dobra = Math.max(vira(depois && [...depois, 1]), vira(antes && [...antes, -1])), afina = dobra < 0.005 ? 0 : Math.min(0.72, Math.ceil(t.alto * 1.12 * dobra / passo / 0.09) * 0.09);
    const a = Math.atan2(dy, dx), h = t.alto * (0.95 + s() * 0.1), z = -fila * fundo, p = por[k], nx = -dy, ny = dx, no = (u, v, w) => [x0 + dx * u * passo + nx * v * h, y0 + dy * u * passo + ny * v * h, z + w];
    (p.corpos[afina] ??= []).push(posta(x0, y0, z, a, passo * 0.95, h, fundo * 0.98));
    if (!fila) {
      const v = (t.nucleo + (s() - 0.5) * 0.06) * (1 - afina * 0.3), r = passo * 0.3 * (t.larg ?? 1) * (1 - afina * v); let [px, py, pz] = no(0, v, 0.002);
      p.nucleos.push(posta(px, py, pz, a, r, r * 1.45, r * 0.75)); p.nucleolos.push(posta(px + nx * r * 0.4, py + ny * r * 0.4, pz + r * 0.62, a, r * 0.28));
      for (let n = 0; n < (t.graos ?? 0); n++) { const w = t.onde[0] + s() * (t.onde[1] - t.onde[0]), u = (s() - 0.5) * 0.66 * (t.larg ?? 1) * (1 - afina * w); if (Math.hypot(u * passo, (w - v) * h) < r * 1.5) continue; [px, py, pz] = no(u, w, 0.004); p.graos.push(posta(px, py, pz, a + s() * 2, passo * t.grao * (0.8 + s() * 0.5), passo * t.grao * (t.comprido ? 0.5 : 0.9), passo * t.grao * 0.8)); }
      if (t.cilios) for (let n = 0; n < 7; n++) { [px, py, pz] = no((n / 6 - 0.5) * 0.72 * (1 - afina), 0.93, 0.004); p.pes.push(posta(px, py, pz, a, passo * 0.032, passo * 0.075, passo * 0.035)); }
    }
    const fios = t.cilios ?? t.microvilos ?? 0, l = Math.round(Math.sqrt(fios)); // cílios ou microvilosidades no alto da célula
    for (let m = 0; m < l; m++) for (let n = 0; n < l; n++) {
      const u = ((m + 0.5) / l - 0.5) * 0.84 * (t.larg ?? 1) * (1 - afina), w = ((n + 0.5) / l) * 0.9 + 0.05, [px, py] = no(u, t.cilios ? 0.985 : 1.085 - Math.abs(u) ** 2.4 * 0.75, 0), c = { p: V(px, py, z - w * fundo), a, fase: (x0 * 5 + y0 * 2) - w * fundo * 3 + s() * 0.5, e: t.cilios ? t.cilio * (0.9 + s() * 0.2) : passo * 0.1 };
      if (t.cilios) batem[k].push(c); else p.fios.push(posta(px, py, c.p.z, a, passo * 0.02, c.e, passo * 0.02));
    }
  });
  const movem = [];
  for (const [k, t] of Object.entries(quais)) {
    const p = por[k]; if (!Object.keys(p.corpos).length) continue;
    for (const [a, onde] of Object.entries(p.corpos)) g.add(pintadas(t.id, forma(t.larg ?? 1, t.cupula, +a), onde, t.cor, s, { varia: 0.05, escala: 3, relevo: 0.03 }));
    g.add(varias(t.id, meiaConta(12, 5), tecido(t.corNucleo, { escala: 2.5, relevo: 0.06 }), p.nucleos), varias(t.id, meiaConta(7, 2), tecido('#4d1838', { escala: 2 }), p.nucleolos));
    if (p.graos.length) g.add(varias(t.id, meiaConta(6, 2), tecido(t.corGrao, { escala: 2 }), p.graos));
    if (p.pes.length) g.add(varias(t.id, meiaConta(6, 2), tecido('#7a2f4f', { escala: 2 }), p.pes));
    if (p.fios.length) g.add(varias(t.id, new THREE.CylinderGeometry(0.7, 1, 1, 5, 1, true).translate(0, 0.5, 0), tecido(t.cor, { escala: 2 }), p.fios));
    if (batem[k].length) {
      const m = new THREE.Matrix4(), e = V(1, 1, 1), lista = batem[k], por1 = (c, t) => { const f = Math.sin(t * 5.2 - c.fase), b = 0.1 + 0.42 * (f > 0 ? f : f * 0.8); return m.compose(c.p, q.setFromAxisAngle(Z, c.a + b).multiply(q2.setFromAxisAngle(V(1, 0, 0), 0.1 * Math.sin(c.fase * 7))), e.setScalar(c.e)); };
      const fios = varias(t.id, cilio(), tecido(t.corCilio, { escala: 2 }), lista.map((c) => por1(c, 0).clone())); fios.userData.mole = true; g.add(fios); // mole: dobra-se por cima das vizinhas
      movem.push((x) => { lista.forEach((c, i) => fios.setMatrixAt(i, por1(c, x))); fios.instanceMatrix.needsUpdate = true; });
    }
  }
  return (t) => movem.forEach((f) => f(t));
}
