import * as THREE from 'three';
import { criarFace } from './face.js';

/** Corte do corpo por um plano, e os nomes ligados às estruturas que ele mostra. */
export const CORTES = {
  lado: { nome: 'De lado', dir: [1, 0.03, 0], eixo: 'x', guia: { feminino: 'corpo_utero', masculino: 'prostata' } },
  frente: { nome: 'De frente', dir: [0, 0.03, 1], eixo: 'z', guia: { feminino: 'ovario', masculino: 'testiculo' } },
};

const caixaDe = (pecas) => { const c = new THREE.Box3(); pecas.forEach((m) => c.expandByObject(m)); return c; };

/** `pecas` já na posição final. O plano passa pelo meio da peça guia e pode deslizar. */
export function criarCorte(pecas, corpo, camadaDe, corDe) {
  const plano = new THREE.Plane(), r = { plano, tipo: null, valor: 0, alvo: 0, de: 0, ate: 1, meio: new THREE.Vector3(), meia: { l: 1, a: 1 } };
  const materiais = (f) => { for (const m of pecas) for (const x of [m.material, m.userData.cheio, m.userData.vidro]) if (x) f(x); };
  const quadro = caixaDe(pecas.filter((m) => camadaDe(m) === 'orgaos' || /^(reto|bexiga|canal)/.test(m.userData.id)));
  const pele = caixaDe(pecas.filter((m) => camadaDe(m) === 'pele'));
  // pênis e escroto têm pele própria: ali o contorno da pele do corpo não passa
  const genital = caixaDe(pecas.filter((m) => /^(pele_penis|escroto)$/.test(m.userData.id)));
  r.face = criarFace(pecas, pele.max.x - pele.min.x, genital, corDe); r.face.visible = false;
  const por = (v) => { r.valor = v; plano.constant = v; if (r.tipo) r.face.refazer(plano); };
  /** Liga o corte `tipo`, ou desliga com null. `ja` põe o plano no lugar sem deslizar. */
  r.ligar = (tipo, ja) => {
    r.tipo = tipo; r.face.visible = Boolean(tipo);
    materiais((x) => { x.clippingPlanes = tipo ? [plano] : null; });
    if (!tipo) return;
    const { eixo, guia } = CORTES[tipo], g = caixaDe(pecas.filter((m) => m.userData.id === guia[corpo])).getCenter(new THREE.Vector3())[eixo];
    plano.normal.set(0, 0, 0)[eixo] = -1;
    const folga = eixo === 'x' ? (pele.max.x - pele.min.x) * 0.32 : 0;
    r.de = eixo === 'x' ? g - folga : pele.min.z + (pele.max.z - pele.min.z) * 0.12; r.ate = eixo === 'x' ? g + folga : pele.max.z;
    r.alvo = g; por(ja ? g : r.ate);
    quadro.getCenter(r.meio); r.meio[eixo] = g;
    const t = quadro.getSize(new THREE.Vector3()); r.meia = { l: (eixo === 'x' ? t.z : t.x) / 2, a: t.y / 2 };
  };
  r.ir = (v, ja) => { r.alvo = Math.min(r.ate, Math.max(r.de, v)); if (ja) por(r.alvo); };
  /** Um passo do deslize. Devolve se ainda se move. */
  r.passo = (dt) => {
    if (!r.tipo || r.valor === r.alvo) return false;
    const falta = r.alvo - r.valor;
    por(Math.abs(falta) < 0.002 ? r.alvo : r.valor + falta * (1 - Math.exp(-dt * 5)));
    return true;
  };
  r.fora = (p) => plano.distanceToPoint(p) < 0;
  /** Distância em que o raio entra na metade que ficou. Zero, se já nasce nela. */
  r.entrada = (raio) => {
    const s = plano.distanceToPoint(raio.origin), n = plano.normal.dot(raio.direction);
    return s >= 0 ? 0 : n <= 0 ? Infinity : -s / n;
  };
  return r;
}

