// Células, embrião e implantação: modelos esquemáticos do Estúdio, feitos por código.
// Raio do ovócito com a zona pelúcida: perto de 1. Cada peça recebe o id da ficha em userData.id.
import * as THREE from 'three';
import { tecido, membrana } from './materiais.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Sorteio com semente: o desenho é igual toda vez que abre. */
export function sorteio(s) {
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** n direções bem espalhadas pela esfera. */
function direcoes(n) {
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    return V(Math.cos(a) * r, y, Math.sin(a) * r);
  });
}
export function peca(id, geo, mat, pos) {
  const m = new THREE.Mesh(geo, mat);
  m.userData.id = id;
  if (pos) m.position.copy(pos);
  return m;
}
/** Esfera com superfície levemente irregular. */
function bolha(r, irregular = 0.02, detalhe = 14, semente = 1) {
  const g = new THREE.IcosahedronGeometry(1, detalhe).toNonIndexed(), p = g.attributes.position, n = V(0, 0, 0);
  const onda = (q) => irregular * (Math.sin(q.x * 3.1 + semente) + Math.sin(q.y * 3.7 + semente * 2.3) + Math.sin(q.z * 3.3 + semente * 4.1) + 0.5 * Math.sin((q.x + q.y) * 7 + semente)) / 2;
  const normal = new Float32Array(p.count * 3), a = V(0, 0, 0), b = V(0, 0, 0), t = V(0, 0, 0), c = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) {
    n.fromBufferAttribute(p, i).normalize();
    a.set(0, 1, 0); if (Math.abs(n.y) > 0.9) a.set(1, 0, 0); a.cross(n).normalize(); b.crossVectors(n, a);
    const em = (u, v) => { t.copy(n).addScaledVector(a, u).addScaledVector(b, v).normalize(); return t.clone().multiplyScalar(r * (1 + onda(t))); };
    const o = em(0, 0);
    c.crossVectors(em(0.01, 0).sub(o), em(0, 0.01).sub(o)).normalize();
    if (c.dot(n) < 0) c.negate();
    p.setXYZ(i, o.x, o.y, o.z); c.toArray(normal, i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  return g;
}
export function varias(id, geo, mat, matrizes) {
  const m = new THREE.InstancedMesh(geo, mat, matrizes.length);
  matrizes.forEach((x, i) => m.setMatrixAt(i, x));
  m.userData.id = id;
  m.computeBoundingSphere();
  return m;
}
/** Matriz de uma peça apontada para fora, na direção dada. */
function apontar(dir, raio, escala, giro = 0) {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), giro));
  return new THREE.Matrix4().compose(dir.clone().multiplyScalar(raio), q, escala);
}

