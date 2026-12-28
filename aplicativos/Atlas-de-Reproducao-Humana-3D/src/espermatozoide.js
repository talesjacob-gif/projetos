// Espermatozoide inteiro, com o interior no lugar: a câmera só se aproxima, e cada camada abre quando se chega perto.
// Modelo esquemático do Estúdio, por código. Eixo +Y aponta para a cabeça; 1 µm vale cerca de 0,33.
// Visto da cabeça para a ponta, os pares do axonema crescem no sentido horário.
import * as THREE from 'three';
import { tecido, membrana, novaJanela, naJanela } from './materiais.js';
import { V, sorteio, peca, varias } from './celulas.js';

const PI2 = Math.PI * 2, RETO = new THREE.Quaternion();
const ANG = (n) => -Math.PI / 2 + ((n - 1) * PI2) / 9; // o plano dos microtúbulos centrais passa perto dos pares 3 e 8
const polar = (r, a, y = 0) => V(Math.cos(a) * r, y, Math.sin(a) * r);
const matriz = (p, q, e) => new THREE.Matrix4().compose(p, q, typeof e === 'number' ? V(e, e, e) : e);
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Contorno em (x, z) estendido entre duas alturas. */
function coluna(forma, y0, y1, lados = 8, passos = 1) {
  return new THREE.ExtrudeGeometry(forma, { depth: y1 - y0, bevelEnabled: false, curveSegments: lados, steps: passos }).rotateX(Math.PI / 2).translate(0, y1, 0);
}
/** Anel, inteiro ou aberto, com parede: o corte de um microtúbulo. */
function anel(x, z, fora, dentro, a0 = 0, a1 = PI2) {
  const f = new THREE.Shape();
  if (a1 - a0 > 6.28) {
    f.absarc(x, z, fora, 0, PI2);
    f.holes.push(new THREE.Path().absarc(x, z, dentro, 0, PI2, true));
  } else { f.absarc(x, z, fora, a0, a1); f.absarc(x, z, dentro, a1, a0, true); f.closePath(); }
  return f;
}
/** Mitocôndria fechada, já dobrada sobre a hélice, com mais anéis nas pontas para ficarem redondas. */
function gomo(quadro, meia, r, passos, lados) {
  const pos = [], idx = [], v = V(0, 0, 0);
  for (let k = 0; k <= passos; k++) {
    const y = -meia * Math.cos((k / passos) * Math.PI), s = meia - Math.abs(y), f = s >= r ? 1 : Math.max(0.02, (1 - (1 - s / r) ** 2.6) ** (1 / 2.6)), q = quadro(y);
    for (let j = 0; j <= lados; j++) { const a = (j / lados) * PI2; v.copy(q.c).addScaledVector(q.bin, Math.cos(a) * r * f).addScaledVector(q.nrm, Math.sin(a) * r * f); pos.push(v.x, v.y, v.z); }
  }
  for (let k = 0; k < passos; k++) for (let j = 0; j < lados; j++) { const a = k * (lados + 1) + j, b = a + lados + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; // costura: a primeira e a última coluna são o mesmo lugar
  for (let k = 0; k <= passos; k++) { const a = k * (lados + 1), b = a + lados; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

// ---------- axonema e fibras: contornos, com o raio até o centro dos pares igual a R ----------
function contornosAxonema(R) {
  const t = R * 0.14, fino = t * 0.62, pares = [], centro = [];
  for (let n = 1; n <= 9; n++) {
    const a = ANG(n), A = polar(R * 0.985, a), B = A.clone().add(polar(t * 1.62, a - Math.PI / 2 + 0.26)); // o B fica no lado oposto aos braços
    const para = Math.atan2(A.z - B.z, A.x - B.x);
    pares.push(anel(A.x, A.z, t, fino), anel(B.x, B.z, t, fino, para + 0.72, para + PI2 - 0.72));
  }
  for (const s of [-1, 1]) centro.push(anel(s * t * 1.45, 0, t, fino));
  return { pares, centro };
}
/** Braços e raios de uma volta do axonema, na altura zero: listas de matrizes. */
function bracosERaios(R) {
  const t = R * 0.14, bracos = [], raios = [];
  const ligar = (lista, de, ate, r) => { const d = ate.clone().sub(de); lista.push([de.clone().lerp(ate, 0.5), new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d.clone().normalize()), V(d.length() / 2, r, r)]); };
  for (let n = 1; n <= 9; n++) {
    const a = ANG(n), A = polar(R * 0.985, a), prox = ANG(n + 1), B = polar(R * 0.985, prox).add(polar(t * 1.62, prox - Math.PI / 2 + 0.26));
    for (const [lado, comp] of [[0.55, 0.88], [-0.6, 0.8]]) { // externo, interno
      const de = A.clone().add(polar(t * 0.95, a + Math.PI / 2 - lado)), alvo = B.clone().add(polar(t * 0.95, a - Math.PI / 2 + lado * 0.6));
      ligar(bracos, de, de.clone().lerp(alvo, comp), t * 0.3);
    }
    const ate = polar(R * 0.42, a);
    ligar(raios, polar(R * 0.985 - t, a), ate, t * 0.13);
    raios.push([ate, RETO, V(t * 0.36, t * 0.36, t * 0.36)]);
  }
  return { bracos, raios };
}
/** Fibra densa externa em forma de gota, atrás do par n; 1, 5 e 6 são maiores. */
function fibra(n, k) {
  const e = ([1, 5, 6].includes(n) ? 1.25 : 1) * k, f = new THREE.Shape(), l = 0.088 * e, c = 0.15 * e;
  f.moveTo(-c * 0.75, 0); f.bezierCurveTo(-c * 0.5, l * 0.9, c * 0.2, l * 1.5, c, l * 0.6); f.bezierCurveTo(c * 1.25, l * 0.2, c * 1.25, -l * 0.2, c, -l * 0.6); f.bezierCurveTo(c * 0.2, -l * 1.5, -c * 0.5, -l * 0.9, -c * 0.75, 0);
  return f;
}

// ---------- mitocôndria aberta, curva como as da bainha ----------
// Montada reta (face do corte em z = 0, comprimento em Y) e depois dobrada sobre a hélice, com o corte para fora.
const RE = 0.84, RI = 0.73, E = 0.032;
function interiorMitocondria(H, dobra) {
  const s = sorteio(3), lista = [], q = dobra.escala;
  const externa = tecido('#e07d6a', { escala: 4 / q }), interna = tecido('#f0b27c', { escala: 6 / q }), fundoM = tecido('#d8906a', { escala: 6 / q }), espaco = tecido('#8d4650', { escala: 4 / q });
  const por = (id, geo, mat) => lista.push(peca(id, dobra.geometria(geo), mat));
  const reta = 26; // a parte reta tem pontos no meio, para dobrar sem quinas
  const contorno = (r, n = 18) => {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; p.push([Math.cos(a) * r, H + Math.sin(a) * r]); }
    for (let i = 1; i < reta; i++) p.push([-r, H - 2 * H * i / reta]);
    for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; p.push([Math.cos(a) * r, -H + Math.sin(a) * r]); }
    for (let i = 1; i < reta; i++) p.push([r, -H + 2 * H * i / reta]);
    return p;
  };
  /** Faixa plana entre dois contornos com o mesmo número de pontos. */
  const faixa = (a, b, z) => {
    const g = new THREE.BufferGeometry(), n = a.length, idx = [];
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b].flatMap(([x, y]) => [x, y, z]), 3));
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(i, j, n + i, j, n + j, n + i); }
    g.setIndex(idx); return g;
  };
  const casca = (id, r, mat) => {
    const p = [];
    for (let i = 0; i <= 9; i++) { const a = -Math.PI / 2 + (i / 9) * Math.PI / 2; p.push(new THREE.Vector2(Math.max(1e-4, Math.cos(a) * r), -H + Math.sin(a) * r)); }
    for (let i = 1; i < reta; i++) p.push(new THREE.Vector2(r, -H + 2 * H * i / reta));
    for (let i = 0; i <= 9; i++) { const a = (i / 9) * Math.PI / 2; p.push(new THREE.Vector2(Math.max(1e-4, Math.cos(a) * r), H + Math.sin(a) * r)); }
    por(id, new THREE.LatheGeometry(p, 16, Math.PI / 2, Math.PI), mat);
  };
  casca('mi_externa', RE + E, externa); casca('mi_externa', RE - E, externa); casca('mi_interna', RI, fundoM);
  por('mi_externa', faixa(contorno(RE + E), contorno(RE - E), 0), externa);
  por('mi_espaco', faixa(contorno(RE - E), contorno(RI + E), -0.03), espaco);

  // a membrana interna é uma linha só: contorna a cápsula e entra em cada crista
  const abre = 0.052, polo = H + RI * 0.9995, larg = (y) => { const d = Math.max(0, Math.abs(y) - H); return Math.sqrt(Math.max(0, RI * RI - d * d)); };
  const N = Math.floor((2 * H + 0.8) / 0.34), cristas = Array.from({ length: N }, (_, i) => ({ y: -H - 0.4 + (i + 0.5) * (2 * H + 0.8) / N, lado: i % 2 ? 1 : -1, ate: 0.3 + s() * 0.22 }));
  const onda = (c, u) => Math.sin(u * 5 + c.y * 9) * 0.018 * u, linha = [];
  const entrar = (c, sobe) => { // de um lado da crista até a ponta e de volta
    const w = larg(c.y), pts = [], n = 10;
    for (let k = 0; k <= n; k++) { const u = k / n; pts.push([c.lado * (w + (-c.ate - w) * u), c.y - sobe * abre + onda(c, u)]); }
    const [fim, yf] = [pts[n][0], pts[n][1] + sobe * abre];
    for (let k = 1; k < 6; k++) { const a = -Math.PI / 2 + (k / 6) * Math.PI; pts.push([fim - c.lado * Math.cos(a) * abre * 1.25, yf + sobe * Math.sin(a) * abre * 1.25]); }
    for (let k = n; k >= 0; k--) pts.push([pts[k][0], pts[k][1] + sobe * abre * 2]);
    return pts;
  };
  const parede = (de, ate, lado) => {
    const noPolo = Math.abs(de) > H + RI * 0.99 || Math.abs(ate) > H + RI * 0.99, n = noPolo ? 12 : 4;
    for (let k = 0; k < n; k++) { let u = k / n; if (noPolo) u = Math.abs(de) > Math.abs(ate) ? u * u : 1 - (1 - u) ** 2; const y = de + (ate - de) * u; linha.push([lado * larg(y), y]); }
  };
  let onde = -polo; // sobe pela direita, passa pelo alto e desce pela esquerda
  for (const c of cristas.filter((x) => x.lado > 0)) { parede(onde, c.y - abre, 1); linha.push(...entrar(c, 1)); onde = c.y + abre; }
  parede(onde, polo, 1); onde = polo;
  for (const c of cristas.filter((x) => x.lado < 0).reverse()) { parede(onde, c.y + abre, -1); linha.push(...entrar(c, -1)); onde = c.y - abre; }
  parede(onde, -polo, -1);
  const n = linha.length, pos = [], idx = [], fundo = (x, y) => { const w = larg(y); return Math.sqrt(Math.max(0, w * w - x * x)); };
  linha.forEach(([x, y], i) => { // quatro vértices por ponto: dois na face do corte, dois no fundo
    const a = linha[(i + n - 1) % n], b = linha[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ox = dy / l * E * 0.8, oy = -dx / l * E * 0.8, z = -Math.max(0.03, fundo(x, y));
    pos.push(x + ox, y + oy, 0, x - ox, y - oy, 0, x + ox, y + oy, z, x - ox, y - oy, z);
  });
  for (let i = 0; i < n; i++) { const a = i * 4, b = ((i + 1) % n) * 4; idx.push(a, b, a + 1, b, b + 1, a + 1, a, a + 2, b, b, a + 2, b + 2, a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); }
  const pregas = new THREE.BufferGeometry(); pregas.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pregas.setIndex(idx);
  por('mi_cristas', pregas.toNonIndexed(), interna); // arestas do corte bem marcadas
  for (const c of cristas) { // o vão dentro da crista continua o espaço entre as membranas
    const w = larg(c.y) + 0.06;
    por('mi_espaco', new THREE.PlaneGeometry(w + c.ate, abre * 1.9).translate(c.lado * (w - c.ate) / 2, c.y, -0.035), espaco);
  }
  // ATP sintase: cabeça voltada para a matriz, nas duas faces das cristas
  const hastes = [], cab = [];
  for (const c of cristas) for (const lado of [-1, 1]) for (let k = 0; k < 8; k++) {
    const w = larg(c.y), x = c.lado * (w * 0.86 - (k / 7) * (w * 0.86 + c.ate - 0.04)), y = c.y + onda(c, (c.lado * x - w) / (-c.ate - w)) + lado * (abre + E * 0.8);
    for (const z of [-0.035, -0.22]) {
      if (-z > fundo(x, c.y) - 0.05) continue;
      hastes.push([V(x, y + lado * 0.012, z), V(0.008, 0.02, 0.008)]); cab.push([V(x, y + lado * 0.038, z), V(0.021, 0.019, 0.021)]);
    }
  }
  const soltas = (id, geo, mat, itens) => lista.push(varias(id, geo, mat, itens.map(([p, e]) => dobra.matriz(p, e))));
  const sint = tecido('#3fc7a0', { escala: 2 });
  soltas('mi_atp', new THREE.CylinderGeometry(1, 1, 1, 3, 1, true), sint, hastes); soltas('mi_atp', new THREE.SphereGeometry(1, 5, 3), sint, cab);
  // matriz: grânulos soltos; DNA: anéis pequenos nos vãos entre as cristas
  const graos = [], livre = (x, y) => cristas.every((c) => Math.abs(y - c.y) > 0.12 || c.lado * x < -c.ate - 0.12);
  for (let k = 0; k < 30000 && graos.length < 620; k++) {
    const x = (s() * 2 - 1) * RI, y = (s() * 2 - 1) * (H + RI), z = -s() * RI;
    if (livre(x, y) && -z < fundo(x, y) - 0.05) { const t = 0.008 + s() * 0.008; graos.push([V(x, y, z), V(t, t, t)]); }
  }
  soltas('mi_matriz', new THREE.OctahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#ffe2c8', roughness: 0.7 }), graos);
  const dna = tecido('#8f7fe6', { escala: 4 / q });
  for (const i of [4, 9, Math.floor(N / 2), N - 10, N - 5]) {
    const c = cristas[i], x0 = -c.lado * (c.ate + RI) / 2;
    const pts = Array.from({ length: 16 }, (_, k) => { const a = k / 16 * PI2, r = 0.062 + 0.016 * Math.sin(a * 3); return V(x0 + Math.cos(a) * r, c.y + Math.sin(a) * r * 1.3, -0.12 + Math.sin(a * 2) * 0.03); });
    por('mi_dna', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 40, 0.012, 5, true), dna);
  }
  return lista;
}

