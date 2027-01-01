import * as THREE from 'three';

/** Face cortada desenhada como em livro de anatomia: cada estrutura que o plano atravessa mostra parede, miolo e textura.
 *  Os modelos são só a casca; o interior é desenho ilustrativo. As espessuras são frações da largura da peça de pele. */
const LADO = 2048;
/** Opacidade das partes em volta da isolada, na malha e na face cortada. */
export const APAGADA = 0.1;

/** Contornos de uma peça no plano, em pares de coordenadas (u, w). */
function fatiar(malhas, plano, u, w, passo) {
  const pontos = [], onde = new Map(), viz = [], segs = [];
  const v = [0, 1, 2].map(() => new THREE.Vector3()), d = [0, 0, 0];
  const no = (q) => { const k = `${Math.round(q[u] / passo)} ${Math.round(q[w] / passo)}`; if (!onde.has(k)) { onde.set(k, pontos.length); viz.push([]); pontos.push(new THREE.Vector2(q[u], q[w])); } return onde.get(k); };
  for (const m of malhas) {
  const p = m.geometry.attributes.position, idx = m.geometry.index;
  for (let t = 0, total = idx ? idx.count : p.count; t < total; t += 3) {
    for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(p, idx ? idx.getX(t + k) : t + k).applyMatrix4(m.matrixWorld); d[k] = plano.distanceToPoint(v[k]); }
    const fim = [];
    for (let k = 0; k < 3; k++) { const b = (k + 1) % 3; if (d[k] >= 0 !== d[b] >= 0) fim.push(no(v[k].clone().lerp(v[b], d[k] / (d[k] - d[b])))); }
    if (fim.length === 2 && fim[0] !== fim[1]) { viz[fim[0]].push(fim[1]); viz[fim[1]].push(fim[0]); segs.push([pontos[fim[0]], pontos[fim[1]]]); }
  }
  }
  // emenda os segmentos em contornos. Numa bifurcação, segue o caminho mais reto
  const usado = new Set(), chave = (a, b) => (a < b ? `${a} ${b}` : `${b} ${a}`), voltas = [];
  const pontas = [...pontos.keys()].sort((a, b) => (viz[a].length % 2 ? 0 : 1) - (viz[b].length % 2 ? 0 : 1));
  for (const i of pontas) for (const primeiro of viz[i]) {
    if (usado.has(chave(i, primeiro))) continue;
    const volta = [pontos[i]];
    for (let de = i, a = primeiro; a !== undefined;) {
      usado.add(chave(de, a)); if (a === i) break;
      volta.push(pontos[a]);
      const rumo = pontos[a].clone().sub(pontos[de]).normalize(), reto = (b) => pontos[b].clone().sub(pontos[a]).normalize().dot(rumo);
      const prox = viz[a].filter((b) => !usado.has(chave(a, b))).sort((x, y) => reto(y) - reto(x))[0];
      de = a; a = prox;
    }
    if (volta.length > 2) voltas.push(volta);
  }
  return { voltas, segs };
}

