// Interior de uma mitocôndria aberta ao meio, usado no espermatozoide e no ovócito.
// Montado reto: face do corte em z = 0, comprimento em Y, meia parte reta igual a H. `dobra` leva cada peça ao lugar final.
import * as THREE from 'three';
import { tecido } from './materiais.js';
import { V, sorteio, peca, varias } from './celulas.js';

const PI2 = Math.PI * 2;
export const RE = 0.84, RI = 0.73, E = 0.032;
/** `lista`: cristas { y, lado, ate, arco }; sem ela, muitas cristas que se alternam. `aneis`: centros do DNA. */
export function interiorMitocondria(H, dobra, { reta = 26, lista: dadas = null, aneis = null, quantos = 620 } = {}) {
  const s = sorteio(3), lista = [], q = dobra.escala;
  const externa = tecido('#e07d6a', { escala: 4 / q }), interna = tecido('#f0b27c', { escala: 6 / q }), fundoM = tecido('#d8906a', { escala: 6 / q }), espaco = tecido('#8d4650', { escala: 4 / q });
  const por = (id, geo, mat) => lista.push(peca(id, dobra.geometria(geo), mat));
  // `reta`: pontos no meio da parte reta, para dobrar sem quinas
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
  const N = Math.floor((2 * H + 0.8) / 0.34), cristas = dadas ?? Array.from({ length: N }, (_, i) => ({ y: -H - 0.4 + (i + 0.5) * (2 * H + 0.8) / N, lado: i % 2 ? 1 : -1, ate: 0.3 + s() * 0.22 }));
  const onda = (c, u) => Math.sin(u * 5 + c.y * 9) * 0.018 * u + (c.arco ?? 0) * Math.sin(u * 2.7), linha = [];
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
    const w = larg(c.y) + 0.06, g = new THREE.PlaneGeometry(w + c.ate, abre * 1.9, c.arco ? 12 : 1, 1).translate(c.lado * (w - c.ate) / 2, c.y, -0.035), p = g.attributes.position;
    if (c.arco) for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + onda(c, Math.min(1, Math.max(0, (larg(c.y) - c.lado * p.getX(i)) / (larg(c.y) + c.ate)))));
    por('mi_espaco', g, espaco);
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
  const graos = [], livre = (x, y) => cristas.every((c) => Math.abs(y - c.y - onda(c, Math.min(1, Math.max(0, (larg(c.y) - c.lado * x) / (larg(c.y) + c.ate))))) > 0.12 || c.lado * x < -c.ate - 0.12);
  for (let k = 0; k < 30000 && graos.length < quantos; k++) {
    const x = (s() * 2 - 1) * RI, y = (s() * 2 - 1) * (H + RI), z = -s() * RI;
    if (livre(x, y) && -z < fundo(x, y) - 0.05) { const t = 0.008 + s() * 0.008; graos.push([V(x, y, z), V(t, t, t)]); }
  }
  soltas('mi_matriz', new THREE.OctahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#ffe2c8', roughness: 0.7 }), graos);
  const dna = tecido('#8f7fe6', { escala: 4 / q });
  for (const [x0, y0] of aneis ?? [4, 9, Math.floor(N / 2), N - 10, N - 5].map((i) => [-cristas[i].lado * (cristas[i].ate + RI) / 2, cristas[i].y])) {
    const pts = Array.from({ length: 16 }, (_, k) => { const a = k / 16 * PI2, r = 0.062 + 0.016 * Math.sin(a * 3); return V(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r * 1.3, -0.12 + Math.sin(a * 2) * 0.03); });
    por('mi_dna', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 40, 0.012, 5, true), dna);
  }
  return lista;
}