const zona = (r = 1, forte = 1) => {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(r, 48, 32);
  g.add(peca('ov_zona', geo, membrana('#bfe6ee', { centro: 0.05 * forte, borda: 0.95 * forte, curva: 2.4 })));
  const dentro = peca('ov_zona', new THREE.SphereGeometry(r * 0.88, 48, 32), membrana('#d9f4f7', { centro: 0.0, borda: 0.5 * forte, curva: 4 }));
  g.add(dentro);
  return g;
};
function polares(ids, base = V(0.3, 0.72, 0.28)) {
  return ids.map((id, i) => peca(id, bolha(0.1 - i * 0.012, 0.05, 6, 3 + i), tecido('#e79a8c', { escala: 14 }), base.clone().add(V(-0.19 * i, 0.045 * i, 0.03 * i))));
}
/** Citoplasma com grânulos, transparente o bastante para ver o que há dentro. */
function citoplasma(id, r) {
  const g = new THREE.Group(), s = sorteio(9);
  const corpo = peca(id, bolha(r, 0.012, 14, 2), membrana('#f3a88e', { centro: 0.42, borda: 1, curva: 1.3 }));
  g.add(corpo);
  const graos = [];
  while (graos.length < 420) {
    const p = V(s() * 2 - 1, s() * 2 - 1, s() * 2 - 1);
    if (p.length() > 0.93 || p.length() < 0.25) continue;
    const e = 0.008 + s() * 0.012;
    graos.push(new THREE.Matrix4().compose(p.multiplyScalar(r), new THREE.Quaternion(), V(e, e, e)));
  }
  g.add(varias(id, new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#ffd9c4', roughness: 0.7 }), graos));
  return g;
}
function fuso(id) {
  const g = new THREE.Group(), s = sorteio(4), fibras = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, r = 0.05 + 0.055 * (i % 3) / 2;
    fibras.push(new THREE.CatmullRomCurve3([V(0, 0.17, 0), V(Math.cos(a) * r, 0, Math.sin(a) * r), V(0, -0.17, 0)]));
  }
  const m = new THREE.MeshStandardMaterial({ color: '#d8c8ff', roughness: 0.5 });
  fibras.forEach((f) => g.add(peca(id, new THREE.TubeGeometry(f, 10, 0.0035, 4), m)));
  const cr = new THREE.MeshStandardMaterial({ color: '#7a4fd0', roughness: 0.45 });
  for (let i = 0; i < 23; i++) { // 23 cromossomos na placa
    const a = i * 2.4, r = 0.105 * Math.sqrt((i + 0.5) / 23);
    const c = peca(id, new THREE.CapsuleGeometry(0.0085, 0.026, 2, 6), cr, V(Math.cos(a) * r, (s() - 0.5) * 0.012, Math.sin(a) * r));
    c.rotation.set(Math.PI / 2, 0, s() * 3); g.add(c);
  }
  return g;
}

/** Espermatozoide. A cabeça aponta para +Y. Devolve também a função que faz a cauda ondular. */
function espermatozoide(ids, { cauda = 3.2, fino = false } = {}) {
  const g = new THREE.Group(), [acr, cab, inter, cau] = ids, d = fino ? 14 : 48;
  // cabeça oval e achatada: 4,5 µm × 3 µm na vista de frente
  const forma = (geo, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = 1 - 0.13 * y; p.setXYZ(i, p.getX(i) * 0.5 * k * f, y * 0.75 * k, p.getZ(i) * 0.3 * k * f * (1 - 0.25 * Math.max(0, y))); } geo.computeVertexNormals(); return geo; };
  g.add(peca(cab, forma(new THREE.SphereGeometry(1, d, d), 1), tecido('#7fb4d8', { escala: 5, relevo: 0.02 })));
  g.add(peca(acr, forma(new THREE.SphereGeometry(1, d, d >> 1, 0, Math.PI * 2, 0, Math.PI * 0.49), 1.045), tecido('#f0b45a', { escala: 5, relevo: 0.02 })));
  // peça intermediária: 1,5 vez o comprimento da cabeça, com a hélice de mitocôndrias
  const L = fino ? 1.5 : 2.25, y0 = -0.72;
  g.add(peca(inter, new THREE.CapsuleGeometry(0.1, L - 0.2, 6, 20).translate(0, y0 - L / 2, 0), tecido('#d9705c', { escala: 6 })));
  if (!fino) {
    const pts = Array.from({ length: 260 }, (_, i) => { const t = i / 259; return V(Math.cos(t * Math.PI * 24) * 0.115, y0 - 0.08 - t * (L - 0.16), Math.sin(t * Math.PI * 24) * 0.115); });
    g.add(peca(inter, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 620, 0.05, 7), tecido('#ee9079', { escala: 6 })));
  }
  const y1 = y0 - L + 0.05, n = fino ? 24 : 70, lados = fino ? 6 : 12;
  const geo = new THREE.CylinderGeometry(0.02, 0.07, 1, lados, n); // só a malha; a forma vem da onda
  const m = peca(cau, geo, tecido('#a9cfe6', { escala: 4 }));
  m.frustumCulled = false;
  const ondular = (t) => {
    const p = geo.attributes.position;
    for (let i = 0, k = 0; k <= n; k++) {
      const u = k / n, r = 0.072 * (1 - 0.72 * u), x = Math.sin(u * 7.5 - t * 5) * 0.30 * Math.pow(u, 0.8), y = y1 - u * cauda;
      for (let j = 0; j <= lados; j++, i++) { const a = (j / lados) * Math.PI * 2; p.setXYZ(i, x + Math.cos(a) * r, y, Math.sin(a) * r); }
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  };
  ondular(0.6);
  geo.computeBoundingSphere(); geo.boundingSphere.radius += 0.6;
  // o cilindro nasce com as faces de baixo para cima; aqui a ordem inverte
  geo.index.array.reverse();
  g.add(m);
  return { grupo: g, ondular };
}

