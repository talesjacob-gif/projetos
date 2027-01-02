// Ovário em corte e o folículo maduro de perto: as camadas entre o órgão e o ovócito. Modelos esquemáticos feitos por código.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido } from './materiais.js';
import { V, sorteio, direcoes, peca, varias, bolha } from './celulas.js';

const VOLTA = Math.PI * 2;
const elipse = (a, b) => new THREE.Shape().absellipse(0, 0, a, b, 0, VOLTA);
const furada = (forma, a, b, x = 0, y = 0) => (forma.holes.push(new THREE.Path().absellipse(x, y, a, b, 0, VOLTA, true)), forma);
/** Fatia plana com a frente em z = `ate`. */
const chapa = (forma, de, ate) => new THREE.ExtrudeGeometry(forma, { depth: ate - de, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, de);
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

export function criarFoliculo() {
  const g = new THREE.Group(), s = sorteio(23), m = (x, y, z, r, achata = 0.75) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(r, r, r * achata));
  const ovo = [0, -0.4];
  g.add(peca('fo_teca', chapa(furada(elipse(1.16, 1.16), 1.075, 1.075), -0.12, -0.02), tecido('#c98d83', { escala: 7 })),
    peca('fo_teca', chapa(furada(elipse(1.062, 1.062), 0.955, 0.955), -0.12, -0.02), tecido('#e3a48c', { escala: 11 })),
    peca('fo_antro', chapa(elipse(0.942, 0.942), -0.22, -0.2), tecido('#fbe9c6', { escala: 2 })));

  const parede = [];
  for (let c = 0; c < 3; c++) {
    const r = 0.885 - c * 0.097, n = 60 - c * 8;
    for (let i = 0; i < n; i++) { const a = ((i + (c % 2) * 0.5) / n) * VOLTA; parede.push(m(Math.cos(a) * r, Math.sin(a) * r, -0.06, 0.044 + s() * 0.004)); }
  }
  g.add(varias('fo_granulosa', new THREE.SphereGeometry(1, 10, 8), tecido('#d98ca6', { escala: 4 }), parede));

  // cumulus: o monte de células que prende o ovócito à parede, e a coroa em volta dele
  const monte = [];
  for (let i = 0; i < 22; i++) { const a = (i / 22) * VOLTA; monte.push(m(ovo[0] + Math.cos(a) * 0.25, ovo[1] + Math.sin(a) * 0.25, -0.03, 0.037, 0.9)); }
  for (const [y, n, l] of [[-0.71, 7, 0.23], [-0.66, 4, 0.12]]) for (let i = 0; i < n; i++) monte.push(m((i / (n - 1) - 0.5) * 2 * l, y, -0.06, 0.04));
  g.add(varias('fo_cumulus', new THREE.SphereGeometry(1, 10, 8), tecido('#f0bd6e', { escala: 4 }), monte));

  g.add(peca('fo_ovocito', anel(ovo[0], ovo[1], -0.03, 0.18, 0.024), tecido('#bfe6ee', { escala: 5 })),
    peca('fo_ovocito', bolha(0.148, 0.012, 16, 3).translate(ovo[0], ovo[1], -0.03), tecido('#f28d72', { escala: 6 })),
    peca('fo_ovocito', bola(ovo[0] - 0.035, ovo[1] + 0.035, 0.11, 0.035), tecido('#b9567a', { escala: 9 })));
  return { grupo: g };
}