/** Num órgão desenhado inteiro, a região de uma parte só: os pontos mais perto do contorno dela que do das vizinhas. */
function regiao(daParte, dasOutras, { x, y, a, b }, px) {
  const emTela = (segs) => segs.map(([p, q]) => [...px(p), ...px(q)]), minhas = emTela(daParte), outras = emTela(dasOutras), c = new Path2D(), P = 2;
  const perto = (segs, u, w) => { let m = Infinity; for (const [x0, y0, x1, y1] of segs) { const dx = x1 - x0, dy = y1 - y0, k = Math.max(0, Math.min(1, ((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1))), d = (u - x0 - k * dx) ** 2 + (w - y0 - k * dy) ** 2; if (d < m) m = d; } return m; };
  const M = 6, x0 = Math.floor(x) - M, fim = x + a + M;
  for (let w = Math.floor(y) - M; w < y + b + M; w += P) for (let u = x0, ini = null; ; u += P) { // linha a linha, em faixas
    const meu = u < fim && perto(minhas, u + P / 2, w + P / 2) <= perto(outras, u + P / 2, w + P / 2);
    if (meu) ini ??= u; else if (ini !== null) { c.rect(ini, w, u - ini, P); ini = null; }
    if (u >= fim) break;
  }
  return c;
}

/** No osso, o contorno de dentro que acompanha o de fora é a parede da casca, e fica preenchido; o que se afasta é um furo. */
function semCasca(voltas, larg) {
  const area = (c) => Math.abs(THREE.ShapeUtils.area(c)), fora = [];
  const dentro = (q, c) => c.reduce((r, a, i) => { const b = c[(i || c.length) - 1]; return (a.y > q.y) !== (b.y > q.y) && q.x < (b.x - a.x) * (q.y - a.y) / (b.y - a.y) + a.x ? !r : r; }, false);
  const junto = (c, f) => c.filter((q) => f.some((r) => q.distanceTo(r) < larg * 0.025)).length > c.length * 0.6;
  const fica = [];
  for (const c of [...voltas].sort((a, b) => area(b) - area(a))) {
    const pai = fora.find((f) => dentro(c[0], f));
    if (!pai) { fora.push(c); fica.push(c); } else if (area(c) > area(pai) * 0.02 && !junto(c, pai)) fica.push(c);
  }
  return fica;
}

/** Silhueta de uma peça oca. Os modelos têm falhas, e o contorno sai aberto: aqui os segmentos viram traços
 *  grossos numa tela pequena, o que sobra depois de pintar o lado de fora é a peça, e a borda dela é o contorno. */
const rascunho = document.createElement('canvas');
function silhueta(segs, px) {
  if (!segs.length) return [];
  const pts = segs.map(([a, b]) => [px(a), px(b)]), xs = pts.flat().map((q) => q[0]), ys = pts.flat().map((q) => q[1]);
  const M = 16, x0 = Math.floor(Math.min(...xs)) - M, y0 = Math.floor(Math.min(...ys)) - M;
  const W = Math.ceil(Math.max(...xs)) + M - x0, H = Math.ceil(Math.max(...ys)) + M - y0;
  rascunho.width = W; rascunho.height = H;
  const r = rascunho.getContext('2d', { willReadFrequently: true });
  let mapa = null;
  for (const grosso of [3, 7, 13, 21]) { // engrossa só até o contorno fechar
    r.clearRect(0, 0, W, H); r.lineWidth = grosso; r.lineCap = 'round'; r.beginPath();
    for (const [a, b] of pts) { r.moveTo(a[0] - x0, a[1] - y0); r.lineTo(b[0] - x0, b[1] - y0); }
    r.stroke();
    const d = r.getImageData(0, 0, W, H).data, fora = new Uint8Array(W * H), fila = [0];
    fora[0] = 1;
    let traco = 0;
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 60) traco++;
    while (fila.length) {
      const i = fila.pop(), x = i % W;
      for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !fora[j] && d[j * 4 + 3] <= 60) { fora[j] = 1; fila.push(j); }
    }
    mapa = fora.map((f) => (f ? 0 : 1));
    for (let n = 0; n < grosso >> 1; n++) { const antes = mapa.slice(); for (let i = W; i < W * H - W; i++) if (antes[i] && !(antes[i - 1] && antes[i + 1] && antes[i - W] && antes[i + W])) mapa[i] = 0; }
    if (mapa.reduce((a, b) => a + b, 0) > traco * 1.2) break;
  }
  // borda: lados de ponto de dentro que encostam em ponto de fora, emendados em voltas
  const prox = new Map(), n = W + 1, liga = (a, b) => { if (!prox.has(a)) prox.set(a, []); prox.get(a).push(b); };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!mapa[i]) continue;
    const c = y * n + x;
    if (!mapa[i - W]) liga(c, c + 1);
    if (!mapa[i + 1]) liga(c + 1, c + n + 1);
    if (!mapa[i + W]) liga(c + n + 1, c + n);
    if (!mapa[i - 1]) liga(c + n, c);
  }
  const voltas = [];
  for (const ini of prox.keys()) while (prox.get(ini).length) {
    const c = [];
    for (let a = ini; prox.get(a)?.length;) { c.push([x0 + (a % n), y0 + Math.floor(a / n)]); a = prox.get(a).pop(); if (a === ini) break; }
    if (c.length < 24) continue; // ciscos
    const lisa = [];
    for (let i = 0; i < c.length; i += 4) { let x = 0, y = 0; for (let k = -4; k <= 4; k++) { const q = c[(i + k + c.length) % c.length]; x += q[0]; y += q[1]; } lisa.push([x / 9, y / 9]); }
    voltas.push(lisa);
  }
  return voltas;
}