function blastomeros(posicoes, r) {
  const g = new THREE.Group();
  posicoes.forEach((p, i) => {
    g.add(peca('cl_blastomeros', bolha(r, 0.018, 11, i + 1), membrana('#f0a48d', { centro: 0.62, borda: 1, curva: 1.1 }), p));
    g.add(peca('cl_blastomeros', bolha(r * 0.36, 0.02, 5, i + 5), new THREE.MeshStandardMaterial({ color: '#b9566b', roughness: 0.6 }), p));
  });
  return g;
}

const CENAS = {
  espermatozoide() {
    const { grupo, ondular } = espermatozoide(['sp_acrossomo', 'sp_cabeca', 'sp_intermediaria', 'sp_cauda']);
    grupo.scale.setScalar(0.5); grupo.position.y = 1.15; grupo.rotation.z = -0.35;
    const g = new THREE.Group(); g.add(grupo);
    return { grupo: g, animar: ondular };
  },
  ovocito() {
    const g = new THREE.Group(), s = sorteio(2), cel = [];
    g.add(citoplasma('ov_citoplasma', 0.76), zona());
    const f = fuso('ov_fuso'); f.position.set(0.24, 0.5, 0.24); f.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.35, 0.8, 0.35).normalize()); g.add(f);
    g.add(...polares(['ov_polar1'], V(0.36, 0.74, 0.32)));
    // corona radiata: células alongadas em volta, com uma janela na frente
    for (const camada of [0, 1]) for (const d of direcoes(camada ? 250 : 210)) {
      if (d.dot(V(0.18, 0.12, 0.98)) > 0.42) continue;
      const e = 0.066 + s() * 0.016;
      cel.push(apontar(d.clone().add(V(s() - 0.5, s() - 0.5, s() - 0.5).multiplyScalar(0.09)).normalize(), 1.1 + camada * 0.17 + s() * 0.03, V(e, e * 1.6, e)));
    }
    g.add(varias('ov_corona', new THREE.SphereGeometry(1, 10, 6), tecido('#f2c879', { escala: 3 }), cel));
    return { grupo: g };
  },
  fecundacao() {
    const g = new THREE.Group(), ond = [], s = sorteio(12);
    g.add(citoplasma('ov_citoplasma', 0.76), zona());
    const f = fuso('ov_fuso'); f.position.set(0.24, 0.5, 0.24); f.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.35, 0.8, 0.35).normalize()); g.add(f);
    g.add(...polares(['ov_polar1'], V(0.36, 0.74, 0.32)));
    const por = (id, dir, raio) => {
      const e = espermatozoide([id, id, id, id], { cauda: 3, fino: true });
      e.grupo.scale.setScalar(0.13);
      e.grupo.position.copy(dir).multiplyScalar(raio);
      e.grupo.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().negate());
      e.grupo.rotateY(s() * 6);
      const fase = s() * 6; ond.push((t) => e.ondular(t * 1.3 + fase));
      g.add(e.grupo);
    };
    por('fe_penetra', V(-0.78, 0.1, 0.62).normalize(), 0.86);
    for (const d of [[-0.2, -0.9, 0.4], [0.9, -0.35, 0.3], [-0.95, -0.4, -0.1], [0.55, 0.1, 0.85], [-0.6, 0.8, 0.05], [0.2, -0.6, -0.8], [0.85, 0.5, -0.3], [-0.5, 0.2, -0.9]]) por('fe_espermatozoides', V(...d).normalize(), 1.09);
    return { grupo: g, animar: (t) => ond.forEach((o) => o(t)) };
  },
  zigoto() {
    const g = new THREE.Group();
    g.add(citoplasma('zi_celula', 0.76), zona(), ...polares(['zi_polares', 'zi_polares']));
    [[-0.155, '#8f7fd6'], [0.155, '#7f9be0']].forEach(([x, c], i) => {
      g.add(peca('zi_pronucleos', bolha(0.175, 0.01, 14, i + 2), membrana(c, { centro: 0.6, borda: 1, curva: 1 }), V(x, 0.02, 0.05)));
      for (let k = 0; k < 5; k++) g.add(peca('zi_pronucleos', new THREE.SphereGeometry(0.026, 12, 10), new THREE.MeshStandardMaterial({ color: '#3f2f8a', roughness: 0.5 }), V(x - Math.sign(x) * 0.1, 0.02 + (k - 2) * 0.05, 0.05 + ((k % 2) - 0.5) * 0.06)));
    });
    return { grupo: g };
  },
  c2() {
    const g = new THREE.Group();
    g.add(blastomeros([V(-0.37, -0.05, 0), V(0.37, -0.05, 0)], 0.45), zona(), ...polares(['zi_polares', 'zi_polares'], V(0.1, 0.62, 0.32)));
    return { grupo: g };
  },
  c4() {
    const g = new THREE.Group(), k = 0.265;
    g.add(blastomeros([V(k, k, k), V(-k, -k, k), V(-k, k, -k), V(k, -k, -k)], 0.385), zona(), ...polares(['zi_polares', 'zi_polares'], V(-0.38, 0.42, 0.5)));
    return { grupo: g };
  },
  c8() {
    const g = new THREE.Group(), p = [];
    for (let c = 0; c < 2; c++) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + c * Math.PI / 4 + 0.4; p.push(V(Math.cos(a) * 0.4, (c - 0.5) * 0.6, Math.sin(a) * 0.4)); }
    g.add(blastomeros(p, 0.31), zona(), ...polares(['zi_polares', 'zi_polares'], V(0.05, 0.76, 0.3)));
    return { grupo: g };
  },
  morula() {
    const g = new THREE.Group(), s = sorteio(6);
    const mats = ['#ee9f88', '#e8917c', '#f3ae97'].map((c) => tecido(c, { escala: 6 }));
    direcoes(20).forEach((d, i) => { const m = peca('mo_celulas', bolha(0.275, 0.03, 8, i + 1), mats[i % 3], d.multiplyScalar(0.53 + s() * 0.03)); g.add(m); });
    g.add(peca('mo_celulas', bolha(0.45, 0.02, 8, 3), mats[1]), zona());
    return { grupo: g };
  },
  blastocisto() {
    const g = new THREE.Group(), janela = V(0.25, 0.1, 0.96).normalize();
    const cel = direcoes(150).filter((d) => d.dot(janela) < 0.5).map((d, i) => apontar(d, 0.93, V(0.112, 0.042, 0.112), i));
    g.add(varias('bl_trofoblasto', new THREE.SphereGeometry(1, 12, 8), tecido('#8cc7c9', { escala: 3 }), cel));
    g.add(massaInterna('bl_embrioblasto', V(-0.05, 1, 0), 0.62, 26));
    g.add(peca('bl_cavidade', new THREE.SphereGeometry(0.87, 40, 28), membrana('#cfeaf2', { centro: 0.04, borda: 0.35, curva: 3 })));
    g.add(zona(1.06, 0.6)); // mais fina: está se expandindo
    return { grupo: g };
  },
  implantacao() {
    const g = new THREE.Group(), s = sorteio(21), R = 0.62, cy = 0.02;
    // endométrio em corte, com um recorte onde o blastocisto entra
    const f = new THREE.Shape(), a0 = 0, larg = 1.75, topo = (x) => 0.04 * Math.sin(x * 5) + 0.02 * Math.sin(x * 11);
    f.moveTo(-larg, -1.5); f.lineTo(larg, -1.5); f.lineTo(larg, topo(larg));
    for (let x = larg; x > 0.86; x -= 0.05) f.lineTo(x, topo(x));
    for (let a = a0; a >= -Math.PI - a0; a -= 0.08) { const r = 0.84 + 0.035 * Math.sin(a * 9); f.lineTo(Math.cos(a) * r, cy - 0.02 + Math.sin(a) * r * 1.03); }
    for (let x = -0.86; x > -larg; x -= 0.05) f.lineTo(x, topo(x));
    const carne = tecido('#d9837e', { escala: 5, relevo: 0.05 });
    g.add(peca('im_endometrio', new THREE.ExtrudeGeometry(f, { depth: 0.75, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -0.72), carne));
    const fundo = new THREE.Shape(); fundo.moveTo(-larg, -1.5); fundo.lineTo(larg, -1.5);
    for (let x = larg; x >= -larg; x -= 0.05) fundo.lineTo(x, topo(x + 0.7));
    g.add(peca('im_endometrio', new THREE.ExtrudeGeometry(fundo, { depth: 0.6, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -1.35), carne));
    // glândulas e artérias espirais aparentes no corte
    const gl = tecido('#f0b9a8', { escala: 8 }), ar = tecido('#c8202f', { escala: 8 });
    for (const x of [-1.42, -1.08, 1.12, 1.46]) {
      const c = new THREE.CatmullRomCurve3([V(x, topo(x) + 0.02, 0.03), V(x + 0.05, -0.4, 0.04), V(x - 0.05, -0.8, 0.04), V(x + 0.04, -1.25, 0.03)]);
      g.add(peca('im_endometrio', new THREE.TubeGeometry(c, 40, 0.055, 12), gl));
    }
    for (const x of [-1.25, -0.45, 0.45, 1.3]) {
      const alto = Math.abs(x) < 1 ? -1.0 : -0.3, pts = Array.from({ length: 60 }, (_, i) => { const t = i / 59; return V(x + Math.sin(t * 26) * 0.045, -1.45 + t * (alto + 1.45), 0.04 + Math.cos(t * 26) * 0.03); });
      g.add(peca('im_endometrio', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 110, 0.02, 6), ar));
    }
    // sincício: massa irregular que invade o endométrio, só do lado do polo embrionário (para baixo)
    const janela = V(0.1, 0.12, 0.98).normalize(), sin = [];
    for (const d of direcoes(300)) {
      if (d.y > 0.05 || d.dot(janela) > 0.42) continue;
      const k = Math.min(1, -d.y * 1.6 + 0.25), e = 0.1 * k + 0.03;
      sin.push(apontar(d, R + 0.1 + s() * 0.05 * k, V(e * 1.25, e * (0.9 + s() * 0.9), e * 1.25), s() * 6));
    }
    const sinc = varias('im_sincicio', new THREE.SphereGeometry(1, 12, 8), tecido('#b0567f', { escala: 2.5 }), sin); sinc.position.y = cy; g.add(sinc);
    const cel = direcoes(130).filter((d) => d.dot(janela) < 0.5).map((d, i) => apontar(d, R, V(0.083, 0.034, 0.083), i));
    const cito = varias('im_cito', new THREE.SphereGeometry(1, 12, 8), tecido('#8cc7c9', { escala: 3 }), cel); cito.position.y = cy; g.add(cito);
    const mi = massaInterna('im_embrioblasto', V(0, -1, 0), 0.415, 24, 0.68); mi.position.y = cy; g.add(mi);
    g.add(peca('bl_cavidade', new THREE.SphereGeometry(R - 0.05, 40, 30), membrana('#cfeaf2', { centro: 0.05, borda: 0.4, curva: 3 }), V(0, cy, 0)));
    return { grupo: g };
  },
};

/** Embrioblasto: grupo de células encostado na parede, no polo indicado. */
function massaInterna(id, polo, distancia, n, k = 1) {
  const g = new THREE.Group(), mats = ['#f08f72', '#e97f65', '#f5a487'].map((c) => tecido(c, { escala: 5 }));
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), polo.clone().normalize());
  for (let i = 0; i < n; i++) {
    const a = i * 2.399963, u = Math.sqrt((i + 0.5) / n), alto = (i % 2 ? -0.13 : 0.06) - 0.10 * u * u;
    const p = V(Math.cos(a) * u * 0.42 * k, distancia + alto * k, Math.sin(a) * u * 0.42 * k).applyQuaternion(q);
    g.add(peca(id, bolha(0.125 * k, 0.04, 5, i + 1), mats[i % 3], p));
  }
  return g;
}

export const criarCena = (id) => CENAS[id]();