/** Desenha cada estrutura numa cor só, em tamanho pequeno, e acha o ponto mais "de dentro" de cada uma na imagem. */
let alvo = null;
const chapas = new Map(), raio = new THREE.Raycaster();
export function apontar({ render, cena, camera, pecas, fatia, w, h, margem, topo, base }) {
  const F = 1.6, L = Math.round(w / F), A = Math.round(h / F), ids = [...new Set(pecas.map((m) => m.userData.id))], guardados = pecas.map((m) => m.material);
  alvo ??= new THREE.WebGLRenderTarget(L, A); alvo.setSize(L, A);
  pecas.forEach((m) => {
    const n = ids.indexOf(m.userData.id) + 1;
    if (!chapas.has(n)) chapas.set(n, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(n / 255, 0, 0, THREE.LinearSRGBColorSpace), side: THREE.DoubleSide, toneMapped: false }));
    m.material = chapas.get(n); m.material.clippingPlanes = [fatia.plano];
  });
  const fundo = cena.background, px = new Uint8Array(L * A * 4);
  cena.background = null; render.setRenderTarget(alvo); render.setClearColor(0, 1); render.clear(); render.render(cena, camera);
  render.readRenderTargetPixels(alvo, 0, 0, L, A, px);
  render.setRenderTarget(null); render.setClearColor(0, 0); cena.background = fundo;
  // distância até a borda da própria cor, em duas passadas
  const d = new Float32Array(L * A), id = (i) => px[i * 4];
  const liga = (i, j, p) => { d[i] = Math.min(d[i], id(i) === id(j) ? d[j] + p : 0.5); };
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x; d[i] = Math.min(x, y, L - 1 - x, A - 1 - y) + 0.5;
    if (x) liga(i, i - 1, 1); if (y) { liga(i, i - L, 1); if (x) liga(i, i - L - 1, 1.41); if (x < L - 1) liga(i, i - L + 1, 1.41); }
  }
  const melhor = ids.map(() => ({ nota: 0, area: 0, i: 0, d: 0 })), lado = margem / F;
  for (let y = A - 1; y >= 0; y--) for (let x = L - 1; x >= 0; x--) {
    const i = y * L + x;
    if (x < L - 1) liga(i, i + 1, 1); if (y < A - 1) { liga(i, i + L, 1); if (x) liga(i, i + L - 1, 1.41); if (x < L - 1) liga(i, i + L + 1, 1.41); }
    if (!id(i)) continue;
    const m = melhor[id(i) - 1], coberto = x < lado || x > L - lado || y < base / F || y > A - topo / F, nota = Math.min(d[i], 14) * (coberto ? 0.25 : 1);
    m.area++; if (nota > m.nota) Object.assign(m, { nota, i, d: d[i] });
  }
  // o raio ainda usa as chapas de duas faces: a pele transparente só tem a de fora
  const achados = ids.flatMap((ident, n) => {
    const m = melhor[n];
    if (m.area < 20) return [];
    raio.setFromCamera(new THREE.Vector2(((m.i % L) + 0.5) / L * 2 - 1, (Math.floor(m.i / L) + 0.5) / A * 2 - 1), camera);
    raio.near = fatia.entrada(raio.ray); raio.far = Infinity;
    const toque = Number.isFinite(raio.near) && raio.intersectObjects(pecas.filter((p) => p.userData.id === ident), false)[0];
    if (!toque) return [];
    return [{ id: ident, chave: toque.object.userData.chave, ponto: noPlano(toque, raio), area: m.area }];
  });
  pecas.forEach((m, i) => { m.material = guardados[i]; });
  return achados;
}
/** Quando o raio acerta uma peça pelo avesso, ele entrou nela pelo corte: vale o ponto do plano. */
export function noPlano(toque, r) {
  const n = toque.face.normal.clone().transformDirection(toque.object.matrixWorld);
  return n.dot(r.ray.direction) > 0 && r.near > 0 ? r.ray.at(r.near, new THREE.Vector3()) : toque.point.clone();
}

/** Duas colunas, uma de cada lado, na ordem da altura, sem um nome cobrir o outro. Cada item tem x, y e ganha `lado` e `ny`. */
export function arrumar(itens, w, topo, base, passo = 44) {
  const cabe = Math.max(1, Math.floor((base - topo) / passo)), ordem = [...itens].sort((a, b) => a.x - b.x);
  let e = ordem.filter((i) => i.x < w / 2).length;
  e = Math.min(cabe, Math.max(ordem.length - cabe, Math.round((e + ordem.length / 2) / 2))); // perto da metade para cada lado
  [ordem.slice(0, e), ordem.slice(e)].forEach((col, k) => {
    col.sort((a, b) => a.y - b.y);
    const n = col.length; let y = topo + passo / 2 - passo;
    for (const i of col) { y = Math.max(y + passo, i.y); i.ny = y; i.lado = k ? 'd' : 'e'; }
    y = base + passo / 2;
    for (let j = n - 1; j >= 0; j--) { y = Math.min(y - passo, col[j].ny); col[j].ny = y; }
  });
  return itens;
}
