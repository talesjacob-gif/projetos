// Células, embrião e implantação: modelos esquemáticos feitos por código para este atlas.
// Raio do ovócito com a zona pelúcida: perto de 1. Cada peça recebe o id da ficha em userData.id.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido, membrana } from './materiais.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Sorteio com semente: o desenho é igual toda vez que abre. */
export function sorteio(s) {
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** n direções bem espalhadas pela esfera. */
export function direcoes(n) {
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
/** Esfera com superfície levemente irregular. `limites(direção)` devolve distâncias que a superfície não passa: ali ela se achata, com a borda arredondada. */
export function bolha(r, irregular = 0.02, detalhe = 14, semente = 1, limites = null) {
  const g = new THREE.IcosahedronGeometry(1, detalhe).toNonIndexed(), p = g.attributes.position, n = V(0, 0, 0);
  const onda = (q) => irregular * (Math.sin(q.x * 3.1 + semente) + Math.sin(q.y * 3.7 + semente * 2.3) + Math.sin(q.z * 3.3 + semente * 4.1) + 0.5 * Math.sin((q.x + q.y) * 7 + semente)) / 2;
  const ate = (q) => { // fica sempre abaixo do menor limite
    const livre = r * (1 + onda(q)); if (!limites) return livre;
    let menor = livre, s = 0; const ls = limites(q);
    for (const l of ls) menor = Math.min(menor, l);
    for (const l of [livre, ...ls]) s += (menor / l) ** 16;
    return menor * s ** (-1 / 16);
  };
  const normal = new Float32Array(p.count * 3), a = V(0, 0, 0), b = V(0, 0, 0), t = V(0, 0, 0), c = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) {
    n.fromBufferAttribute(p, i).normalize();
    a.set(0, 1, 0); if (Math.abs(n.y) > 0.9) a.set(1, 0, 0); a.cross(n).normalize(); b.crossVectors(n, a);
    const em = (u, v) => { t.copy(n).addScaledVector(a, u).addScaledVector(b, v).normalize(); return t.clone().multiplyScalar(ate(t)); };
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
export function apontar(dir, raio, escala, giro = 0) {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), giro));
  return new THREE.Matrix4().compose(dir.clone().multiplyScalar(raio), q, escala);
}

/** Células vizinhas: cada uma se achata contra as outras e contra a esfera de raio `fora`, sem atravessar. `centros` são todos; devolve os limites da célula i. */
const FOLGA = 0.006;
function vizinhas(centros, i, { fora = Infinity, dentro = 0, corte = null } = {}) {
  const o = centros[i], l2 = o.lengthSq(), planos = centros.filter((c) => c !== o).map((c) => { const d = c.clone().sub(o), m = d.length(); return [d.divideScalar(m), (m - FOLGA) / 2]; });
  if (dentro) { const l = Math.sqrt(l2); planos.push([o.clone().divideScalar(-l), l - dentro]); } // plano encostado na esfera de dentro
  return (n) => {
    const r = [];
    for (const [d, m] of planos) { const c = n.dot(d); if (c > 0.02) r.push(m / c); }
    if (fora < Infinity) { const b = n.dot(o); r.push(Math.sqrt(b * b + fora * fora - l2) - b); }
    if (corte) r.push(corte(o, n));
    return r;
  };
}
/** Distância, em cada ângulo a partir do polo, até a primeira das peças: é onde a cavidade para. */
function ateAsPecas(pecas, polo, folga) {
  const N = 48, menor = Array(N + 1).fill(Infinity), v = V(0, 0, 0), eixo = polo.clone().normalize();
  for (const m of pecas) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).add(m.position); const k = Math.round(v.angleTo(eixo) / Math.PI * N); for (let j = Math.max(0, k - 2); j <= Math.min(N, k + 2); j++) menor[j] = Math.min(menor[j], v.length() - folga); } }
  return (n) => { const x = n.angleTo(eixo) / Math.PI * N, k = Math.floor(x), f = x - k, a = Math.min(menor[k], 9), b = Math.min(menor[Math.min(N, k + 1)], 9); return [a + (b - a) * f]; };
}