// ---------- o desenho ----------
// `t` é a tela: g (contexto), caminho, caixa em px, l (largura da pele em px) e um sorteio que sempre repete
const cheio = (t, cor) => { t.g.fillStyle = cor; t.g.fill(t.caminho, 'evenodd'); };
const dentro = (t, f) => { t.g.save(); t.g.clip(t.caminho, 'evenodd'); f(); t.g.restore(); };
const parede = (t, cor, e, traco) => dentro(t, () => { const g = t.g; g.strokeStyle = cor; g.lineWidth = 2 * e * t.l; g.lineJoin = g.lineCap = 'round'; if (traco) g.setLineDash(traco.map((x) => x * t.l)); g.stroke(t.caminho); g.setLineDash([]); });
/** Pregas do revestimento: contas redondas encostadas na parede. */
const pregas = (t, cor, e, passo) => parede(t, cor, e, [0.0001, passo]);
const borda = (t, cor, px = 2.5) => { t.g.strokeStyle = cor; t.g.lineWidth = px; t.g.stroke(t.caminho); };
function espalhar(t, cada, f) { // n pontos proporcionais à área da caixa
  const { x, y, a, b } = t.caixa, n = Math.min(900, Math.ceil((a * b) / (cada * t.l) ** 2));
  dentro(t, () => { for (let i = 0; i < n; i++) f(x + t.sorte() * a, y + t.sorte() * b, i); });
}
const bolha = (t, x, y, rx, ry, giro, cor, linha) => { const g = t.g; g.beginPath(); g.ellipse(x, y, rx * t.l, ry * t.l, giro, 0, 6.3); if (cor) { g.fillStyle = cor; g.fill(); } if (linha) { g.strokeStyle = linha; g.lineWidth = 2; g.stroke(); } };
const risco = (t, x, y, ang, c, cor, px) => { const g = t.g, dx = Math.cos(ang) * c * t.l, dy = Math.sin(ang) * c * t.l; g.strokeStyle = cor; g.lineWidth = px; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - dx, y - dy); g.quadraticCurveTo(x - dy * 0.35, y + dx * 0.35, x + dx, y + dy); g.stroke(); };
const meio = (t) => [t.caixa.x + t.caixa.a / 2, t.caixa.y + t.caixa.b / 2];

