import * as THREE from 'three';
import { OrbitControls } from '../bibliotecas/three/controls/OrbitControls.js';
import { GLTFLoader } from '../bibliotecas/three/loaders/GLTFLoader.js';
import { RoomEnvironment } from '../bibliotecas/three/environments/RoomEnvironment.js';
import { tecido } from './materiais.js';
import { criarCena } from './celulas.js';
import { NIVEIS } from './niveis.js';

const $ = (s) => document.querySelector(s);
const dados = await (await fetch('dados/fichas.json')).json();
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const CAMADAS = [['orgaos', 'Órgãos reprodutores'], ['vizinhos', 'Bexiga e reto'], ['vasos', 'Vasos e ligamentos'], ['ossos', 'Ossos']];
const VISTAS = { frente: [0, 0.12], lado: [Math.PI / 2, 0.08], tras: [Math.PI, 0.12] };

// ---------- palco ----------
const tela = $('#palco');
const render = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
render.setPixelRatio(Math.min(devicePixelRatio, 2));
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 1.05;
const cena = new THREE.Scene();
cena.background = new THREE.Color('#06231c');
cena.environment = new THREE.PMREMGenerator(render).fromScene(new RoomEnvironment(), 0.04).texture;
cena.environmentIntensity = 0.5;
const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 100);
const luz = new THREE.DirectionalLight('#fff1e2', 2.3), contra = new THREE.DirectionalLight('#8ff0cf', 0.9);
luz.position.set(-2, 3, 5); contra.position.set(3, 1, -4);
camera.add(luz, contra); // a luz acompanha a câmera: nenhum lado fica no escuro
cena.add(camera);
const giro = new OrbitControls(camera, tela);
Object.assign(giro, { enableDamping: true, dampingFactor: 0.09, rotateSpeed: 0.85, zoomSpeed: 1.1, minPolarAngle: 0.05, maxPolarAngle: Math.PI - 0.05 });

let pedido = true; // só desenha quando algo muda: poupa bateria
const redesenhar = () => { pedido = true; };
giro.addEventListener('change', redesenhar);

// ---------- estado ----------
const modelos = {};           // modo -> { grupo, pecas, camadas, ocultas, animar }
let modo = null, atual = null, etapa = 0, nivel = null, escolha = null, isolado = false, cameraAntes = null, pedidoModelo = 0;

const visivel = (m) => !atual.ocultas.has(m.userData.chave) && (!atual.camadas || atual.camadas.has(dados.estruturas[m.userData.id].camada));

function pintar() {
  if (!atual) return;
  for (const m of atual.pecas) {
    const sel = escolha && m.userData.chave === escolha.chave, some = isolado && escolha && !sel;
    m.visible = visivel(m) || Boolean(sel);
    const mat = m.material;
    if (mat.userData.membrana) {
      mat.uniforms.realce.value = sel ? 1 : 0;
      mat.uniforms.opacidade.value = some ? 0.15 : 1;
    } else {
      mat.emissive.set(sel ? '#12c98a' : '#000');
      mat.emissiveIntensity = sel ? 0.42 : 0;
      if (mat.transparent !== some) { mat.transparent = some; mat.needsUpdate = true; }
      mat.opacity = some ? 0.1 : 1;
      mat.depthWrite = !some;
    }
  }
  $('#mostrar-tudo').hidden = !atual.ocultas.size;
  $('#mostrar-tudo').textContent = `Mostrar ${atual.ocultas.size === 1 ? 'a parte oculta' : `as ${atual.ocultas.size} ocultas`}`;
  redesenhar();
}

/** Cada peça fica com um material só dela, para o destaque não vazar para as vizinhas. */
function registrar(grupo, extra) {
  const pecas = [];
  grupo.traverse((m) => {
    if (!m.isMesh) return;
    const jaTem = m.material.clone();
    if (m.material.onBeforeCompile && !m.material.userData.membrana) { jaTem.onBeforeCompile = m.material.onBeforeCompile; jaTem.customProgramCacheKey = m.material.customProgramCacheKey; }
    m.material = jaTem;
    m.userData.chave ??= m.userData.id;
    pecas.push(m);
  });
  return { grupo, pecas, ocultas: new Set(), ...extra };
}