const zona = (r = 1, forte = 1) => {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(r, 48, 32);
  g.add(peca('ov_zona', geo, membrana('#bfe6ee', { centro: 0.05 * forte, borda: 0.95 * forte, curva: 2.4 })));
  const dentro = peca('ov_zona', new THREE.SphereGeometry(r * 0.88, 48, 32), membrana('#d9f4f7', { centro: 0.0, borda: 0.5 * forte, curva: 4 }));
  g.add(dentro);
  return g;
};
/** Corpúsculos polares no espaço perivitelino. Com pouco espaço, ficam achatados entre a célula e a zona. */
function polares(ids, base, achata = 1) {
  const eixo = V(-0.25, 0.1, 1).cross(base).cross(base).normalize(), raio = base.length();
  return ids.map((id, i) => {
    const d = base.clone().normalize().applyAxisAngle(eixo, i * 0.215 / raio), m = peca(id, bolha(0.1 - i * 0.012, 0.05, 6, 3 + i).scale(1, achata, 1), tecido('#e79a8c', { escala: 14 }), d.clone().multiplyScalar(raio));
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
    return m;
  });
}
/** Citoplasma com grânulos, transparente o bastante para ver o que há dentro. */
function citoplasma(id, r, ocupado = () => false) {
  const g = new THREE.Group(), s = sorteio(9);
  const corpo = peca(id, bolha(r, 0.012, 14, 2), membrana('#f3a88e', { centro: 0.42, borda: 1, curva: 1.3 }));
  g.add(corpo);
  const graos = [], postos = [];
  while (graos.length < 420) {
    const p = V(s() * 2 - 1, s() * 2 - 1, s() * 2 - 1);
    if (p.length() > 0.93 || p.length() < 0.25) continue;
    const e = 0.008 + s() * 0.012;
    p.multiplyScalar(r);
    if (ocupado(p, e) || postos.some((q) => q.p.distanceTo(p) < q.e + e)) continue;
    postos.push({ p, e });
    graos.push(new THREE.Matrix4().compose(p, new THREE.Quaternion(), V(e, e, e)));
  }
  const grao = new THREE.IcosahedronGeometry(1, 0); grao.userData.deperto = new THREE.IcosahedronGeometry(1, 1); // a nave chega bem perto
  g.add(varias(id, grao, new THREE.MeshStandardMaterial({ color: '#ffd9c4', roughness: 0.7 }), graos));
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

/** Espermatozoide pequeno, para a fecundação. A cabeça aponta para +Y. Devolve também a função que faz a cauda ondular. */
export function espermatozoide(id, [cabeca, capuz, meio, fim] = ['#7fb4d8', '#f0b45a', '#d9705c', '#a9cfe6']) {
  const g = new THREE.Group(), cauda = 3, d = 14;
  // cabeça oval e achatada: 4,5 µm × 3 µm na vista de frente
  const forma = (geo, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = 1 - 0.13 * y; p.setXYZ(i, p.getX(i) * 0.5 * k * f, y * 0.75 * k, p.getZ(i) * 0.3 * k * f * (1 - 0.25 * Math.max(0, y))); } geo.computeVertexNormals(); return geo; };
  g.add(peca(id, forma(new THREE.SphereGeometry(1, d, d), 1), tecido(cabeca, { escala: 5, relevo: 0.02 })));
  g.add(peca(id, forma(new THREE.SphereGeometry(1, d, d >> 1, 0, Math.PI * 2, 0, Math.PI * 0.49), 1.045), tecido(capuz, { escala: 5, relevo: 0.02 })));
  const L = 1.5, y0 = -0.72;
  g.add(peca(id, new THREE.CapsuleGeometry(0.1, L - 0.2, 6, 20).translate(0, y0 - L / 2, 0), tecido(meio, { escala: 6 })));
  const y1 = y0 - L + 0.05, n = 24, lados = 6;
  const geo = new THREE.CylinderGeometry(0.02, 0.07, 1, lados, n); // só a malha; a forma vem da onda
  const m = peca(id, geo, tecido(fim, { escala: 4 }));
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
    g.add(peca('cl_blastomeros', bolha(r, 0.018, 11, i + 1, vizinhas(posicoes, i, { fora: 0.862 })), membrana('#f0a48d', { centro: 0.76, borda: 1, curva: 1.1 }), p));
    g.add(peca('cl_blastomeros', bolha(r * 0.36, 0.02, 5, i + 5), new THREE.MeshStandardMaterial({ color: '#8f2f4c', roughness: 0.6 }), p));
  });
  return g;
}

