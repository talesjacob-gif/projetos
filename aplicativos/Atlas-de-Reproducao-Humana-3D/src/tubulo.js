// Túbulo seminífero em corte: da espermatogônia, na base, ao espermatozoide, na luz. Modelo esquemático feito por código.
// Medidas em raios do túbulo: 1 vale 90 µm.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido } from './materiais.js';
import { V, sorteio, peca, varias, bolha, espermatozoide } from './celulas.js';

const N = 14, PASSO = (Math.PI * 2) / N, FUNDO = 0.72; // células de Sertoli na volta e comprimento do pedaço
const luzDoTubulo = (a) => 0.355 + 0.018 * Math.sin(a * N) + 0.02 * Math.sin(a * 3 + 1); // borda de dentro, ondulada
const borda = (a, r) => a + 0.03 * Math.sin(r * 19 + Math.round(a / PASSO) * 2.1); // limite sinuoso entre duas células de Sertoli
const em = (r, a, z = 0) => V(Math.cos(a) * r, Math.sin(a) * r, z);

/** Uma célula de Sertoli: bloco da base até a luz, separado do vizinho por um vão fino. */
function sertoli(i) {
  const a0 = i * PASSO, a1 = a0 + PASSO, vao = 0.006, f = new THREE.Shape(), pts = [];
  for (let k = 0; k <= 8; k++) { const r = luzDoTubulo(a0) + (0.965 - luzDoTubulo(a0)) * (k / 8); pts.push(em(r, borda(a0, r) + vao / r)); }
  for (let k = 0; k <= 6; k++) pts.push(em(0.965, borda(a0, 0.965) + (borda(a1, 0.965) - borda(a0, 0.965)) * (k / 6)));
  for (let k = 8; k >= 0; k--) { const r = luzDoTubulo(a1) + (0.965 - luzDoTubulo(a1)) * (k / 8); pts.push(em(r, borda(a1, r) - vao / r)); }
  for (let k = 5; k > 0; k--) { const a = a0 + PASSO * (k / 6); pts.push(em(luzDoTubulo(a), a)); }
  f.setFromPoints(pts.map((p) => new THREE.Vector2(p.x, p.y)));
  return new THREE.ExtrudeGeometry(f, { depth: FUNDO, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.012, bevelOffset: -0.004, bevelSegments: 1 }).translate(0, 0, -FUNDO - 0.012);
}

