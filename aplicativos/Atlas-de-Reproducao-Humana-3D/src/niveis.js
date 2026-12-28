// Níveis menores: o que aparece ao aproximar dentro do espermatozoide. Modelos esquemáticos do Estúdio, por código.
// Eixo +Y aponta para a cabeça. Visto de cima, da cabeça para a ponta, os pares do axonema crescem no sentido horário.
import * as THREE from 'three';
import { tecido, membrana } from './materiais.js';
import { V, sorteio, peca, varias } from './celulas.js';

const ANG = (n) => -Math.PI / 2 + ((n - 1) * 2 * Math.PI) / 9; // par 1 ao fundo; o plano dos microtúbulos centrais passa perto dos pares 3 e 8
const polar = (r, a, y = 0) => V(Math.cos(a) * r, y, Math.sin(a) * r);
const matriz = (p, q, e) => new THREE.Matrix4().compose(p, q, e);

/** Extrusão de um contorno em (x, z) entre duas alturas. */
function coluna(forma, y0, y1, lados = 12) {
  return new THREE.ExtrudeGeometry(forma, { depth: y1 - y0, bevelEnabled: false, curveSegments: lados }).rotateX(Math.PI / 2).translate(0, y1, 0);
}
/** Anel, inteiro ou aberto, com parede: o corte de um microtúbulo. */
function anel(x, z, fora, dentro, a0 = 0, a1 = Math.PI * 2) {
  const f = new THREE.Shape();
  if (a1 - a0 > 6.28) {
    f.absarc(x, z, fora, 0, Math.PI * 2);
    f.holes.push(new THREE.Path().absarc(x, z, dentro, 0, Math.PI * 2, true));
  } else { f.absarc(x, z, fora, a0, a1); f.absarc(x, z, dentro, a1, a0, true); f.closePath(); }
  return f;
}
/** Tubo que acompanha uma curva e fecha arredondado nas pontas. */
function salsicha(curva, r, passos = 36, lados = 10) {
  const g = new THREE.TubeGeometry(curva, passos, 1, lados), p = g.attributes.position, c = V(0, 0, 0), v = V(0, 0, 0), L = curva.getLength();
  for (let i = 0, k = 0; k <= passos; k++) {
    curva.getPointAt(k / passos, c);
    const s = Math.min(k, passos - k) / passos * L, f = s >= r ? 1 : Math.sqrt(Math.max(0.0004, 1 - (1 - s / r) ** 2));
    for (let j = 0; j <= lados; j++, i++) { v.fromBufferAttribute(p, i).sub(c).multiplyScalar(r * f).add(c); p.setXYZ(i, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return g;
}

/** Axonema 9 + 2. `ids` separa as partes; `R` é o raio até o centro dos pares. */
function axonema(ids, R, y0, y1, { detalhe = true } = {}) {
  const g = new THREE.Group(), t = R * 0.14, fino = t * 0.62;
  const par = tecido('#5fb7d6', { escala: 4, relevo: 0.02 }), centro = tecido('#f0c45c', { escala: 4, relevo: 0.02 });
  for (let n = 1; n <= 9; n++) {
    const a = ANG(n), tang = a + Math.PI / 2, A = polar(R * 0.985, a), B = A.clone().add(polar(t * 1.62, tang - Math.PI + 0.26)); // o B fica no lado oposto aos braços
    g.add(peca(ids.pares, coluna(anel(A.x, A.z, t, fino), y0, y1), par));
    const para = Math.atan2(A.z - B.z, A.x - B.x), falta = 0.72;
    g.add(peca(ids.pares, coluna(anel(B.x, B.z, t, fino, para + falta, para + Math.PI * 2 - falta), y0, y1), par));
  }
  for (const s of [-1, 1]) g.add(peca(ids.centro, coluna(anel(s * t * 1.45, 0, t, fino), y0, y1), centro));
  if (!detalhe) return g;
  // braços de dineína: do túbulo A até perto do túbulo B do par seguinte, externos e internos
  const bracos = [], raios = [], cabecas = [], eixo = V(1, 0, 0), q = new THREE.Quaternion();
  const ligar = (lista, de, ate, r) => {
    const d = ate.clone().sub(de);
    q.setFromUnitVectors(eixo, d.clone().normalize());
    lista.push(matriz(de.clone().lerp(ate, 0.5), q.clone(), V(d.length() / 2, r, r)));
  };
  for (let n = 1; n <= 9; n++) {
    const a = ANG(n), A = polar(R * 0.985, a), prox = ANG(n + 1), Bp = polar(R * 0.985, prox).add(polar(t * 1.62, prox - Math.PI / 2 + 0.26));
    for (let y = y0 + 0.08; y < y1 - 0.04; y += R * 0.27) {
      for (const [lado, comp] of [[0.55, 0.88], [-0.6, 0.8]]) { // externo, interno
        const dir = a + Math.PI / 2 - lado, de = A.clone().add(polar(t * 0.95, dir)), alvo = Bp.clone().add(polar(t * 0.95, a - Math.PI / 2 + lado * 0.6));
        de.y = alvo.y = y; ligar(bracos, de, de.clone().lerp(alvo, comp), t * 0.3);
      }
    }
    for (let y = y0 + 0.16; y < y1 - 0.04; y += R * 0.4) {
      const de = polar(R * 0.985 - t, a, y), ate = polar(R * 0.42, a, y);
      ligar(raios, de, ate, t * 0.13);
      cabecas.push(matriz(ate, new THREE.Quaternion(), V(t * 0.36, t * 0.36, t * 0.36)));
    }
  }
  g.add(varias(ids.dineina, new THREE.SphereGeometry(1, 8, 6), tecido('#d2558f', { escala: 2 }), bracos));
  const cr = tecido('#b9d8c4', { escala: 2 });
  g.add(varias(ids.raios, new THREE.SphereGeometry(1, 6, 4), cr, raios), varias(ids.raios, new THREE.SphereGeometry(1, 6, 4), cr, cabecas));
  return g;
}

/** Fibras densas externas: uma atrás de cada par, em forma de gota; 1, 5 e 6 são maiores. */
function fibras(id, R, y0, y1, pares, k = 1) {
  const g = new THREE.Group(), m = tecido('#d9a15c', { escala: 5 });
  for (const n of pares) {
    const a = ANG(n), e = ([1, 5, 6].includes(n) ? 1.25 : 1) * k, f = new THREE.Shape(), l = 0.088 * e, c = 0.15 * e;
    f.moveTo(-c * 0.75, 0); f.bezierCurveTo(-c * 0.5, l * 0.9, c * 0.2, l * 1.5, c, l * 0.6); f.bezierCurveTo(c * 1.25, l * 0.2, c * 1.25, -l * 0.2, c, -l * 0.6); f.bezierCurveTo(c * 0.2, -l * 1.5, -c * 0.5, -l * 0.9, -c * 0.75, 0);
    const geo = coluna(f, y0, y1, 8);
    const o = peca(id, geo, m, polar(R, a)); o.rotation.y = -a; g.add(o);
  }
  return g;
}
/** Membrana plasmática: tubo transparente com a borda do corte marcada. */
function capa(R, y0, y1) {
  const g = new THREE.Group();
  g.add(peca('nv_membrana', new THREE.CylinderGeometry(R, R, y1 - y0, 56, 1, true).translate(0, (y0 + y1) / 2, 0), membrana('#bfe6ee', { centro: 0.1, borda: 0.8, curva: 2 })));
  g.add(peca('nv_membrana', new THREE.TorusGeometry(R, 0.016, 8, 72).rotateX(Math.PI / 2).translate(0, y1, 0), tecido('#a8d5e2', { escala: 4 })));
  return g;
}

export const NIVEIS = {
  /** Peça intermediária descascada em degraus: membrana, mitocôndrias, fibras densas, axonema. */
  sp_meio() {
    const g = new THREE.Group(), s = sorteio(5), R = 0.76, r = 0.148, N = 4, passo = N * r * 1.94;
    const mats = ['#ee8f78', '#e57f6a', '#f3a28c'].map((c) => tecido(c, { escala: 7, relevo: 0.05 }));
    const base = -1.42, topo = 0.42;
    let i = 0;
    for (let h = 0; h < N; h++) for (let k = -3; k < 5; k++) { // quatro hélices, duas mitocôndrias por volta
      const emenda = k / 2 + h * 0.13, y = (f) => base + (f + h / N) * passo, f = (alt) => (alt - base) / passo - h / N;
      const f0 = Math.max(emenda + 0.002 + s() * 0.004, f(base + r * 0.9)), f1 = Math.min(emenda + 0.498 - s() * 0.004, f(topo)); // as das pontas do trecho ficam mais curtas
      if (f1 - f0 < 0.07) continue;
      const pts = Array.from({ length: 12 }, (_, j) => { const q = f0 + (f1 - f0) * j / 11; return polar(R, q * Math.PI * 2, y(q)); });
      g.add(peca('mp_mitocondrias', salsicha(new THREE.CatmullRomCurve3(pts), r * (0.97 + s() * 0.05), 30, 12), mats[i++ % 3]));
    }
    g.add(fibras('mp_fibras', 0.45, -1.5, 0.92, [1, 2, 3, 4, 5, 6, 7, 8, 9], 0.88));
    g.add(axonema({ pares: 'mp_axonema', centro: 'mp_axonema', dineina: 'mp_axonema', raios: 'mp_axonema' }, 0.29, -1.5, 1.45, { detalhe: false }));
    g.add(peca('mp_anulo', new THREE.TorusGeometry(0.72, 0.075, 12, 56).rotateX(Math.PI / 2).translate(0, -1.52, 0), tecido('#7f8fd0', { escala: 5 })));
    g.add(capa(0.97, -1.6, -0.55));
    g.rotation.set(0.42, 0, 0.1);
    return { grupo: envolver(g) };
  },

  /** Peça principal da cauda: bainha fibrosa em volta do axonema 9 + 2. */
  sp_principal() {
    const g = new THREE.Group(), R = 0.6;
    g.add(axonema({ pares: 'ax_pares', centro: 'ax_centrais', dineina: 'ax_dineina', raios: 'ax_raios' }, R, -1.3, 1.25));
    g.add(fibras('mp_fibras', 0.84, -1.3, 0.55, [1, 2, 4, 5, 6, 7, 9], 0.62)); // aqui as fibras 3 e 8 dão lugar às colunas
    const b = tecido('#8aa3c9', { escala: 6 }), a3 = ANG(3), a8 = ANG(8), y0 = -1.3, y1 = 0.05, Rb = 1.02;
    for (const a of [a3, a8]) {
      const f = new THREE.Shape(); f.absellipse(0, 0, 0.15, 0.13, 0, Math.PI * 2);
      const c = peca('ax_bainha', coluna(f, y0, y1 + 0.05, 10), b, polar(Rb - 0.06, a)); c.rotation.y = -a; g.add(c);
    }
    const costelas = 8;
    for (let k = 0; k < costelas; k++) for (const [de, ate] of [[a3, a8], [a8, a3 + Math.PI * 2]]) {
      const y = y0 + 0.08 + k * (y1 - y0 - 0.12) / (costelas - 1), pts = Array.from({ length: 15 }, (_, i) => polar(Rb, de + (ate - de) * i / 14, y));
      g.add(peca('ax_bainha', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 34, 0.062, 8), b));
    }
    g.add(capa(1.17, -1.42, -0.55));
    g.rotation.set(0.62, 0, 0.08);
    return { grupo: envolver(g) };
  },

  /** Mitocôndria aberta ao meio: a face do corte fica em z = 0 e o fundo é a metade de trás. */
  mitocondria() {
    const g = new THREE.Group(), s = sorteio(3), H = 0.78, Re = 0.84, Ri = 0.73, e = 0.032;
    const externa = tecido('#e07d6a', { escala: 4 }), interna = tecido('#f0b27c', { escala: 6 }), parede3 = tecido('#d8906a', { escala: 6 }), espaco = tecido('#8d4650', { escala: 4 });
    const contorno = (r, n = 26) => { // cápsula em pé, sentido anti-horário
      const p = [];
      for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; p.push([Math.cos(a) * r, H + Math.sin(a) * r]); }
      for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; p.push([Math.cos(a) * r, -H + Math.sin(a) * r]); }
      return p.map(([x, y]) => new THREE.Vector2(x, y));
    };
    const casca = (id, r, mat) => { // metade de trás, com a borda do corte
      const perfil = (q) => { const p = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + (i / 14) * Math.PI / 2; p.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * q), -H + Math.sin(a) * q)); } for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI / 2; p.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * q), H + Math.sin(a) * q)); } return p; };
      for (const q of [r + e, r - e]) { const l = new THREE.LatheGeometry(perfil(q), 30, Math.PI / 2, Math.PI); l.normalizeNormals(); g.add(peca(id, l, mat)); };
      return new THREE.Shape(contorno(r + e));
    };
    const borda = casca('mi_externa', Re, externa); borda.holes.push(new THREE.Path(contorno(Re - e).reverse()));
    g.add(peca('mi_externa', new THREE.ShapeGeometry(borda), externa));
    casca('mi_interna', Ri, parede3);
    const vao = new THREE.Shape(contorno(Re - e)); vao.holes.push(new THREE.Path(contorno(Ri + e).reverse()));
    g.add(peca('mi_espaco', new THREE.ShapeGeometry(vao).translate(0, 0, -0.03), espaco));

    // a membrana interna é uma linha só: contorna a cápsula e entra em cada crista
    const abre = 0.052, cristas = [], larg = (y) => { const d = Math.max(0, Math.abs(y) - H); return Math.sqrt(Math.max(0, Ri * Ri - d * d)); };
    for (let i = 0; i < 9; i++) cristas.push({ y: -1.16 + i * 0.29, lado: i % 2 ? 1 : -1, ate: 0.3 + s() * 0.22 });
    const linha = [];
    const entrar = (c, sobe) => { // de um lado da crista até a ponta e de volta
      const w = larg(c.y), pts = [], n = 14;
      for (let k = 0; k <= n; k++) { const u = k / n; pts.push([c.lado * (w + (-c.ate - w) * u), c.y - sobe * abre + Math.sin(u * 5 + c.y * 9) * 0.018 * u]); }
      const fim = pts[n][0], yf = pts[n][1] + sobe * abre;
      for (let k = 1; k < 7; k++) { const a = -Math.PI / 2 + (k / 7) * Math.PI; pts.push([fim - c.lado * Math.cos(a) * abre * 1.25, yf + sobe * Math.sin(a) * abre * 1.25]); }
      for (let k = n; k >= 0; k--) pts.push([pts[k][0], pts[k][1] + sobe * abre * 2]);
      return pts;
    };
    const direita = cristas.filter((c) => c.lado > 0), esquerda = cristas.filter((c) => c.lado < 0).reverse();
    const parede = (de, ate, lado) => { for (let k = 0; k < 14; k++) { // mais pontos perto dos polos, onde a curva fecha
      let u = k / 14; if (Math.abs(de) > H + Ri * 0.99) u *= u; else if (Math.abs(ate) > H + Ri * 0.99) u = 1 - (1 - u) ** 2;
      const y = de + (ate - de) * u; linha.push([lado * larg(y), y]);
    } };
    // sobe pela direita, passa pelo alto, desce pela esquerda e fecha embaixo
    const polo = H + Ri * 0.9995;
    let atual = -polo;
    for (const c of direita) { parede(atual, c.y - abre, 1); linha.push(...entrar(c, 1)); atual = c.y + abre; }
    parede(atual, polo, 1); atual = polo;
    for (const c of esquerda) { parede(atual, c.y + abre, -1); linha.push(...entrar(c, -1)); atual = c.y - abre; }
    parede(atual, -polo, -1);

    const n = linha.length, pos = [], idx = [], fundo = (x, yy) => { const w = larg(yy); return Math.sqrt(Math.max(0, w * w - x * x)); };
    const desloc = linha.map((p, i) => { const a = linha[(i + n - 1) % n], b = linha[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l * e * 0.8, -dx / l * e * 0.8]; });
    linha.forEach(([x, yy], i) => { // quatro vértices por ponto: dois na face do corte, dois no fundo
      const [ox, oy] = desloc[i], z = -Math.max(0.03, fundo(x, yy));
      pos.push(x + ox, yy + oy, 0, x - ox, yy - oy, 0, x + ox, yy + oy, z, x - ox, yy - oy, z);
    });
    for (let i = 0; i < n; i++) { const a = i * 4, b = ((i + 1) % n) * 4; idx.push(a, b, a + 1, b, b + 1, a + 1, a, a + 2, b, b, a + 2, b + 2, a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); }
    let pregas = new THREE.BufferGeometry(); pregas.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pregas.setIndex(idx);
    pregas = pregas.toNonIndexed(); pregas.computeVertexNormals(); // arestas do corte bem marcadas
    g.add(peca('mi_cristas', pregas, interna));
    for (const c of cristas) { // o vão dentro da crista continua o espaço entre as membranas
      const w = larg(c.y) + 0.06, f = new THREE.PlaneGeometry(w + c.ate, abre * 1.9).translate(c.lado * (w - c.ate) / 2, c.y, -0.035);
      g.add(peca('mi_espaco', f, espaco));
    }

    // ATP sintase: cabeça voltada para a matriz, nas duas faces das cristas
    const hastes = [], cab = [], reto = new THREE.Quaternion();
    for (const c of cristas) for (const lado of [-1, 1]) for (let k = 0; k < 9; k++) {
      const x = c.lado * (larg(c.y) * 0.86 - (k / 8) * (larg(c.y) * 0.86 + c.ate - 0.04)), u = (c.lado * x - larg(c.y)) / (-c.ate - larg(c.y)), yb = c.y + Math.sin(u * 5 + c.y * 9) * 0.018 * u + lado * (abre + e * 0.8);
      for (const z of [-0.035, -0.2, -0.38]) {
        if (-z > fundo(x, c.y) - 0.05) continue;
        hastes.push(matriz(V(x, yb + lado * 0.012, z), reto, V(0.008, 0.02, 0.008))); cab.push(matriz(V(x, yb + lado * 0.038, z), reto, V(0.021, 0.019, 0.021)));
      }
    }
    const sint = tecido('#3fc7a0', { escala: 2 });
    g.add(varias('mi_atp', new THREE.CylinderGeometry(1, 1, 1, 4, 1, true), sint, hastes), varias('mi_atp', new THREE.SphereGeometry(1, 7, 5), sint, cab));

    // matriz: grânulos soltos; DNA: anéis pequenos
    const livre = (x, yy) => cristas.every((c) => Math.abs(yy - c.y) > 0.13 || c.lado * x < -c.ate - 0.12), graos = [];
    for (let k = 0; k < 9000 && graos.length < 420; k++) {
      const x = (s() * 2 - 1) * Ri, yy = (s() * 2 - 1) * (H + Ri), z = -s() * Ri;
      if (!livre(x, yy) || -z > fundo(x, yy) - 0.05) continue;
      const t = 0.008 + s() * 0.008; graos.push(matriz(V(x, yy, z), reto, V(t, t, t)));
    }
    g.add(varias('mi_matriz', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#ffe2c8', roughness: 0.7 }), graos));
    const dna = tecido('#8f7fe6', { escala: 4 });
    for (const [x, yy, z] of [[0.52, -1.0, -0.16], [-0.53, -0.29 + 0.0, -0.16], [0.02, 1.33, -0.14]]) {
      const pts = Array.from({ length: 16 }, (_, k) => { const a = k / 16 * Math.PI * 2, r = 0.062 + 0.016 * Math.sin(a * 3); return V(x + Math.cos(a) * r * 1.5, yy + Math.sin(a) * r * 0.8, z + Math.sin(a * 2) * 0.03); });
      g.add(peca('mi_dna', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, 0.012, 6, true), dna));
    }
    g.rotation.set(0.1, -0.32, -0.16);
    return { grupo: envolver(g) };
  },
};
function envolver(g) { const f = new THREE.Group(); f.add(g); return f; }