const CENAS = {
  fecundacao() {
    const g = new THREE.Group(), ond = [], s = sorteio(12);
    const eixo = V(0.36, 0.74, 0.32).normalize(), f = fuso('ov_fuso'); // fuso logo abaixo do primeiro corpúsculo polar
    f.position.copy(eixo).multiplyScalar(0.53); f.quaternion.setFromUnitVectors(V(0, 1, 0), eixo); g.add(f);
    g.add(citoplasma('ov_citoplasma', 0.74, (p, e) => { const y = p.dot(eixo) - 0.53, x = Math.sqrt(Math.max(0, p.distanceToSquared(f.position) - y * y)); return Math.abs(y) < 0.18 + e && x < 0.125 + e; }), zona());
    g.add(...polares(['ov_polar1'], eixo.clone().multiplyScalar(0.816), 0.5));
    const por = (id, dir, raio) => {
      const e = espermatozoide(id);
      e.grupo.scale.setScalar(0.13);
      e.grupo.position.copy(dir).multiplyScalar(raio);
      e.grupo.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().negate());
      e.grupo.rotateY(s() * 6);
      const fase = s() * 6; ond.push((t) => e.ondular(t * 1.3 + fase));
      g.add(e.grupo);
    };
    por('fe_penetra', V(-0.78, 0.1, 0.62).normalize(), 0.86);
    for (const d of [[-0.2, -0.9, 0.4], [0.9, -0.35, 0.3], [-0.95, -0.4, -0.1], [0.55, 0.1, 0.85], [-0.6, 0.8, 0.05], [0.2, -0.6, -0.8], [0.85, 0.5, -0.3], [-0.5, 0.2, -0.9]]) por('fe_espermatozoides', V(...d).normalize(), 1.105);
    return { grupo: g, animar: (t) => ond.forEach((o) => o(t)) };
  },
  zigoto() {
    const g = new THREE.Group();
    const X = 0.17, R = 0.165; // os pronúcleos ficam encostados, cada um com a sua membrana
    g.add(citoplasma('zi_celula', 0.74, (p, e) => [-X, X].some((x) => p.distanceTo(V(x, 0.02, 0.05)) < R + 0.012 + e)), zona(), ...polares(['zi_polares', 'zi_polares'], V(0.3, 0.72, 0.28).setLength(0.816), 0.5));
    [[-X, '#8f7fd6'], [X, '#7f9be0']].forEach(([x, c], i) => {
      g.add(peca('zi_pronucleos', bolha(R, 0.01, 14, i + 2), membrana(c, { centro: 0.6, borda: 1, curva: 1 }), V(x, 0.02, 0.05)));
      for (let k = 0; k < 5; k++) g.add(peca('zi_pronucleos', new THREE.SphereGeometry(0.022, 12, 10), new THREE.MeshStandardMaterial({ color: '#3f2f8a', roughness: 0.5 }), V(x - Math.sign(x) * 0.085, 0.02 + (k - 2) * 0.047, 0.05 + ((k % 2) - 0.5) * 0.06)));
    });
    return { grupo: g };
  },
  c2() {
    const g = new THREE.Group();
    g.add(blastomeros([V(-0.37, -0.05, 0), V(0.37, -0.05, 0)], 0.47), zona(), ...polares(['zi_polares', 'zi_polares'], V(0.1, 0.62, 0.32)));
    return { grupo: g };
  },
  c4() {
    const g = new THREE.Group(), k = 0.265;
    g.add(blastomeros([V(k, k, k), V(-k, -k, k), V(-k, k, -k), V(k, -k, -k)], 0.4), zona(), ...polares(['zi_polares', 'zi_polares'], V(-0.38, 0.4, 0.5)));
    return { grupo: g };
  },
  c8() {
    const g = new THREE.Group(), p = [];
    for (let c = 0; c < 2; c++) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + c * Math.PI / 4 + 0.4; p.push(V(Math.cos(a) * 0.4, (c - 0.5) * 0.6, Math.sin(a) * 0.4)); }
    g.add(blastomeros(p, 0.33), zona(), ...polares(['zi_polares', 'zi_polares'], V(0.1, 0.735, 0.1)));
    return { grupo: g };
  },
  morula() {
    const g = new THREE.Group(), s = sorteio(6);
    const mats = ['#ee9f88', '#e8917c', '#f3ae97'].map((c) => tecido(c, { escala: 6 }));
    // 20 células por fora e 4 por dentro, compactadas: encostam umas nas outras sem se atravessar
    const centros = [...direcoes(20).map((d) => d.multiplyScalar(0.55 + s() * 0.03)), ...[[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map((v) => V(...v).setLength(0.19))];
    centros.forEach((c, i) => g.add(peca('mo_celulas', bolha(0.3, 0.03, 8, i + 1, vizinhas(centros, i, { fora: 0.868 })), mats[i % 3], c)));
    g.add(zona());
    return { grupo: g };
  },
  blastocisto() {
    const g = new THREE.Group(), janela = V(0.25, 0.1, 0.96).normalize();
    const cel = direcoes(150).filter((d) => d.dot(janela) < 0.5).map((d, i) => apontar(d, 0.884, V(0.107, 0.041, 0.107), i));
    g.add(varias('bl_trofoblasto', new THREE.SphereGeometry(1, 12, 8), tecido('#8cc7c9', { escala: 3 }), cel));
    const polo = V(-0.05, 1, 0), mi = massaInterna('bl_embrioblasto', polo, 0.62, 26, 1, 0.828);
    g.add(mi, peca('bl_cavidade', bolha(0.834, 0, 13, 1, ateAsPecas(mi.children, polo, 0.012)), membrana('#cfeaf2', { centro: 0.04, borda: 0.35, curva: 3 })));
    g.add(zona(1.06, 0.6)); // mais fina: está se expandindo
    return { grupo: g };
  },
  implantacao() {
    const g = new THREE.Group(), s = sorteio(21), R = 0.62, cy = 0.02;
    // endométrio em corte, com um recorte onde o blastocisto entra
    const f = new THREE.Shape(), larg = 1.75, topo = (x) => 0.04 * Math.sin(x * 5) + 0.02 * Math.sin(x * 11);
    // contorno da invasão: o sincício acompanha a parede do endométrio, com um vão fino entre os dois
    const parede = (a) => 0.9 + 0.045 * Math.sin(a * 9) + 0.02 * Math.sin(a * 17 + 1), DIR = parede(0), ESQ = parede(-Math.PI);
    f.moveTo(-larg, -1.5); f.lineTo(larg, -1.5); f.lineTo(larg, topo(larg));
    for (let x = larg; x > DIR + 0.02; x -= 0.05) f.lineTo(x, topo(x));
    for (let a = 0; a >= -Math.PI; a -= 0.05) f.lineTo(Math.cos(a) * parede(a), Math.sin(a) * parede(a));
    for (let x = -ESQ - 0.03; x > -larg; x -= 0.05) f.lineTo(x, topo(x));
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
    const janela = V(0.1, 0.12, 0.98).normalize(), sin = [], VAO = 0.045; // 0,03 é o chanfro do recorte
    const cabe = (p) => { const y = p.y + cy; return p.z > -0.705 && (y > 0 ? p.x < DIR - VAO && p.x > VAO - ESQ : Math.hypot(p.x, y) < parede(Math.atan2(y, p.x)) - VAO); };
    const q = V(0, 0, 0), ateAParede = (o, n) => { // anda pela direção até encostar na parede
      let a = 0, b = 0.02;
      while (b < 0.4 && cabe(q.copy(o).addScaledVector(n, b))) { a = b; b += 0.02; }
      if (b >= 0.4) return 9;
      for (let i = 0; i < 7; i++) { const m = (a + b) / 2; if (cabe(q.copy(o).addScaledVector(n, m))) a = m; else b = m; }
      return Math.max(a, 1e-3);
    };
    for (const d of direcoes(300)) {
      if (d.y > 0.05 || d.dot(janela) > 0.42) continue;
      const k = Math.min(1, -d.y * 1.6 + 0.25), o = d.multiplyScalar(R + 0.085 + s() * 0.05 * k);
      if (!cabe(o)) continue;
      sin.push(bolha(0.1 + 0.1 * k * (0.6 + s() * 0.6), 0.05, 2, s() * 6, vizinhas([o], 0, { dentro: R + 0.04, corte: ateAParede })).translate(o.x, o.y, o.z));
    }
    g.add(peca('im_sincicio', mergeGeometries(sin), tecido('#b0567f', { escala: 2.5 }), V(0, cy, 0)));
    const cel = direcoes(130).filter((d) => d.dot(janela) < 0.5).map((d, i) => apontar(d, R, V(0.083, 0.034, 0.083), i));
    const cito = varias('im_cito', new THREE.SphereGeometry(1, 12, 8), tecido('#8cc7c9', { escala: 3 }), cel); cito.position.y = cy; g.add(cito);
    const mi = massaInterna('im_embrioblasto', V(0, -1, 0), 0.415, 24, 0.68, R - 0.05); mi.position.y = cy; g.add(mi);
    g.add(peca('bl_cavidade', bolha(R - 0.042, 0, 12, 1, ateAsPecas(mi.children, V(0, -1, 0), 0.01)), membrana('#cfeaf2', { centro: 0.05, borda: 0.4, curva: 3 }), V(0, cy, 0)));
    return { grupo: g };
  },
};

/** Embrioblasto: grupo de células encostado na parede, no polo indicado. */
function massaInterna(id, polo, distancia, n, k, fora) {
  const g = new THREE.Group(), mats = ['#f08f72', '#e97f65', '#f5a487'].map((c) => tecido(c, { escala: 5 }));
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), polo.clone().normalize());
  const centros = Array.from({ length: n }, (_, i) => {
    const a = i * 2.399963, u = Math.sqrt((i + 0.5) / n), alto = (i % 2 ? -0.13 : 0.06) - 0.10 * u * u;
    return V(Math.cos(a) * u * 0.42 * k, distancia + alto * k, Math.sin(a) * u * 0.42 * k).applyQuaternion(q);
  });
  centros.forEach((p, i) => g.add(peca(id, bolha(0.135 * k, 0.04, 5, i + 1, vizinhas(centros, i, { fora })), mats[i % 3], p)));
  return g;
}

export const criarCena = (id) => CENAS[id]();