const ESTILOS = [
  [/^(osso_quadril|sacro)/, (t) => {
    cheio(t, '#ead9b4');
    espalhar(t, 0.011, (x, y) => bolha(t, x, y, 0.0025 + t.sorte() * 0.004, 0.002 + t.sorte() * 0.0028, t.sorte() * 3, t.sorte() < 0.5 ? '#a4614a' : '#c48a6c'));
    parede(t, '#f6ecd2', 0.008); borda(t, '#8f7a55');
  }],
  [/^bexiga/, (t) => { cheio(t, '#eeaea3'); espalhar(t, 0.03, (x, y) => risco(t, x, y, t.sorte() * 6, 0.02, '#e2938a', 3)); parede(t, '#f8d5ca', 0.024); parede(t, '#c25a58', 0.018); parede(t, '#e58a80', 0.006, [0.006, 0.006]); borda(t, '#8d3a3c'); }],
  [/^(reto|canal_anal)/, (t) => { cheio(t, '#c96a66'); pregas(t, '#f3bdb0', 0.03, 0.022); parede(t, '#f7cfc2', 0.017); parede(t, '#b3544e', 0.012); parede(t, '#d9776d', 0.007, [0.004, 0.005]); borda(t, '#7e332f'); }],
  [/^vagina/, (t) => { cheio(t, '#b85f65'); pregas(t, '#efaba4', 0.016, 0.013); parede(t, '#d98a86', 0.008); borda(t, '#8d3a40'); }],
  [/^uretra/, (t) => { cheio(t, '#a8555a'); parede(t, '#f3c3a4', 0.006); borda(t, '#96573c'); }],
  [/^(ducto|ureter)/, (t) => { cheio(t, '#fff3bf'); parede(t, '#e0b33f', 0.0045); borda(t, '#8a691c'); }],
  [/^(fundo|corpo|colo|corno|istmo)_(do_)?uter|^(fundo|corpo|colo|corno|istmo)_utero/, (t) => {
    cheio(t, '#cf6c69');
    espalhar(t, 0.009, (x, y) => risco(t, x, y, Math.atan2(y - meio(t)[1], x - meio(t)[0]) + 1.57, 0.008 + t.sorte() * 0.006, t.sorte() < 0.5 ? '#a94a4b' : '#e58f8a', 2.5));
    parede(t, '#f6bcb5', 0.006); borda(t, '#7d2f37', 4);
  }],
  [/tuba|fimbria|ampola|infundibulo/, (t) => { cheio(t, '#b9555c'); pregas(t, '#f0aca4', 0.009, 0.008); parede(t, '#e3928b', 0.004); borda(t, '#8d3a40'); }],
  [/^ovario/, (t) => {
    cheio(t, '#ecdcc0'); // córtex
    const [cx, cy] = meio(t), { a, b } = t.caixa, g = t.g;
    dentro(t, () => { g.fillStyle = '#d9a99a'; g.beginPath(); g.ellipse(cx, cy, a * 0.2, b * 0.2, 0, 0, 6.3); g.fill(); }); // medula
    for (let i = 0; i < 9; i++) bolha(t, cx + (t.sorte() - 0.5) * a * 0.28, cy + (t.sorte() - 0.5) * b * 0.28, 0.0025, 0.0025, 0, '#a4473f'); // vasos
    dentro(t, () => {
      for (let i = 0; i < 22; i++) { // folículos no córtex: os pequenos junto da borda, os maiores mais fundo
        const ang = (i / 22) * 6.283 + t.sorte() * 0.2, grande = i % 7 === 3, f = grande ? 0.3 : 0.38 + t.sorte() * 0.04;
        const x = cx + Math.cos(ang) * a * f, y = cy + Math.sin(ang) * b * f, r = grande ? 0.012 : 0.0035 + t.sorte() * 0.003;
        bolha(t, x, y, r, r, 0, i === 10 ? '#e9b23c' : '#fbf6e8', '#a98a63'); bolha(t, x, y, r * 0.25, r * 0.25, 0, '#b9777a');
      }
    });
    parede(t, '#f7eeda', 0.005); borda(t, '#8f7a55');
  }],
  [/^testiculo/, (t) => {
    cheio(t, '#f1e7c6');
    const [cx, cy] = meio(t), { a, b } = t.caixa, hx = cx + a * 0.28, hy = cy; // o mediastino, de onde saem os septos
    espalhar(t, 0.009, (x, y) => risco(t, x, y, t.sorte() * 6, 0.006, '#c2a866', 2));
    dentro(t, () => { for (let i = 0; i < 11; i++) { const g = t.g, ang = 1.05 + (i / 10) * 4.2; g.strokeStyle = '#fffaf0'; g.lineWidth = 0.006 * t.l; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(ang) * (a + b), hy + Math.sin(ang) * (a + b)); g.stroke(); } bolha(t, hx, hy, 0.012, 0.03, 0, '#fffaf0', '#c2a866'); });
    parede(t, '#fffdf4', 0.009); borda(t, '#9a8650', 4);
  }],
  [/^epididimo/, (t) => { cheio(t, '#eac45c'); espalhar(t, 0.008, (x, y) => bolha(t, x, y, 0.0045, 0.0035, t.sorte() * 3, '#f7dd8e', '#9c7418')); parede(t, '#f3d476', 0.003); borda(t, '#8a691c'); }],
  [/^prostata/, (t) => {
    cheio(t, '#c9994c'); const [cx, cy] = meio(t);
    espalhar(t, 0.009, (x, y) => risco(t, x, y, Math.atan2(y - cy, x - cx), 0.012, t.sorte() < 0.5 ? '#946b2b' : '#e8c583', 2.5));
    espalhar(t, 0.022, (x, y) => bolha(t, x, y, 0.004, 0.003, t.sorte() * 3, '#f0d79c', '#8a6128'));
    parede(t, '#e3bb74', 0.007); borda(t, '#7a5320', 4);
  }],
  [/vesicula|glandula/, (t) => { cheio(t, '#b9752c'); espalhar(t, 0.013, (x, y) => bolha(t, x, y, 0.007 + t.sorte() * 0.004, 0.005, t.sorte() * 3, '#f2c57c', '#9a5c20')); parede(t, '#e4a54e', 0.004); borda(t, '#84521c'); }],
  [/^corpo_cavernoso/, (t) => { cheio(t, '#d8706a'); espalhar(t, 0.0095, (x, y) => bolha(t, x, y, 0.0028 + t.sorte() * 0.0035, 0.002 + t.sorte() * 0.002, t.sorte() * 3, t.sorte() < 0.7 ? '#8c2c35' : '#f0a49c')); parede(t, '#f8ecdc', 0.007); borda(t, '#8d5a44'); }],
  [/^(corpo_esponjoso|glande|bulbo)/, (t) => { cheio(t, '#e89a92'); espalhar(t, 0.0075, (x, y) => bolha(t, x, y, 0.002 + t.sorte() * 0.002, 0.0018, t.sorte() * 3, '#ae464e')); parede(t, '#f8ded0', 0.004); borda(t, '#8d4a44'); }],
  [/^escroto/, (t) => { parede(t, '#f2d4b4', 0.012); parede(t, '#cf9270', 0.007); borda(t, '#96603f'); }], // sem preencher: o testículo aparece dentro
  [/^pele_penis/, (t) => { cheio(t, '#f2d4b4'); espalhar(t, 0.014, (x, y) => risco(t, x, y, t.sorte() * 6, 0.007, '#e3b791', 2)); parede(t, '#cf9270', 0.007); borda(t, '#96603f'); }],
  [/^(esfincter|levantador|musculo)/, (t) => { cheio(t, '#b7574f'); espalhar(t, 0.008, (x, y) => risco(t, x, y, 0.5 + t.sorte() * 0.25, 0.013, t.sorte() < 0.6 ? '#8a3532' : '#dc8b80', 2.5)); borda(t, '#6e2826'); }],
];

