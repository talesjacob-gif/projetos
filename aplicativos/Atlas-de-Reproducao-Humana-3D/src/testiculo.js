// Testículo em corte de lado: a cápsula, os lóbulos com os túbulos enrolados, a rede, os dúctulos e o epidídimo. Modelo esquemático feito por código.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido } from './materiais.js';
import { V, sorteio, peca } from './celulas.js';

const A = 0.7, B = 0.96; // meia largura e meia altura do testículo
const CENTRO = [0.4, 0.04]; // mediastino, no lado de trás, onde fica a rede
const na = (a, f = 1) => [Math.cos(a) * A * f, Math.sin(a) * B * f]; // ponto da cápsula
const cano = (pontos, raio, partes = 24, lados = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map((p) => V(...p))), partes, raio, lados);
const bola = (x, y, z, rx, ry, rz) => new THREE.SphereGeometry(1, 16, 12).scale(rx, ry, rz).translate(x, y, z);

export function criarTesticulo() {
  const g = new THREE.Group(), s = sorteio(11), fundo = 0.34;
  // cápsula: o anel do corte e a concha atrás
  const anel = new THREE.Shape().absellipse(0, 0, A + 0.07, B + 0.07, 0, Math.PI * 2);
  anel.holes.push(new THREE.Path().absellipse(0, 0, A, B, 0, Math.PI * 2, true));
  const borda = new THREE.ExtrudeGeometry(anel, { depth: 0.12, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -0.12);
  const concha = new THREE.SphereGeometry(1, 40, 24, Math.PI, Math.PI).scale(A + 0.068, B + 0.068, fundo).translate(0, 0, -0.121);
  g.add(peca('tu_albuginea', borda, tecido('#efe9dc', { escala: 6 })), peca('tu_albuginea', concha, tecido('#cdbfa8', { escala: 4 })));

  // septos do mediastino à cápsula; entre dois septos, um lóbulo
  const angulos = [0.62, 1.2, 1.75, 2.28, 2.8, 3.3, 3.82, 4.36, 4.92, 5.55];
  const septos = angulos.map((a) => {
    const [x, y] = na(a, 0.985), dx = x - CENTRO[0], dy = y - CENTRO[1], l = Math.hypot(dx, dy);
    return new THREE.BoxGeometry(l * 0.82, 0.02, 0.022).rotateZ(Math.atan2(dy, dx)).translate(CENTRO[0] + dx * 0.57, CENTRO[1] + dy * 0.57, -0.11);
  });
  g.add(peca('tu_septos', mergeGeometries(septos), tecido('#d6c3a4', { escala: 8 })));

  // um túbulo muito enrolado em cada lóbulo, e o trecho reto até a rede
  const tubulos = [], rede = [CENTRO[0] - 0.02, CENTRO[1]];
  for (let i = 0; i < angulos.length - 1; i++) {
    const meio = (angulos[i] + angulos[i + 1]) / 2, abre = (angulos[i + 1] - angulos[i]) * 0.3, pts = [], voltas = 15;
    for (let k = 0; k <= voltas; k++) {
      const t = k / voltas, [x, y] = na(meio + (k % 2 ? abre : -abre) * (1 - t * 0.7) + (s() - 0.5) * 0.04, 0.9), f = t * 0.6;
      pts.push([x + (rede[0] - x) * f, y + (rede[1] - y) * f, -0.04 + Math.sin(k * 2.1 + i) * 0.028]);
    }
    const u = pts.at(-1);
    pts.push([u[0] + (rede[0] - u[0]) * 0.5, u[1] + (rede[1] - u[1]) * 0.5, -0.045], [rede[0], rede[1] + (i - 4) * 0.035, -0.05]);
    tubulos.push(cano(pts, 0.024, 190, 7));
  }
  g.add(peca('tu_tubulos', mergeGeometries(tubulos), tecido('#dd8884', { escala: 9 })));

  // rede testicular: canais cruzados no mediastino
  const malha = [bola(CENTRO[0] + 0.05, CENTRO[1], -0.11, 0.13, 0.3, 0.05)];
  for (let i = 0; i < 7; i++) {
    const y = CENTRO[1] - 0.22 + i * 0.07;
    malha.push(cano([[rede[0], y, -0.05], [rede[0] + 0.07, y + 0.07, -0.035], [rede[0] + 0.14, y - 0.02, -0.05]], 0.013), cano([[rede[0], y + 0.06, -0.06], [rede[0] + 0.08, y - 0.01, -0.06], [rede[0] + 0.14, y + 0.06, -0.06]], 0.011));
  }
  g.add(peca('tu_rede', mergeGeometries(malha.map((x) => x.toNonIndexed())), tecido('#c47a98', { escala: 10 })));

  // dúctulos eferentes, da rede à cabeça do epidídimo
  const eferentes = [0, 1, 2, 3, 4].map((i) => cano([[0.54, 0.14 + i * 0.035, -0.05], [0.66, 0.4 + i * 0.05, 0.05 + (i % 2) * 0.03], [0.76 - i * 0.035, 0.72 + i * 0.025, -0.02]], 0.015, 30, 6));
  g.add(peca('tu_eferentes', mergeGeometries(eferentes), tecido('#e8bd62', { escala: 9 })));

  // epidídimo: cabeça no alto, corpo por trás, cauda embaixo, num canal enrolado
  const volta = [];
  for (let k = 0; k <= 40; k++) { const t = k / 40; volta.push([0.83 + Math.sin(t * Math.PI) * 0.09 + Math.sin(k * 1.9) * 0.045 - (t > 0.8 ? (t - 0.8) * 1.3 : 0), 0.74 - t * 1.6, -0.06 + Math.cos(k * 1.9) * 0.04]); }
  g.add(peca('epididimo', mergeGeometries([bola(0.73, 0.8, -0.08, 0.2, 0.15, 0.13), cano(volta, 0.055, 220, 9), bola(...volta.at(-1), 0.11, 0.1, 0.09)]), tecido('#d99c77', { escala: 11, relevo: 0.06 })));

  // o ducto deferente sobe a partir da cauda
  const fim = volta.at(-1);
  g.add(peca('ducto_deferente', cano([fim, [0.82, -1.06, -0.08], [1.08, -0.78, -0.1], [1.13, -0.2, -0.1], [1.1, 0.5, -0.12], [1.12, 1.02, -0.12]], 0.045, 60, 9), tecido('#e3caa2', { escala: 8 })));

  for (const m of g.children) m.geometry.translate(-0.18, 0, 0.08);
  return { grupo: g };
}