// ---------- o espermatozoide ----------
const Y0 = -0.72, L = 2.25, Y1 = Y0 - L, CAUDA = 3.2; // peça intermediária de Y0 a Y1; a cauda segue daí
const KM = 0.171, R = 0.76, r = 0.172, VOLTAS = 9, PASSO = (L - 0.1) / KM / (VOLTAS + 0.25); // medidas da bainha, na escala KM
const KC = 0.075, RC = 0.6; // medidas da cauda, na escala KC

export function criarEspermatozoide() {
  const g = new THREE.Group(), base = new THREE.Group(), cor = (id, m) => { m.userData.proprio = true; return m; };
  g.add(base); base.scale.setScalar(0.5); base.position.y = 1.15; base.rotation.z = -0.35;
  const marcar = (m, grupo) => { m.userData.grupo = grupo; m.material.userData.proprio = true; return m; };

  // cabeça oval e achatada: 4,5 µm × 3 µm na vista de frente
  const forma = (geo, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = 1 - 0.13 * y; p.setXYZ(i, p.getX(i) * 0.5 * k * f, y * 0.75 * k, p.getZ(i) * 0.3 * k * f * (1 - 0.25 * Math.max(0, y))); } geo.computeVertexNormals(); return geo; };
  base.add(peca('sp_cabeca', forma(new THREE.SphereGeometry(1, 40, 40), 1), tecido('#7fb4d8', { escala: 5, relevo: 0.02 })));
  base.add(peca('sp_acrossomo', forma(new THREE.SphereGeometry(1, 40, 20, 0, PI2, 0, Math.PI * 0.49), 1.045), tecido('#f0b45a', { escala: 5, relevo: 0.02 })));

  // ----- peça intermediária: membrana, 72 mitocôndrias em quatro hélices, fibras densas e axonema -----
  const meio = new THREE.Group(); meio.scale.setScalar(KM); meio.position.y = Y1 + 0.05; base.add(meio);
  const alto = (L - 0.02) / KM, yJ = 3.1; // yJ: altura da janela que mostra as fibras e o axonema
  const jm = { membrana: novaJanela(yJ, 1.75, 0.26), bainha: novaJanela(yJ, 1.35, 0.34), fibras: novaJanela(yJ, 0.62, 0.1) };
  const passoRad = PASSO / PI2, meiaVolta = Math.PI * 0.995 / 2, arcoRad = Math.hypot(R, passoRad);
  const quadro = (s) => { const a = s / arcoRad, nrm = polar(1, a), tan = V(-Math.sin(a) * R, passoRad, Math.cos(a) * R).normalize(); return { c: polar(R, a, a * passoRad), nrm, tan, bin: V(0, 0, 0).crossVectors(tan, nrm) }; };
  const lugares = [];
  for (let h = 0; h < 4; h++) for (let k = 0; k < VOLTAS * 2; k++) { const a = h * Math.PI / 2 + k * Math.PI + meiaVolta; lugares.push({ a, y: 0.2 + (k * Math.PI + meiaVolta) * passoRad }); }
  const lugar = ({ a, y }) => matriz(V(0, y, 0), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -a), 1), nada = matriz(V(0, 0, 0), RETO, 0);
  const bainha = varias('mp_mitocondrias', gomo(quadro, arcoRad * meiaVolta, r, 18, 9), tecido('#ffffff', { escala: 7, relevo: 0.05, janela: jm.bainha }), lugares.map(lugar));
  const tons = ['#ee8f78', '#e57f6a', '#f3a28c'].map((c) => new THREE.Color(c));
  lugares.forEach((l, i) => { l.tom = tons[(i * 7 + (i >> 2)) % 3]; bainha.setColorAt(i, l.tom); });
  bainha.userData.furo = (h) => { const p = h.object.worldToLocal(h.point.clone()); return naJanela(jm.bainha, p.x, p.y, p.z); };
  meio.add(marcar(bainha, 'sp_intermediaria'));
  const capaM = peca('nv_membrana', new THREE.CylinderGeometry(0.985, 0.985, alto, 40, 1, true).translate(0, alto / 2 - 0.1, 0), membrana('#bfe6ee', { centro: 0.03, borda: 0.55, curva: 2.6, janela: jm.membrana }));
  capaM.userData.furo = (h) => { const p = h.object.worldToLocal(h.point.clone()); return naJanela(jm.membrana, p.x, p.y, p.z); };
  meio.add(marcar(capaM, 'sp_intermediaria'));
  meio.add(marcar(peca('mp_anulo', new THREE.TorusGeometry(0.72, 0.085, 10, 44).rotateX(Math.PI / 2).translate(0, -0.12, 0), tecido('#7f8fd0', { escala: 5 })), 'sp_intermediaria'));
  const nucleoM = [], matF = tecido('#d9a15c', { escala: 5, janela: jm.fibras, repouso: true });
  for (let n = 1; n <= 9; n++) {
    const geo = coluna(fibra(n, 0.88), -0.3, alto).rotateY(-ANG(n)).translate(...polar(0.45, ANG(n)).toArray());
    geo.setAttribute('repouso', geo.attributes.position);
    const m = marcar(peca('mp_fibras', geo, matF), 'sp_intermediaria');
    m.userData.furo = (h) => { const p = h.object.worldToLocal(h.point.clone()); return naJanela(jm.fibras, p.x, p.y, p.z); };
    nucleoM.push(m);
  }
  const RA = RC * KC / KM, cx = contornosAxonema(RA), azul = tecido('#5fb7d6', { escala: 4, relevo: 0.02 }), ouro = tecido('#f0c45c', { escala: 4, relevo: 0.02 });
  for (const f of cx.pares) nucleoM.push(marcar(peca('mp_axonema', coluna(f, -0.3, alto), azul), 'sp_intermediaria'));
  for (const f of cx.centro) nucleoM.push(marcar(peca('mp_axonema', coluna(f, -0.3, alto), ouro), 'sp_intermediaria'));
  // de longe, um miolo simples ocupa o lugar das fibras
  const miolo = marcar(peca('mp_fibras', new THREE.CylinderGeometry(0.62, 0.62, alto, 14, 1, true).translate(0, alto / 2, 0), tecido('#c98a5c', { escala: 5 })), 'sp_intermediaria');
  meio.add(...nucleoM, miolo);

  // interior de uma mitocôndria, dobrado sobre a hélice; duas vagas: uma abre enquanto a outra fecha
  const q = r / (RE + E), H = arcoRad * meiaVolta / q - (RE + E);
  const dobra = {
    escala: q,
    geometria(geo) {
      const p = geo.attributes.position, v = V(0, 0, 0);
      for (let i = 0; i < p.count; i++) { const f = quadro(p.getY(i) * q); v.copy(f.c).addScaledVector(f.bin, p.getX(i) * q).addScaledVector(f.nrm, p.getZ(i) * q); p.setXYZ(i, v.x, v.y, v.z); }
      geo.computeVertexNormals(); return geo;
    },
    matriz(p, e) { const f = quadro(p.y * q), m = new THREE.Matrix4().makeBasis(f.bin, f.tan, f.nrm).scale(e.clone().multiplyScalar(q)); return m.setPosition(f.c.addScaledVector(f.bin, p.x * q).addScaledVector(f.nrm, p.z * q)); },
  };
  const molde = interiorMitocondria(H, dobra), tampaGeo = gomo(quadro, arcoRad * meiaVolta, r * 1.012, 40, 18);
  const vagas = [0, 1].map(() => {
    const some = { value: 0 }, grupo = new THREE.Group();
    const tampa = marcar(peca('mp_mitocondrias', tampaGeo, tecido('#fff', { escala: 7, relevo: 0.05, some })), 'sp_intermediaria');
    tampa.userData.furo = () => some.value > 0.5;
    const pecas = molde.map((m) => { const c = m.clone(); c.userData = { ...m.userData }; return marcar(c, 'sp_intermediaria'); });
    grupo.add(tampa, ...pecas); meio.add(grupo);
    return { some, grupo, tampa, pecas, qual: -1, quer: 0 };
  });

  // ----- cauda: a parede segue a onda; o detalhe acompanha a janela -----
  const fino = (u) => 1 - 0.62 * u;
  let fase = 0.6;
  const onda = (u) => Math.sin(u * 7.5 - fase * 5) * 0.30 * Math.pow(Math.max(0, u), 0.8);
  const jc = { membrana: novaJanela(Y1 - 0.4, 0.2, 0.2), bainha: novaJanela(Y1 - 0.4, 0.13, 0.12), fibras: novaJanela(Y1 - 0.4, 0.085, 0), pares: novaJanela(Y1 - 0.4, 0.042, 0.1) };
  const u = (y) => (Y1 - y) / CAUDA, NC = 90, LC = 18, RT = 1.17 * KC;
  const parede = new THREE.CylinderGeometry(1, 1, 1, LC, NC, true); parede.index.array.reverse();
  { const p = parede.attributes.position, rep = new Float32Array(p.count * 3); for (let i = 0, k = 0; k <= NC; k++) for (let j = 0; j <= LC; j++, i++) { const a = j / LC * PI2; rep.set([Math.cos(a) * RT, Y1 + 0.03 - k / NC * CAUDA, Math.sin(a) * RT], i * 3); } parede.setAttribute('repouso', new THREE.BufferAttribute(rep, 3)); }
  /** Leva do repouso para a posição na onda. */
  const vestir = (geo) => {
    const p = geo.attributes.position, rep = geo.attributes.repouso;
    for (let i = 0; i < p.count; i++) { const y = rep.getY(i), k = u(y), f = fino(k); p.setXYZ(i, rep.getX(i) * f + onda(k), y, rep.getZ(i) * f); }
    p.needsUpdate = true;
  };
  const furoCauda = (j) => (h) => { const p = base.worldToLocal(h.point.clone()), k = u(p.y); return naJanela(j, p.x - onda(k), p.y, p.z); };
  const capaC = marcar(peca('nv_membrana', parede, tecido('#a9cfe6', { escala: 4, janela: jc.membrana, repouso: true })), 'sp_cauda');
  capaC.frustumCulled = false; capaC.userData.furo = furoCauda(jc.membrana); base.add(capaC);

  const detalhe = new THREE.Group(), prismas = [], A = 0.23; base.add(detalhe);
  const prisma = (id, geo, mat, j) => { // guarda o repouso com a altura relativa à janela
    geo.scale(KC, 1, KC); geo.setAttribute('repouso', geo.attributes.position.clone()); geo.userData.y = Float32Array.from({ length: geo.attributes.position.count }, (_, i) => geo.attributes.position.getY(i));
    const m = marcar(peca(id, geo, mat), 'sp_cauda'); m.frustumCulled = false; if (j) m.userData.furo = furoCauda(j); prismas.push(m); detalhe.add(m);
  };
  const cc = contornosAxonema(RC), mPar = tecido('#5fb7d6', { escala: 50, relevo: 0.02, janela: jc.pares, repouso: true }), mCen = tecido('#f0c45c', { escala: 50, relevo: 0.02 }), mFib = tecido('#d9a15c', { escala: 60, janela: jc.fibras, repouso: true });
  const mBai = tecido('#8aa3c9', { escala: 70, janela: jc.bainha, repouso: true }), mCos = tecido('#8aa3c9', { escala: 6, janela: jc.bainha });
  for (const f of cc.pares) prisma('ax_pares', coluna(f, -A, A, 6, 7), mPar, jc.pares);
  for (const f of cc.centro) prisma('ax_centrais', coluna(f, -A, A, 6, 7), mCen);
  for (const n of [1, 2, 4, 5, 6, 7, 9]) prisma('mp_fibras', coluna(fibra(n, 0.62), -A, A, 4, 7).rotateY(-ANG(n)).translate(...polar(0.84, ANG(n)).toArray()), mFib, jc.fibras); // aqui as fibras 3 e 8 dão lugar às colunas
  for (const n of [3, 8]) prisma('ax_bainha', coluna(new THREE.Shape().absellipse(0, 0, 0.15, 0.13, 0, PI2), -A, A, 6, 7).rotateY(-ANG(n)).translate(...polar(0.96, ANG(n)).toArray()), mBai, jc.bainha);
  // costelas, braços e raios: em alturas fixas da cauda, só as que estão perto da janela
  const { bracos, raios } = bracosERaios(RC);
  const fila = (id, geo, mat, itens, passo, alcance, j) => {
    const max = (Math.ceil(alcance * 2 / passo) + 1) * itens.length, m = varias(id, geo, mat, Array.from({ length: max }, () => nada));
    m.frustumCulled = false; marcar(m, 'sp_cauda'); if (j) m.userData.furo = furoCauda(j); detalhe.add(m);
    return { m, itens, passo, alcance, max };
  };
  const clara = tecido('#b9d8c4', { escala: 2 });
  const filas = [
    fila('ax_bainha', new THREE.TorusGeometry(1.02, 0.062, 5, 30).rotateX(Math.PI / 2), mCos, [[V(0, 0, 0), RETO, V(1, 1, 1)]], 0.0128, 0.21, jc.bainha),
    fila('ax_dineina', new THREE.SphereGeometry(1, 6, 4), tecido('#d2558f', { escala: 2 }), bracos, 0.0122, 0.125),
    fila('ax_raios', new THREE.SphereGeometry(1, 5, 3), clara, raios, 0.018, 0.1),
  ];
  let vestido = '';
  function vestirDetalhe() {
    const yc = jc.membrana.centro.value, marca = `${yc.toFixed(5)}|${fase.toFixed(4)}`;
    if (marca === vestido) return; vestido = marca;
    for (const { geometry: geo } of prismas) { const rep = geo.attributes.repouso, y = geo.userData.y; for (let i = 0; i < rep.count; i++) rep.setY(i, yc + y[i]); rep.needsUpdate = true; vestir(geo); geo.computeBoundingSphere(); }
    const p = V(0, 0, 0), e = V(0, 0, 0), mt = new THREE.Matrix4();
    for (const f of filas) {
      let i = 0;
      for (let k = Math.ceil((yc - f.alcance) / f.passo); k * f.passo < yc + f.alcance; k++) {
        const y = k * f.passo, w = u(y), s = fino(w) * KC;
        for (const [o, qt, es] of f.itens) f.m.setMatrixAt(i++, mt.compose(p.copy(o).multiplyScalar(s).add(e.set(onda(w), y, 0)), qt, e.copy(es).multiplyScalar(s)));
      }
      while (i < f.max) f.m.setMatrixAt(i++, nada);
      f.m.instanceMatrix.needsUpdate = true; f.m.computeBoundingSphere();
    }
  }
  // as costelas usam a própria matriz como repouso: a janela delas é medida sem a onda, então o centro acompanha a peça
  const ondular = () => { vestir(parede); parede.computeVertexNormals(); };
  ondular(); parede.computeBoundingSphere(); parede.boundingSphere.radius += 0.6;

  // ---------- o que muda conforme a câmera chega perto ----------
  let vel = 1, antes = 0, zona = null;
  const foco = V(0, 0, 0), olho = V(0, 0, 0), tmp = V(0, 0, 0);
  const existe = (lista, sim) => { let mudou = false; for (const m of lista) if (m.userData.fora === sim || m.userData.fora === undefined) { m.userData.fora = !sim; mudou = true; } return mudou; };
  const andar = (j, alvo, k) => { const d = alvo - j.value; if (!d) return false; j.value = Math.abs(d) < 0.004 ? alvo : j.value + d * k; return true; };
  const abrirPara = (js, dir) => { for (const j of Object.values(js)) j.dir.value.copy(dir); };
  const eixo = (y) => (y > Y1 ? 0 : onda(u(y)));

  /** `d` é a distância da câmera ao ponto que ela olha; `k` é o quanto as aberturas andam neste quadro. */
  function atualizar(camera, alvo, k) {
    const d = camera.position.distanceTo(alvo);
    vel = suave(2.4, 4.6, d);
    base.updateMatrixWorld(true);
    base.worldToLocal(foco.copy(alvo)); base.worldToLocal(olho.copy(camera.position));
    // altura do eixo mais perto do centro da tela
    const vista = tmp.copy(foco).sub(olho).normalize().clone(); let yf = 0, melhor = Infinity;
    for (let y = 0.7; y > Y1 - CAUDA; y -= 0.02) { const p = tmp.set(eixo(y), y, 0).sub(olho), a = p.angleTo(vista); if (a < melhor) { melhor = a; yf = y; } }
    const noMeio = yf < Y0 + 0.05 && yf > Y1, naCauda = yf <= Y1, perto = melhor < 0.3;
    let mudou = false, trocou = false;

    // peça intermediária: a janela fica num lugar fixo e abre para o lado da câmera
    const aM = noMeio && perto ? suave(3.4, 2.0, d) : 0;
    if (aM && !jm.membrana.abre.value) abrirPara(jm, tmp2.set(olho.x, olho.z).normalize());
    for (const j of Object.values(jm)) mudou = andar(j.abre, aM, k) || mudou;
    trocou = existe(nucleoM, d < 3.4) || trocou; trocou = existe([miolo], d >= 3.4) || trocou;

    // a mitocôndria mais perto do centro da tela abre
    const aMi = noMeio && perto ? suave(1.05, 0.55, d) : 0;
    const pm = meio.worldToLocal(tmp.copy(alvo)).clone(), om = meio.worldToLocal(tmp.copy(camera.position)).clone();
    let qual = -1, dist = Infinity; const atualV = vagas.find((v) => v.quer);
    lugares.forEach((l, i) => {
      const c = polar(R, l.a, l.y), nrm = polar(1, l.a), ate = om.clone().sub(c).normalize();
      if (nrm.dot(ate) < 0.3 || (Math.abs(l.y - yJ) < jm.bainha.meia.value + 0.5 && c.x * jm.bainha.dir.value.x + c.z * jm.bainha.dir.value.y > -0.3)) return;
      let x = c.distanceTo(pm); if (atualV?.qual === i) x *= 0.62; // só troca quando outra está bem mais perto
      if (x < dist) { dist = x; qual = i; }
    });
    const naJanelaM = Math.abs(pm.y - yJ) < jm.bainha.meia.value * 0.95 && om.x * jm.bainha.dir.value.x + om.z * jm.bainha.dir.value.y > 0;
    if (!aMi || naJanelaM || dist > 1.6) qual = -1;
    for (const v of vagas) v.quer = v.qual === qual && qual >= 0 ? aMi : 0;
    if (qual >= 0 && !vagas.some((v) => v.qual === qual)) {
      const v = vagas.find((x) => x.qual < 0);
      if (v) { v.qual = qual; v.quer = aMi; v.grupo.position.y = lugares[qual].y; v.grupo.rotation.y = -lugares[qual].a; v.grupo.updateMatrixWorld(true); v.tampa.material.color.copy(lugares[qual].tom); bainha.setMatrixAt(qual, nada); bainha.instanceMatrix.needsUpdate = true; mudou = true; } else mudou = true;
    }
    for (const v of vagas) {
      mudou = andar(v.some, v.quer, k) || mudou;
      if (v.qual >= 0 && !v.quer && !v.some.value) { bainha.setMatrixAt(v.qual, lugar(lugares[v.qual])); bainha.instanceMatrix.needsUpdate = true; v.qual = -1; mudou = true; }
      trocou = existe([v.tampa], v.qual >= 0 && v.some.value < 1) || trocou;
      trocou = existe(v.pecas, v.qual >= 0 && v.some.value > 0) || trocou;
    }

    // cauda: a janela acompanha o centro da tela
    const aC = naCauda && perto ? suave(2.3, 1.3, d) : 0;
    if (aC && !jc.membrana.abre.value) { abrirPara(jc, tmp2.set(olho.x - eixo(yf), olho.z).normalize()); centro(yf); }
    if (aC) { const c = jc.membrana.centro.value, longe = yf - c; if (Math.abs(longe) > 0.06) { centro(c + (longe - Math.sign(longe) * 0.06)); mudou = true; } }
    for (const j of Object.values(jc)) mudou = andar(j.abre, aC, k) || mudou;
    const mostra = jc.membrana.abre.value > 0;
    if (mostra) vestirDetalhe();
    trocou = existe(detalhe.children, mostra) || trocou;

    zona = !perto ? null : vagas.some((v) => v.some.value > 0.5) ? 'mitocondria' : noMeio && d < 2.5 ? 'sp_meio' : naCauda && d < 1.7 ? 'sp_principal' : null;
    return { mudou: mudou || trocou, trocou };
  }
  const tmp2 = new THREE.Vector2();
  const centro = (y) => { const c = Math.min(Y1 - 0.24, Math.max(Y1 - CAUDA + 0.3, y)); for (const j of Object.values(jc)) j.centro.value = c; };

  /** Para onde a câmera viaja em cada parte. `de` é a direção atual da câmera, a partir do alvo. */
  function destino(id, de) {
    base.updateMatrixWorld(true);
    const mundo = (p, no = base) => no.localToWorld(p), giroB = base.getWorldQuaternion(new THREE.Quaternion());
    const lado = de.clone().applyQuaternion(giroB.clone().invert()); lado.y = 0; if (lado.lengthSq() < 0.01) lado.set(0, 0, 1); lado.normalize();
    const dir = (alto2) => lado.clone().multiplyScalar(Math.cos(alto2)).setY(Math.sin(alto2)).applyQuaternion(giroB);
    if (id === 'sp_meio') return { alvo: mundo(lado.clone().multiplyScalar(0.05).setY(Y1 + 0.05 + yJ * KM + 0.1)), dir: dir(0.32), d: 1.35 };
    if (id === 'sp_principal') { const y = Y1 - 0.42; return { alvo: mundo(lado.clone().multiplyScalar(0.03).add(V(eixo(y), y, 0))), dir: dir(0.62), d: 0.62 }; }
    if (id === 'mitocondria') {
      const a0 = Math.atan2(lado.z, lado.x); let m = lugares[0], x0 = Infinity;
      for (const l of lugares) { const x = Math.abs(Math.atan2(Math.sin(l.a - a0), Math.cos(l.a - a0))) + Math.abs(l.y - 8.2) * 0.5; if (x < x0) { x0 = x; m = l; } }
      const nrm = polar(1, m.a);
      return { alvo: mundo(polar(R, m.a, m.y), meio), dir: nrm.applyQuaternion(giroB), d: 0.4 };
    }
    return null;
  }
  return {
    grupo: g, atualizar, destino, get zona() { return zona; },
    animar(t) { const dt = Math.min(0.05, t - antes); antes = t; if (vel < 0.001) return false; fase += dt * vel; ondular(); return true; },
  };
}