const doUtero = (m) => /^(fundo|corpo|colo|corno|istmo)_(do_)?uter|_utero$/.test(m.userData.id);

export function criarFace(pecas, larg, genital, corDe) {
  const tela = document.createElement('canvas'); tela.width = tela.height = LADO;
  const g = tela.getContext('2d'), textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 4;
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: textura, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, toneMapped: false }));
  malha.name = 'face'; malha.frustumCulled = false; malha.raycast = () => {}; // o toque passa para a estrutura
  const caixa = new THREE.Box3(); pecas.forEach((m) => caixa.expandByObject(m));
  let feita = '';
  const assinatura = (plano) => `${plano.normal.toArray()} ${plano.constant} ${pecas.map((m) => (m.visible ? (m.userData.apagada ? 2 : 1) : 0)).join('')}`;
  /** Redesenha se o plano, o que está ligado ou o que está isolado mudou. */
  malha.refazer = (plano) => {
    if (assinatura(plano) === feita) return false;
    feita = assinatura(plano);
    const eixo = Math.abs(plano.normal.x) > 0.5 ? 'x' : 'z', [u, w] = eixo === 'x' ? ['z', 'y'] : ['x', 'y'];
    const lado = Math.max(caixa.max[u] - caixa.min[u], caixa.max[w] - caixa.min[w]), u0 = (caixa.min[u] + caixa.max[u] - lado) / 2, w0 = (caixa.min[w] + caixa.max[w] - lado) / 2, k = LADO / lado, l = larg * k;
    const px = (q) => [(q.x - u0) * k, LADO - (q.y - w0) * k];
    g.clearRect(0, 0, LADO, LADO);
    // ao isolar, as outras partes vão primeiro, e o desenho delas todo desbota; a isolada vem por cima, inteira
    const vistas = pecas.filter((m) => m.visible), apagadas = vistas.filter((m) => m.userData.apagada);
    malha.material.depthWrite = !apagadas.length; // desbotada, a face não tapa o que está atrás
    if (apagadas.length) {
      desenhar(apagadas);
      g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = `rgba(0,0,0,${APAGADA})`; g.fillRect(0, 0, LADO, LADO); g.restore();
    }
    desenhar(vistas.filter((m) => !m.userData.apagada));
    function desenhar(quais) {
      const lista = [];
      // os pedaços de um mesmo órgão são fatiados juntos, para o contorno fechar sem riscos no meio
      const grupos = new Map();
      for (const m of quais) { const id = doUtero(m) ? 'corpo_utero' : m.userData.id; if (!grupos.has(id)) grupos.set(id, []); grupos.get(id).push(m); }
      for (const [id, doGrupo] of grupos) {
        // o útero é desenhado sempre inteiro, para a parede não mudar de forma; isolada uma parte, só a região dela aparece viva
        const malhas = id === 'corpo_utero' ? vistas.filter(doUtero) : doGrupo, outras = malhas.filter((m) => !doGrupo.includes(m));
        const pele = /^pele_[fm]$/.test(id);
        const { voltas, segs } = fatiar(malhas, plano, u, w, larg * 0.0012);
        if (pele) { // a pele é só um contorno com a sua espessura, onde não há pele própria
          g.lineCap = 'round';
          for (const [cor, e] of [['#96603f', 0.011], ['#e0a882', 0.008]]) {
            g.strokeStyle = cor; g.lineWidth = e * l; g.beginPath();
            for (const [a, b] of segs) { const meioSeg = new THREE.Vector3(); meioSeg[u] = a.x; meioSeg[w] = a.y; meioSeg[eixo] = plano.constant; if (genital.containsPoint(meioSeg)) continue; g.moveTo(...px(a)); g.lineTo(...px(b)); }
            g.stroke();
          }
          continue;
        }
        let usar = /^(osso_quadril|sacro)/.test(id) ? semCasca(voltas, larg) : voltas;
        if (/utero|bexiga|^reto|^canal_anal/.test(id)) {
          const deTela = ([x, y]) => new THREE.Vector2(x / k + u0, (LADO - y) / k + w0);
          // a peça em tubo é aberta nas pontas: a boca de cada contorno entra como traço, para a silhueta fechar
          const bocas = voltas.map((c) => [c[c.length - 1], c[0]]);
          const fora = silhueta([...segs, ...bocas], px).map((c) => c.map(deTela));
          // bexiga e reto: o próprio estilo desenha parede e interior. No útero a cavidade fica aberta: longe da borda e fechada
          usar = /utero/.test(id) ? semCasca([...fora, ...voltas.filter((c) => c[0].distanceTo(c[c.length - 1]) < larg * 0.03)], larg * 0.2) : fora; // o útero é bem menor que o osso: a folga também
        }
        if (!usar.length) continue;
        const caminho = new Path2D(); let x0 = LADO, y0 = LADO, x1 = 0, y1 = 0, area = 0;
        for (const c of usar) {
          c.forEach((q, i) => { const [x, y] = px(q); if (i) caminho.lineTo(x, y); else caminho.moveTo(x, y); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
          caminho.closePath(); area += Math.abs(THREE.ShapeUtils.area(c));
        }
        const ordem = /^(pele_penis|escroto)/.test(id) ? 0 : /^(osso_quadril|sacro)/.test(id) ? 1 : /^(esfincter|levantador)/.test(id) ? 2 : 3;
        const caixa = { x: x0, y: y0, a: x1 - x0, b: y1 - y0 }, contorno = (ms) => fatiar(ms, plano, u, w, larg * 0.0012).segs;
        const recorte = outras.length && !doGrupo[0].userData.apagada ? regiao(contorno(doGrupo), contorno(outras), caixa, px) : null;
        lista.push({ id, ordem, area, caminho, caixa, recorte });
      }
      for (const x of lista.sort((a, b) => a.ordem - b.ordem || b.area - a.area)) {
        let n = 11; const t = { g, caminho: x.caminho, caixa: x.caixa, l, sorte: () => (n = (n * 16807) % 2147483647) / 2147483647 };
        g.save(); if (x.recorte) g.clip(x.recorte);
        const estilo = ESTILOS.find(([re]) => re.test(x.id));
        if (estilo) estilo[1](t); else { cheio(t, corDe(x.id)); parede(t, 'rgba(255,255,255,.35)', 0.004); borda(t, 'rgba(60,20,20,.6)'); }
        g.restore();
      }
    }
    textura.needsUpdate = true;
    // o quadrado vai um fio à frente do plano, no lugar que o desenho ocupa
    const pos = malha.geometry.attributes.position;
    [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([a, b], i) => { const q = new THREE.Vector3(); q[u] = u0 + a * lado; q[w] = w0 + b * lado; q[eixo] = plano.constant - larg * 0.0006; pos.setXYZ(i, q.x, q.y, q.z); });
    pos.needsUpdate = true;
    return true;
  };
  return malha;
}
