// Voo livre entre as células. A nave tem um pouco de embalo e freia sozinha quando o propulsor é solto.
// O mundo vai do ovócito inteiro à mitocôndria, então a velocidade é medida em "distâncias até o que está perto" por segundo:
// longe a nave atravessa a cena; rente a uma mitocôndria, anda devagar.
import * as THREE from 'three';
import { criarSom } from './som.js';

const FORCA = 0.95, FREIO = 1.9, TETO = 1.25, OLHAR = 0.0046, PONTOS = 420;
const CANTOS = [[0, 0], [-0.7, 0.6], [0.7, -0.6], [0.7, 0.6], [-0.7, -0.6], [0, 0.5], [0, -0.5]];
const PARADO = new THREE.Quaternion();
const $ = (s) => document.querySelector(s);

/** `radar(pos, frente)` diz para onde a câmera olha e a que distância: { alvo, d }.
 *  `raio(pos, dir)` devolve o primeiro obstáculo: { d, normal } ou null. */
export function criarNave({ camera, tela, cena, radar, raio, avisar, sair }) {
  const norte = $('#nave-norte'), v = new THREE.Vector3(), w = new THREE.Vector3(), frente = new THREE.Vector3(), a = new THREE.Vector3(), tmp = new THREE.Vector3(), q = new THREE.Quaternion();
  const manche = { x: 0, y: 0, id: null }, presos = new Set(), teclas = new Set(), dedos = new Map();
  let ligada = false, escala = 1, quadros = 0, obstaculo = null, limite = 5, minimo = 0.05, som = null, comSom = true, rolar = null, adiante = null, voltando = false, tamanho = 1, canto = 0;
  const destino = new THREE.Vector3(); // para onde a seta aponta: a parte mais perto ou o centro do modelo
  const vistos = CANTOS.map(() => true);
  try { comSom = localStorage.getItem('atlas-som') !== 'nao'; } catch { /* sem armazenamento: começa ligado */ }

  // pontos de referência: sem eles, no preto, não se percebe o movimento
  const base = new Float32Array(PONTOS * 3).map(() => Math.random()), anda = new THREE.Vector3();
  const po = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#c9d6e2', size: 1.7 * Math.min(2, devicePixelRatio), sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false }));
  po.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PONTOS * 3), 3));
  po.frustumCulled = false; po.visible = false; cena.add(po);
  function poeira() {
    const p = po.geometry.attributes.position, c = [anda.x, anda.y, anda.z], L = 5;
    for (let i = 0; i < p.array.length; i++) { const x = base[i] - c[i % 3] / L; p.array[i] = (x - Math.floor(x) - 0.5) * L; }
    p.needsUpdate = true; po.position.copy(camera.position); po.scale.setScalar(escala);
  }

  // ---------- comandos ----------
  const elM = $('#manche'), bola = elM.firstElementChild;
  const soltarManche = () => { manche.id = null; manche.x = manche.y = 0; bola.style.transform = ''; };
  const mover = (e) => {
    const r = elM.getBoundingClientRect(), m = r.width / 2 - 20;
    let x = (e.clientX - r.left - r.width / 2) / m, y = (e.clientY - r.top - r.height / 2) / m;
    const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
    bola.style.transform = `translate(${x * m}px,${y * m}px)`;
    const folga = Math.min(1, n) < 0.12 ? 0 : 1; manche.x = x * folga; manche.y = y * folga;
  };
  elM.addEventListener('pointerdown', (e) => { if (manche.id !== null) return; manche.id = e.pointerId; elM.setPointerCapture(e.pointerId); mover(e); e.preventDefault(); });
  elM.addEventListener('pointermove', (e) => { if (e.pointerId === manche.id) mover(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) elM.addEventListener(n, (e) => { if (e.pointerId === manche.id) soltarManche(); });
  for (const nome of ['sobe', 'desce', 'freia']) {
    const b = $(`#nave-${nome}`), solta = () => { presos.delete(nome); b.classList.remove('preso'); };
    b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); presos.add(nome); b.classList.add('preso'); e.preventDefault(); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(n, solta);
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { presos.add(nome); b.classList.add('preso'); e.preventDefault(); e.stopPropagation(); } });
    b.addEventListener('keyup', solta);
  }
  // arrastar a tela vira a nave; dois dedos girando inclinam
  const angulo = () => { const [m, n] = [...dedos.values()]; return Math.atan2(n.y - m.y, n.x - m.x); };
  tela.addEventListener('pointerdown', (e) => { if (!ligada) return; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); tela.setPointerCapture(e.pointerId); rolar = dedos.size === 2 ? angulo() : null; });
  tela.addEventListener('pointermove', (e) => {
    const d = dedos.get(e.pointerId); if (!ligada || !d) return;
    voltando = false;
    if (dedos.size === 1) { w.y -= (e.clientX - d.x) * OLHAR; w.x -= (e.clientY - d.y) * OLHAR; }
    d.x = e.clientX; d.y = e.clientY;
    if (dedos.size === 2 && rolar !== null) { const n = angulo(); w.z += Math.atan2(Math.sin(n - rolar), Math.cos(n - rolar)); rolar = n; }
  });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, (e) => { dedos.delete(e.pointerId); rolar = null; });
  const TECLAS = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, KeyQ: 1, KeyE: 1, KeyX: 1, Space: 1, ShiftLeft: 1, ShiftRight: 1 };
  addEventListener('keydown', (e) => {
    if (!ligada) return;
    if (e.key === 'Escape') return sair();
    if (TECLAS[e.code]) { teclas.add(e.code); som?.acordar(); e.preventDefault(); }
  });
  addEventListener('keyup', (e) => teclas.delete(e.code));
  const largarTudo = () => { soltarManche(); teclas.clear(); presos.clear(); dedos.clear(); rolar = null; w.set(0, 0, 0); document.querySelectorAll('#nave .preso').forEach((b) => b.classList.remove('preso')); };
  addEventListener('blur', largarTudo);
  document.addEventListener('visibilitychange', () => { if (!ligada) return; if (document.hidden) { largarTudo(); som?.dormir(); } else som?.acordar(); });

  norte.onclick = () => { voltando = true; };
  $('#nave-sair').onclick = () => sair();
  const desenharSom = () => $('#nave-som').setAttribute('aria-pressed', comSom);
  $('#nave-som').onclick = () => {
    comSom = !comSom; desenharSom(); som?.ligar(comSom);
    try { localStorage.setItem('atlas-som', comSom ? 'sim' : 'nao'); } catch { /* vale só nesta visita */ }
  };
  desenharSom();

  // ---------- voo ----------
  const tem = (...c) => (c.some((x) => teclas.has(x)) ? 1 : 0);
  function passo(dt) {
    // virar: o gesto entra aos poucos, para não tremer
    const s = 1 - Math.exp(-dt * 16);
    if (teclas.size) w.z += (tem('KeyQ') - tem('KeyE')) * dt * 1.2;
    if (w.lengthSq() > 1e-10) {
      for (const [eixo, x] of [[tmp.set(0, 1, 0), w.y], [a.set(1, 0, 0), w.x], [frente.set(0, 0, 1), w.z]]) camera.quaternion.multiply(q.setFromAxisAngle(eixo, x * s));
      camera.quaternion.normalize(); w.multiplyScalar(1 - s);
    }
    if (voltando) { // vira aos poucos até o modelo ficar no meio da tela
      tmp.copy(destino).sub(camera.position).normalize(); frente.set(0, 0, -1).applyQuaternion(camera.quaternion);
      const falta = frente.angleTo(tmp);
      if (frente.dot(tmp) < -0.999) tmp.addScaledVector(a.set(1, 0, 0).applyQuaternion(camera.quaternion), 0.1).normalize();
      camera.quaternion.premultiply(q.setFromUnitVectors(frente, tmp).slerp(PARADO, Math.exp(-dt * 4))).normalize();
      if (falta < 0.02) voltando = false;
    }
    frente.set(0, 0, -1).applyQuaternion(camera.quaternion);

    // acelerar
    const mx = manche.x + tem('KeyD') - tem('KeyA'), my = -manche.y + tem('KeyW') - tem('KeyS'), mz = (presos.has('sobe') ? 1 : 0) - (presos.has('desce') ? 1 : 0) + tem('Space') - tem('ShiftLeft', 'ShiftRight');
    a.set(mx, mz, -my); const n = a.length(); if (n > 1) a.divideScalar(n);
    v.addScaledVector(a.applyQuaternion(camera.quaternion), FORCA * dt).clampLength(0, TETO);
    let vel = v.length();
    const freia = (n === 0 || presos.has('freia') || tem('KeyX')) && vel > 0;
    if (freia) { vel = Math.max(0, vel - FREIO * dt); v.setLength(vel); if (vel < 1e-3) v.set(0, 0, 0); }

    // o que está perto manda no ritmo
    const r = radar(camera.position, frente);
    if (r.guia) destino.copy(r.alvo); else destino.set(0, 0, 0);
    const vez = quadros++ % 6; // um raio de cada vez, para o quadro não pesar
    if (vez === 0) obstaculo = vel > 0.01 ? raio(camera.position, tmp.copy(v).normalize()) : null;
    if (vez === 3) adiante = raio(camera.position, frente);
    if (vez % 3 === 2) { // o modelo ainda aparece em algum canto da tela?
      const [cx, cy] = CANTOS[canto = (canto + 1) % CANTOS.length], m = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      vistos[canto] = Boolean(raio(camera.position, tmp.set(cx * m * camera.aspect, cy * m, -1).applyQuaternion(camera.quaternion).normalize(), true));
    }
    const perto = Math.max(minimo, Math.min(r.d, obstaculo?.d ?? Infinity, adiante?.d ?? Infinity));
    escala = Math.exp(Math.log(escala) + (Math.log(perto) - Math.log(escala)) * (1 - Math.exp(-dt * (perto < escala ? 12 : 2.2))));
    if (obstaculo && obstaculo.d < minimo * 1.5) { const c = v.dot(obstaculo.normal); if (c < 0) v.addScaledVector(obstaculo.normal, -c); } // encostou: desliza
    if (r.piso) { const c = v.dot(r.piso.normal); if (r.piso.d < minimo && c < 0) v.addScaledVector(r.piso.normal, -c); if (r.piso.d < minimo * 0.9) camera.position.addScaledVector(r.piso.normal, (minimo * 0.9 - r.piso.d) * s); }
    const fora = camera.position.length();
    if (fora > limite) { tmp.copy(camera.position).divideScalar(fora); const c = v.dot(tmp); if (c > 0) v.addScaledVector(tmp, -c * Math.min(1, (fora / limite - 1) * 12)); }
    const andou = v.length();
    let anda1 = andou * escala * dt;
    if (obstaculo && andou) { anda1 = Math.min(anda1, Math.max(0, obstaculo.d - minimo) * 0.5); obstaculo.d -= anda1; }
    if (andou) { camera.position.addScaledVector(v, anda1 / andou); anda.addScaledVector(v, dt); }
    poeira();

    const lateral = Math.min(1, Math.abs(mz) + (freia ? 0.7 : 0)), principal = Math.min(1, Math.hypot(mx, my));
    som?.empurrar(principal, lateral);
    if (principal || lateral) $('#nave-dica').hidden = true;
    const barra = $('#velocidade'); barra.firstElementChild.style.transform = `scaleX(${(andou / TETO).toFixed(3)})`; barra.setAttribute('aria-valuenow', Math.round(andou / TETO * 100));
    const rumo = $('#rumo'); tmp.copy(v).applyQuaternion(q.copy(camera.quaternion).invert());
    rumo.hidden = andou < 0.04 || tmp.z > -0.1 * andou;
    if (!rumo.hidden) { const k = tela.clientHeight / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); rumo.style.transform = `translate(${(tela.clientWidth / 2 - tmp.x / tmp.z * k).toFixed(1)}px,${(tela.clientHeight / 2 + tmp.y / tmp.z * k).toFixed(1)}px)`; }
    // o modelo saiu da tela: a seta mostra de que lado ele está
    tmp.copy(destino).sub(camera.position).applyQuaternion(q.copy(camera.quaternion).invert());
    const meia = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), W = tela.clientWidth, H = tela.clientHeight;
    norte.hidden = fora < tamanho || vistos.some(Boolean) || (tmp.z < 0 && Math.abs(tmp.x / tmp.z) < meia * camera.aspect && Math.abs(tmp.y / tmp.z) < meia);
    if (!norte.hidden) { const g = Math.atan2(-tmp.y, tmp.x); norte.style.transform = `translate(${(W / 2 + Math.cos(g) * (W / 2 - 40)).toFixed(1)}px,${(H * 0.42 + Math.sin(g) * H * 0.22).toFixed(1)}px)`; norte.firstElementChild.style.rotate = `${g}rad`; }
    const mexeu = voltando || andou > 0 || w.lengthSq() > 1e-10 || principal || lateral;
    if (mexeu) avisar();
    return r;
  }
  return {
    passo,
    get ligada() { return ligada; }, get escala() { return escala; }, get velocidade() { return v.length(); }, get som() { return som; },
    ligar(op) {
      ({ limite, minimo, tamanho } = op); voltando = false; norte.hidden = true; vistos.fill(true); escala = op.escala; ligada = true; quadros = 0; obstaculo = adiante = null;
      v.set(0, 0, 0); largarTudo(); $('#nave').hidden = false; $('#nave-dica').hidden = false; po.visible = true; poeira();
      som ??= criarSom(); som?.ligar(comSom); som?.acordar();
    },
    desligar() { ligada = false; v.set(0, 0, 0); largarTudo(); $('#nave').hidden = true; po.visible = false; som?.dormir(); },
  };
}
