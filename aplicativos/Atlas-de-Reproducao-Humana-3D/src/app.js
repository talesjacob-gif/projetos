import * as THREE from 'three';
import { OrbitControls } from '../bibliotecas/three/controls/OrbitControls.js';
import { GLTFLoader } from '../bibliotecas/three/loaders/GLTFLoader.js';
import { RoomEnvironment } from '../bibliotecas/three/environments/RoomEnvironment.js';
import { tecido, membrana, olho } from './materiais.js';
import { CORTES, criarCorte, apontar, arrumar, noPlano } from './corte.js';
import { APAGADA } from './face.js';
import { criarCena } from './celulas.js';
import { criarEspermatozoide } from './espermatozoide.js';
import { criarOvocito } from './ovocito.js';
import { criarTubulo } from './tubulo.js';
import { criarTesticulo } from './testiculo.js';
import { criarOvario, criarFoliculo } from './ovario.js';
import { criarTuba, criarParedeDaTuba, criarCelulasDaTuba } from './tuba.js';
import { criarUtero, criarEndometrio, criarCelulasDoEndometrio } from './utero.js';
import { criarFormacao } from './formacao.js';
import { criarFilme } from './filme.js';
import { criarNave } from './nave.js';
import { tocarVu } from './som.js';
import { ICONES } from './icones.js';

const $ = (s) => document.querySelector(s);
// Falha na abertura: diz o que houve e o que fazer, em vez de ficar em “Abrindo…”.
function parar(texto, erro) {
  $('#aviso').textContent = texto;
  $('#aviso').classList.add('recado');
  document.body.classList.add('parado'); // sem botões que não respondem
  throw erro;
}
let dados;
try {
  const r = await fetch('dados/fichas.json');
  if (!r.ok) throw new Error(`fichas: ${r.status}`);
  dados = await r.json();
} catch (erro) { parar('As fichas não carregaram. Confira a conexão e abra o atlas de novo.', erro); }
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const CAMADAS = [['pele', 'Pele'], ['musculos', 'Músculos'], ['ossos', 'Ossos'], ['orgaos', 'Órgãos reprodutores'], ['vizinhos', 'Vias urinárias e reto'], ['vasos', 'Vasos e ligamentos']];
const FRENTE = [0, 0.12]; // ponto de vista ao abrir

