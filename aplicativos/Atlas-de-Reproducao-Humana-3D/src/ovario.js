// Ovário em corte e o folículo maduro de perto: as camadas entre o órgão e o ovócito. Modelos esquemáticos feitos por código.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido } from './materiais.js';
import { V, sorteio, peca, varias, bolha } from './celulas.js';

const VOLTA = Math.PI * 2;
const elipse = (a, b) => new THREE.Shape().absellipse(0, 0, a, b, 0, VOLTA);
const furada = (forma, a, b, x = 0, y = 0) => (forma.holes.push(new THREE.Path().absellipse(x, y, a, b, 0, VOLTA, true)), forma);
/** Fatia plana com a frente em z = `ate`. */
const chapa = (forma, de, ate) => new THREE.ExtrudeGeometry(forma, { depth: ate - de, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, de);
const bola = (x, y, z, r, achata = 1) => new THREE.SphereGeometry(r, 18, 12).scale(1, 1, achata).translate(x, y, z);
const anel = (x, y, z, r, grosso) => new THREE.TorusGeometry(r, grosso, 8, 36).translate(x, y, z);
const junta = (g) => mergeGeometries(g.map((x) => (x.index ? x.toNonIndexed() : x)));

export function criarOvario() {
  const g = new THREE.Group(), s = sorteio(5), A = 1, B = 0.68;
  g.add(peca('od_albuginea', chapa(furada(elipse(A + 0.07, B + 0.07), A, B), -0.12, 0), tecido('#efe6da', { escala: 6 })),
    peca('od_albuginea', new THREE.SphereGeometry(1, 40, 24, Math.PI, Math.PI).scale(A + 0.068, B + 0.068, 0.34).translate(0, 0, -0.121), tecido('#d3bfae', { escala: 4 })),
    peca('od_cortex', chapa(furada(elipse(A - 0.006, B - 0.006), 0.5, 0.25, -0.06, -0.06), -0.12, -0.095), tecido('#efc9b8', { escala: 9 })),
    peca('od_medula', chapa(new THREE.Shape().absellipse(-0.06, -0.06, 0.494, 0.244, 0, VOLTA), -0.12, -0.095), tecido('#d99896', { escala: 7 })));
  // vasos enrolados da medula
  const vasos = [0, 1, 2].map((k) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => V(-0.46 + i * 0.047, -0.14 + k * 0.08 + (i % 2 ? 0.035 : -0.035) * (1 - Math.abs(i - 6.5) / 9), -0.068))), 90, 0.017, 7));
  g.add(peca('od_medula', mergeGeometries([vasos[0], vasos[2]]), tecido('#c8434a', { escala: 8 })), peca('od_medula', vasos[1], tecido('#5b7bc4', { escala: 8 })));

  // folículos primordiais, junto da superfície
  const pr = [];
  for (let i = 0; i < 16; i++) { const a = 2.15 + i * 0.105, f = i % 2 ? 0.9 : 0.8; pr.push(bola(Math.cos(a) * A * f, Math.sin(a) * B * f, -0.06, 0.028)); }
  g.add(peca('jo_primordiais', mergeGeometries(pr), tecido('#e98a76', { escala: 9 })));

  // folículos em crescimento: cada vez maiores, e o antral já com cavidade
  const paredes = [], ovos = [], liquido = [];
  for (const [x, y, r, antro] of [[-0.62, -0.32, 0.075, 0], [-0.31, -0.47, 0.1, 0], [0.04, -0.47, 0.135, 1]]) {
    paredes.push(anel(x, y, -0.05, r * 0.74, r * 0.26));
    if (antro) liquido.push(bola(x, y, -0.07, r * 0.46, 0.25));
    ovos.push(bola(x + (antro ? r * 0.18 : 0), y - (antro ? r * 0.18 : 0), -0.03, r * 0.24));
  }
  g.add(peca('od_crescimento', junta(paredes), tecido('#e6a98e', { escala: 12 })), peca('od_crescimento', junta(ovos), tecido('#f28d72', { escala: 9 })), peca('od_crescimento', junta(liquido), tecido('#fbeccb', { escala: 3 })));

  // o folículo maduro, grande, com o ovócito numa saliência
  const mx = 0.5, my = 0.22, R = 0.31;
  g.add(peca('od_maduro', anel(mx, my, -0.045, R * 0.88, R * 0.12), tecido('#e79c8c', { escala: 10 })),
    peca('od_maduro', bola(mx, my, -0.062, R * 0.76, 0.12), tecido('#fbeccb', { escala: 3 })),
    peca('od_maduro', junta([bola(mx, my - R * 0.47, -0.03, R * 0.27, 0.45), bola(mx, my - R * 0.47, 0.01, R * 0.11)]), tecido('#f09a7e', { escala: 9 })));

  // corpo lúteo: amarelo, de parede dobrada
  const dobra = new THREE.Shape(Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * VOLTA, r = 0.188 + 0.026 * Math.sin(a * 11); return new THREE.Vector2(0.57 + Math.cos(a) * r, -0.31 + Math.sin(a) * r * 0.88); }));
  g.add(peca('od_luteo', chapa(furada(dobra, 0.07, 0.058, 0.57, -0.31), -0.09, -0.02), tecido('#eab945', { escala: 13, relevo: 0.07 })),
    peca('od_luteo', bola(0.57, -0.31, -0.06, 0.065, 0.2), tecido('#b8524a', { escala: 8 })));
  return { grupo: g };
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
