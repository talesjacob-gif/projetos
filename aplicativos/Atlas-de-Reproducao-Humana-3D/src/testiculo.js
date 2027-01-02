// Testículo cortado ao meio, com volume: a cápsula, os lóbulos cheios de túbulos enrolados, a rede, os dúctulos, o epidídimo e o começo do ducto deferente. Modelo esquemático feito por código.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido } from './materiais.js';
import { V, sorteio, peca, varias } from './celulas.js';

const VOLTA = Math.PI * 2, A = 0.74, B = 1, C = 0.56; // meias medidas: largura, altura e espessura
const REDE = V(0.575, 0.05, 0); // mediastino, no lado de trás
const curva = (pts) => new THREE.CatmullRomCurve3(pts);
/** Tubo que muda de grossura no caminho; as pontas fecham. */
function tubo(pts, raio, n, lados = 8, achata = 1, fecha = true) {
  const c = curva(pts), geo = new THREE.TubeGeometry(c, n, 1, lados), p = geo.attributes.position, o = V(0, 0, 0), v = V(0, 0, 0);
  for (let i = 0, k = 0; i <= n; i++) {
    c.getPointAt(i / n, o); const f = raio(i / n) * (!fecha ? 1 : i === 0 || i === n ? 0.05 : i === 1 || i === n - 1 ? 0.8 : 1);
    for (let j = 0; j <= lados; j++, k++) { v.fromBufferAttribute(p, k).sub(o).multiplyScalar(f); v.z *= achata; v.add(o); p.setXYZ(k, v.x, v.y, v.z); }
  }
  if (achata !== 1 || n < 60) geo.computeVertexNormals();
  return geo;
}