// ---------- palco ----------
const tela = $('#palco');
let render;
try { render = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' }); } // sem fundo próprio: aparece o da página
catch (erro) { parar('Este aparelho ou navegador não abriu o 3D. Atualize o sistema ou tente no Safari ou no Chrome.', erro); }
render.setPixelRatio(Math.min(devicePixelRatio, 2));
render.localClippingEnabled = true;
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 1.05;
const cena = new THREE.Scene();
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
let semana = 4, dia = -1, tocando = false; // linhas do tempo
const eTempo = (c) => Boolean(c.semanas || c.dias);
/** Formação e filme usam a mesma barra. `ritmo` é quanto do tempo passa por segundo. */
const FILME = dados.cenas.findIndex((c) => c.dias);
/** Etapas do embrião na barra do filme: o dia em que cada uma começa e o dia mostrado quando ela é aberta. */
const FASES = { ovocito: [-1, -1], fecundacao: [-0.15, 0.12], zigoto: [0.45, 0.9], c2: [1.4, 1.75], c4: [2, 2.4], c8: [3, 3.4], morula: [4, 4.5], blastocisto: [5, 5.45], implantacao: [6.12, 7] };
const linhaDoTempo = () => (!dados.cenas[etapa].semanas
  ? { de: -1, ate: 7, valor: dia, marcas: ['Dia', '0', '1', '2', '3', '4', '5', '6', '7'], paradas: dados.cenas[FILME].dias.map(([d]) => d).concat(7), ritmo: dia < 0.5 ? 0.17 : 0.4, tocar: 'Ver o filme, da ovulação à implantação', nome: 'Dia desde a fecundação' }
  : { de: 4, ate: 12, valor: semana, marcas: ['Onde', '', '6', '', '8', '', '10', '', '12'], paradas: [4, 4.8, 5.35, 6, 7, 8, 9, 10, 12], ritmo: semana < 6 ? 0.36 : 0.8, tocar: 'Ver onde ficam e como se formam, até a semana 12', nome: 'Semana' });
let linha = false; // a cena aberta faz parte da linha do tempo dos primeiros dias. O ovócito também é a última camada do ovário, e lá não tem barra
const noInteiro = () => Boolean(dados.cenas[etapa].semanas) && semana < 5.95; // ainda na aproximação, do embrião inteiro aos órgãos
const modelos = {};           // modo -> { grupo, pecas, camadas, ocultas, animar }
let modo = null, atual = null, etapa = 0, nivel = null, escolha = null, isolado = false, cameraAntes = null, pedidoModelo = 0;

// `grupo` junta as peças de dentro sob a parte que se vê de longe; `fora` é a peça que ainda não apareceu no zoom
const eDa = (m, chave) => m.userData.chave === chave || m.userData.grupo === chave;
const visivel = (m) => !m.userData.fora && !atual.ocultas.has(m.userData.chave) && !atual.ocultas.has(m.userData.grupo) && (!atual.camadas || atual.camadas.has(dados.estruturas[m.userData.id].camada));

function pintar() {
  if (!atual) return;
  for (const m of atual.pecas) {
    const sel = escolha && eDa(m, escolha.chave), some = isolado && escolha && !sel, alfa = m.userData.alfa ?? 1;
    m.visible = !m.userData.fora && (visivel(m) || Boolean(sel));
    m.userData.apagada = Boolean(some); // a face cortada também desbota
    if (m.userData.vidro) m.material = sel && isolado ? m.userData.cheio : m.userData.vidro;
    const mat = m.material;
    if (mat.userData.membrana) {
      mat.uniforms.realce.value = sel ? 1 : 0;
      mat.uniforms.opacidade.value = (some ? 0.15 : 1) * alfa;
    } else {
      mat.emissive.set(sel ? '#2f8fff' : '#000');
      mat.emissiveIntensity = sel ? 0.42 : 0;
      const vaza = some || alfa < 0.99;
      if (mat.transparent !== vaza) { mat.transparent = vaza; mat.needsUpdate = true; }
      mat.opacity = (some ? APAGADA : 1) * alfa;
      mat.depthWrite = !vaza || (!some && alfa > 0.5);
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
    if (m.matrixWorld.determinant() < 0 && m.geometry.index) { // peça espelhada: desvira os triângulos, senão o avesso passa por frente
      const t = m.geometry.index.array; for (let i = 0; i < t.length; i += 3) [t[i + 1], t[i + 2]] = [t[i + 2], t[i + 1]];
    }
    const osso = e.camada === 'ossos', pele = e.camada === 'pele';
    const n = new THREE.Mesh(m.geometry, tecido(e.cor, { escala: osso ? 60 : 130, relevo: osso ? 0.02 : pele ? 0.012 : 0.028, osso, fatia: pele ? { pele_penis: '#d39a78', escroto: '#bd7f62' }[id] ?? '#dba27c' : true }));
    n.userData = { id, lado, chave: m.name };
    grupo.add(n);
  }
  // centraliza nos órgãos e põe tudo numa escala confortável para a câmera
  const caixa = new THREE.Box3();
  for (const m of grupo.children) if (dados.estruturas[m.userData.id].camada === 'orgaos') caixa.expandByObject(m);
  const meio = caixa.getCenter(new THREE.Vector3()), k = 2.6 / caixa.getSize(new THREE.Vector3()).length();
  grupo.scale.setScalar(k);
  grupo.position.copy(meio).multiplyScalar(-k);
  grupo.updateMatrixWorld(true);
  const r = registrar(grupo, { camadas: new Set(nome === 'feminino' ? ['orgaos', 'vizinhos', 'vasos'] : ['orgaos', 'vizinhos']), raio: 1.3, corte: null });
  for (const m of r.pecas) if (dados.estruturas[m.userData.id].camada === 'pele') { // corpo inteiro: contorno transparente. No corte ou isolada: tecido de verdade
    m.userData.cheio = m.material; m.userData.vidro = membrana(dados.estruturas[m.userData.id].cor, { centro: 0.05, borda: 0.7, curva: 2 }); m.renderOrder = 2;
  }
  const fatia = criarCorte(r.pecas, nome, (m) => dados.estruturas[m.userData.id].camada, (id) => dados.estruturas[id].cor);
  r.grupo.updateMatrixWorld(true); r.grupo.attach(fatia.face);
  return Object.assign(r, { fatia });
}

/** Embrião inteiro da 6ª semana, com os órgãos da frente e a coluna. Serve aos dois sexos. */
let embriao = null;
async function abrirEmbriao() {
  const { scene } = await new GLTFLoader().parseAsync(await baixar('embriao'), ''), malhas = [];
  scene.traverse((m) => m.isMesh && malhas.push(m));
  return malhas;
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
/** Altura dos botões do corte sobre o palco. No celular deitado eles ficam na coluna do lado. */
const noAlto = () => (matchMedia('(orientation: landscape) and (max-height: 500px)').matches ? 0 : 50);
function areaLivre() {
  const w = tela.clientWidth, h = tela.clientHeight, r = tela.getBoundingClientRect(), f = $('#ficha');
  if (nave.ligada) return { l: w, a: h, dx: 0, dy: 0 };
  if (modo === 'inicio') { // entre o nome e as portas; em tela larga, à direita delas
    const i = $('#inicio').getBoundingClientRect();
    if (i.width < w * 0.75) return { l: w - i.width, a: h, dx: -i.width / 2, dy: 0 };
    const alto = $('h1').getBoundingClientRect().bottom - r.top, baixo = r.bottom - $('.portas').getBoundingClientRect().top;
    return { l: w, a: Math.max(80, h - alto - baixo), dx: 0, dy: (baixo - alto) / 2 };
  }
  if (f.hidden && modo !== 'celulas') { const alto = noAlto(), baixo = atual?.corte ? 50 : 0; return { l: w, a: h - alto - baixo, dx: 0, dy: (baixo - alto) / 2 }; } // botões do corte, no alto, e a barra, embaixo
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
  if (atual.corte) {
    const { meio, meia } = atual.fatia, { l, a } = areaLivre(), h = tela.clientHeight, d = Math.max(meia.a * 2 / (a - 16), meia.l * 2 / (l - 2 * (l > 600 ? 150 : 72))) * h / 2 / Math.tan(THREE.MathUtils.degToRad(CAMPO / 2));
    return voar(meio.clone(), new THREE.Vector3(...CORTES[atual.corte].dir).normalize().multiplyScalar(d).add(meio), ms);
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
  raio.near = atual.corte ? atual.fatia.entrada(raio.ray) : 0;
  const n = new THREE.Vector3();
  let ultima = null;
  for (const h of raio.intersectObjects(atual.pecas.filter((m) => m.visible && !(isolado && escolha && !eDa(m, escolha.chave))), false)) {
    if (h.object.userData.furo?.(h)) continue; // ali a parede está aberta
    if (!h.object.material.userData.membrana || h.object.userData.toca) { if (atual.corte) h.point.copy(noPlano(h, raio)); return h; }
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
  if (atual.semana) { tocando = false; escreverSemana(); }
  const { antes } = modo === 'celulas' ? dados.cenas[etapa] : {};
  if (atual.semana && (atual.pecas.every((m) => !eDa(m, chave) || m.userData.fora) || (antes && semana < 5.3 && !(chave in atual.quando && atual.quando[chave] < 6)))) porSemana(atual.quando[chave] ?? 6); // vai à semana em que ela existe
  const pecas = atual.pecas.filter((m) => eDa(m, chave) && !(atual.semana && m.userData.fora)), m = pecas[0], id = dados.estruturas[chave] ? chave : m.userData.id, e = dados.estruturas[id];
  if (atual.corte && !ponto) { ponto = nomes.find((x) => x.chave === chave)?.ponto; if (!ponto && pecas.every((x) => foraDoCorte(x))) cortar(null, true); } // o corte tirou esta peça: volta ao corpo inteiro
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
    if (e.origem && modo !== 'celulas' && c.titulo === 'Origem no embrião') p.append(Object.assign(document.createElement('button'), { className: 'ir', textContent: 'Ver a formação', onclick: verOrigem }));
    if (!c.fontes.length) return [h, p];
    const f = document.createElement('p');
    f.className = 'fonte';
    f.append(c.fontes.length > 1 ? 'Fontes: ' : 'Fonte: ', ...c.fontes.flatMap((id, i) => [i ? '; ' : '', ligacao(dados.fontes[id])]));
    return [h, p, f];
  }));
  $('#isolar').setAttribute('aria-pressed', isolado);
  const adulto = noAdulto(e);
  const desce = e.mergulho && !(modo === 'celulas' && dados.cenas[etapa].id === e.mergulho) ? e.mergulho : null; // a cena aberta não oferece ela mesma
  $('#entrar').textContent = adulto ? 'No adulto' : desce ? (desce === 'espermatozoide' ? 'Estudar isolado' : 'Mergulhar') : 'Ver por dentro';
  $('#entrar').hidden = !desce && !adulto && (!atual.zoom || !e.dentro || e.dentro === nivel);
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
        if (q < d && !(atual.corte && atual.fatia.fora(v))) { d = q; melhor.copy(v); }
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
  const e = dados.estruturas[escolha.id], { mergulho, dentro } = e, adulto = noAdulto(e), ponto = escolha.ponto.clone();
  fechar(false);
  if (adulto) emergir(adulto); else if (mergulho) mergulhar(mergulho, ponto); else irPara(dentro);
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
const RAIOS = { ovario: 1.2, foliculo: 1.36, tuba: 1.3, tuba_parede: 1.32, tuba_celulas: 1.3, utero: 1.3, endometrio: 1.32, endometrio_celulas: 1.3, testiculo: 1.4, tubulo: 1.42, implantacao: 1.75, espermatozoide: 1.75, ovocito: 1.8, fecundacao: 1.75 };
let deOnde = null; // a cena de onde se mergulhou, quando não foi do corpo
const lugarDaCena = (e) => { const c = dados.cenas[e]; return eTempo(c) ? { corpo: c.corpo, nome: `Corpo ${c.corpo}`, lado: null } : dados.lugares[c.orgao]; };
const cenaDaFormacao = (corpo) => dados.cenas.findIndex((c) => c.semanas && c.corpo === corpo);
const noAdulto = (e) => (modo === 'celulas' && dados.cenas[etapa].semanas && e.adulto?.[dados.cenas[etapa].corpo]) || null;
const abaDe = (m, e) => (m === 'celulas' ? lugarDaCena(e).corpo : m); // toda cena microscópica pertence a um dos corpos
/** Etapas da mesma fileira. A cena que se abre de dentro de outra, como o espermatozoide, não tem botão próprio. */
const ORGAOS = new Set(['testiculo', 'ovario', 'tuba', 'utero']); // a camada do órgão: fica fora da fileira de etapas
const irmas = (e) => (dados.cenas[e].semanas || dados.cenas[e].pai || ORGAOS.has(dados.cenas[e].id) ? [] : dados.cenas.map((x, i) => [x, i]).filter(([x, i]) => !eTempo(x) && !x.pai && !ORGAOS.has(x.id) && abaDe('celulas', i) === abaDe('celulas', e)));
const paiDe = (e) => { const pai = dados.cenas[e].pai ?? dados.cenas[e].acima; return pai ? dados.cenas.findIndex((c) => c.id === pai) : null; };
/** Troca o que está à volta do palco: tela inicial, corpo ou células. */
function vestirTela(novo, etapaNova) {
  const celula = novo === 'celulas', casa = novo === 'inicio', aba = abaDe(novo, etapaNova);
  $('#inicio').hidden = !casa; $('#faixa').hidden = $('footer').hidden = casa;
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.aba === aba);
  $('#camadas').hidden = celula; $('#etapas').hidden = !linha; $('#partes').hidden = $('#titulo-cena').hidden = $('#entrar-nave').hidden = !celula;
  const tempo = celula && eTempo(dados.cenas[etapaNova]);
  const fase = linha && FASES[dados.cenas[etapaNova].id];
  if (tempo) $('#entrar-nave').hidden = true;
  if (fase) dia = fase[1];
  $('#semanas').hidden = !tempo && !linha; $('#mapa').toggleAttribute('hidden', !(tempo && dados.cenas[etapaNova].dias)); document.body.classList.toggle('formacao', Boolean(tempo && dados.cenas[etapaNova].semanas)); document.body.classList.toggle('filme', Boolean(tempo && dados.cenas[etapaNova].dias)); $('#ver-dias').hidden = novo !== 'feminino' || Boolean(corte); tocando = false;
  $('#mostrar-tudo').hidden = true;
  if (casa) corte = null;
  $('#cortes').hidden = casa || (celula && !dados.cenas[etapaNova].semanas); marcarCampo(celula); if (casa || celula) { $('#fundo').hidden = $('#nomes').hidden = true; document.body.classList.remove('corte'); }
  giro.enabled = !casa;
  if (casa || celula) { marcas = []; $('#marcas').replaceChildren(); }
}
/** `naLinha`: o ovócito aberto pela linha do tempo, e não pelo mergulho. */
async function abrirModo(novo, { etapaNova = etapa, nivelNovo = null, naLinha = false } = {}) {
  const alvo = dados.cenas[etapaNova];
  linha = novo === 'celulas' && Boolean(alvo.dias || (alvo.id in FASES && (naLinha || alvo.id !== 'ovocito')));
  deOnde = novo === 'celulas' && !linha ? paiDe(etapaNova) : null;
  const senha = ++pedidoModelo;
  if (nave.ligada) pousar(false);
  fechar(false); frear();
  const antes = modo, celula = novo === 'celulas';
  vestirTela(novo, etapaNova);
  try {
    if (novo === 'inicio') {
      modo = novo; nivel = null; reserva = 0;
      mostrar(modelos.inicio ??= { pecas: [], ocultas: new Set(), raio: 1.75, grupo: new THREE.Group() }); // a imagem da abertura é da página
      ajustar(); deFrente(0);
    } else if (celula) {
      if (dados.cenas[etapaNova].semanas && !embriao) { $('#aviso').textContent = 'Abrindo o modelo…'; embriao = await abrirEmbriao(); if (senha !== pedidoModelo) return; }
      const jaAberta = modo === novo && etapa === etapaNova && atual;
      modo = novo; etapa = etapaNova; nivel = null;
      const c = dados.cenas[etapa], id = c.id;
      if (jaAberta && atual.zoom) { nivel = atual.zoom.zona; return irPara(nivelNovo); }
      let m = modelos[id];
      if (!m && c.semanas) { const r = criarFormacao(c.corpo, embriao); m = modelos[id] = registrar(r.grupo, { semana: r.semana, quando: r.quando, raio: 1.24 }); }
      if (!m && c.dias) { const r = criarFilme(); m = modelos[id] = registrar(r.grupo, { semana: r.tempo, quando: r.quando, animar: r.animar, raio: 2.75 }); }
      if (!m) { const r = { testiculo: criarTesticulo, ovario: criarOvario, foliculo: criarFoliculo, tuba: criarTuba, tuba_parede: criarParedeDaTuba, tuba_celulas: criarCelulasDaTuba, utero: criarUtero, endometrio: criarEndometrio, endometrio_celulas: criarCelulasDoEndometrio, tubulo: criarTubulo, espermatozoide: criarEspermatozoide, ovocito: criarOvocito }[id]?.() ?? criarCena(id); m = modelos[id] = registrar(r.grupo, { animar: r.animar, zoom: r.atualizar && r, raio: RAIOS[id] ?? 1.45 }); }
      desenharEtapas(); medirTitulo();
      ajustar(); mostrar(m);
      if (eTempo(c)) porSemana(linhaDoTempo().valor);
      deFrente(0);
      if (!mergulhando) desenharMarcas();
      if (nivelNovo) irPara(nivelNovo);
    } else {
      if (!modelos[novo]) { if (atual) cena.remove(atual.grupo); atual = null; redesenhar(); $('#aviso').textContent = 'Abrindo o modelo…'; modelos[novo] = await corpo(novo); }
      if (senha !== pedidoModelo) return;
      modo = novo; nivel = null;
      atual && cena.remove(atual.grupo); atual = null; vestirCorte(modelos[novo]);
      desenharCamadas(modelos[novo]); medirTitulo(); mostrar(modelos[novo]); ajustar();
      if ((antes !== 'feminino' && antes !== 'masculino') || corte) deFrente(0); // entre feminino e masculino o ponto de vista fica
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
  if (!nivel) { // na cena inteira, o caminho é a trilha das camadas: um toque volta a qualquer uma já atravessada
    const passo = (nome, ir) => { const b = document.createElement('button'); b.className = 'subir'; b.textContent = nome; b.ariaLabel = `Voltar para: ${nome}`; b.onclick = ir; return b; };
    const acima = [];
    for (let i = deOnde; i !== null && i !== undefined; i = paiDe(i)) acima.unshift(i);
    if (dados.cenas[etapa].semanas) return $('#caminho').replaceChildren(); // a formação volta pela barra do alto
    return $('#caminho').replaceChildren(passo('Corpo', () => voltarAte(null)), ...acima.map((i) => passo(dados.cenas[i].nome.replace(/ (seminífero|maduro|uterina|da tuba)$/, ''), () => voltarAte(i))));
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
  const caixa = $('#partes'), listas = [dados.cenas[etapa], ...(dados.cenas[etapa].antes ? [{ partes: dados.cenas[etapa].antes }] : []), ...Object.entries(dados.niveis).filter(([n]) => raizDe(n) === etapa).map(([, c]) => c)];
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
  $('#titulo-cena em').textContent = c.dica ?? ''; $('#titulo-cena em').style.minHeight = ''; desenharCaminho();
  delete $('#partes').dataset.lista; $('#partes').replaceChildren(...(c.dias ? [] : c.partes.map(botaoDaParte)));
  if (c.semanas) partesDaFormacao();
}
function desenharEtapas() {
  reservarPartes(); desenharTitulo();
  if (eTempo(dados.cenas[etapa])) { // o texto muda com a semana: o título já reserva a altura do maior
    const em = $('#titulo-cena em'); let maior = 0;
    for (const x of dados.cenas[etapa].dias?.map(([, y]) => y) ?? [...Object.values(dados.cenas[etapa].semanas), ...dados.cenas[etapa].onde.map(([, y]) => y)]) { em.textContent = x; maior = Math.max(maior, em.offsetHeight); }
    em.style.minHeight = `${maior}px`;
    if (dados.cenas[etapa].semanas) return prepararBarra();
  }
  const so = irmas(etapa);
  $('#etapas').classList.toggle('nomes', so.length < 4 || (innerWidth >= 900 && innerHeight > 560)); // no celular, oito etapas viram desenhos; o nome da aberta está no título
  $('#etapas').replaceChildren(...so.map(([x, i]) => {
    const b = document.createElement('button'), nome = document.createElement('span');
    nome.textContent = x.nome; b.innerHTML = ICONES[x.id]; b.append(nome); b.title = x.nome; b.dataset.etapa = i;
    b.onclick = () => abrirModo('celulas', { etapaNova: i, naLinha: true });
    if (i === etapa) b.setAttribute('aria-current', 'step');
    return b;
  }));
  if (linha) prepararBarra();
}
function prepararBarra() {
  const l = linhaDoTempo(), r = $('#semana'); r.min = l.de; r.max = l.ate; r.step = 0.02; r.ariaLabel = l.nome;
  $('#semanas p').replaceChildren(...l.marcas.map((x) => Object.assign(document.createElement('span'), { textContent: x })));
  escreverSemana();
}
/** Tocar de novo na aba aberta volta ao corpo inteiro. */
function abrirAba(aba) {
  if (mergulhando) return;
  if (atual && modo === aba) { fechar(false); return irPara(null); }
  if (modo === 'celulas' && abaDe(modo, etapa) === aba) return emergir();
  if (modo === 'celulas' && dados.cenas[etapa].semanas) { semana = 4; return abrirModo('celulas', { etapaNova: cenaDaFormacao(aba) }); } // o outro sexo começa do começo
  abrirModo(aba);
}

// ---------- linha do tempo da formação ----------
function escreverSemana() {
  const { semanas: s } = dados.cenas[etapa], { dias } = s ? {} : dados.cenas[FILME], filme = etapa === FILME;
  const l = linhaDoTempo();
  let quando, texto;
  if (dias) { quando = dia < -0.02 ? 'Antes da fecundação' : `Dia ${Math.max(0, Math.floor(dia + 0.011))}`; texto = dias.filter(([d]) => d <= dia + 0.011).at(-1)[1]; } else {
    if (noInteiro()) { quando = 'Onde fica'; texto = dados.cenas[etapa].onde.filter(([d]) => d <= semana + 0.011).at(-1)[1]; } else { quando = `Semana ${Math.round(semana)}`; texto = s[Object.keys(s).map(Number).reduce((a, b) => (Math.abs(b - semana) < Math.abs(a - semana) - 1e-6 ? b : a))]; }
    partesDaFormacao();
  }
  if (s || filme) $('#titulo-cena span').textContent = quando;
  if ((s || filme) && $('#titulo-cena em').textContent !== texto) $('#titulo-cena em').textContent = texto;
  $('#semana').value = l.valor; $('#semana').setAttribute('aria-valuetext', `${quando}. ${texto}`);
  $('#semana').style.setProperty('--ate', `${((l.valor - l.de) / (l.ate - l.de)) * 100}%`);
  $('#tocar').setAttribute('aria-pressed', tocando); $('#tocar').ariaLabel = tocando ? 'Pausar' : l.tocar;
  if (filme) {
    moverMapa(); partesDoMomento();
    const agora = Object.keys(FASES).filter((id) => FASES[id][0] <= dia + 0.011).at(-1); // o desenho da etapa acende conforme o filme anda
    for (const b of document.querySelectorAll('#etapas button')) if (dados.cenas[b.dataset.etapa].id === agora) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  }
}
function porSemana(v) {
  const { de, ate } = linhaDoTempo(), novo = Math.min(ate, Math.max(de, v));
  if (etapa === FILME) dia = novo; else semana = novo;
  atual.semana(novo); escreverSemana();
  if (escolha) { // a etiqueta acompanha a estrutura; se ela sumiu, a ficha fecha
    escolha.pecas = atual.pecas.filter((m) => eDa(m, escolha.chave) && !m.userData.fora);
    if (escolha.pecas.length) escolha.ponto = pontoDe(escolha.pecas).clone(); else fechar(false);
  }
  pintar();
}
/** Mexer na barra numa etapa parada abre o filme naquele dia. */
let abrindoFilme = null;
async function abrirFilme() {
  $('#aviso').textContent = 'Abrindo o filme…'; await new Promise((r) => setTimeout(r, 40)); // o aviso aparece antes da montagem
  const quando = dia; await abrirModo('celulas', { etapaNova: FILME }); porSemana(quando);
}
$('#semana').oninput = async (e) => {
  tocando = false; const v = Number(e.target.value);
  if (atual?.semana) return porSemana(v);
  dia = v; escreverSemana();
  abrindoFilme ??= abrirFilme().finally(() => { abrindoFilme = null; }); // enquanto abre, vale a última posição do dedo
};
$('#tocar').onclick = async () => {
  if (!atual?.semana) { // na etapa parada: abre o filme a partir dela
    if (abrindoFilme) return;
    if (dia >= 7) dia = -1;
    await (abrindoFilme = abrirFilme().finally(() => { abrindoFilme = null; }));
    if (!calmo.matches && etapa === FILME && modo === 'celulas') { tocando = true; escreverSemana(); }
    return;
  }
  const { valor, de, ate, paradas } = linhaDoTempo();
  if (calmo.matches) return porSemana(valor >= ate - 1e-6 ? de : paradas.find((x) => x > valor + 0.011)); // sem animação: uma etapa por toque
  if (!tocando && valor >= ate) porSemana(de);
  tocando = !tocando; escreverSemana();
};
/** Na formação, a lista mostra primeiro as camadas do embrião e, dali em diante, os órgãos em formação. */
function partesDaFormacao() {
  const c = dados.cenas[etapa], caixa = $('#partes'), lista = noInteiro() ? c.antes : c.partes;
  if (caixa.dataset.lista === lista.join()) return;
  caixa.dataset.lista = lista.join(); caixa.replaceChildren(...lista.map(botaoDaParte));
}
/** No filme, a lista mostra só o que está em cena, até quatro partes, sempre na mesma altura. */
function partesDoMomento() {
  if (!atual?.semana) return;
  const vivas = new Set(atual.pecas.filter((m) => !m.userData.fora).map((m) => m.userData.id)), lista = dados.cenas[etapa].partes.filter((id) => vivas.has(id)).slice(0, 4), caixa = $('#partes');
  if (caixa.dataset.lista === lista.join()) return;
  caixa.dataset.lista = lista.join(); caixa.replaceChildren(...lista.map(botaoDaParte));
  while (caixa.children.length > 3 && innerWidth < innerHeight && caixa.offsetHeight > 60) caixa.lastChild.remove(); // uma fileira só
}
// mapa pequeno: em que parte do corpo o filme está
const PERCURSO = [[-1, 0], [-0.62, 0], [-0.42, 0.14], [0, 0.3], [1.2, 0.38], [3, 0.6], [4.1, 0.76], [5.5, 0.93], [6.1, 1], [7, 1]];
function moverMapa() {
  const c = $('#mapa .caminho'), i = Math.min(PERCURSO.length - 2, PERCURSO.findLastIndex(([d]) => d <= dia)), [a, x] = PERCURSO[i], [b, y] = PERCURSO[i + 1];
  const p = c.getPointAtLength(c.getTotalLength() * (x + (y - x) * Math.min(1, (dia - a) / (b - a))));
  $('#mapa circle').setAttribute('cx', p.x); $('#mapa circle').setAttribute('cy', p.y);
}
const centroDoCorpo = () => new THREE.Vector3(0, 0, 0);
/** Do corpo à linha do tempo dos primeiros dias, que começa no ovário. */
$('#ver-dias').onclick = async () => {
  if (mergulhando) return;
  fechar(false); dia = -1; await mergulhar('filme', atual.marcas?.ovario ?? centroDoCorpo());
  if (!calmo.matches && etapa === FILME && atual?.semana && dia === -1) { tocando = true; escreverSemana(); }
};
async function verFormacao() {
  const cenaNova = dados.cenas[cenaDaFormacao(modo)].id;
  fechar(false); semana = 4; await mergulhar(cenaNova, centroDoCorpo());
  if (!calmo.matches && atual?.semana && dados.cenas[etapa].id === cenaNova && semana === 4) { tocando = true; escreverSemana(); }
}
/** Da ficha do órgão adulto à estrutura do embrião que o formou. */
async function verOrigem() {
  if (mergulhando) return;
  const { id, semana: s } = dados.estruturas[escolha.id].origem, ponto = escolha.ponto.clone(), cenaNova = dados.cenas[cenaDaFormacao(modo)].id;
  fechar(false); semana = s;
  await mergulhar(cenaNova, ponto);
  if (dados.cenas[etapa].id === cenaNova) escolher(id);
}

// ---------- corte do corpo ----------
let corte = null, nomes = [], esperaNomes = 0; // o corte vale para os dois corpos: trocar de aba compara
const foraDoCorte = (m) => { const c = new THREE.Box3().setFromObject(m), { eixo } = CORTES[atual.corte]; return c.min[eixo] > atual.fatia.alvo; };
/** Põe um modelo no corte aberto, sem animação, e deixa os botões de acordo. */
function vestirCorte(m, ja = true) {
  if (corte !== m.corte) {
    if (corte && !m.corte) { m.camadasAntes = m.camadas; m.camadas = new Set(CAMADAS.map(([id]) => id).filter((id) => id !== 'vasos')); }
    if (!corte && m.camadasAntes) { m.camadas = m.camadasAntes; m.camadasAntes = null; }
    m.corte = corte; m.fatia.ligar(corte, ja);
  }
  nomes = []; $('#nomes').hidden = true;
  document.body.classList.toggle('corte', Boolean(corte)); $('#fundo').hidden = !corte;
  marcarCampo(false);
  for (const b of document.querySelectorAll('[data-corte]')) b.setAttribute('aria-pressed', b.dataset.corte === corte);
  if (corte) { const { de, ate, alvo } = m.fatia; $('#fundo input').value = 1000 * (alvo - de) / (ate - de); }
}
function cortar(tipo, parado = false) {
  if (mergulhando || !atual?.fatia) return;
  if (!parado) fechar(false);
  if (tipo === corte) return parado ? null : deFrente();
  corte = tipo; ultimoCorte = tipo ?? ultimoCorte; vestirCorte(atual, calmo.matches || parado);
  desenharCamadas(); pintar(); ajustar(); desenharMarcas();
  if (!parado) deFrente(900);
}
for (const b of document.querySelectorAll('[data-corte]')) b.onclick = () => cortar(b.dataset.corte);
/** Barra do alto: o corpo inteiro, os cortes e a formação no embrião. */
function marcarCampo(formacao) {
  const campo = formacao ? 'formacao' : corte ? 'cortes' : 'inteiro';
  for (const b of document.querySelectorAll('[data-campo]')) b.setAttribute('aria-pressed', b.dataset.campo === campo);
}
let ultimoCorte = 'lado';
for (const b of document.querySelectorAll('[data-campo]')) b.onclick = () => {
  const { campo } = b.dataset, daFormacao = modo === 'celulas', tipo = campo === 'cortes' ? corte ?? ultimoCorte : null;
  if (mergulhando || !atual) return;
  if (campo === 'formacao') return daFormacao ? irPara(null) : verFormacao();
  if (!daFormacao) return cortar(tipo);
  corte = tipo; emergir();
};
$('#fundo input').oninput = (e) => { const { de, ate } = atual.fatia; atual.fatia.ir(de + (ate - de) * e.target.value / 1000, true); redesenhar(); };

const CURTO = / \(.*\)$| do pênis$| urinária$| masculina$| feminina$/;
let semNomes = false;
/** Com a imagem parada, descobre o que está à vista e escreve os nomes. */
function acharNomes() {
  if (!atual?.corte || escolha || voo || mergulhando) return;
  const w = tela.clientWidth, h = tela.clientHeight, pecas = atual.pecas.filter((m) => m.visible);
  if (semNomes) { nomes = []; $('#nomes').hidden = true; return; }
  const topo = noAlto() + 4, base = $('#mostrar-tudo').hidden ? 54 : 102, cabem = 2 * Math.floor((h - base - topo) / 44), peso = (x) => x.area * (dados.estruturas[x.id].camada === 'orgaos' ? 40 : 1);
  atual.fatia.face.visible = false; // o desenho da face não entra na conta do que está à vista
  nomes = apontar({ render, cena, camera, pecas, fatia: atual.fatia, w, h, margem: w > 600 ? 150 : 84, topo, base })
    .filter((x) => !/^pele_[fm]$/.test(x.id)).sort((a, b) => peso(b) - peso(a)).slice(0, cabem);
  for (const x of nomes) Object.assign(x, naTela(x.ponto));
  arrumar(nomes, w, topo, h - base);
  verFace();
  for (const b of document.querySelectorAll('#nomes button')) b.remove();
  for (const x of nomes) {
    const b = document.createElement('button'), s = document.createElement('span');
    s.textContent = dados.estruturas[x.id].nome.replace(CURTO, '').replace('tuba uterina', 'tuba'); b.append(s); b.className = x.lado; b.dataset.nome = x.id; b.style.transform = `translateY(${x.ny.toFixed(1)}px)`;
    b.onclick = () => escolher(x.chave, x.ponto); x.b = b; $('#nomes').hidden = false; $('#nomes').append(b);
    const t = document.createRange(); t.selectNodeContents(s); s.style.width = `${Math.ceil(t.getBoundingClientRect().width) + 13}px`; x.largura = s.offsetWidth; // a caixa fica do tamanho do texto
  }
  ligarNomes();
}
const naTela = (p) => { proj.copy(p).project(camera); return { x: (proj.x + 1) / 2 * tela.clientWidth, y: (1 - proj.y) / 2 * tela.clientHeight }; };
/** As linhas seguem as estruturas enquanto a imagem gira. */
function ligarNomes() {
  $('#nomes').hidden = !nomes.length;
  let d = '';
  for (const x of nomes) { const p = naTela(x.ponto), de = x.lado === 'e' ? x.b.offsetLeft + x.largura : x.b.offsetLeft + x.b.offsetWidth - x.largura, r = (n) => n.toFixed(1); d += `M${r(de)} ${r(x.ny)}L${r(p.x)} ${r(p.y)}m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0`; }
  for (const c of document.querySelectorAll('#nomes path')) c.setAttribute('d', d);
}
/** O desenho da face cortada acompanha o plano e as camadas ligadas. No corte dá para esconder os nomes. */
function verFace() {
  const f = atual?.fatia;
  if (f) { f.face.visible = Boolean(atual.corte); if (atual.corte && f.face.refazer(f.plano)) redesenhar(); }
  $('#ocultar-nomes').hidden = !atual?.corte || Boolean(escolha);
}
$('#ocultar-nomes').onclick = () => {
  semNomes = !semNomes;
  $('#ocultar-nomes').textContent = semNomes ? 'Mostrar nomes' : 'Ocultar nomes';
  if (semNomes) { nomes = []; $('#nomes').hidden = true; } else acharNomes();
};
function moverNomes() {
  if (!mergulhando) verFace();
  if (!atual?.corte || escolha || mergulhando) { $('#nomes').hidden = true; clearTimeout(esperaNomes); return; }
  if (voo) $('#nomes').hidden = true; else if (nomes.length) ligarNomes();
  clearTimeout(esperaNomes); esperaNomes = setTimeout(acharNomes, 170);
}

// ---------- mergulho: do órgão à célula e de volta ----------
const entra = (k) => k ** 2.6, sai = (k) => 1 - (1 - k) ** 2.6;
/** Resolve na chegada, ou quando outra viagem ou um gesto toma o lugar desta: quem espera por ela nunca fica preso. */
const viajar = (alvo, posicao, ms, ritmo) => new Promise((r) => { voar(alvo, posicao, ms, r, ritmo); const esta = voo, ver = () => { if (voo === esta) requestAnimationFrame(ver); else r(); }; ver(); });
const quadros = (n) => new Promise((r) => { const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); });
let mergulhando = false;
/** Avança (ou recua) até a cena sumir atrás do véu, troca de escala e chega na próxima no mesmo embalo. `chegada` devolve de onde a câmera parte na cena nova. */
async function atravessar({ alvo, posicao, cor, subindo, abrir, chegada }) {
  if (mergulhando) return;
  mergulhando = true;
  const veu = $('#mergulho'), parar = calmo.matches;
  veu.style.setProperty('--cor', `#${new THREE.Color(cor).lerp(new THREE.Color('#fff'), 0.35).getHexString()}`);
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
  const dir = camera.position.clone().sub(giro.target).normalize(), id = escolha?.id, cor = dados.estruturas[id ?? dados.cenas.find((c) => c.id === cenaNova).orgao]?.cor ?? '#c98a7a';
  const antes = modo === 'celulas' ? etapa : null;
  if (cenaNova === 'espermatozoide' && paiDe(dados.cenas.findIndex((c) => c.id === cenaNova)) === antes) return isolar(cenaNova, ponto);
  return atravessar({
    alvo: ponto.clone(), posicao: ponto.clone().addScaledVector(dir, atual.raio * 0.07), cor,
    abrir: async () => { await abrirModo('celulas', { etapaNova: dados.cenas.findIndex((c) => c.id === cenaNova) }); if (antes !== null) deOnde = antes; desenharCaminho(); },
    chegada: (p1, a1) => ({ alvo: a1.clone(), posicao: p1.clone().sub(a1).multiplyScalar(5).add(a1) }),
  });
}
/** Onde um objeto aparece na tela, em pixels: o meio e o tamanho. */
function naImagem(obj) {
  const c = new THREE.Box3().setFromObject(obj), r = tela.getBoundingClientRect(), v = new THREE.Vector3(), x = [], y = [];
  camera.lookAt(giro.target); camera.updateMatrixWorld();
  for (let i = 0; i < 8; i++) {
    v.set(i & 1 ? c.max.x : c.min.x, i & 2 ? c.max.y : c.min.y, i & 4 ? c.max.z : c.min.z).project(camera);
    x.push(r.left + (v.x + 1) / 2 * r.width); y.push(r.top + (1 - v.y) / 2 * r.height);
  }
  const lado = (l) => Math.max(...l) - Math.min(...l), meio = (l) => (Math.max(...l) + Math.min(...l)) / 2;
  return { x: meio(x), y: meio(y), d: Math.hypot(lado(x), lado(y)) };
}
/** Isolamento: tudo em volta some, só a célula escolhida fica, e um movimento só a leva até o meio da tela. */
async function isolar(cenaNova, ponto) {
  if (mergulhando) return;
  mergulhando = true; redesenhar(); tela.style.pointerEvents = 'none'; // aqui não há véu: o modelo só volta a receber toques na chegada
  const modelo = atual, dela = (m) => dados.estruturas[m.userData.id].mergulho === cenaNova, longe = (g) => new THREE.Box3().setFromObject(g).distanceToPoint(ponto);
  const grupos = [...new Set(modelo.pecas.filter(dela).map((m) => m.parent))].sort((a, b) => longe(a) - longe(b)), fica = grupos[0];
  const alfa = (a) => { for (const m of modelo.pecas) if (m.parent !== fica) { m.userData.alfa = a; m.userData.fora = a < 0.01; } pintar(); };
  const antes = etapa, parado = calmo.matches;
  try {
    if (!parado) {
      const t0 = performance.now();
      for (let k = 0; k < 1;) { k = Math.min(1, (performance.now() - t0) / 700); alfa(1 - k); await quadros(1); }
      tocarVu(false);
    }
    const de = naImagem(fica); // onde a célula está agora: a cena nova começa dali
    if (!parado) tela.style.opacity = '0';
    await abrirModo('celulas', { etapaNova: dados.cenas.findIndex((c) => c.id === cenaNova) });
    deOnde = antes; desenharCaminho();
    if (voo && !parado) {
      const { p1, a1 } = voo, { minDistance, maxDistance } = giro;
      voo = null; giro.minDistance = 0; giro.maxDistance = Infinity;
      camera.position.copy(p1); giro.target.copy(a1);
      await quadros(2); // a barra de baixo muda de altura antes de medir
      const ate = naImagem(atual.grupo), longeDe = Math.min(80, p1.distanceTo(a1) * ate.d / Math.max(8, de.d)); // sem passar do alcance da câmera
      camera.position.copy(p1).sub(a1).setLength(longeDe).add(a1);
      const agora = naImagem(atual.grupo), passo = 2 * longeDe * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / tela.clientHeight;
      const desvio = new THREE.Vector3((agora.x - de.x) * passo, (de.y - agora.y) * passo, 0).applyQuaternion(camera.quaternion);
      camera.position.add(desvio); giro.target.add(desvio);
      redesenhar(); await quadros(2);
      tela.style.opacity = '';
      await viajar(a1, p1, 1100, (k) => k * k * (3 - 2 * k));
      Object.assign(giro, { minDistance, maxDistance });
    }
  } finally {
    tela.style.opacity = tela.style.pointerEvents = ''; mergulhando = false; desenharMarcas();
    for (const m of modelo.pecas) { delete m.userData.alfa; m.userData.fora = false; } // o túbulo volta inteiro quando se sobe
  }
}
/** Sobe um degrau: da célula para o órgão, ou para a cena de onde se mergulhou. `destino` é um órgão a mostrar na chegada. */
async function emergir(destino = null) {
  if (mergulhando) return;
  const c = dados.cenas[etapa], { id: daqui } = c, orgao = destino ?? c.orgao, cenaDeCima = destino ? null : deOnde, { corpo: nome, lado } = lugarDaCena(etapa);
  const alvoDeCima = () => (cenaDeCima !== null ? atual.pecas.filter((m) => dados.estruturas[m.userData.id].mergulho === daqui) : destino ? pecasDoLugar(orgao).slice(0, 1) : pecasDoLugar(orgao, lado));
  fechar(false);
  await atravessar({
    alvo: giro.target.clone(), posicao: camera.position.clone().sub(giro.target).multiplyScalar(5).add(giro.target), cor: dados.estruturas[orgao]?.cor ?? '#c98a7a', subindo: true,
    abrir: () => (cenaDeCima === null ? abrirModo(nome) : abrirModo('celulas', { etapaNova: cenaDeCima })),
    chegada: (p1, a1) => { const p = orgao || cenaDeCima !== null ? pontoDe(alvoDeCima()) : centroDoCorpo(); return { alvo: p, posicao: p1.clone().sub(a1).normalize().multiplyScalar(0.09).add(p) }; },
  });
  if (destino && modo === nome) escolher(pecasDoLugar(destino)[0].userData.chave);
}
/** Volta da cena aberta até uma camada de cima: uma cena, ou o corpo. */
async function voltarAte(alvo) {
  if (mergulhando) return;
  if (alvo === deOnde) return emergir();
  const { orgao } = dados.cenas[etapa], { corpo: nome } = lugarDaCena(etapa);
  fechar(false);
  await atravessar({
    alvo: giro.target.clone(), posicao: camera.position.clone().sub(giro.target).multiplyScalar(5).add(giro.target), cor: dados.estruturas[orgao]?.cor ?? '#c98a7a', subindo: true,
    abrir: () => (alvo === null ? abrirModo(nome) : abrirModo('celulas', { etapaNova: alvo })),
    chegada: (p1, a1) => ({ alvo: a1.clone(), posicao: p1.clone().sub(a1).multiplyScalar(0.3).add(a1) }),
  });
}
const pecasDoLugar = (id, lado) => { const t = atual.pecas.filter((m) => m.userData.id === id); return lado ? t.filter((m) => m.userData.lado === lado) : t; };
/** Marcas dos órgãos que têm uma cena microscópica: o botão fica ao lado, ligado ao órgão por uma linha. Afastamento em pixels. */
const AO_LADO = { testiculo: [92, 34], ovario: [-22, 104], ampola_tuba: [26, 104], corpo_utero: [-50, -98] };
let marcas = [];
function desenharMarcas() {
  marcas = [];
  if ((modo === 'feminino' || modo === 'masculino') && !corte) marcas = Object.entries(dados.lugares).filter(([, l]) => l.corpo === modo && l.cena).map(([id, l]) => {
    const b = document.createElement('button'), linha = document.createElement('i'), nome = document.createElement('span'), c = dados.cenas.find((x) => x.id === l.cena), pecas = pecasDoLugar(id, l.lado);
    nome.textContent = c.nome.replace(/ \(.*\)$/, ''); b.innerHTML = ICONES[l.cena]; b.append(nome); b.dataset.mergulho = l.cena; b.ariaLabel = `Mergulhar: ${l.nome}, ${nome.textContent}`;
    const ponto = atual.marcas?.[id] ?? pontoDe(pecas).clone(); (atual.marcas ??= {})[id] = ponto;
    b.onclick = () => mergulhar(l.cena, ponto);
    b.classList.toggle('ao-lado', AO_LADO[id][1] < 0);
    return { b, linha, ponto, pecas, ao: AO_LADO[id] };
  });
  const c = modo === 'celulas' && dados.cenas[etapa], filha = c && dados.cenas.find((x) => (x.pai ?? x.acima) === c.id);
  if (filha) {
    const b = document.createElement('button'), linha = document.createElement('i'), nome = document.createElement('span'), pecas = atual.pecas.filter((m) => dados.estruturas[m.userData.id].mergulho === filha.id), ponto = pontoDe(pecas).clone();
    const so = filha.id === 'espermatozoide'; // os outros degraus dizem o nome de onde levam
    nome.textContent = so ? 'Isolar' : filha.nome; b.innerHTML = ICONES[filha.id]; b.append(nome); b.dataset.mergulho = filha.id; b.ariaLabel = `${so ? 'Isolar' : 'Entrar'}: ${filha.nome}`; b.className = 'ao-lado';
    b.onclick = () => mergulhar(filha.id, ponto);
    marcas = [{ b, linha, ponto, pecas, ao: so ? [44, -118] : filha.id === 'foliculo' ? [-96, -116] : filha.id === 'tuba_parede' ? [-34, -118] : [-70, 96] }];
  }
  $('#ver-dias').hidden = modo !== 'feminino' || Boolean(corte);
  $('#marcas').replaceChildren(...marcas.flatMap((m) => [m.linha, m.b]));
  redesenhar();
}
function moverMarcas() {
  const some = !atual || Boolean(escolha) || mergulhando || nave.ligada, w = tela.clientWidth, h = tela.clientHeight;
  $('#marcas').hidden = some || !marcas.length;
  if (some) return;
  for (const { b, linha, ponto, pecas, ao } of marcas) {
    proj.copy(ponto).project(camera);
    b.hidden = linha.hidden = proj.z > 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05 || !pecas.some(visivel);
    const x = (proj.x + 1) / 2 * w, y = (1 - proj.y) / 2 * h, escala = Math.min(1.9, Math.max(0.62, h / 560)); // acompanha o tamanho do corpo na tela
    const bx = Math.min(w - 76, Math.max(62, x + ao[0] * Math.max(1, escala))), by = Math.min(h - 50, Math.max(modo === 'celulas' ? 26 : 28 + noAlto(), y + ao[1] * escala));
    b.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;
    linha.style.cssText = `width:${Math.max(0, Math.hypot(bx - x, by - y) - 22).toFixed(1)}px;transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Math.atan2(by - y, bx - x).toFixed(4)}rad)`;
  }
}
for (const b of document.querySelectorAll('[data-aba]')) b.onclick = () => abrirAba(b.dataset.aba);
$('#ir-inicio').onclick = () => { if (!mergulhando) abrirModo('inicio'); };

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
  ...((itens) => [['masculino', 'Masculino, no microscópio'], ['feminino', 'Feminino, no microscópio'], ['formacao', 'Formação no embrião']].map(([aba, nome]) => [aba, nome, itens.filter((x) => (eTempo(dados.cenas[x.etapa]) && !x.id.startsWith('jo_') ? 'formacao' : abaDe('celulas', x.etapa)) === aba)]))([...new Map([
    ...dados.cenas.flatMap((c, i) => [...c.partes, ...(c.antes ?? [])].filter((id) => !c.dias || id.startsWith('jo_')).map((id) => [id, { id, modo: 'celulas', etapa: i, nivel: null }])),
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
        // no corte aberto, vale o lado que ficou à vista
        const abrir = () => { const m = (atual?.corte && atual.pecas.find((p) => tem(p) && !foraDoCorte(p))) || atual?.pecas.find(tem); if (m && modo === x.modo) escolher(m.userData.grupo === x.id ? x.id : m.userData.chave); };
        fechar(false);
        if (modo !== x.modo || !atual || (x.modo === 'celulas' && !atual.pecas.some(tem))) await abrirModo(x.modo, { etapaNova: x.etapa });
        const lugar = atual?.zoom && lugarDe(x.id);
        if (atual?.zoom && nivel !== lugar) irPara(lugar, abrir); else abrir();
      };
      return b;
    })];
  });
  $('#achados').replaceChildren(...(blocos.length ? blocos : [Object.assign(document.createElement('p'), { textContent: 'Nenhuma estrutura com esse nome neste atlas.' })]));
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
let depois = null, nearAntes = 0, tAntes = 0;
render.setAnimationLoop((t) => {
  const dt = Math.min(0.05, (t - tAntes) / 1000); tAntes = t;
  if (voo) {
    const k = voo.ms ? Math.min(1, (performance.now() - voo.t0) / voo.ms) : 1, s = voo.ritmo(k);
    passoDoVoo(s);
    if (k === 1) { const { fim, p1, a1 } = voo; camera.position.copy(p1); giro.target.copy(a1); voo = null; depois = fim; }
    redesenhar();
  }
  if (!voo && !nave.ligada && camera.up.y < 1) { camera.up.lerp(new THREE.Vector3(0, 1, 0), 0.2).normalize(); if (camera.up.y > 0.99999) camera.up.set(0, 1, 0); redesenhar(); } // um toque interrompeu a volta da nave
  if (atual?.corte && atual.fatia.passo(dt)) redesenhar();
  if (nave.ligada) giro.target.copy(nave.passo(dt).alvo); else { giro.update(dt); acompanharZoom(); }
  const campo = nave.ligada ? CAMPO_NAVE : atual?.campo ?? CAMPO;
  if (camera.fov !== campo) { camera.fov = calmo.matches || Math.abs(camera.fov - campo) < 0.1 ? campo : camera.fov + (campo - camera.fov) * (1 - Math.exp(-dt * 5)); camera.updateProjectionMatrix(); redesenhar(); }
  camera.near = nave.ligada ? Math.max(0.0006, Math.min(nave.escala, camera.position.distanceTo(giro.target)) * 0.08) : atual?.zoom ? Math.max(0.0006, camera.position.distanceTo(giro.target) * 0.08) : 0.05;
  if (camera.near !== nearAntes) { nearAntes = camera.near; camera.updateProjectionMatrix(); }
  if (tocando && atual?.semana) { const { valor, ate, ritmo } = linhaDoTempo(), novo = Math.min(ate, valor + dt * ritmo); if (novo >= ate) tocando = false; porSemana(novo); }
  if (atual?.animar && !calmo.matches && atual.animar(t / 1000) !== false) redesenhar();
  if (atual?.zoom) {
    const { mudou, trocou } = atual.zoom.atualizar(camera, giro.target, calmo.matches ? 1 : 0.16);
    if (trocou) pintar(); else if (mudou) redesenhar();
    if (atual.zoom.zona !== nivel && !voo && modo === 'celulas') { nivel = atual.zoom.zona; desenharTitulo(); }
  }
  $('#titulo-cena').classList.toggle('perto', modo === 'celulas' && Boolean(atual) && camera.position.distanceTo(giro.target) < distancia() * 0.75);
  if (depois && !voo) { const f = depois; depois = null; f(); }
  if (!pedido) return;
  pedido = false; olho.copy(camera.position);
  render.render(cena, camera);
  etiqueta(); moverMarcas(); moverNomes(t);
});
tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('#aviso').textContent = 'O 3D parou. Feche e abra o atlas de novo.'; });

ajustar();
await abrirModo('inicio');
// para os testes automáticos
window.atlas = { dados, render, escolher, abrirModo, camera, giro, get atual() { return atual; }, get escolha() { return escolha; }, get modo() { return modo; }, get nivel() { return nivel; }, get voando() { return Boolean(voo) || mergulhando; }, tocado, nave, get semana() { return semana; }, get dia() { return dia; }, get tocando() { return tocando; }, porSemana, cortar, get corte() { return corte; }, get nomes() { return nomes; } };
