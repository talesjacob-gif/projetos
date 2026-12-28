import * as THREE from 'three';
import { OrbitControls } from '../bibliotecas/three/controls/OrbitControls.js';
import { GLTFLoader } from '../bibliotecas/three/loaders/GLTFLoader.js';
import { RoomEnvironment } from '../bibliotecas/three/environments/RoomEnvironment.js';
import { tecido } from './materiais.js';
import { criarCena } from './celulas.js';
import { criarEspermatozoide } from './espermatozoide.js';
import { criarOvocito } from './ovocito.js';
import { criarTubulo } from './tubulo.js';
import { criarViagem } from './viagem.js';
import { criarPrumo } from './prumo.js';
import { criarNave } from './nave.js';
import { tocarVu } from './som.js';
import { ICONES } from './icones.js';

const $ = (s) => document.querySelector(s);
const dados = await (await fetch('dados/fichas.json')).json();
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const CAMADAS = [['orgaos', 'Órgãos reprodutores'], ['vizinhos', 'Bexiga e reto'], ['vasos', 'Vasos e ligamentos'], ['ossos', 'Ossos']];
const FRENTE = [0, 0.12]; // ponto de vista ao abrir

// ---------- palco ----------
const tela = $('#palco');
const render = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
render.setPixelRatio(Math.min(devicePixelRatio, 2));
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 1.05;
const cena = new THREE.Scene();
cena.background = new THREE.Color('#000');
cena.environment = new THREE.PMREMGenerator(render).fromScene(new RoomEnvironment(), 0.04).texture;
cena.environmentIntensity = 0.5;
const CAMPO = 28, CAMPO_NAVE = 52; // na nave a visão é mais aberta, para sentir a velocidade
const camera = new THREE.PerspectiveCamera(CAMPO, 1, 0.05, 100);
const luz = new THREE.DirectionalLight('#fff1e2', 2.3), contra = new THREE.DirectionalLight('#b9d6ff', 1.1);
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

// `grupo` junta as peças de dentro sob a parte que se vê de longe; `fora` é a peça que ainda não apareceu no zoom
const eDa = (m, chave) => m.userData.chave === chave || m.userData.grupo === chave;
const visivel = (m) => !m.userData.fora && !atual.ocultas.has(m.userData.chave) && !atual.ocultas.has(m.userData.grupo) && (!atual.camadas || atual.camadas.has(dados.estruturas[m.userData.id].camada));

