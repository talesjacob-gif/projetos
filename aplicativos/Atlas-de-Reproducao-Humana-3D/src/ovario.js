// Ovário em corte e o folículo maduro de perto: as camadas entre o órgão e o ovócito. Modelos esquemáticos feitos por código.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido, membrana } from './materiais.js';
import { V, sorteio, direcoes, peca, varias, bolha } from './celulas.js';

const VOLTA = Math.PI * 2;
const bola = (x, y, z, r, achata = 1) => new THREE.SphereGeometry(r, 18, 12).scale(1, 1, achata).translate(x, y, z);
const anel = (x, y, z, r, grosso) => new THREE.TorusGeometry(r, grosso, 8, 36).translate(x, y, z);
/** Conta redonda só do lado que se vê, virada para +Z: metade dos triângulos de uma esfera. */
const meiaConta = (n, m) => new THREE.SphereGeometry(1, n, m, 0, VOLTA, 0, Math.PI * 0.62).rotateX(Math.PI / 2);
const junta = (g) => mergeGeometries(g.map((x) => (x.index ? x.toNonIndexed() : x)));

/** Ovário cortado ao meio, com volume: a casca por trás, a face do corte com as células do córtex e cada folículo escavado nela. */
export function criarOvario() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(5), A = 1, B = 0.7, C = 0.62, q = new THREE.Quaternion(), Z = V(0, 0, 1), cor = new THREE.Color();
  fora.add(g); g.rotation.set(0.2, -0.3, 0); // de três quartos: a espessura aparece
  // folículos, do menor ao maior, e o corpo lúteo. Cada um abre um furo na face do corte
  const MADURO = { x: 0.47, y: 0.2, r: 0.315 }, LUTEO = { x: 0.42, y: -0.37, r: 0.17 };
  const CRESCEM = [[-0.5, 0.42, 0.06, 1], [-0.68, -0.27, 0.072, 1], [-0.46, -0.42, 0.098, 2], [-0.15, -0.47, 0.13, 3], [-0.13, 0.43, 0.15, 3]].map(([x, y, r, fase]) => ({ x, y, r, fase }));
  const furos = [MADURO, LUTEO, ...CRESCEM];

  // contorno do ovário: abaulado onde o folículo maduro e os outros chegam à superfície
  const inchar = (d) => { let k = 1; for (const [x, y, z, f, n] of [[0.86, 0.48, 0, 0.055, 7], [-0.4, 0.8, 0.3, 0.03, 14], [0.2, 0.5, -0.8, 0.05, 9], [-0.6, -0.2, -0.75, 0.04, 10], [0.5, -0.6, -0.6, 0.045, 11]]) k += f * Math.exp(n * (d.dot(V(x, y, z).normalize()) - 1)); return k + 0.007 * (Math.sin(d.x * 9 + d.y * 5) + Math.sin(d.y * 11 - d.z * 7)); };
  const borda = (a, k = 1) => { const d = V(Math.cos(a), Math.sin(a), 0), i = inchar(d) * k; return [d.x * A * i, d.y * B * i]; };
  const volta = (k, n = 120) => Array.from({ length: n }, (_, i) => new THREE.Vector2(...borda((i / n) * VOLTA, k)));
  const casca = (k) => { // a metade de trás
    const geo = new THREE.SphereGeometry(1, 80, 28, 0, VOLTA, 0, Math.PI / 2).rotateX(-Math.PI / 2), p = geo.attributes.position, d = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i); const f = inchar(d) * k; p.setXYZ(i, d.x * A * f, d.y * B * f, d.z * C * f); }
    geo.computeVertexNormals(); return geo;
  };
  const labio = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(volta(1.018, 90).map((v) => V(v.x, v.y, -0.004)), true), 180, 0.021, 10, true);
  g.add(peca('od_albuginea', casca(1.035), tecido('#e6c9b8', { escala: 7, relevo: 0.06 })), peca('od_albuginea', labio, tecido('#f6ebdf', { escala: 16, relevo: 0.05 })));

  const face = new THREE.Shape(volta(0.992));
  for (const f of furos) face.holes.push(new THREE.Path().absarc(f.x, f.y, f.r, 0, VOLTA, true));
  g.add(peca('od_cortex', new THREE.ShapeGeometry(face, 40).translate(0, 0, -0.02), tecido('#cf8375', { escala: 15, relevo: 0.09, amplo: true })));

  // medula: o miolo, que se abre para o lado por onde os vasos entram
  const medula = (x, y, folga = 0) => { const k = (x + 0.99) / 1.06; return k > -0.02 && k < 1 && Math.abs(y - 0.02) < 0.07 + 0.15 * Math.sin(Math.min(1, k * 1.05) * Math.PI) ** 0.8 + folga; };
  const miolo = [];
  for (let i = 0; i <= 40; i++) { const k = i / 40; miolo.push(new THREE.Vector2(-0.97 + k * 1.06, 0.02 + (0.07 * Math.sqrt(1 - k ** 6) + 0.15 * Math.sin(k * Math.PI) ** 0.8))); }
  for (let i = 40; i >= 0; i--) { const k = i / 40; miolo.push(new THREE.Vector2(-0.97 + k * 1.06, 0.02 - (0.07 * Math.sqrt(1 - k ** 6) + 0.15 * Math.sin(k * Math.PI) ** 0.8))); }
  g.add(peca('od_medula', new THREE.ShapeGeometry(new THREE.Shape(miolo)).translate(0, 0, -0.012), tecido('#b9545a', { escala: 11, relevo: 0.1, amplo: true })));

  // vasos: entram pelo hilo, enrolam-se no miolo e mandam ramos para o córtex
  const vaso = (pts, r, fim = 0.5) => { // afina ao longo do caminho
    const c = new THREE.CatmullRomCurve3(pts), n = pts.length * 7, geo = new THREE.TubeGeometry(c, n, 1, 9), p = geo.attributes.position, o = V(0, 0, 0), v = V(0, 0, 0);
    for (let i = 0, k = 0; i <= n; i++) { c.getPointAt(i / n, o); const f = r * (1 - (1 - fim) * (i / n)) * (i === n || !i ? 0.04 : i === n - 1 || i === 1 ? 0.75 : 1); /* pontas fechadas */ for (let j = 0; j <= 9; j++, k++) { v.fromBufferAttribute(p, k).sub(o).multiplyScalar(f).add(o); p.setXYZ(k, v.x, v.y, v.z); } }
    return geo;
  };
  const mola = (y, r, n, ate, fase) => [V(-1.3, y * 1.9 - 0.03, -0.12), V(-1.17, y * 1.4, -0.02), ...Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = i * 1.45 + fase; return V(-1.0 + k * ate, 0.02 + y * (1 + 0.5 * Math.sin(k * Math.PI)) + Math.sin(a) * 0.034, 0.03 + Math.cos(a) * 0.018); })];
  const arterias = [vaso(mola(0.075, 1, 24, 0.97, 0), 0.027, 0.2)], veias = [vaso(mola(-0.08, 1, 15, 0.95, 1), 0.034, 0.2)];
  for (const [x, y, x2, y2, w] of [[-0.62, 0.12, -0.74, 0.34, 0], [-0.33, 0.13, -0.33, 0.48, 0], [-0.08, 0.09, 0.09, 0.44, 0], [-0.3, -0.11, -0.3, -0.56, 1], [-0.1, -0.055, 0.18, -0.2, 1], [-0.62, -0.08, -0.56, -0.28, 1]]) {
    (w ? veias : arterias).push(vaso([0, 0.2, 0.4, 0.6, 0.8, 1].map((k, i) => V(x + (x2 - x) * k + (i % 2 ? 0.016 : -0.012), y + (y2 - y) * k, k ? 0.004 : 0.018)), 0.0135, 0.25));
  }
  g.add(peca('od_medula', junta(arterias), tecido('#d2323b', { escala: 12, relevo: 0.03 })), peca('od_medula', junta(veias), tecido('#4b6fbd', { escala: 12, relevo: 0.03 })));
  // ----- folículos: uma tigela escavada, forrada de células -----
  const paredes = { od_crescimento: [], od_maduro: [] }, contas = { od_crescimento: [], od_maduro: [] }, ovos = { od_crescimento: [], od_maduro: [] }, nucleos = { od_crescimento: [], od_maduro: [] };
  const tigela = (r) => new THREE.SphereGeometry(r, 40, 16, 0, VOLTA, 0, Math.PI / 2).rotateX(-Math.PI / 2);
  const conta = (id, x, y, z, e) => contas[id].push(new THREE.Matrix4().compose(V(x, y, z), q, V(e, e, e)));
  const forrar = (id, f, r, e, ate = 2) => { // células lado a lado sobre a tigela de raio r, até o ângulo `ate`
    for (let t = 0; t < ate && r * Math.cos(t) > e * 0.6; t += (e * 1.86) / r) { const rr = r * Math.cos(t), n = Math.max(1, Math.round(rr * VOLTA / (e * 2.04))), a0 = s() * 6; for (let i = 0; i < n; i++) { const a = a0 + i / n * VOLTA, k = r + (s() - 0.5) * e * 0.3; conta(id, f.x + Math.cos(a) * Math.cos(t) * k, f.y + Math.sin(a) * Math.cos(t) * k, -0.012 - Math.sin(t) * k, e * (0.93 + s() * 0.1)); } }
  };
  const ovocito = (id, x, y, z, r) => { ovos[id].push(new THREE.Matrix4().compose(V(x, y, z), q, V(r, r, r))); nucleos[id].push(new THREE.Matrix4().compose(V(x - r * 0.18, y + r * 0.15, z + r * 0.74), q, V(r * 0.42, r * 0.42, r * 0.32))); };
  for (const f of [MADURO, ...CRESCEM]) {
    const id = f === MADURO ? 'od_maduro' : 'od_crescimento', fino = f === MADURO ? 0.022 : f.r * 0.14;
    paredes[id].push(tigela(f.r - 0.002).translate(f.x, f.y, -0.014), anel(f.x, f.y, -0.008, f.r - fino * 0.55, fino * 0.62));
    if (f.fase < 3) { // ainda sem cavidade: uma ou mais camadas até o ovócito
      const e = f.fase === 1 ? f.r * 0.16 : f.r * 0.115, ro = f.r * (f.fase === 1 ? 0.46 : 0.34);
      for (let r = f.r - fino - e * 1.1; r > ro + e * 0.9; r -= e * 1.95) forrar(id, f, r, e, r - e * 1.95 > ro + e * 0.9 ? 0.5 : 2);
      ovocito(id, f.x, f.y, -ro * 0.35, ro);
      continue;
    }
    const e = f === MADURO ? 0.0145 : f.r * 0.082, camadas = f === MADURO ? 3 : 2, dentro = f.r - fino - e * 1.15;
    for (let k = 0; k < camadas; k++) forrar(id, f, dentro - k * e * 1.9, e, k < camadas - 1 ? (e * 4) / dentro : 2); // as de trás só aparecem na beira
    // o monte de células com o ovócito, preso à parede
    const ro = f === MADURO ? 0.05 : f.r * 0.24, fundo = dentro - camadas * e * 1.9 - ro - e * 1.9, ang = f === MADURO ? -1.95 : -1.1, ox = f.x + Math.cos(ang) * fundo, oy = f.y + Math.sin(ang) * fundo, oz = -ro * 0.55;
    ovocito(id, ox, oy, oz, ro);
    for (const d of direcoes(f === MADURO ? 110 : 60)) if (d.z < 0.35) conta(id, ox + d.x * (ro + e * 1.25), oy + d.y * (ro + e * 1.25), oz + d.z * (ro + e * 1.25), e * 0.96);
    if (f === MADURO) for (const d of direcoes(150)) { const k = ro + e * 3.1, x = ox + d.x * k, y = oy + d.y * k, z = oz + d.z * k; if (d.z < 0.1 && Math.hypot(x - f.x, y - f.y, z) < fundo + ro + e * 1.5) conta(id, x, y, z, e * 0.95); }
  }
  const TONS = { od_crescimento: ['#d97f70', '#ee9a78'], od_maduro: ['#c85f5d', '#ec9173'] }, fundura = (z, r) => 1 - 0.62 * Math.min(1, Math.max(0, -z / r)) ** 0.8; // mais fundo, mais escuro: a cavidade parece oca
  for (const id of ['od_crescimento', 'od_maduro']) {
    g.add(peca(id, junta(paredes[id]), tecido(TONS[id][0], { escala: 14, relevo: 0.06 })));
    const c = varias(id, meiaConta(8, 3), tecido('#ffffff', { escala: 1.6, relevo: 0.03 }), contas[id]);
    contas[id].forEach((m, i) => { const [x, y, z] = m.elements.slice(12), f = id === 'od_maduro' ? MADURO : CRESCEM.find((h) => Math.hypot(h.x - x, h.y - y) < h.r); c.setColorAt(i, cor.set(TONS[id][1]).offsetHSL((s() - 0.5) * 0.02, 0.06, (s() - 0.5) * 0.06).multiplyScalar(fundura(z, f.r))); });
    g.add(c, varias(id, new THREE.SphereGeometry(1, 28, 18), tecido('#ffc48f', { escala: 4, relevo: 0.03 }), ovos[id]), varias(id, new THREE.SphereGeometry(1, 14, 10), tecido('#b5506f', { escala: 3 }), nucleos[id]));
  }

  // ----- folículos primordiais: a reserva, logo abaixo da casca -----
  const pr = [], prN = [], longe = (x, y, f) => furos.every((h) => Math.hypot(h.x - x, h.y - y) > h.r + f);
  for (let i = 0; i < 150; i++) {
    const a = i * VOLTA / 75 + s() * 0.05, [x, y] = borda(a, (i < 75 ? 0.925 : 0.845) + (s() - 0.5) * 0.03), e = 0.0175 + s() * 0.004;
    if (!longe(x, y, e + 0.012) || medula(x, y, 0.05) || pr.some((m) => Math.hypot(m.elements[12] - x, m.elements[13] - y) < 0.046)) continue;
    pr.push(new THREE.Matrix4().compose(V(x, y, -0.008), q, V(e, e, e))); prN.push(new THREE.Matrix4().compose(V(x, y, -0.008 + e * 0.78), q, V(e * 0.45, e * 0.45, e * 0.3)));
  }
  g.add(varias('jo_primordiais', meiaConta(10, 4), tecido('#f6b193', { escala: 3 }), pr), varias('jo_primordiais', meiaConta(6, 2), tecido('#a8435f', { escala: 2 }), prN));

  // ----- células do córtex: fusos pequenos que contornam os folículos -----
  const celulas = [], grade = new Map(), casa = (x, y) => `${Math.floor(x / 0.03)},${Math.floor(y / 0.03)}`;
  for (let i = 0; i < 9000 && celulas.length < 1500; i++) {
    const a = s() * VOLTA, [bx, by] = borda(a, 0.965), k = Math.sqrt(s()), x = bx * k, y = by * k;
    if (!longe(x, y, 0.016) || medula(x, y, 0.02) || pr.some((m) => Math.hypot(m.elements[12] - x, m.elements[13] - y) < 0.036)) continue;
    const u = Math.floor(x / 0.03), w = Math.floor(y / 0.03); let perto = false;
    for (let n = -1; n < 2; n++) for (let o = -1; o < 2; o++) for (const c of grade.get(`${u + n},${w + o}`) ?? []) perto ||= Math.hypot(c[0] - x, c[1] - y) < 0.0205;
    if (perto) continue;
    grade.set(casa(x, y), [...(grade.get(casa(x, y)) ?? []), [x, y]]);
    let tx = -y / (B * B), ty = x / (A * A), peso = 0.25 * Math.hypot(tx, ty); tx *= 0.25; ty *= 0.25; // acompanha a borda, e de perto o folículo
    for (const h of furos) { const dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy), f = Math.exp(-(d - h.r) * 16) * 3, sinal = -dy * tx + dx * ty < 0 ? -1 : 1; tx += sinal * -dy / d * f; ty += sinal * dx / d * f; }
    q.setFromAxisAngle(Z, Math.atan2(ty, tx) + (s() - 0.5) * 0.35); celulas.push(new THREE.Matrix4().compose(V(x, y, -0.013), q, V(0.0135 + s() * 0.004, 0.0062, 0.0055)));
  }
  const estroma = varias('od_cortex', meiaConta(6, 2), tecido('#ffffff', { escala: 1.5 }), celulas);
  celulas.forEach((_, i) => estroma.setColorAt(i, cor.set('#e39a86').offsetHSL((s() - 0.5) * 0.02, 0, (s() - 0.5) * 0.1))); g.add(estroma);

  // ----- corpo lúteo: parede grossa, dobrada, de células grandes e amarelas -----
  const L = LUTEO, dobra = (a) => 0.055 + 0.024 * Math.sin(a * 7 + 0.6) + 0.01 * Math.sin(a * 3), lut = [];
  for (let i = 0; i < 9000 && lut.length < 520; i++) {
    const d = V(s() * 2 - 1, s() * 2 - 1, -s()); if (d.lengthSq() > 1) continue; d.normalize();
    const a = Math.atan2(d.y, d.x), de = dobra(a), r = de + 0.016 + Math.sqrt(s()) * (L.r - 0.03 - de), p = d.multiplyScalar(r), e = 0.0125 + s() * 0.003; p.z = Math.min(p.z, -0.004);
    if (lut.some((c) => c.p.distanceTo(p) < (c.e + e) * 0.8)) continue;
    lut.push({ p, e });
  }
  const amarelas = varias('od_luteo', meiaConta(8, 3), tecido('#ffffff', { escala: 1.6, relevo: 0.04 }), lut.map(({ p, e }) => new THREE.Matrix4().compose(V(L.x + p.x, L.y + p.y, p.z), q.identity(), V(e, e, e))));
  lut.forEach(({ p }, i) => amarelas.setColorAt(i, cor.set('#f2ac26').offsetHSL((s() - 0.5) * 0.025, 0, (s() - 0.5) * 0.08).multiplyScalar(fundura(p.z, L.r))));
  const coagulo = bolha(0.05, 0.14, 8, 3).scale(1, 0.9, 0.6).translate(L.x, L.y, -0.02);
  g.add(peca('od_luteo', junta([tigela(L.r - 0.002).translate(L.x, L.y, -0.014), anel(L.x, L.y, -0.008, L.r - 0.008, 0.009)]), tecido('#d79a2c', { escala: 14, relevo: 0.06 })), amarelas, peca('od_luteo', coagulo, tecido('#8e2f33', { escala: 18, relevo: 0.08 })));
  return { grupo: fora };
}