export function criarTesticulo() {
  const fora = new THREE.Group(), g = new THREE.Group(), s = sorteio(11), cor = new THREE.Color(), reto = new THREE.Quaternion();
  fora.add(g); g.rotation.set(0.1, -0.26, 0); g.position.set(-0.2, -0.03, 0.05);
  const inchar = (d) => 1 + 0.008 * (Math.sin(d.x * 6 + d.y * 4) + Math.sin(d.y * 7 - d.z * 5));
  const naBorda = (a, k = 1) => { const d = V(Math.cos(a), Math.sin(a), 0), i = inchar(d) * k; return V(d.x * A * i, d.y * B * i, 0); };

  // ----- cápsula: a casca por trás e o lábio grosso do corte -----
  const casca = new THREE.SphereGeometry(1, 80, 30, 0, VOLTA, 0, Math.PI / 2).rotateX(-Math.PI / 2), pc = casca.attributes.position, d = V(0, 0, 0);
  for (let i = 0; i < pc.count; i++) { d.fromBufferAttribute(pc, i); const k = inchar(d) * 1.05; pc.setXYZ(i, d.x * A * k, d.y * B * k, d.z * C * k); }
  casca.computeVertexNormals();
  const contorno = (k, z) => new THREE.CatmullRomCurve3(Array.from({ length: 72 }, (_, i) => naBorda(i / 72 * VOLTA, k).setZ(z)), true);
  g.add(peca('tu_albuginea', casca, tecido('#e3d3c0', { escala: 6, relevo: 0.06 })),
    peca('tu_albuginea', new THREE.TubeGeometry(contorno(1.032, -0.004), 170, 0.026, 10, true), tecido('#f7efe2', { escala: 15, relevo: 0.06 })),
    peca('tu_albuginea', new THREE.TubeGeometry(contorno(0.992, -0.022), 170, 0.0085, 6, true), tecido('#d9777a', { escala: 15, relevo: 0.05 }))); // camada de dentro, com vasos

  // ----- fundo dos lóbulos e septos, que saem do mediastino -----
  const chao = new THREE.Shape(Array.from({ length: 90 }, (_, i) => { const v = naBorda(i / 90 * VOLTA, 0.985); return new THREE.Vector2(v.x, v.y); }));
  g.add(peca('tu_septos', new THREE.ShapeGeometry(chao).translate(0, 0, -0.15), tecido('#8d3a40', { escala: 10, relevo: 0.1, amplo: true })));
  const angulos = [0.7, 1.16, 1.62, 2.08, 2.54, 3.0, 3.46, 3.92, 4.4, 4.9, 5.5], raizes = (i) => { const y = 0.28 * (1 - i / 5); return V(REDE.x + 0.02 - 0.135 * Math.sqrt(1 - (y / 0.34) ** 2), REDE.y + y, 0); };
  const noSepto = (i, t) => { const de = raizes(i), ate = naBorda(angulos[i], 0.97), v = de.lerp(ate, t), n = V(-(ate.y - REDE.y), ate.x - REDE.x, 0).normalize(); return v.addScaledVector(n, Math.sin(t * 5 + i) * 0.012 * Math.sin(t * Math.PI)); };
  const septos = angulos.map((_, i) => { // lâmina em pé, mais grossa perto da cápsula
    const n = 26, pos = [], idx = [];
    for (let k = 0; k <= n; k++) { const t = k / n, p = noSepto(i, t), f = noSepto(i, Math.min(1, t + 0.02)).sub(noSepto(i, Math.max(0, t - 0.02))).normalize(), e = 0.0065 + 0.03 * Math.max(0, t - 0.4) ** 2.2; for (const [l, z] of [[-1, -0.148], [-1, -0.012], [-0.5, -0.003], [0.5, -0.003], [1, -0.012], [1, -0.148]]) pos.push(p.x - f.y * e * l, p.y + f.x * e * l, z); }
    for (let k = 0; k < n; k++) for (let j = 0; j < 6; j++) { const a = k * 6 + j, b = k * 6 + (j + 1) % 6; idx.push(a, b, a + 6, b, b + 6, a + 6); }
    for (let j = 1; j < 5; j++) idx.push(0, j + 1, j, n * 6, n * 6 + j, n * 6 + j + 1); // as duas pontas
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  });
  g.add(peca('tu_septos', mergeGeometries(septos), tecido('#f0dcc4', { escala: 12, relevo: 0.06 })));

  // ----- túbulos: em cada lóbulo, um canal dobrado muitas vezes, em duas camadas -----
  const RT = 0.0235, tons = ['#e98d80', '#e27e78', '#ee9a84'], retos = [], pontasCheias = [], pontasLuz = [], celulas = [];
  for (let i = 0; i < angulos.length - 1; i++) {
    for (const camada of [0, 1]) {
      const pts = [], filas = camada ? 13 : 12; let lado = (i + camada) % 2, fim = 1;
      for (let f = 0; f < filas; f++) { // da cápsula para o mediastino, de um septo ao outro
        const t = 0.94 - (f + (camada ? 0 : 0.5)) * 0.0605; if (t < 0.17) break;
        const a = noSepto(i, t), b = noSepto(i + 1, t), l = a.distanceTo(b), reta = Math.min(...[i, i + 1].map((j) => { const v = noSepto(j, t + 0.04).sub(noSepto(j, t - 0.04)).normalize(), w = b.clone().sub(a).divideScalar(l); return Math.abs(v.x * w.y - v.y * w.x); })), folga = (RT + 0.033) / (l * reta); if (folga > 0.44) break; fim = t;
        const n = Math.max(2, Math.round(l * (1 - 2 * folga) / 0.05)), paraFora = noSepto(i, t + 0.05).sub(a).normalize();
        for (let k = 0; k <= n; k++) { const u = folga + (1 - 2 * folga) * (lado ? k / n : 1 - k / n), p = a.clone().lerp(b, u).addScaledVector(paraFora, (k % 2 ? 0.0125 : -0.0125) + (s() - 0.5) * 0.008); pts.push(p.setZ((camada ? -0.042 : -0.1) + (k % 2 ? 0.008 : -0.008) + (s() - 0.5) * 0.006)); }
        lado = 1 - lado;
      }
      const c = curva(pts), n = Math.round(c.getLength() / 0.021);
      g.add(peca('tu_tubulos', tubo(pts, () => RT, n, 7), tecido(camada ? tons[i % 3] : '#b9565a', { escala: 13, relevo: 0.05 })));
      if (camada) { const u = pts.at(-1), vao = (t) => Math.min(...[i, i + 1].map((j) => Math.min(...Array.from({ length: 41 }, (_, n) => noSepto(i, t).lerp(noSepto(i + 1, t), 0.5).distanceTo(noSepto(j, n / 40)))))) - 0.009, meio = (t) => noSepto(i, t).lerp(noSepto(i + 1, t), 0.5).setZ(-0.034);
      let ate = 0.015; while (ate < fim - 0.12 && vao(ate) < 0.011) ate += 0.02; // onde o lóbulo fica estreito demais, o canal some entre os septos
      if (ate < fim - 0.12) { const ponta = Math.min(0.018, vao(ate)); retos.push(tubo([u.clone(), meio(fim - 0.05), meio((fim + ate) / 2), meio(ate)], (k) => 0.021 - (0.021 - ponta) * Math.min(1, k * 1.3), 18, 12)); } }
    }
    // alguns túbulos cortados de través: a parede de células e a luz no meio
    for (let k = 0; k < 3; k++) {
      const t = [0.82, 0.62, 0.72][k] + (s() - 0.5) * 0.05, p = noSepto(i, t).lerp(noSepto(i + 1, t), [0.34, 0.5, 0.7][k] + (s() - 0.5) * 0.06), perto = Math.min(...[i, i + 1].flatMap((j) => Array.from({ length: 21 }, (_, n) => p.distanceTo(noSepto(j, n / 20))))); if (perto < 0.06) continue; const m = (r, z, e = r) => new THREE.Matrix4().compose(V(p.x, p.y, z), reto, V(r, r, e));
      pontasCheias.push(m(0.033, -0.022, 0.03)); pontasLuz.push(m(0.0105, 0.0075, 0.003));
      for (const [r, q, e] of [[0.0262, 13, 0.0058], [0.0165, 8, 0.0052]]) for (let j = 0; j < q; j++) { const a = (j + s() * 0.3) / q * VOLTA; celulas.push(new THREE.Matrix4().compose(V(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, r > 0.02 ? 0 : 0.0055), reto, V(e, e, e))); }
    }
  }
  g.add(peca('tu_tubulos', mergeGeometries(retos), tecido('#dd7f86', { escala: 12 })),
    varias('tu_tubulos', new THREE.SphereGeometry(1, 20, 12), tecido('#f6bda2', { escala: 3 }), pontasCheias), varias('tu_tubulos', new THREE.SphereGeometry(1, 12, 8), tecido('#8b2f3c', { escala: 3 }), pontasLuz));
  const nucleos = varias('tu_tubulos', new THREE.SphereGeometry(1, 6, 4), tecido('#ffffff', { escala: 2 }), celulas); celulas.forEach((_, i) => nucleos.setColorAt(i, cor.set(i % 21 < 13 ? '#c0506c' : '#e0788a').offsetHSL(0, 0, (s() - 0.5) * 0.06))); g.add(nucleos);

  // ----- mediastino e rede: canais que se cruzam como uma renda -----
  const leito = new THREE.SphereGeometry(1, 40, 24).scale(0.135, 0.34, 0.1).translate(REDE.x + 0.01, REDE.y, -0.075);
  const nos = [], malha = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 4; i++) { const y = (j / 9 - 0.5) * 0.52, largo = 0.094 * Math.sqrt(1 - (y / 0.31) ** 2); nos.push(V(REDE.x + 0.01 + ((i + (j % 2) * 0.5) / 3.5 - 0.5) * 2 * largo, REDE.y + y + (s() - 0.5) * 0.016, 0.022 - 0.03 * ((i - 1.5) / 2) ** 2 - 0.05 * (y / 0.3) ** 2)); }
  for (let j = 0; j < 10; j++) for (let i = 0; i < 4; i++) { const a = nos[j * 4 + i]; for (const b of [i < 3 && (i + j) % 2 && nos[j * 4 + i + 1], j < 9 && nos[j * 4 + 4 + i], j < 9 && (j % 2 ? i < 3 : i > 0) && (i + j) % 3 && nos[j * 4 + 4 + i + (j % 2 ? 1 : -1)]]) if (b) malha.push(tubo([a, a.clone().lerp(b, 0.5).add(V((s() - 0.5) * 0.012, (s() - 0.5) * 0.012, 0.006)), b], () => 0.0105, 6, 7, 1, false)); }
  g.add(peca('tu_rede', leito, tecido('#dcb0ae', { escala: 14, relevo: 0.09 })), varias('tu_rede', new THREE.SphereGeometry(1, 10, 7), tecido('#b65a8c', { escala: 3 }), nos.map((p) => new THREE.Matrix4().compose(p, reto, V(0.0135, 0.0135, 0.0135)))), peca('tu_rede', mergeGeometries(malha), tecido('#b65a8c', { escala: 11, relevo: 0.04 })));

  // ----- dúctulos eferentes: atravessam a cápsula e se enrolam em cones até a cabeça do epidídimo -----
  const eferentes = [0, 1, 2, 3, 4].map((i) => {
    const de = V(REDE.x - 0.02 + i * 0.022, REDE.y + 0.27 - i * 0.03, 0.016), meio = V(0.5 + i * 0.045, 0.72 - i * 0.045, 0.045), ate = V(0.5 + i * 0.07, 1.03 - i * 0.075, 0.06), pts = [de, de.clone().lerp(meio, 0.5).setZ(0.04), meio], eixo = ate.clone().sub(meio), n = V(-eixo.y, eixo.x, 0).normalize();
    for (let k = 1; k <= 12; k++) { const t = k / 12; pts.push(meio.clone().addScaledVector(eixo, t).addScaledVector(n, (k % 2 ? 1 : -1) * (0.006 + 0.022 * t)).add(V(0, 0, (k % 2 ? 0.006 : -0.006)))); }
    return tubo(pts, () => 0.0125, 110, 7);
  });
  g.add(peca('tu_eferentes', mergeGeometries(eferentes), tecido('#eebb4e', { escala: 12, relevo: 0.04 })));

  // ----- epidídimo: o corpo por trás e, na frente, o canal muito enrolado -----
  const eixoE = curva([V(0.44, 1.13, -0.09), V(0.66, 1.0, -0.08), V(0.84, 0.64, -0.08), V(0.92, 0.1, -0.08), V(0.87, -0.42, -0.08), V(0.72, -0.8, -0.07), V(0.53, -1.03, -0.07)]), largura = (t) => 0.082 + 0.085 * Math.exp(-(((t - 0.1) / 0.13) ** 2)) + 0.045 * Math.exp(-(((t - 0.95) / 0.16) ** 2));
  const corpoE = tubo(eixoE.getSpacedPoints(24), largura, 90, 18, 0.72), ducto = [], voltas = 62;
  for (let k = 0; k <= voltas; k++) {
    const t = 0.035 + 0.93 * k / voltas, p = eixoE.getPointAt(t), f = eixoE.getTangentAt(t), l = largura(t), n = V(-f.y, f.x, 0).normalize();
    for (const [j, u0] of (k % 2 ? [-0.82, -0.42, 0, 0.42, 0.82] : [0.82, 0.42, 0, -0.42, -0.82]).entries()) { const u = Math.max(-0.88, Math.min(0.88, u0 + (s() - 0.5) * 0.14)); ducto.push(p.clone().addScaledVector(n, u * l).addScaledVector(f, (j % 2 ? 0.011 : -0.011) + (s() - 0.5) * 0.008).add(V(0, 0, l * 0.74 * Math.sqrt(1 - u * u) + 0.01 + s() * 0.004))); }
  }
  g.add(peca('epididimo', corpoE, tecido('#c98a68', { escala: 9, relevo: 0.07 })), peca('epididimo', tubo(ducto, (t) => 0.0125 + 0.005 * t, 900, 7), tecido('#f0b48b', { escala: 12, relevo: 0.04 })));

  // ----- ducto deferente: começa torto na cauda, sobe reto, e a ponta cortada mostra a parede grossa -----
  const sobe = [V(0.53, -1.03, -0.05), V(0.66, -1.12, -0.03), V(0.78, -1.06, -0.05), V(0.88, -1.13, -0.03), V(1.0, -1.03, -0.05), V(1.04, -0.9, -0.05), V(1.13, -0.74, -0.06), V(1.15, -0.3, -0.07), V(1.16, 0.3, -0.07), V(1.13, 0.8, -0.06), V(1.12, 1.1, 0.0)];
  const topo = sobe.at(-1), dir = V(-0.02, 0.9, 0.42).normalize(), paraCima = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dir), noTopo = (geo, k) => geo.applyQuaternion(paraCima).translate(topo.x + dir.x * k, topo.y + dir.y * k, topo.z + dir.z * k);
  const haste = new THREE.TubeGeometry(curva([...sobe, topo.clone().addScaledVector(dir, 0.04)]), 130, 0.05, 14);
  g.add(peca('ducto_deferente', haste, tecido('#ecd2a8', { escala: 10, relevo: 0.06 })),
    peca('ducto_deferente', noTopo(new THREE.RingGeometry(0.036, 0.05, 32), 0.0405), tecido('#f5e3c6', { escala: 24 })), peca('ducto_deferente', noTopo(new THREE.RingGeometry(0.014, 0.036, 32), 0.041), tecido('#cf7a68', { escala: 40, relevo: 0.08 })), peca('ducto_deferente', noTopo(new THREE.CircleGeometry(0.014, 20), 0.041), tecido('#6d2530', { escala: 20 })));
  return { grupo: fora };
}