function pintar() {
  if (!atual) return;
  for (const m of atual.pecas) {
    const sel = escolha && eDa(m, escolha.chave), some = isolado && escolha && !sel;
    m.visible = !m.userData.fora && (visivel(m) || Boolean(sel));
    const mat = m.material;
    if (mat.userData.membrana) {
      mat.uniforms.realce.value = sel ? 1 : 0;
      mat.uniforms.opacidade.value = some ? 0.15 : 1;
    } else {
      mat.emissive.set(sel ? '#2f8fff' : '#000');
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
    m.userData.chave ??= m.userData.id;
    pecas.push(m);
    if (m.material.userData.proprio) return;
    const jaTem = m.material.clone();
    if (m.material.onBeforeCompile && !m.material.userData.membrana) { jaTem.onBeforeCompile = m.material.onBeforeCompile; jaTem.customProgramCacheKey = m.material.customProgramCacheKey; }
    m.material = jaTem;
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
  const f = Math.tan(THREE.MathUtils.degToRad(CAMPO / 2)), livre = areaLivre();
  return ((atual?.raio ?? 1.3) * 1.04) / (f * Math.min(livre.a / tela.clientHeight, livre.l / tela.clientHeight));
};
let reserva = 0; // o título das células ocupa o alto do palco; medido ao abrir a etapa, para a imagem não pular durante o zoom
function medirTitulo() {
  const t = $('#titulo-cena');
  reserva = t.hidden || tela.clientWidth > 700 ? 0 : Math.min(tela.clientHeight * 0.3, t.offsetTop + t.offsetHeight);
}
function areaLivre() {
  const w = tela.clientWidth, h = tela.clientHeight, r = tela.getBoundingClientRect(), f = $('#ficha');
  if (nave.ligada) return { l: w, a: h, dx: 0, dy: 0 };
  if (modo === 'inicio') { // entre o nome e as portas; em tela larga, à direita delas
    const i = $('#inicio').getBoundingClientRect();
    if (i.width < w * 0.75) return { l: w - i.width, a: h, dx: -i.width / 2, dy: 0 };
    const alto = $('h1').getBoundingClientRect().bottom - r.top, baixo = r.bottom - $('.portas').getBoundingClientRect().top;
    return { l: w, a: Math.max(80, h - alto - baixo), dx: 0, dy: (baixo - alto) / 2 };
  }
  if (f.hidden) return { l: w, a: h - reserva, dx: 0, dy: -reserva / 2 };
  const c = f.getBoundingClientRect(), dl = c.width < innerWidth * 0.9;
  if (dl) { const s = Math.max(0, r.right - c.left); return { l: w - s, a: h, dx: s / 2, dy: 0 }; }
  const s = Math.max(0, r.bottom - innerHeight + f.offsetHeight); // a ficha pode estar no meio da animação
  return { l: w, a: Math.max(80, h - s), dx: 0, dy: Math.min(s, h - 80) / 2 };
}
let voo = null;
function voar(alvo, posicao, ms = 420, fim = null, ritmo = (k) => k * k * (3 - 2 * k)) {
  if (calmo.matches) ms = 0;
  frear();
  voo = { cima: camera.up.y < 0.9999 ? camera.up.clone() : null, t0: performance.now(), ms, a0: giro.target.clone(), p0: camera.position.clone(), a1: alvo, p1: posicao, fim, ritmo };
  redesenhar();
}
/** A distância muda em proporção constante e o alvo acompanha: o zoom parece um só movimento, do todo até a organela. */
function passoDoVoo(s) {
  const v0 = voo.p0.clone().sub(voo.a0), v1 = voo.p1.clone().sub(voo.a1), d0 = v0.length(), d1 = v1.length();
  const d = d0 * (d1 / d0) ** s, k = Math.abs(d1 / d0 - 1) < 0.05 ? s : (d0 - d) / (d0 - d1);
  const giroTodo = new THREE.Quaternion().setFromUnitVectors(v0.divideScalar(d0), v1.divideScalar(d1)), q = new THREE.Quaternion().slerp(giroTodo, s);
  if (voo.cima) { camera.up.copy(voo.cima).lerp(new THREE.Vector3(0.001 * (1 - s), 1, 0), s).normalize(); if (s === 1) camera.up.set(0, 1, 0); } // a nave pode ter saído inclinada
  giro.target.lerpVectors(voo.a0, voo.a1, k);
  camera.position.copy(giro.target).addScaledVector(v0.applyQuaternion(q), d);
}
function deFrente(ms) {
  if (atual.olho) { // na tela inicial a vista é fixa: o alto do tubo fica sempre no alto da tela, de pé ou deitado
    camera.position.copy(atual.olho); giro.target.copy(atual.alvo); return redesenhar();
  }
  const [az, el] = FRENTE;
  voar(new THREE.Vector3(), new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(distancia()), ms);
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
new ResizeObserver(() => { ajustar(); }).observe(tela);

// ---------- escolher ----------
const raio = new THREE.Raycaster();
const nomeCompleto = (m) => dados.estruturas[m.id].nome + ({ E: ' esquerdo', D: ' direito' }[m.lado] ? `, lado${{ E: ' esquerdo', D: ' direito' }[m.lado]}` : '');

/** Membrana só conta quando o toque é na borda; no meio, vale o que está dentro dela. */
function tocado(x, y) {
  const r = tela.getBoundingClientRect();
  raio.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
  const n = new THREE.Vector3();
  let ultima = null;
  for (const h of raio.intersectObjects(atual.pecas.filter((m) => m.visible && !(isolado && escolha && !eDa(m, escolha.chave))), false)) {
    if (h.object.userData.furo?.(h)) continue; // ali a parede está aberta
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
  if (modo === 'inicio') return;
  if (h) escolher(nomeNoZoom(h.object), h.point); else if (nave.ligada) fechar(false);
});
tela.addEventListener('pointercancel', () => { inicio = null; });

/** De longe, tocar no interior escolhe a parte inteira; de perto, a estrutura tocada. */
const nomeNoZoom = (m) => (m.userData.grupo && !nivel ? m.userData.grupo : m.userData.chave);

function escolher(chave, ponto) {
  const pecas = atual.pecas.filter((m) => eDa(m, chave)), m = pecas[0], id = dados.estruturas[chave] ? chave : m.userData.id, e = dados.estruturas[id];
  atual.ocultas.delete(chave);
  if (atual.camadas && !atual.camadas.has(e.camada)) { atual.camadas.add(e.camada); desenharCamadas(); }
  if (!escolha) { isolado = false; cameraAntes = { p: (voo?.p1 ?? camera.position).clone(), a: (voo?.a1 ?? giro.target).clone() }; }
  escolha = { chave, id, lado: m.userData.lado, pecas, ponto: (ponto ?? pontoDe(pecas)).clone() };
  $('#etiqueta span').textContent = nomeCompleto(escolha);
  $('#ficha h2').textContent = e.nome;
  const outros = $('#ficha .outros');
  outros.replaceChildren(...(e.latim ? [Object.assign(document.createElement('i'), { textContent: e.latim, lang: 'la' }), ' · '] : []), `${e.ingles}${escolha.lado ? ` · lado ${escolha.lado === 'E' ? 'esquerdo' : 'direito'}` : ''}`);
  const t = $('#ficha .texto');
  t.replaceChildren(...e.campos.flatMap((c) => {
    const h = document.createElement('h3'), p = document.createElement('p');
    h.textContent = c.titulo; p.textContent = c.texto;
    if (c.estado) h.append(Object.assign(document.createElement('span'), { className: 'estado', textContent: c.estado }));
    if (!c.fontes.length) return [h, p];
    const f = document.createElement('p');
    f.className = 'fonte';
    f.append(c.fontes.length > 1 ? 'Fontes: ' : 'Fonte: ', ...c.fontes.flatMap((id, i) => [i ? '; ' : '', ligacao(dados.fontes[id])]));
    return [h, p, f];
  }));
  $('#isolar').setAttribute('aria-pressed', isolado);
  $('#entrar').textContent = e.mergulho ? 'Mergulhar' : 'Ver por dentro';
  $('#entrar').hidden = !e.mergulho && (!atual.zoom || !e.dentro || e.dentro === nivel);
  $('#ficha').hidden = nave.ligada; // voando, só o nome
  t.scrollTop = 0;
  for (const b of document.querySelectorAll('#partes button')) b.setAttribute('aria-pressed', b.dataset.chave === chave);
  ajustar(); pintar();
  if (atual.zoom && !ponto) mostrarPonto();
}
/** No zoom, a parte escolhida pela lista pode estar fora da tela: a câmera anda até ela, sem mudar o tamanho. */
function mostrarPonto() {
  const v = escolha.ponto.clone().project(camera), y = 1 - 2 * (areaLivre().a / tela.clientHeight);
  if (Math.abs(v.x) < 0.8 && v.y < 0.85 && v.y > y + 0.08) return;
  const d = camera.position.clone().sub(giro.target);
  voar(escolha.ponto.clone(), escolha.ponto.clone().add(d), 500);
}
function ligacao(f) {
  return Object.assign(document.createElement('a'), { href: f.link, textContent: f.titulo, target: '_blank', rel: 'noopener' });
}
/** Um ponto da própria superfície, perto do centro da peça e voltado para a câmera. */
function pontoDe(pecas) {
  if (atual.zoom) return pontoPerto(pecas);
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
/** No zoom, vale o ponto mais perto do que a câmera olha, desde que a parede não esteja aberta ali. */
function pontoPerto(pecas) {
  const v = new THREE.Vector3(), melhor = giro.target.clone(), mt = new THREE.Matrix4(), frente = camera.position.clone().sub(giro.target).normalize().multiplyScalar(camera.position.distanceTo(giro.target) * 0.08).add(giro.target);
  let d = Infinity;
  for (const m of pecas.some((x) => !x.userData.fora) ? pecas.filter((x) => !x.userData.fora) : pecas) {
    m.updateWorldMatrix(true, false);
    const p = m.geometry.attributes.position, passo = Math.max(1, Math.floor(p.count / (m.isInstancedMesh ? 12 : 900)));
    if (!m.isInstancedMesh && p.count < 6000) { // peça comprida tem poucos vértices: vale qualquer ponto das faces
      const ix = m.geometry.index, n = ix ? ix.count : p.count, t = new THREE.Triangle(), c = m.worldToLocal(frente.clone());
      for (let i = 0; i < n; i += 3) {
        t.setFromAttributeAndIndices(p, ...[0, 1, 2].map((k) => (ix ? ix.getX(i + k) : i + k)));
        const q = t.closestPointToPoint(c, v).applyMatrix4(m.matrixWorld).distanceToSquared(frente);
        if (q < d && !m.userData.furo?.({ point: v, object: m })) { d = q; melhor.copy(v); }
      }
    }
    for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) {
      if (m.isInstancedMesh) { m.getMatrixAt(k, mt); if (!mt.elements[0] && !mt.elements[1] && !mt.elements[2]) continue; mt.premultiply(m.matrixWorld); } else mt.copy(m.matrixWorld);
      for (let i = 0; i < p.count; i += passo) {
        const q = v.fromBufferAttribute(p, i).applyMatrix4(mt).distanceToSquared(frente);
        if (q < d && !m.userData.furo?.({ point: v, object: m })) { d = q; melhor.copy(v); }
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
  // girar, aproximar ou viajar com a ficha aberta não muda o ponto de vista de antes: fechar volta a ele
  const saiu = cameraAntes && Math.max(camera.position.distanceTo(cameraAntes.p), giro.target.distanceTo(cameraAntes.a)) > camera.position.distanceTo(giro.target) * 1e-3;
  if (voltar && (saiu || voo)) voar(cameraAntes.a, cameraAntes.p);
  cameraAntes = null;
}

$('#entrar').onclick = () => {
  const { mergulho, dentro } = dados.estruturas[escolha.id], ponto = escolha.ponto.clone();
  fechar(false);
  if (mergulho) mergulhar(mergulho, ponto); else irPara(dentro);
};
$('#fechar-ficha').onclick = () => fechar();
$('#isolar').onclick = () => { isolado = !isolado; $('#isolar').setAttribute('aria-pressed', isolado); pintar(); };
$('#ocultar').onclick = () => { atual.ocultas.add(escolha.chave); fechar(false); pintar(); };
$('#aproximar').onclick = () => {
  const c = new THREE.Box3();
  escolha.pecas.forEach((m) => c.expandByObject(m));
  const e = c.getBoundingSphere(new THREE.Sphere()), dir = camera.position.clone().sub(giro.target).normalize();
  let d = Math.max(giro.minDistance, distancia() * (Math.max(e.radius, atual.zoom ? 0.002 : 0.12) * 1.5) / atual.raio);
  if (atual.zoom) { d = Math.min(d, camera.position.distanceTo(giro.target) * 0.6); if (e.radius > d * 0.3) e.center.copy(escolha.ponto); } // peça comprida: aproxima do ponto marcado
  d = Math.max(d, giro.minDistance);
  voar(e.center.clone(), e.center.clone().addScaledVector(dir, d));
};
$('#mostrar-tudo').onclick = () => { atual.ocultas.clear(); pintar(); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !nave.ligada && !document.querySelector('dialog[open]')) fechar(); });

// ---------- modos ----------
function desenharCamadas(modelo = atual) {
  $('#camadas').replaceChildren(...CAMADAS.map(([id, nome]) => {
    const b = document.createElement('button');
    b.textContent = nome; b.setAttribute('aria-pressed', modelo.camadas.has(id));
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
  camera.fov = atual.campo ?? CAMPO;
  const d = distancia();
  giro.minDistance = atual.zoom ? atual.zoom.minimo ?? 0.045 : d * 0.12; giro.maxDistance = d * 2.2;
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
const RAIOS = { tubulo: 1.42, implantacao: 1.75, espermatozoide: 1.75, ovocito: 1.8, fecundacao: 1.75 };
let deOnde = null; // a cena de onde se mergulhou, quando não foi do corpo
const lugarDaCena = (e) => dados.lugares[dados.cenas[e].orgao];
const abaDe = (m, e) => (m === 'celulas' ? lugarDaCena(e).corpo : m); // toda cena microscópica pertence a um dos corpos
/** Troca o que está à volta do palco: tela inicial, corpo ou células. */
function vestirTela(novo, etapaNova) {
  const celula = novo === 'celulas', casa = novo === 'inicio', aba = abaDe(novo, etapaNova);
  $('#inicio').hidden = !casa; $('#faixa').hidden = $('footer').hidden = casa;
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.aba === aba);
  $('#camadas').hidden = celula; $('#etapas').hidden = $('#partes').hidden = $('#titulo-cena').hidden = $('#entrar-nave').hidden = !celula;
  $('#mostrar-tudo').hidden = $('#ligar-gravidade').hidden = true;
  giro.enabled = !casa;
  if (casa || celula) { marcas = []; $('#marcas').replaceChildren(); }
}
async function abrirModo(novo, { etapaNova = etapa, nivelNovo = null } = {}) {
  deOnde = null;
  const senha = ++pedidoModelo;
  if (nave.ligada) pousar(false);
  fechar(false); frear();
  const antes = modo, celula = novo === 'celulas';
  vestirTela(novo, etapaNova);
  try {
    if (novo === 'inicio') {
      modo = novo; nivel = null; reserva = 0;
      mostrar(modelos.inicio ??= { pecas: [], ocultas: new Set(), raio: 1.75, ...criarViagem() });
      ajustar(); deFrente(0); mostrarSensor();
    } else if (celula) {
      const jaAberta = modo === novo && etapa === etapaNova && atual;
      modo = novo; etapa = etapaNova; nivel = null;
      const c = dados.cenas[etapa], id = c.id;
      if (jaAberta && atual.zoom) { nivel = atual.zoom.zona; return irPara(nivelNovo); }
      let m = modelos[id];
      if (!m) { const r = { tubulo: criarTubulo, espermatozoide: criarEspermatozoide, ovocito: criarOvocito }[id]?.() ?? criarCena(id); m = modelos[id] = registrar(r.grupo, { animar: r.animar, zoom: r.atualizar && r, raio: RAIOS[id] ?? 1.45 }); }
      desenharEtapas(); medirTitulo();
      ajustar(); mostrar(m);
      deFrente(0);
      if (nivelNovo) irPara(nivelNovo);
    } else {
      if (!modelos[novo]) { if (atual) cena.remove(atual.grupo); atual = null; redesenhar(); $('#aviso').textContent = 'Abrindo o modelo…'; modelos[novo] = await corpo(novo); }
      if (senha !== pedidoModelo) return;
      modo = novo; nivel = null;
      desenharCamadas(modelos[novo]); medirTitulo(); ajustar(); mostrar(modelos[novo]);
      if (antes !== 'feminino' && antes !== 'masculino') deFrente(0); // entre feminino e masculino o ponto de vista fica
      if (!mergulhando) desenharMarcas();
    }
  } catch (erro) {
    console.error(erro);
    if (senha === pedidoModelo) $('#aviso').textContent = 'O modelo não abriu. Confira a conexão e toque no nome dele de novo.';
  }
}
/** Leva a câmera até uma parte de dentro, ou de volta ao todo, na mesma imagem. */
function irPara(id, fim = null) {
  if (!id) { deFrente(1300); if (voo) voo.fim = fim; return; }
  if (voo) passoDoVoo(1); // termina a viagem anterior antes de sair para outra
  const { alvo, dir, d } = atual.zoom.destino(id, camera.position.clone().sub(giro.target));
  voar(alvo, alvo.clone().addScaledVector(dir, d), 1500, fim);
}
function desenharCaminho() {
  const volta = [];
  for (let id = nivel; id; id = dados.niveis[id]?.pai) volta.unshift(id);
  if (!nivel) { // na cena inteira, o caminho é a subida para o órgão
    const b = document.createElement('button');
    b.className = 'subir'; b.textContent = deOnde === null ? lugarDaCena(etapa).nome : dados.cenas[deOnde].nome; b.ariaLabel = `Subir para: ${b.textContent}`; b.onclick = () => emergir();
    return $('#caminho').replaceChildren(b);
  }
  $('#caminho').replaceChildren(...volta.slice(0, -1).map((id) => {
    const b = document.createElement('button');
    b.textContent = (dados.niveis[id] ?? dados.cenas.find((x) => x.id === id)).nome;
    b.onclick = () => { fechar(false); irPara(dados.niveis[id] ? id : null); };
    return b;
  }));
}
/** Nas cenas com zoom, a lista de partes muda no caminho. A barra já abre com a altura da maior lista, para a imagem não pular no meio da pinça. */
function reservarPartes() {
  const caixa = $('#partes'), listas = [dados.cenas[etapa], ...Object.entries(dados.niveis).filter(([n]) => raizDe(n) === etapa).map(([, c]) => c)];
  caixa.style.minHeight = '';
  if (listas.length < 2) return;
  let maior = 0;
  for (const c of listas) { caixa.replaceChildren(...c.partes.map(botaoDaParte)); maior = Math.max(maior, caixa.offsetHeight); }
  caixa.style.minHeight = `${maior}px`;
}
function botaoDaParte(id) {
  const p = document.createElement('button'), cor = document.createElement('i');
  cor.style.background = dados.estruturas[id].cor;
  p.append(cor, dados.estruturas[id].nome.replace(/ \(.*\)$/, '')); // o nome completo está na ficha
  p.dataset.chave = id; p.setAttribute('aria-pressed', escolha?.chave === id);
  p.onclick = () => escolher(id);
  return p;
}
/** Título e lista de partes acompanham o lugar em que a câmera está. */
function desenharTitulo() {
  const c = nivel ? dados.niveis[nivel] : dados.cenas[etapa];
  $('#titulo-cena strong').textContent = c.nome; $('#titulo-cena span').textContent = c.quando;
  $('#titulo-cena em').textContent = c.dica ?? ''; desenharCaminho();
  $('#partes').replaceChildren(...c.partes.map(botaoDaParte));
}
function desenharEtapas() {
  reservarPartes(); desenharTitulo();
  const aba = abaDe('celulas', etapa), so = dados.cenas.map((x, i) => [x, i]).filter(([, i]) => abaDe('celulas', i) === aba);
  $('#etapas').classList.toggle('nomes', so.length < 4 || (innerWidth >= 900 && innerHeight > 560)); // no celular, oito etapas viram desenhos; o nome da aberta está no título
  $('#etapas').replaceChildren(...so.map(([x, i]) => {
    const b = document.createElement('button'), nome = document.createElement('span');
    nome.textContent = x.nome; b.innerHTML = ICONES[x.id]; b.append(nome); b.title = x.nome; b.dataset.etapa = i;
    b.onclick = () => abrirModo('celulas', { etapaNova: i });
    if (i === etapa) b.setAttribute('aria-current', 'step');
    return b;
  }));
}
/** Tocar de novo na aba aberta volta ao corpo inteiro. */
function abrirAba(aba) {
  if (mergulhando) return;
  if (atual && modo === aba) { fechar(false); return irPara(null); }
  if (modo === 'celulas' && abaDe(modo, etapa) === aba) return emergir();
  abrirModo(aba);
}

// ---------- mergulho: do órgão à célula e de volta ----------
const entra = (k) => k ** 2.6, sai = (k) => 1 - (1 - k) ** 2.6;
const viajar = (alvo, posicao, ms, ritmo) => new Promise((r) => voar(alvo, posicao, ms, r, ritmo));
const quadros = (n) => new Promise((r) => { const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); });
let mergulhando = false;
/** Avança (ou recua) até a cena sumir atrás do véu, troca de escala e chega na próxima no mesmo embalo. `chegada` devolve de onde a câmera parte na cena nova. */
async function atravessar({ alvo, posicao, cor, subindo, abrir, chegada }) {
  if (mergulhando) return;
  mergulhando = true;
  const veu = $('#mergulho'), parar = calmo.matches;
  veu.style.setProperty('--cor', `#${new THREE.Color(cor).multiplyScalar(0.42).getHexString()}`);
  veu.hidden = false; veu.className = subindo ? 'sobe' : 'desce';
  try {
    if (!parar) {
      tocarVu(subindo);
      giro.minDistance = 0; giro.maxDistance = Infinity;
      requestAnimationFrame(() => veu.classList.add('cobre'));
      await viajar(alvo, posicao, 850, entra);
    }
    await abrir();
    if (voo) { // a chegada parte de longe (descendo) ou de dentro do órgão (subindo)
      const { p1, a1 } = voo, { minDistance, maxDistance } = giro, de = chegada?.(p1, a1);
      voo = null; giro.target.copy(a1); camera.position.copy(p1);
      if (de && !parar) {
        giro.minDistance = 0; giro.maxDistance = Infinity;
        camera.position.copy(de.posicao); giro.target.copy(de.alvo); redesenhar();
        await quadros(3); // a cena nova é montada atrás do véu
        veu.classList.remove('cobre');
        await viajar(a1, p1, 950, sai);
        Object.assign(giro, { minDistance, maxDistance });
      } else redesenhar();
    }
  } finally { veu.hidden = true; veu.className = ''; mergulhando = false; desenharMarcas(); }
}
function mergulhar(cenaNova, ponto) {
  const dir = camera.position.clone().sub(giro.target).normalize(), id = escolha?.id, cor = dados.estruturas[id ?? dados.cenas.find((c) => c.id === cenaNova).orgao].cor;
  const antes = modo === 'celulas' ? etapa : null;
  return atravessar({
    alvo: ponto.clone(), posicao: ponto.clone().addScaledVector(dir, atual.raio * 0.07), cor,
    abrir: async () => { await abrirModo('celulas', { etapaNova: dados.cenas.findIndex((c) => c.id === cenaNova) }); deOnde = antes; desenharCaminho(); },
    chegada: (p1, a1) => ({ alvo: a1.clone(), posicao: p1.clone().sub(a1).multiplyScalar(5).add(a1) }),
  });
}
/** Sobe um degrau: da célula para o órgão, ou para a cena de onde se mergulhou. */
function emergir() {
  const { orgao, id: daqui } = dados.cenas[etapa], cenaDeCima = deOnde, { corpo: nome, lado } = dados.lugares[orgao];
  fechar(false);
  return atravessar({
    alvo: giro.target.clone(), posicao: camera.position.clone().sub(giro.target).multiplyScalar(5).add(giro.target), cor: dados.estruturas[orgao].cor, subindo: true,
    abrir: () => (cenaDeCima === null ? abrirModo(nome) : abrirModo('celulas', { etapaNova: cenaDeCima })),
    chegada: (p1, a1) => { const p = pontoDe(cenaDeCima === null ? pecasDoLugar(orgao, lado) : atual.pecas.filter((m) => dados.estruturas[m.userData.id].mergulho === daqui)); return { alvo: p, posicao: p1.clone().sub(a1).normalize().multiplyScalar(0.09).add(p) }; },
  });
}
const pecasDoLugar = (id, lado) => { const t = atual.pecas.filter((m) => m.userData.id === id); return lado ? t.filter((m) => m.userData.lado === lado) : t; };
/** Marcas dos órgãos que têm uma cena microscópica: o botão fica ao lado, ligado ao órgão por uma linha. Afastamento em pixels. */
const AO_LADO = { testiculo: [92, 34], epididimo: [-92, 6], ovario: [-22, 104], ampola_tuba: [22, 104], corpo_utero: [0, -148] };
let marcas = [];
function desenharMarcas() {
  marcas = [];
  if (modo === 'feminino' || modo === 'masculino') marcas = Object.entries(dados.lugares).filter(([, l]) => l.corpo === modo).map(([id, l]) => {
    const b = document.createElement('button'), linha = document.createElement('i'), nome = document.createElement('span'), c = dados.cenas.find((x) => x.id === l.cena), pecas = pecasDoLugar(id, l.lado);
    nome.textContent = c.nome.replace(/ \(.*\)$/, ''); b.innerHTML = ICONES[l.cena]; b.append(nome); b.dataset.mergulho = l.cena; b.ariaLabel = `Mergulhar: ${l.nome}, ${nome.textContent}`;
    const ponto = atual.marcas?.[id] ?? pontoDe(pecas).clone(); (atual.marcas ??= {})[id] = ponto;
    b.onclick = () => mergulhar(l.cena, ponto);
    b.classList.toggle('ao-lado', AO_LADO[id][1] < 0);
    return { b, linha, ponto, pecas, ao: AO_LADO[id] };
  });
  $('#marcas').replaceChildren(...marcas.flatMap((m) => [m.linha, m.b]));
  redesenhar();
}
function moverMarcas() {
  const some = !atual || Boolean(escolha) || mergulhando, w = tela.clientWidth, h = tela.clientHeight;
  $('#marcas').hidden = some || !marcas.length;
  if (some) return;
  for (const { b, linha, ponto, pecas, ao } of marcas) {
    proj.copy(ponto).project(camera);
    b.hidden = linha.hidden = proj.z > 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05 || !pecas.some(visivel);
    const x = (proj.x + 1) / 2 * w, y = (1 - proj.y) / 2 * h, escala = Math.min(1.9, Math.max(0.62, h / 560)); // acompanha o tamanho do corpo na tela
    const bx = Math.min(w - 76, Math.max(62, x + ao[0] * Math.max(1, escala))), by = Math.min(h - 50, Math.max(26, y + ao[1] * escala));
    b.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;
    linha.style.cssText = `width:${Math.max(0, Math.hypot(bx - x, by - y) - 22).toFixed(1)}px;transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Math.atan2(by - y, bx - x).toFixed(4)}rad)`;
  }
}
for (const b of document.querySelectorAll('[data-aba]')) b.onclick = () => abrirAba(b.dataset.aba);
$('#ir-inicio').onclick = () => { if (!mergulhando) abrirModo('inicio'); };

// ---------- gravidade, na tela inicial ----------
let pedeSensor = false;
const mostrarSensor = () => { $('#ligar-gravidade').hidden = !(pedeSensor && modo === 'inicio'); };
const prumo = criarPrumo((sim) => { pedeSensor = sim; mostrarSensor(); });
$('#ligar-gravidade').onclick = async () => {
  const veio = await prumo.pedir().catch(() => 'negado');
  if (veio === 'ligado') { pedeSensor = false; mostrarSensor(); return; }
  $('#aviso').textContent = veio === 'bloqueado' ? 'Este aplicativo não libera o sensor de movimento. Abra o link no navegador do celular.' : 'O sensor de movimento não foi permitido.';
  $('#aviso').classList.add('recado');
  setTimeout(() => { $('#aviso').classList.remove('recado'); if (modo === 'inicio') $('#aviso').textContent = ''; }, 6000);
};

// ---------- nave ----------
const bateu = new THREE.Raycaster();
/** Primeiro obstáculo sólido. Membrana não segura a nave: dá para entrar na célula. */
function obstaculo(pos, dir, tudo = false) {
  bateu.set(pos, dir);
  for (const h of bateu.intersectObjects(atual.pecas.filter((m) => m.visible && (tudo || !m.material.userData.membrana)), false)) {
    if (h.object.userData.furo?.(h) || !h.face) continue;
    const normal = h.face.normal.clone();
    if (h.instanceId !== undefined) { const mt = new THREE.Matrix4(); h.object.getMatrixAt(h.instanceId, mt); normal.transformDirection(mt); }
    normal.transformDirection(h.object.matrixWorld);
    if (normal.dot(dir) > 0) normal.negate();
    return { d: h.distance, normal };
  }
  return null;
}
/** Nas cenas sem zoom contínuo, o ritmo vem do tamanho da cena. */
function radarSimples(pos, frente) {
  const d = Math.max(atual.raio * 0.4, pos.length() - atual.raio * 0.6);
  return { alvo: pos.clone().addScaledVector(frente, d), d };
}
const nave = criarNave({ camera, tela, cena, raio: obstaculo, avisar: redesenhar, sair: () => pousar(), radar: (p, f) => (atual.zoom?.radar ?? radarSimples)(p, f) });
/** Troca as peças pequenas repetidas pela forma mais redonda enquanto a nave está ligada. */
function dePerto(sim) {
  for (const m of atual.pecas) { const g = sim ? m.geometry.userData.deperto : m.geometry.userData.delonge; if (g) { if (sim) g.userData.delonge = m.geometry; m.geometry = g; } }
}
function decolar() {
  if (voo) { passoDoVoo(1); voo = null; }
  fechar(false); frear(); giro.enabled = false;
  document.body.classList.add('nave'); dePerto(true);
  $('#faixa').hidden = $('footer').hidden = $('#entrar-nave').hidden = $('#mostrar-tudo').hidden = true;
  nave.ligar({ limite: distancia() * 1.1, tamanho: atual.zoom ? 0 : atual.raio * 0.8, minimo: atual.zoom?.minimo ?? (atual.zoom ? 0.03 : atual.raio * 0.045), escala: camera.position.distanceTo(giro.target) });
  ajustar();
}
/** Sair da nave leva a câmera de volta ao todo, endireitando a imagem no caminho. */
function pousar(voltar = true) {
  if (!nave.ligada) return;
  const frente = camera.getWorldDirection(new THREE.Vector3());
  giro.target.copy(camera.position).addScaledVector(frente, Math.max(giro.minDistance * 1.5, Math.min(giro.maxDistance, nave.escala)));
  camera.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
  nave.desligar(); dePerto(false); fechar(false); document.body.classList.remove('nave');
  vestirTela(modo, etapa); pintar(); ajustar();
  if (voltar) irPara(null); else camera.up.set(0, 1, 0);
}
$('#entrar-nave').onclick = decolar;
addEventListener('resize', () => { if (modo === 'celulas') desenharEtapas(); });

// ---------- busca e sobre ----------
const simples = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const raizDe = (n) => { while (dados.niveis[n]) n = dados.niveis[n].pai; return dados.cenas.findIndex((c) => c.id === n); };
const LISTA = [
  ...['feminino', 'masculino'].map((m) => [m, m === 'feminino' ? 'Feminino' : 'Masculino', Object.keys(dados.estruturas).filter((id) => dados.modelos[m].includes(id)).map((id) => ({ id, modo: m }))]),
  ...((itens) => [['masculino', 'Masculino, no microscópio'], ['feminino', 'Feminino, no microscópio']].map(([aba, nome]) => [aba, nome, itens.filter((x) => abaDe('celulas', x.etapa) === aba)]))([...new Map([
    ...dados.cenas.flatMap((c, i) => c.partes.map((id) => [id, { id, modo: 'celulas', etapa: i, nivel: null }])),
    ...Object.entries(dados.niveis).flatMap(([n, c]) => c.partes.map((id) => [id, { id, modo: 'celulas', etapa: raizDe(n), nivel: n }])),
  ].reverse()).values()].reverse()),
];
/** Lugar do zoom em que a parte aparece na etapa aberta. Vale o lugar atual, se ela já está nele. */
function lugarDe(id) {
  if (nivel && dados.niveis[nivel].partes.includes(id)) return nivel;
  if (dados.cenas[etapa].partes.includes(id)) return null;
  return Object.keys(dados.niveis).find((n) => raizDe(n) === etapa && dados.niveis[n].partes.includes(id)) ?? null;
}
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
        const tem = (p) => p.userData.id === x.id || p.userData.grupo === x.id;
        const abrir = () => { const m = atual?.pecas.find(tem); if (m && modo === x.modo) escolher(m.userData.grupo === x.id ? x.id : m.userData.chave); };
        fechar(false);
        if (modo !== x.modo || !atual || (x.modo === 'celulas' && !atual.pecas.some(tem))) await abrirModo(x.modo, { etapaNova: x.etapa });
        const lugar = atual?.zoom && lugarDe(x.id);
        if (atual?.zoom && nivel !== lugar) irPara(lugar, abrir); else abrir();
      };
      return b;
    })];
  });
  $('#achados').replaceChildren(...(blocos.length ? blocos : [Object.assign(document.createElement('p'), { textContent: 'Nenhuma estrutura com esse nome neste protótipo.' })]));
}
$('#termo').oninput = buscar;
for (const b of document.querySelectorAll('.abre-busca')) b.onclick = () => { $('#termo').value = ''; buscar(); $('#busca').showModal(); };
$('#fontes').replaceChildren(...Object.values(dados.fontes).sort((a, b) => a.titulo.localeCompare(b.titulo)).map((f) => { const li = document.createElement('li'); li.append(ligacao(f)); return li; }));
$('#abrir-sobre').onclick = () => $('#sobre').showModal();
$('#abrir-ajuda').onclick = () => $('#ajuda').showModal();
for (const d of document.querySelectorAll('dialog')) d.onclick = (e) => { if (e.target === d) d.close(); };