export function criarTubulo() {
  const g = new THREE.Group(), s = sorteio(17), q = new THREE.Quaternion(), Z = V(0, 0, 1);
  const meia = (w, h) => new THREE.SphereGeometry(1, w, h, 0, Math.PI); // só a metade que sai do corte: a outra ficaria escondida
  const grande = meia(11, 10), media = meia(8, 8), pequena = meia(6, 7), grao = new THREE.SphereGeometry(1, 5, 5), lasca = new THREE.SphereGeometry(1, 8, 5);
  /** Células encaixadas na face do corte, com o núcleo aparente por cima. */
  const encaixadas = (id, lugares, cor, nucleo, parte, fora = grande, dentro = media) => {
    const giro = lugares.map(() => s() * 6), m = (p, r, k, g) => new THREE.Matrix4().compose(V(p.x, p.y, k ? r * 0.3 : 0), q.setFromAxisAngle(Z, g), V(r * (k || 1), r * (k || 1) * 0.95, r * 0.55 * (k ? 0.75 : 1)));
    g.add(varias(id, fora, tecido(cor, { escala: 2.2 }), lugares.map(([p, r], i) => m(p, r, 0, giro[i]))));
    g.add(varias(id, dentro, tecido(nucleo, { escala: 5, relevo: 0.06 }), lugares.map(([p, r], i) => m(p, r, parte, giro[i]))));
  };
  const claras = [], escuras = [];
  for (let i = 0; i < N; i++) (i % 2 ? claras : escuras).push(sertoli(i));
  g.add(peca('ts_sertoli', mergeGeometries(claras), tecido('#e6c6a2', { escala: 7 })), peca('ts_sertoli', mergeGeometries(escuras), tecido('#d8b087', { escala: 7 })));

  const gonias = [], citos = [], redondas = [], nucleos = [], junta = [], cabecas = [], caudas = [];
  for (let i = 0; i < N; i++) {
    const a = i * PASSO, em2 = (r, meio, raio) => [-1, 1].map((l) => [em(r + (s() - 0.5) * 0.012, borda(a, r) + (l * meio) / r), raio * (0.96 + s() * 0.06)]);
    gonias.push(...(i % 3 ? em2(0.9, 0.066, 0.057) : [[em(0.9, borda(a, 0.9)), 0.06]]));
    citos.push(...em2(0.73, 0.074, 0.067));
    redondas.push(...em2(0.607, 0.052, 0.045), ...em2(0.508, 0.047, 0.042));
    nucleos.push([em(0.88, a + PASSO * 0.5 + (i % 3 ? 0 : 0.02)), 0.036]);
    // junção entre as vizinhas, logo acima das espermatogônias
    const c = new THREE.CatmullRomCurve3([-0.115, -0.05, 0, 0.05, 0.115].map((x, k) => em([0.824, 0.816, 0.812, 0.816, 0.824][k], borda(a, 0.82) + x / 0.82, 0.012)));
    junta.push(new THREE.TubeGeometry(c, 8, 0.0085, 6));
    // espermátides alongadas: cabeça presa à parede, cauda para a luz, também ao longo da profundidade
    for (let z = 0; z < 3; z++) for (const l of [-1, 0, 1]) {
      const b = a + PASSO * 0.5 + l * 0.085 + (s() - 0.5) * 0.03, r = luzDoTubulo(b) + 0.004, fundo = 0.004 - z * 0.2 - s() * 0.02, d = em(1, b);
      q.setFromUnitVectors(V(0, 1, 0), d);
      cabecas.push(new THREE.Matrix4().compose(em(r, b, fundo), q, V(0.0125, 0.034, 0.009)));
      caudas.push(new THREE.Matrix4().compose(em(r - 0.03, b, fundo), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), s() * 6)), V(1, 1, 1)));
    }
  }
  encaixadas('ts_gonia', gonias, '#cf5f8f', '#7d2450', 0.62);
  encaixadas('ts_citos', citos, '#8c74d8', '#4a3496', 0.66);
  encaixadas('ts_espermatides', redondas, '#58b4dc', '#1f6b96', 0.6, media, pequena);
  g.add(varias('ts_sertoli', media, tecido('#a4713f', { escala: 5 }), nucleos.map(([p, r]) => new THREE.Matrix4().compose(V(p.x, p.y, 0), q.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()), V(r * 0.8, r * 1.35, r * 0.7)))));
  g.add(peca('ts_barreira', mergeGeometries(junta), tecido('#f2d64b', { escala: 12 })));
  g.add(varias('ts_espermatides', grao, tecido('#3f93bd', { escala: 3 }), cabecas));
  const cauda = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.008, -0.045, 0.004), V(-0.006, -0.09, 0.006), V(0.006, -0.135, 0)]), 6, 0.003, 3);
  g.add(varias('ts_espermatides', cauda, tecido('#9ed3ea', { escala: 4 }), caudas));

  // parede: camadas de células achatadas em volta do túbulo
  const muro = [];
  for (let c = 0; c < 3; c++) for (let z = 0; z < 2; z++) for (let i = 0; i < 20; i++) {
    const a = (i + c * 0.37 + z * 0.5) * (Math.PI * 2 / 20), r = 0.992 + c * 0.021;
    muro.push(new THREE.Matrix4().compose(em(r, a, -0.17 - z * 0.36), q.setFromAxisAngle(Z, a), V(0.0085, 0.168, 0.176)));
  }
  g.add(varias('ts_parede', lasca, tecido('#b5545c', { escala: 3 }), muro));

  // células de Leydig, no tecido entre os túbulos
  const leydig = [], miolos = [];
  for (const [ang, n] of [[-0.72, 6], [2.42, 5], [3.95, 4]]) for (let i = 0; i < n; i++) {
    const p = em(1.185 + (i % 2) * 0.155 + s() * 0.012, ang + (i - (n - 1) / 2) * 0.094, -0.1 - (i % 3) * 0.05), r = 0.078 + s() * 0.008;
    leydig.push(bolha(r, 0.09, 2, i + n * 3).translate(p.x, p.y, p.z));
    miolos.push(new THREE.Matrix4().compose(p.clone().add(V(0, 0, r * 0.72)), new THREE.Quaternion(), V(0.036, 0.036, 0.03)));
  }
  g.add(peca('ts_leydig', mergeGeometries(leydig), tecido('#e6a13c', { escala: 6 })), varias('ts_leydig', media, tecido('#8a4d12', { escala: 6 }), miolos));

  // espermatozoides soltos na luz
  const nadam = [[0.1, 0.09, -0.06, 0.4], [-0.12, 0.02, -0.16, 2.3], [0.02, -0.14, -0.1, 4.2], [0.13, -0.06, -0.34, 5.6]].map(([x, y, z, giro], i) => {
    const e = espermatozoide('ts_espermatozoides', ['#f3e2b0', '#fff2cc', '#e2c98a', '#f6ead0']);
    e.grupo.scale.setScalar(0.044); e.grupo.position.set(x, y, z);
    e.grupo.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(giro) * 0.8, Math.sin(giro) * 0.8, 0.75).normalize());
    g.add(e.grupo);
    return (t) => e.ondular(t * 1.2 + i * 1.7);
  });
  return { grupo: g, animar: (t) => nadam.forEach((o) => o(t)) };
}