async function baixar(nome) {
  // a pasta de teste leva o modelo em texto, porque o link privado não entrega .glb a todos
  const emTexto = document.documentElement.dataset.modelos === 'texto';
  const r = await fetch(`modelos/${nome}.${emTexto ? 'json' : 'glb'}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const abrir = async (b) => emTexto ? Uint8Array.from(atob(JSON.parse(await b.text())), (c) => c.charCodeAt(0)).buffer : b.arrayBuffer();
  if (!r.body) return abrir(await r.blob());
  const leitor = r.body.getReader(), partes = [];
  let n = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    partes.push(value); n += value.length;
    $('#aviso').textContent = `Abrindo o modelo… ${(n / 1048576).toFixed(1).replace('.', ',')} MB`;
  }
  return abrir(new Blob(partes));
}

async function corpo(nome) {
  const { scene } = await new GLTFLoader().parseAsync(await baixar(nome), '');
  const grupo = new THREE.Group();
  scene.updateMatrixWorld(true);
  const malhas = [];
  scene.traverse((m) => m.isMesh && malhas.push(m));
  for (const m of malhas) {
    const [id, lado] = m.name.split('-'), e = dados.estruturas[id];
    if (!e) throw new Error(`Peça sem ficha: ${m.name}`);
    m.geometry.applyMatrix4(m.matrixWorld);
    const n = new THREE.Mesh(m.geometry, tecido(e.cor, { escala: e.camada === 'ossos' ? 60 : 130, relevo: e.camada === 'ossos' ? 0.02 : 0.028, osso: e.camada === 'ossos' }));
    n.userData = { id, lado, chave: m.name };
    grupo.add(n);
  }
  // centraliza nos órgãos e põe tudo numa escala confortável para a câmera
  const caixa = new THREE.Box3();
  for (const m of grupo.children) if (dados.estruturas[m.userData.id].camada === 'orgaos') caixa.expandByObject(m);
  const meio = caixa.getCenter(new THREE.Vector3()), k = 2.6 / caixa.getSize(new THREE.Vector3()).length();
  grupo.scale.setScalar(k);
  grupo.position.copy(meio).multiplyScalar(-k);
  return registrar(grupo, { camadas: new Set(nome === 'feminino' ? ['orgaos', 'vizinhos', 'vasos'] : ['orgaos', 'vizinhos']), raio: 1.3 });
}

// ---------- câmera ----------
const distancia = () => { // cabe na largura e na altura livres
  const f = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), livre = areaLivre();
  return ((atual?.raio ?? 1.3) * 1.04) / (f * Math.min(livre.a / tela.clientHeight, livre.l / tela.clientHeight));
};
function areaLivre() {
  const w = tela.clientWidth, h = tela.clientHeight, r = tela.getBoundingClientRect(), f = $('#ficha');
  if (f.hidden) { // o título das células ocupa o alto do palco
    const t = $('#titulo-cena'), s = t.hidden || w > 700 ? 0 : Math.min(h * 0.3, t.offsetTop + t.offsetHeight);
    return { l: w, a: h - s, dx: 0, dy: -s / 2 };
  }
  const c = f.getBoundingClientRect(), dl = c.width < innerWidth * 0.9;
  if (dl) { const s = Math.max(0, r.right - c.left); return { l: w - s, a: h, dx: s / 2, dy: 0 }; }
  const s = Math.max(0, r.bottom - innerHeight + f.offsetHeight); // a ficha pode estar no meio da animação
  return { l: w, a: Math.max(80, h - s), dx: 0, dy: Math.min(s, h - 80) / 2 };
}
let voo = null;
function voar(alvo, posicao, ms = 420) {
  if (calmo.matches) ms = 0;
  frear();
  voo = { t0: performance.now(), ms, a0: giro.target.clone(), p0: camera.position.clone(), a1: alvo, p1: posicao };
  redesenhar();
}
function vista(nome, imediato) {
  const [az, el] = VISTAS[nome], d = distancia();
  voar(new THREE.Vector3(), new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d), imediato ? 0 : 420);
}
function ajustar() {
  const w = tela.clientWidth, h = tela.clientHeight;
  if (!w || !h) return;
  render.setSize(w, h, false);
  camera.aspect = w / h;
  const { dx, dy } = areaLivre();
  if (dx || dy) camera.setViewOffset(w, h, dx, dy, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  redesenhar();
}
new ResizeObserver(ajustar).observe(tela);

// ---------- escolher ----------
const raio = new THREE.Raycaster();
const nomeCompleto = (m) => dados.estruturas[m.id].nome + ({ E: ' esquerdo', D: ' direito' }[m.lado] ? `, lado${{ E: ' esquerdo', D: ' direito' }[m.lado]}` : '');

/** Membrana só conta quando o toque é na borda; no meio, vale o que está dentro dela. */
function tocado(x, y) {
  const r = tela.getBoundingClientRect();
  raio.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
  const n = new THREE.Vector3();
  let ultima = null;
  for (const h of raio.intersectObjects(atual.pecas.filter((m) => m.visible && !(isolado && escolha && m.userData.chave !== escolha.chave)), false)) {
    if (!h.object.material.userData.membrana) return h;
    n.copy(h.face.normal).transformDirection(h.object.matrixWorld);
    const frente = Math.abs(n.dot(raio.ray.direction));
    if (frente < 0.42) return h;
    if (n.dot(raio.ray.direction) < 0) ultima = h;
  }
  return ultima;
}
let inicio = null;
tela.addEventListener('pointerdown', (e) => { inicio = inicio ? { varios: true } : { x: e.clientX, y: e.clientY, t: e.timeStamp }; voo = null; });
tela.addEventListener('pointerup', (e) => {
  const i = inicio;
  if (e.isPrimary || !i?.varios) inicio = null;
  if (!i || i.varios || !atual || Math.hypot(e.clientX - i.x, e.clientY - i.y) > 9 || e.timeStamp - i.t > 600) return;
  const h = tocado(e.clientX, e.clientY);
  if (h) escolher(h.object.userData.chave, h.point);
});
tela.addEventListener('pointercancel', () => { inicio = null; });

function escolher(chave, ponto) {
  const pecas = atual.pecas.filter((m) => m.userData.chave === chave), m = pecas[0], e = dados.estruturas[m.userData.id];
  atual.ocultas.delete(chave);
  if (atual.camadas && !atual.camadas.has(e.camada)) { atual.camadas.add(e.camada); desenharCamadas(); }
  if (!escolha) { isolado = false; cameraAntes = { p: camera.position.clone(), a: giro.target.clone() }; }
  escolha = { chave, id: m.userData.id, lado: m.userData.lado, pecas, ponto: (ponto ?? pontoDe(pecas)).clone() };
  $('#etiqueta span').textContent = nomeCompleto(escolha);
  $('#ficha h2').textContent = e.nome;
  const outros = $('#ficha .outros');
  outros.replaceChildren(Object.assign(document.createElement('i'), { textContent: e.latim, lang: 'la' }), ` · ${e.ingles}${escolha.lado ? ` · lado ${escolha.lado === 'E' ? 'esquerdo' : 'direito'}` : ''}`);
  const t = $('#ficha .texto');
  t.replaceChildren(...e.campos.flatMap((c) => {
    const h = document.createElement('h3'), p = document.createElement('p');
    h.textContent = c.titulo; p.textContent = c.texto;
    if (!c.fontes.length) return [h, p];
    const f = document.createElement('p');
    f.className = 'fonte';
    f.append(c.fontes.length > 1 ? 'Fontes: ' : 'Fonte: ', ...c.fontes.flatMap((id, i) => [i ? '; ' : '', ligacao(dados.fontes[id])]));
    return [h, p, f];
  }));
  $('#isolar').setAttribute('aria-pressed', isolado);
  $('#entrar').hidden = modo !== 'celulas' || !e.dentro;
  $('#ficha').hidden = false;
  t.scrollTop = 0;
  for (const b of document.querySelectorAll('#partes button')) b.setAttribute('aria-pressed', b.dataset.chave === chave);
  ajustar(); pintar();
}
function ligacao(f) {
  return Object.assign(document.createElement('a'), { href: f.link, textContent: f.titulo, target: '_blank', rel: 'noopener' });
}
/** Um ponto da própria superfície, perto do centro da peça e voltado para a câmera. */
function pontoDe(pecas) {
  const c = new THREE.Box3();
  pecas.forEach((m) => c.expandByObject(m));
  const alvo = c.getCenter(new THREE.Vector3()), v = new THREE.Vector3(), melhor = new THREE.Vector3(), mt = new THREE.Matrix4();
  const perto = alvo.clone().lerp(camera.position, Math.min(0.5, c.getSize(v).length() / 2 / camera.position.distanceTo(alvo)));
  let d = Infinity;
  for (const m of pecas) {
    m.updateWorldMatrix(true, false);
    const p = m.geometry.attributes.position, passo = Math.max(1, Math.floor(p.count / 400));
    for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) {
      if (m.isInstancedMesh) { m.getMatrixAt(k, mt); mt.premultiply(m.matrixWorld); } else mt.copy(m.matrixWorld);
      for (let i = 0; i < p.count; i += m.isInstancedMesh ? p.count : passo) {
        const q = v.fromBufferAttribute(p, i).applyMatrix4(mt).distanceToSquared(perto);
        if (q < d) { d = q; melhor.copy(v); }
      }
    }
  }
  return melhor;
}
function fechar(voltar = true) {
  if (!escolha) return;
  escolha = null; isolado = false;
  $('#ficha').hidden = true;
  for (const b of document.querySelectorAll('#partes button')) b.setAttribute('aria-pressed', false);
  ajustar(); pintar();
  if (voltar && cameraAntes?.mexeu) voar(cameraAntes.a, cameraAntes.p);
  cameraAntes = null;
}

$('#entrar').onclick = () => entrarNivel(dados.estruturas[escolha.id].dentro);
$('#fechar-ficha').onclick = () => fechar();
$('#isolar').onclick = () => { isolado = !isolado; $('#isolar').setAttribute('aria-pressed', isolado); pintar(); };
$('#ocultar').onclick = () => { atual.ocultas.add(escolha.chave); fechar(false); pintar(); };
$('#aproximar').onclick = () => {
  const c = new THREE.Box3();
  escolha.pecas.forEach((m) => c.expandByObject(m));
  const e = c.getBoundingSphere(new THREE.Sphere()), dir = camera.position.clone().sub(giro.target).normalize();
  const d = Math.max(giro.minDistance, distancia() * (Math.max(e.radius, 0.12) * 1.5) / atual.raio);
  if (cameraAntes) cameraAntes.mexeu = true;
  voar(e.center.clone(), e.center.clone().addScaledVector(dir, d));
};
$('#mostrar-tudo').onclick = () => { atual.ocultas.clear(); pintar(); };
for (const b of document.querySelectorAll('#vistas button')) b.onclick = () => vista(b.dataset.vista);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) fechar(); });

// ---------- modos ----------
function desenharCamadas() {
  $('#camadas').replaceChildren(...CAMADAS.map(([id, nome]) => {
    const b = document.createElement('button');
    b.textContent = nome; b.setAttribute('aria-pressed', atual.camadas.has(id));
    b.onclick = () => {
      if (!atual.camadas.delete(id)) atual.camadas.add(id);
      if (escolha && dados.estruturas[escolha.id].camada === id) fechar(false);
      b.setAttribute('aria-pressed', atual.camadas.has(id));
      pintar();
    };
    return b;
  }));
}
function mostrar(modelo) {
  if (atual) cena.remove(atual.grupo);
  atual = modelo;
  cena.add(atual.grupo);
  atual.grupo.updateMatrixWorld(true);
  const d = distancia();
  giro.zoomToCursor = modo === 'celulas'; // a pinça aproxima do ponto entre os dedos
  giro.minDistance = d * 0.12; giro.maxDistance = d * 2.2;
  $('#aviso').textContent = '';
  pintar();
}
/** Para a inércia do último gesto sem mover a câmera. */
function frear() {
  const p = camera.position.clone(), a = giro.target.clone();
  giro.enableDamping = false; giro.update(); giro.enableDamping = true;
  camera.position.copy(p); giro.target.copy(a); giro.update();
}
// raio que a câmera precisa enquadrar, quando foge do padrão
const RAIOS = { implantacao: 1.75, espermatozoide: 1.75, ovocito: 1.8, fecundacao: 1.75, sp_meio: 1.75, sp_principal: 1.72, mitocondria: 1.7 };
async function abrirModo(novo, { etapaNova = etapa, nivelNovo = null, sentido = 0, inicial = false } = {}) {
  const senha = ++pedidoModelo;
  fechar(false); frear();
  const eraCelula = modo === 'celulas', celula = novo === 'celulas';
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.modo === novo);
  $('#camadas').hidden = celula; $('#etapas').hidden = $('#partes').hidden = $('#titulo-cena').hidden = !celula;
  $('#vistas').hidden = celula;
  try {
    if (celula) {
      modo = novo; etapa = etapaNova; nivel = nivelNovo;
      const c = nivel ? dados.niveis[nivel] : dados.cenas[etapa], id = nivel ?? c.id;
      let m = modelos[id];
      if (!m) { const r = nivel ? NIVEIS[id]() : criarCena(id); m = modelos[id] = registrar(r.grupo, { animar: r.animar, raio: RAIOS[id] ?? 1.45 }); }
      desenharEtapas(c); ajustar(); mostrar(m);
      vista('frente', true);
      if (sentido) atravessar(sentido);
    } else {
      if (!modelos[novo]) { if (atual) cena.remove(atual.grupo); atual = null; redesenhar(); $('#aviso').textContent = 'Abrindo o modelo…'; modelos[novo] = await corpo(novo); }
      if (senha !== pedidoModelo) return;
      modo = novo; nivel = null;
      ajustar(); mostrar(modelos[novo]); desenharCamadas();
      if (inicial || eraCelula) vista('frente', true); // entre feminino e masculino o ponto de vista fica
    }
  } catch (erro) {
    console.error(erro);
    if (senha === pedidoModelo) $('#aviso').textContent = 'O modelo não abriu. Confira a conexão e toque no nome dele de novo.';
  }
}
/** Ao mudar de nível, a câmera segue no mesmo sentido do gesto: entra vindo de longe, sai vindo de perto. */
function atravessar(sentido) {
  if (calmo.matches) return;
  const fim = camera.position.clone();
  voo = null; giro.target.set(0, 0, 0); camera.position.multiplyScalar(sentido > 0 ? 1.7 : 0.45);
  voar(new THREE.Vector3(), fim, 520);
  tela.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
}
const entrarNivel = (id) => abrirModo('celulas', { nivelNovo: id, sentido: 1 });
const sairNivel = (para = dados.niveis[nivel].pai) => abrirModo('celulas', { nivelNovo: dados.niveis[para] ? para : null, sentido: -1 });
function desenharCaminho() {
  const volta = [];
  for (let id = nivel; id; id = dados.niveis[id]?.pai) volta.unshift(id);
  $('#caminho').hidden = !nivel;
  $('#caminho').replaceChildren(...volta.slice(0, -1).map((id) => {
    const b = document.createElement('button');
    b.textContent = (dados.niveis[id] ?? dados.cenas.find((x) => x.id === id)).nome;
    b.onclick = () => sairNivel(id);
    return b;
  }));
}
function desenharEtapas(c) {
  $('#titulo-cena strong').textContent = c.nome; $('#titulo-cena span').textContent = c.quando;
  $('#titulo-cena em').textContent = c.dica ?? ''; desenharCaminho();
  $('#trilha').replaceChildren(...dados.cenas.map((x, i) => {
    const b = document.createElement('button');
    b.textContent = x.nome; b.onclick = () => abrirModo('celulas', { etapaNova: i, sentido: nivel && i === etapa ? -1 : 0 });
    if (i === etapa) b.setAttribute('aria-current', 'step');
    return b;
  }));
  const b = $('#trilha').children[etapa], t = $('#trilha');
  t.scrollLeft = b.offsetLeft - t.offsetLeft - (t.clientWidth - b.offsetWidth) / 2;
  $('#anterior').disabled = !etapa; $('#proxima').disabled = etapa === dados.cenas.length - 1;
  $('#partes').scrollLeft = 0;
  $('#partes').replaceChildren(...c.partes.map((id) => {
    const p = document.createElement('button'), cor = document.createElement('i');
    cor.style.background = dados.estruturas[id].cor;
    p.append(cor, dados.estruturas[id].nome); p.dataset.chave = id; p.setAttribute('aria-pressed', false);
    p.onclick = () => escolher(id);
    return p;
  }));
}
for (const b of document.querySelectorAll('nav button')) b.onclick = () => { if (b.dataset.modo !== modo || !atual) abrirModo(b.dataset.modo); };
$('#anterior').onclick = () => abrirModo('celulas', { etapaNova: etapa - 1 });
$('#proxima').onclick = () => abrirModo('celulas', { etapaNova: etapa + 1 });

// ---------- busca e sobre ----------
const simples = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const raizDe = (n) => { while (dados.niveis[n]) n = dados.niveis[n].pai; return dados.cenas.findIndex((c) => c.id === n); };
const LISTA = [
  ...['feminino', 'masculino'].map((m) => [m, m === 'feminino' ? 'Feminino' : 'Masculino', Object.keys(dados.estruturas).filter((id) => dados.modelos[m].includes(id)).map((id) => ({ id, modo: m }))]),
  ['celulas', 'Células e embrião', [...new Map([
    ...dados.cenas.flatMap((c, i) => c.partes.map((id) => [id, { id, modo: 'celulas', etapa: i, nivel: null }])),
    ...Object.entries(dados.niveis).flatMap(([n, c]) => c.partes.map((id) => [id, { id, modo: 'celulas', etapa: raizDe(n), nivel: n }])),
  ].reverse()).values()].reverse()],
];
function buscar() {
  const q = simples($('#termo').value.trim());
  const blocos = LISTA.flatMap(([, titulo, itens]) => {
    const ok = itens.filter(({ id }) => { const e = dados.estruturas[id]; return simples(`${e.nome} ${e.latim} ${e.ingles}`).includes(q); });
    if (!ok.length) return [];
    return [Object.assign(document.createElement('h3'), { textContent: titulo }), ...ok.map((x) => {
      const e = dados.estruturas[x.id], b = document.createElement('button');
      b.append(e.nome, Object.assign(document.createElement('small'), { textContent: `${e.latim} · ${e.ingles}` }));
      b.onclick = async () => {
        $('#busca').close();
        if (modo !== x.modo || !atual || (x.modo === 'celulas' && !atual.pecas.some((m) => m.userData.id === x.id))) await abrirModo(x.modo, { etapaNova: x.etapa, nivelNovo: x.nivel });
        const alvo = atual?.pecas.find((m) => m.userData.id === x.id);
        if (alvo && modo === x.modo) escolher(alvo.userData.chave);
      };
      return b;
    })];
  });
  $('#achados').replaceChildren(...(blocos.length ? blocos : [Object.assign(document.createElement('p'), { textContent: 'Nenhuma estrutura com esse nome neste protótipo.' })]));
}
$('#termo').oninput = buscar;
$('#abrir-busca').onclick = () => { $('#termo').value = ''; buscar(); $('#busca').showModal(); };
$('#fontes').replaceChildren(...Object.values(dados.fontes).sort((a, b) => a.titulo.localeCompare(b.titulo)).map((f) => { const li = document.createElement('li'); li.append(ligacao(f)); return li; }));
$('#abrir-sobre').onclick = () => $('#sobre').showModal();
for (const d of document.querySelectorAll('dialog')) d.onclick = (e) => { if (e.target === d) d.close(); };

// ---------- mudar de nível pelo zoom ----------
// Aproximar numa parte que tem interior entra nela; afastar bastante volta ao nível de cima.
const dedos = new Map();
let foco = null, solto = 0, travado = false; // travado: um nível por gesto
tela.addEventListener('pointerdown', (e) => dedos.set(e.pointerId, e));
tela.addEventListener('pointermove', (e) => {
  if (!dedos.has(e.pointerId)) return;
  dedos.set(e.pointerId, e);
  if (dedos.size === 2) { const [a, b] = [...dedos.values()]; foco = { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; }
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (dedos.delete(e.pointerId) && dedos.size < 2) { foco = null; if (!dedos.size) destravar(); } });
tela.addEventListener('wheel', (e) => { foco = { x: e.clientX, y: e.clientY }; clearTimeout(solto); solto = setTimeout(() => { foco = null; destravar(); }, 260); }, { passive: true });
const destravar = () => { travado = false; giro.enableZoom = giro.enablePan = true; };
/** A parte com interior no ponto do gesto, com folga de 22 px, porque o dedo não é preciso. */
function interiorEm({ x, y }) {
  for (const r of [0, 11, 22]) for (let i = 0; i < (r ? 8 : 1); i++) {
    const h = tocado(x + Math.cos(i * Math.PI / 4) * r, y + Math.sin(i * Math.PI / 4) * r), d = h && dados.estruturas[h.object.userData.id].dentro;
    if (d) return d;
  }
  return null;
}
function conferirNivel() {
  if (!foco || travado || voo || escolha || modo !== 'celulas' || !atual) return;
  const perto = camera.position.distanceTo(giro.target) / distancia();
  let ir = null;
  if (perto < 0.42) { const dentro = interiorEm(foco); if (dentro) ir = () => entrarNivel(dentro); }
  else if (nivel && perto > 1.6) ir = () => sairNivel();
  if (ir) { travado = true; giro.enableZoom = giro.enablePan = false; ir(); }
}

// ---------- laço ----------
const proj = new THREE.Vector3();
function etiqueta() {
  const el = $('#etiqueta');
  el.hidden = !escolha;
  if (!escolha) return;
  proj.copy(escolha.ponto).project(camera);
  const x = (proj.x + 1) / 2 * tela.clientWidth, y = (1 - proj.y) / 2 * tela.clientHeight;
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  const s = el.lastElementChild, meia = s.offsetWidth / 2 + 8; // o nome não sai da tela
  s.style.left = `${Math.max(meia - x, Math.min(0, tela.clientWidth - meia - x)).toFixed(1)}px`;
  s.style.bottom = y < s.offsetHeight + 24 ? 'auto' : ''; s.style.top = y < s.offsetHeight + 24 ? '16px' : '';
}
render.setAnimationLoop((t) => {
  if (voo) {
    const k = voo.ms ? Math.min(1, (performance.now() - voo.t0) / voo.ms) : 1, s = k * k * (3 - 2 * k);
    giro.target.lerpVectors(voo.a0, voo.a1, s); camera.position.lerpVectors(voo.p0, voo.p1, s);
    if (k === 1) voo = null;
    redesenhar();
  }
  giro.update(); conferirNivel();
  if (atual?.animar && !calmo.matches) { atual.animar(t / 1000); redesenhar(); }
  if (!pedido) return;
  pedido = false;
  render.render(cena, camera);
  etiqueta();
});
tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('#aviso').textContent = 'O 3D parou. Feche e abra o atlas de novo.'; });

ajustar();
await abrirModo('feminino', { inicial: true });
// para os testes automáticos
window.atlas = { dados, render, escolher, abrirModo, camera, giro, get atual() { return atual; }, get escolha() { return escolha; }, get modo() { return modo; }, get nivel() { return nivel; }, tocado };