// ---------- zoom contínuo ----------
// Nas células, a pinça aproxima do ponto entre os dedos e o leva para o centro; ao afastar, o modelo volta ao meio da tela.
const dedos = new Map();
let foco = null, ancora = null, distAntes = 0, solto = 0;
tela.addEventListener('pointerdown', (e) => { dedos.set(e.pointerId, e); if (dedos.size === 2) ancora = null; });
tela.addEventListener('pointermove', (e) => {
  if (!dedos.has(e.pointerId)) return;
  dedos.set(e.pointerId, e);
  if (dedos.size === 2) { const [a, b] = [...dedos.values()]; foco = { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; }
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (dedos.delete(e.pointerId) && dedos.size < 2) foco = ancora = null; });
tela.addEventListener('wheel', (e) => { voo = null; foco = { x: e.clientX, y: e.clientY }; clearTimeout(solto); solto = setTimeout(() => { foco = ancora = null; }, 260); }, { passive: true });
function miraDoZoom(x, y) {
  if (!atual.zoom?.mira) return null;
  const r = tela.getBoundingClientRect();
  raio.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
  const point = atual.zoom.mira(raio.ray.origin, raio.ray.direction);
  return point && { point };
}
/** O ponto do modelo sob o gesto, com folga, porque o dedo não é preciso. A câmera passa a olhar nessa profundidade. */
function ancorar({ x, y }) {
  let h = miraDoZoom(x, y);
  if (!h) for (const r of [0, 10, 22, 36]) { for (let i = 0; i < (r ? 8 : 1) && !h; i++) h = tocado(x + Math.cos(i * Math.PI / 4) * r, y + Math.sin(i * Math.PI / 4) * r); if (h) break; }
  if (!h) return null;
  const olhar = giro.target.clone().sub(camera.position).normalize(), fundo = h.point.clone().sub(camera.position).dot(olhar);
  giro.target.copy(camera.position).addScaledVector(olhar, fundo);
  distAntes = fundo;
  return h.point.clone();
}
function acompanharZoom() {
  const d = camera.position.distanceTo(giro.target), antes = distAntes;
  distAntes = d;
  if (voo || nave.ligada || modo !== 'celulas' || !atual || !foco || !antes || Math.abs(d / antes - 1) < 1e-4) return;
  const mover = (v) => { giro.target.add(v); camera.position.add(v); redesenhar(); };
  if (d < antes) {
    ancora ??= { p: ancorar(foco) };
    if (ancora.p) mover(ancora.p.clone().sub(giro.target).multiplyScalar(1 - (d / antes) ** 1.7));
  } else {
    ancora = null;
    const cheio = distancia() * 0.85;
    mover(giro.target.clone().multiplyScalar(-(1 - Math.max(0, cheio - d) / Math.max(1e-6, cheio - Math.min(antes, cheio * 0.9999)))));
  }
}

// ---------- laço ----------
const proj = new THREE.Vector3();
function etiqueta() {
  const el = $('#etiqueta');
  el.hidden = !escolha;
  if (!escolha) return;
  proj.copy(escolha.ponto).project(camera);
  if (nave.ligada && (proj.z > 1 || Math.abs(proj.x) > 1.1 || Math.abs(proj.y) > 1.1)) { el.hidden = true; return; } // ficou para trás no voo
  const x = (proj.x + 1) / 2 * tela.clientWidth, y = (1 - proj.y) / 2 * tela.clientHeight;
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  const s = el.lastElementChild, meia = s.offsetWidth / 2 + 8; // o nome não sai da tela
  s.style.left = `${Math.max(meia - x, Math.min(0, tela.clientWidth - meia - x)).toFixed(1)}px`;
  s.style.bottom = y < s.offsetHeight + 24 ? 'auto' : ''; s.style.top = y < s.offsetHeight + 24 ? '16px' : '';
}
let tombo = 0, depois = null, nearAntes = 0, tAntes = 0;
render.setAnimationLoop((t) => {
  const dt = Math.min(0.05, (t - tAntes) / 1000); tAntes = t;
  if (voo) {
    const k = voo.ms ? Math.min(1, (performance.now() - voo.t0) / voo.ms) : 1, s = voo.ritmo(k);
    passoDoVoo(s);
    if (k === 1) { const { fim, p1, a1 } = voo; camera.position.copy(p1); giro.target.copy(a1); voo = null; depois = fim; }
    redesenhar();
  }
  if (!voo && !nave.ligada && camera.up.y < 1) { camera.up.lerp(new THREE.Vector3(0, 1, 0), 0.2).normalize(); if (camera.up.y > 0.99999) camera.up.set(0, 1, 0); redesenhar(); } // um toque interrompeu a volta da nave
  if (nave.ligada) giro.target.copy(nave.passo(dt).alvo); else { giro.update(dt); acompanharZoom(); }
  if (modo === 'inicio' && atual?.olho) { const a = prumo.angulo(dt); if (a) { camera.rotateZ(a); if (Math.abs(a - tombo) > 1e-4) redesenhar(); } tombo = a; } // a cena toda fica no prumo: ele nada para o alto de verdade
  const campo = nave.ligada ? CAMPO_NAVE : atual?.campo ?? CAMPO;
  if (camera.fov !== campo) { camera.fov = calmo.matches || Math.abs(camera.fov - campo) < 0.1 ? campo : camera.fov + (campo - camera.fov) * (1 - Math.exp(-dt * 5)); camera.updateProjectionMatrix(); redesenhar(); }
  camera.near = nave.ligada ? Math.max(0.0006, Math.min(nave.escala, camera.position.distanceTo(giro.target)) * 0.08) : atual?.zoom ? Math.max(0.0006, camera.position.distanceTo(giro.target) * 0.08) : 0.05;
  if (camera.near !== nearAntes) { nearAntes = camera.near; camera.updateProjectionMatrix(); }
  if (atual?.animar && !calmo.matches && atual.animar(t / 1000) !== false) redesenhar();
  if (atual?.zoom) {
    const { mudou, trocou } = atual.zoom.atualizar(camera, giro.target, calmo.matches ? 1 : 0.16);
    if (trocou) pintar(); else if (mudou) redesenhar();
    if (atual.zoom.zona !== nivel && !voo && modo === 'celulas') { nivel = atual.zoom.zona; desenharTitulo(); }
  }
  $('#titulo-cena').classList.toggle('perto', modo === 'celulas' && Boolean(atual) && camera.position.distanceTo(giro.target) < distancia() * 0.75);
  if (depois && !voo) { const f = depois; depois = null; f(); }
  if (!pedido) return;
  pedido = false;
  render.render(cena, camera);
  etiqueta(); moverMarcas();
});
tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('#aviso').textContent = 'O 3D parou. Feche e abra o atlas de novo.'; });

ajustar();
await abrirModo('inicio');
// para os testes automáticos
window.atlas = { dados, render, escolher, abrirModo, camera, giro, get atual() { return atual; }, get escolha() { return escolha; }, get modo() { return modo; }, get nivel() { return nivel; }, get voando() { return Boolean(voo) || mergulhando; }, tocado, nave };