/** Folículo maduro cortado ao meio: as tecas na parede, as camadas da granulosa forrando a cavidade e o ovócito no seu monte de células. */
export function criarFoliculo() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(23), q = new THREE.Quaternion(), reto = new THREE.Quaternion(), Z = V(0, 0, 1), cor = new THREE.Color();
  fora.add(g); g.rotation.set(0.16, -0.26, 0);
  const onda = (d) => 1 + 0.012 * (Math.sin(d.x * 5 + d.y * 3) + Math.sin(d.y * 6 - d.z * 4)), EXT = 1.16, MEIO = 1.05, INT = 0.945;
  const em = (x, y, z, r, k = r) => new THREE.Matrix4().compose(V(x, y, z), reto, V(r, r, k));
  const pintadas = (id, geo, lista, base, varia = 0.07, sombra = () => 1) => { const c = varias(id, geo, tecido('#ffffff', { escala: 1.6, relevo: 0.03 }), lista); lista.forEach((m, i) => c.setColorAt(i, cor.set(base).offsetHSL((s() - 0.5) * 0.02, 0, (s() - 0.5) * varia).multiplyScalar(sombra(m.elements)))); g.add(c); return c; };

  // ----- parede: a casca por trás e, na face do corte, a teca externa e a interna -----
  const casca = new THREE.SphereGeometry(1, 80, 30, 0, VOLTA, 0, Math.PI / 2).rotateX(-Math.PI / 2), pc = casca.attributes.position, d = V(0, 0, 0);
  for (let i = 0; i < pc.count; i++) { d.fromBufferAttribute(pc, i); const k = EXT * onda(d); pc.setXYZ(i, d.x * k, d.y * k, d.z * k); }
  casca.computeVertexNormals();
  const beira = (r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => { const a = i / 60 * VOLTA, v = V(Math.cos(a), Math.sin(a), 0), k = r * onda(v); return V(v.x * k, v.y * k, -0.01); }), true), 160, 0.016, 8, true);
  g.add(peca('fo_teca', casca, tecido('#d08f84', { escala: 6, relevo: 0.07 })), peca('fo_teca', beira(EXT - 0.008), tecido('#e7b3a4', { escala: 12, relevo: 0.05 })),
    peca('fo_teca', new THREE.RingGeometry(MEIO, EXT - 0.006, 140, 2).translate(0, 0, -0.02), tecido('#bd6e68', { escala: 12, relevo: 0.1, amplo: true })),
    peca('fo_teca', new THREE.RingGeometry(INT, MEIO, 140, 2).translate(0, 0, -0.026), tecido('#d97f62', { escala: 14, relevo: 0.08, amplo: true })),
    peca('fo_teca', anel(0, 0, -0.016, INT + 0.004, 0.006), tecido('#f7e3d2', { escala: 10 }))); // a membrana que separa a teca da granulosa

  g.add(peca('fo_teca', new THREE.SphereGeometry(INT + 0.004, 44, 14, 0, VOLTA, 0, Math.PI / 2).rotateX(-Math.PI / 2).translate(0, 0, -0.024), tecido('#a8545c', { escala: 8, relevo: 0.06 }))); // o avesso da parede, atrás das células

  // vasos da teca: um anel sinuoso entre as duas camadas, com ramos, e outros por fora
  const fio = (pts, r, n = pts.length * 4) => { const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 7), c = geo.parameters.path, p = geo.attributes.position, o = V(0, 0, 0), v = V(0, 0, 0); for (const i of [0, 1, n - 1, n]) { c.getPointAt(i / n, o); for (let j = 0, k = i * 8; j <= 7; j++, k++) { v.fromBufferAttribute(p, k).sub(o).multiplyScalar(i % n ? 0.75 : 0.05).add(o); p.setXYZ(k, v.x, v.y, v.z); } } return geo; }, polo = (a, r, z = -0.008) => V(Math.cos(a) * r, Math.sin(a) * r, z);
  const vermelhos = [], azuis = [], ocupado = [];
  for (let k = 0; k < 11; k++) {
    const a0 = k / 11 * VOLTA + 0.1, pts = Array.from({ length: 9 }, (_, i) => polo(a0 + i * 0.052, MEIO + (i % 2 ? 0.014 : -0.014) + (i > 6 ? (k % 2 ? 0.03 : -0.03) : 0)));
    (k % 2 ? azuis : vermelhos).push(fio(pts, 0.0125)); ocupado.push(...pts.flatMap((p, i) => (i ? [p, p.clone().lerp(pts[i - 1], 0.5)] : [p])));
  }
  const sobre = (pts) => pts.map(([a, e]) => { const v = V(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), -Math.sin(e)); return v.multiplyScalar((EXT + 0.004) * onda(v)); });
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * VOLTA, lista = k % 2 ? azuis : vermelhos;
    lista.push(fio(sobre([0, 1, 2, 3, 4, 5, 6].map((i) => [a + 0.16 * Math.sin(i * 1.3 + k), 0.06 + i * 0.2])), 0.014, 40));
    for (const [e, l] of [[0.46, 1], [0.86, -1]]) { const i = (e - 0.06) / 0.2; lista.push(fio(sobre([0, 1, 2, 3].map((j) => [a + 0.16 * Math.sin(i * 1.3 + k) + l * j * 0.13, e - j * 0.07 + 0.03 * Math.sin(j * 2)])), 0.009, 22)); }
  }
  g.add(peca('fo_teca', mergeGeometries(vermelhos), tecido('#cf2f3a', { escala: 10 })), peca('fo_teca', mergeGeometries(azuis), tecido('#4f72bf', { escala: 10 })));

  const livre = (x, y, f) => ocupado.every((p) => Math.hypot(p.x - x, p.y - y) > f), fusos = [], gordas = [], gN = [];
  for (let r = MEIO + 0.03; r < EXT - 0.03; r += 0.017) for (let i = 0, n = Math.round(r * VOLTA / 0.056), a0 = s(); i < n; i++) { // externa: fusos em camadas
    const a = (i + a0 + (s() - 0.5) * 0.3) / n * VOLTA, x = Math.cos(a) * r, y = Math.sin(a) * r; if (!livre(x, y, 0.03)) continue;
    q.setFromAxisAngle(Z, a + Math.PI / 2 + (s() - 0.5) * 0.14); fusos.push(new THREE.Matrix4().compose(V(x, y, -0.014), q, V(0.022 + s() * 0.005, 0.0058, 0.006)));
  }
  for (let r = INT + 0.029; r < MEIO - 0.012; r += 0.034) for (let i = 0, n = Math.round(r * VOLTA / 0.041), a0 = s(); i < n; i++) { // interna: células cheias, que fazem hormônio
    const a = (i + a0 + (s() - 0.5) * 0.25) / n * VOLTA, x = Math.cos(a) * r, y = Math.sin(a) * r; if (!livre(x, y, 0.029)) continue;
    const e = 0.0155 + s() * 0.002; gordas.push(em(x, y, -0.018, e)); gN.push(em(x, y, -0.018 + e * 0.78, e * 0.45, e * 0.3));
  }
  pintadas('fo_teca', meiaConta(6, 2), fusos, '#e6a294'); pintadas('fo_teca', meiaConta(7, 3), gordas, '#f29a63', 0.08);

  // ----- granulosa: cinco camadas na beira e a cavidade toda forrada -----
  const e = 0.0285, CAMADAS = 5, contas = [], nucleos = [], sombra = (m) => 1 - 0.6 * Math.min(1, Math.max(0, -m[14] - 0.02) / 0.72) ** 0.8;
  for (let k = 0; k < CAMADAS; k++) {
    const r = INT - 0.012 - e - k * e * 1.82, ate = k === CAMADAS - 1 ? 2 : (e * 2.4) / r;
    for (let t = 0, fila = 0; t < ate && r * Math.cos(t) > e * 0.6; t += (e * 1.84) / r, fila++) {
      const rr = r * Math.cos(t), n = Math.max(1, Math.round(rr * VOLTA / (e * 2.03))), a0 = s() * 6;
      for (let i = 0; i < n; i++) { const a = a0 + i / n * VOLTA, j = r + (s() - 0.5) * e * 0.3, u = e * (0.92 + s() * 0.1), x = Math.cos(a) * Math.cos(t) * j, y = Math.sin(a) * Math.cos(t) * j, z = -0.03 - Math.sin(t) * j; contas.push(em(x, y, z, u)); if (!fila) nucleos.push(em(x, y, z + u * 0.77, u * 0.46, u * 0.3)); }
    }
  }
  const DENTRO = INT - 0.012 - e - (CAMADAS - 1) * e * 1.82 - e; // onde a cavidade começa
  pintadas('fo_granulosa', meiaConta(7, 3), contas, '#e58a9c', 0.06, sombra);
  g.add(varias('fo_granulosa', meiaConta(6, 2), tecido('#8d3560', { escala: 2 }), nucleos), varias('fo_teca', meiaConta(6, 2), tecido('#8a3a2c', { escala: 2 }), gN));
  // o líquido da cavidade: transparente, com o brilho da borda
  const liquido = peca('fo_antro', new THREE.SphereGeometry(DENTRO - 0.012, 56, 20, 0, VOLTA, 0, Math.PI / 2).rotateX(-Math.PI / 2).translate(0, 0, -0.03), membrana('#ffd98f', { centro: 0.1, borda: 0.5, curva: 2, dentro: true }));
  liquido.userData.toca = true; g.add(liquido); // tocar na cavidade escolhe o líquido, e não a parede atrás dele

  // ----- cumulus, corona e ovócito -----
  const RO = 0.145, ZP = 0.18, O = V(-0.05, -DENTRO + 0.315, -0.1), soltas = [], coroa = [], cN = [];
  for (const v of direcoes(150)) { // corona: células alongadas, apontadas para o ovócito
    if (v.z > 0.42) continue;
    q.setFromUnitVectors(V(0, 1, 0), v); const l = ZP + 0.041; coroa.push(new THREE.Matrix4().compose(v.clone().multiplyScalar(l).add(O), q, V(0.02, 0.034, 0.02)));
  }
  const postos = [], cabe = (p, u) => postos.every((c) => c.distanceTo(p) > u * 1.86);
  for (let i = 0; i < 16000 && soltas.length < 420; i++) { // o monte: uma nuvem em volta da corona, que se alarga até a parede
    const u = 0.0265, k = Math.sqrt(s()), a = s() * VOLTA, h = s(), largo = h < 0.3 ? 0.4 - h * 0.5 : 0.325, p = V(Math.cos(a) * k * largo, 0, Math.sin(a) * k * largo);
    p.y = -DENTRO + 0.02 + h * 0.62; p.x += O.x; p.z += O.z;
    const doOvo = p.distanceTo(O); if (doOvo < ZP + 0.1 || (h >= 0.3 && doOvo > 0.34) || p.z > 0.01 || Math.hypot(p.x, p.y, p.z + 0.03) > DENTRO - 0.012 || (p.z - O.z > 0.4 * doOvo) || !cabe(p, u)) continue;
    postos.push(p); soltas.push(em(p.x, p.y, p.z, u * (0.94 + s() * 0.1)));
  }
  pintadas('fo_cumulus', meiaConta(8, 3), soltas, '#f3b457', 0.07, (m) => 1 - 0.45 * Math.min(1, Math.max(0, -m[14] - 0.02) / 0.5));
  pintadas('fo_cumulus', new THREE.SphereGeometry(1, 8, 6), coroa, '#f6c768', 0.06);
  const graos = []; for (const v of direcoes(150)) graos.push(em(O.x + v.x * RO * 0.985, O.y + v.y * RO * 0.985, O.z + v.z * RO * 0.985, 0.0075));
  const nucleo = [O.x - 0.03, O.y + 0.035, O.z + RO * 0.78];
  g.add(peca('fo_ovocito', bolha(RO, 0.01, 12, 3).translate(O.x, O.y, O.z), tecido('#f59377', { escala: 9, relevo: 0.04 })), varias('fo_ovocito', meiaConta(6, 2), tecido('#ffd0b3', { escala: 2 }), graos),
    peca('fo_ovocito', bola(...nucleo, 0.045, 0.9), tecido('#b9567a', { escala: 9 })), peca('fo_ovocito', bola(nucleo[0] + 0.008, nucleo[1] + 0.006, nucleo[2] + 0.034, 0.014), tecido('#6d2347', { escala: 9 })),
    peca('fo_ovocito', new THREE.SphereGeometry(ZP, 32, 20).translate(O.x, O.y, O.z), membrana('#bfe6ee', { centro: 0.12, borda: 0.95, curva: 2 })));
  return { grupo: fora };
}
