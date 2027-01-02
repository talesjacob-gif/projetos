// Ovócito secundário inteiro, com o interior no lugar: ao chegar perto, a metade da frente se abre e mostra a célula em corte.
// Modelo esquemático feito por código para este atlas. 1 µm vale MU; mitocôndrias, grânulos e microvilosidades seguem medidas publicadas.
import * as THREE from 'three';
import { mergeGeometries } from '../bibliotecas/three/utils/BufferGeometryUtils.js';
import { tecido, membrana, novoCorte, sumiuNaFrente } from './materiais.js';
import { V, sorteio, direcoes, peca, varias, bolha, apontar } from './celulas.js';
import { suave, existe, andar } from './zoom.js';
import { interiorMitocondria, RE, E } from './mitocondria.js';

const PI2 = Math.PI * 2, RETO = new THREE.Quaternion(), UM = V(1, 1, 1);
const R = 0.757, MU = R / 60; // ovócito com 120 µm
const ZI = 0.88; // face interna da zona pelúcida
const EIXO = V(0.55, 0.8, 0.12).normalize(); // direção do fuso e do corpúsculo polar
const FUSO = 0.615, MEIO_FUSO = 0.1; // distância do centro do fuso ao centro da célula e meio comprimento
const MR = 0.0028, MH = 0.3; // mitocôndria: raio perto de 0,22 µm; MH é a meia parte reta, na escala do interior
const polar = (r, a, z = 0) => V(Math.sin(a) * r, Math.cos(a) * r, z); // no plano do corte, a partir do fuso
const noEixoZ = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a);

/** Muitas peças pequenas: longe, forma simples para todas; perto do centro da tela, só as próximas, em forma média ou fina. */
const PROXIMAS = 60, NO_VOO = 400; // na nave: quantas com a forma fina e quantas com a média
function campo(id, itens, mat, longe, [media, fina], maximo) {
  const nada = new THREE.Matrix4().makeScale(0, 0, 0), bola = new THREE.Sphere(V(0, 0, 0), 1.1);
  const criar = (geo, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.userData.id = id; m.frustumCulled = false; m.boundingSphere = bola; return m; };
  const a = longe && criar(longe, itens.length), b = criar(media, maximo), c = longe && maximo > 100 && criar(fina, PROXIMAS);
  b.count = 0; if (c) c.count = 0; // c: as mais próximas da nave
  if (a) itens.forEach((x, i) => { a.setMatrixAt(i, x.m); if (x.cor) a.setColorAt(i, x.cor); });
  if (itens[0].cor) for (let i = 0; i < maximo; i++) { b.setColorAt(i, itens[0].cor); if (i < PROXIMAS) c?.setColorAt(i, itens[0].cor); }
  let fora = []; // peças que saíram da forma simples
  return {
    pecas: [a, b, c].filter(Boolean),
    atualizar(p, raio, bemPerto, sem, bemLonge = false, horizonte = false) {
      let nc = 0, bemRaio = 0;
      if (horizonte && raio > 0 && a) { // na nave: forma boa nas mais próximas, até o limite, e a simples só ao fundo
        const ds = Float32Array.from(itens, (x) => x.p.distanceToSquared(p)).sort();
        raio = Math.sqrt(ds[Math.min(maximo, NO_VOO, ds.length) - 1]); bemPerto = false;
        if (c) bemRaio = ds[Math.min(PROXIMAS, ds.length) - 1];
      }
      b.geometry = bemPerto ? fina : media;
      if (a) a.count = raio > 0 && !horizonte ? 0 : bemLonge ? Math.ceil(itens.length / 2) : itens.length;
      if (a) for (const i of fora) a.setMatrixAt(i, itens[i].m);
      fora = [];
      let n = 0;
      for (let i = 0; i < itens.length && n < maximo; i++) {
        const x = itens[i];
        if (sem?.has(i)) { fora.push(i); continue; }
        if (raio <= 0 || Math.abs(x.p.x - p.x) > raio || x.p.distanceToSquared(p) > raio * raio) continue;
        if (nc < PROXIMAS && x.p.distanceToSquared(p) <= bemRaio) { c.setMatrixAt(nc, x.m); if (x.cor) c.setColorAt(nc, x.cor); nc++; fora.push(i); continue; }
        b.setMatrixAt(n, x.m); if (x.cor) b.setColorAt(n, x.cor);
        n++; fora.push(i);
      }
      b.count = n; b.instanceMatrix.needsUpdate = true; if (b.instanceColor) b.instanceColor.needsUpdate = true;
      if (c) { c.count = nc; c.instanceMatrix.needsUpdate = true; if (c.instanceColor) c.instanceColor.needsUpdate = true; }
      if (a) { for (const i of fora) a.setMatrixAt(i, nada); a.instanceMatrix.needsUpdate = true; }
    },
  };
}

/** Fuso em barril, sem centríolos: feixes frouxos, 23 cromossomos na placa, cada um com duas cromátides-irmãs. Eixo em Y. */
function fuso() {
  const s = sorteio(4), g = new THREE.Group(), tubos = [], presos = [], irmas = [], cineto = [], M = MEIO_FUSO;
  const tubo = (pts, r = 0.0011, onde = tubos) => onde.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), onde === tubos ? 12 : 7, r, 4));
  for (let i = 0; i < 46; i++) { // feixes de polo a polo
    const a = i * 2.39996, k = Math.sqrt((i + 0.5) / 46), t = s() * 0.4 - 0.2, polo = 0.026 * k, meio = 0.07 * k, y = M * (0.9 + s() * 0.1);
    tubo([-1, -0.55, 0, 0.55, 1].map((h) => { const r = h === 0 ? meio : Math.abs(h) < 0.8 ? meio * 0.86 : polo + 0.005 * s(); return V(Math.cos(a + t * h) * r, h * y, Math.sin(a + t * h) * r); }));
  }
  for (let i = 0; i < 23; i++) {
    const a = i * 2.39996 + 0.5, r = 0.063 * Math.sqrt((i + 0.4) / 23), c = V(Math.cos(a) * r, (s() - 0.5) * 0.007, Math.sin(a) * r);
    const giro = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), s() * 6), braco = 0.006 + 0.006 * (1 - i / 23) + s() * 0.002;
    for (const lado of [-1, 1]) { // as irmãs se tocam no centrômero e se afastam nos braços
      const curva = new THREE.CatmullRomCurve3([-1, -0.5, 0, 0.6, 1.2].map((h) => V(h * braco, lado * (0.0021 + 0.0022 * Math.abs(h)), 0.0012 * Math.sin(h * 3))));
      const geo = new THREE.TubeGeometry(curva, 10, 1, 6), p = geo.attributes.position, o = V(0, 0, 0), v = V(0, 0, 0);
      for (let k = 0, n = 0; k <= 10; k++) { // pontas arredondadas
        curva.getPointAt(k / 10, o); const f = 0.0021 * Math.sqrt(Math.max(0.01, 1 - Math.abs(k / 5 - 1) ** 5)) * (k === 4 || k === 5 ? 0.88 : 1);
        for (let j = 0; j <= 6; j++, n++) { v.fromBufferAttribute(p, n).sub(o).multiplyScalar(f).add(o); p.setXYZ(n, v.x, v.y, v.z); }
      }
      geo.computeVertexNormals(); irmas.push(geo.applyQuaternion(giro).translate(c.x, c.y, c.z));
      const k0 = c.clone().add(V(0, lado * 0.0046, 0));
      cineto.push(new THREE.SphereGeometry(0.0013, 7, 5).scale(1.2, 0.7, 1.2).translate(k0.x, k0.y, k0.z));
      for (const e of [-1, 1]) { const b = V(c.x + e * 0.0007, 0, c.z), fim = 0.3 + s() * 0.1; tubo([k0, V(b.x * 0.97, lado * M * 0.5, b.z * 0.97), V(b.x * fim, lado * M * 0.95, b.z * fim)], 0.0009, presos); }
    }
  }
  const lilas = tecido('#cbb8ff', { escala: 40, relevo: 0.01 });
  g.add(peca('fu_microtubulos', mergeGeometries(tubos), lilas), peca('fu_microtubulos', mergeGeometries(presos), lilas), peca('fu_cromossomos', mergeGeometries(irmas), tecido('#7a4fd0', { escala: 160, relevo: 0.03 })), peca('fu_cinetocoros', mergeGeometries(cineto), tecido('#ffd166', { escala: 60, relevo: 0.01 })));
  return g;
}

export function criarOvocito() {
  const g = new THREE.Group(), base = new THREE.Group(), corte = novoCorte(), fechado = { value: 1 }, abre = corte.abre; g.add(base);
  const marcar = (m, grupo) => { if (grupo) m.userData.grupo = grupo; m.material.userData.proprio = true; return m; };
  const n = corte.norma.value, som = (h) => abre.value > 0.5 && h.point.dot(n) > 0;
  const centroI = new THREE.Matrix4(), somInteira = (h) => { if (abre.value <= 0.5) return false; if (h.instanceId === undefined) return h.point.dot(n) > 0; h.object.getMatrixAt(h.instanceId, centroI); const e = centroI.elements; return e[12] * n.x + e[13] * n.y + e[14] * n.z > 0; };
  const cortada = (m, grupo, f = som) => { m.userData.furo = f; g.add(marcar(m, grupo)); return m; };

  // ----- por fora -----
  const s = sorteio(2), celulas = [], juntas = [];
  for (const camada of [0, 1]) for (const d of direcoes(camada ? 250 : 210)) { // corona inteira: as células da frente somem conforme a câmera gira
    let e = 0.066 + s() * 0.016;
    const dir = d.clone().add(V(s() - 0.5, s() - 0.5, s() - 0.5).multiplyScalar(0.09)).normalize(), p = dir.clone().multiplyScalar(1.005 + e * 1.6 + camada * 0.17 + s() * 0.025);
    // a célula encolhe até caber entre as vizinhas, sem atravessar nenhuma
    const bate = (q) => { const v = q.p.clone().sub(p), y = v.dot(dir), x2 = Math.max(0, v.lengthSq() - y * y), l = e + q.e; return x2 / (l * l) + (y * y) / (2.56 * l * l) < 1.08; };
    while (juntas.some(bate)) e *= 0.96;
    juntas.push({ p, e }); celulas.push(apontar(dir, p.length(), V(e, e * 1.6, e)));
  }
  const corona = cortada(varias('ov_corona', new THREE.SphereGeometry(1, 8, 6), tecido('#f2c879', { escala: 3, corte, frente: true }), celulas), null, (h) => sumiuNaFrente(h) || somInteira(h));
  cortada(peca('ov_zona', new THREE.SphereGeometry(1, 48, 32), membrana('#bfe6ee', { centro: 0.05, borda: 0.95, curva: 2.4, corte })));
  cortada(peca('ov_zona', new THREE.SphereGeometry(ZI, 48, 32), membrana('#d9f4f7', { centro: 0, borda: 0.5, curva: 4, corte })));
  cortada(peca('ov_citoplasma', new THREE.SphereGeometry(R, 60, 40), membrana('#f3a88e', { centro: 0.42, borda: 1, curva: 1.3, corte })));
  const graos = [], postos = [];
  while (graos.length < 420) {
    const p = V(s() * 2 - 1, s() * 2 - 1, s() * 2 - 1), l = p.length(), e = 0.008 + s() * 0.012;
    if (l > 0.93 || l < 0.25 || Math.hypot(p.x * R - EIXO.x * FUSO, p.y * R - EIXO.y * FUSO, p.z * R - EIXO.z * FUSO) < 0.13 || postos.some((q) => q.p.distanceTo(p.clone().multiplyScalar(R)) < q.e + e)) continue;
    postos.push({ p: p.multiplyScalar(R), e }); graos.push(new THREE.Matrix4().compose(p, RETO, V(e, e, e)));
  }
  const grosso = cortada(varias('ov_citoplasma', new THREE.IcosahedronGeometry(1, 0), tecido('#ffd9c4', { escala: 2, corte }), graos), null, somInteira);
  const f = fuso(); f.position.copy(EIXO).multiplyScalar(FUSO); f.quaternion.setFromUnitVectors(V(0, 1, 0), EIXO); g.add(f);
  f.children.forEach((m) => marcar(m, 'ov_fuso'));
  const pb = peca('ov_polar1', bolha(0.1, 0.05, 6, 3).scale(1, 0.56, 1), tecido('#e79a8c', { escala: 14 }), EIXO.clone().multiplyScalar(0.822));
  pb.quaternion.copy(f.quaternion); g.add(marcar(pb));

  // ----- face do corte: contém o eixo do fuso -----
  const dentro = [], por = (m, grupo) => { dentro.push(m); base.add(marcar(m, grupo)); return m; };
  const some = (cor, o = {}) => tecido(cor, { escala: 9, relevo: 0.02, some: fechado, ...o });
  por(peca('ov_zona', new THREE.RingGeometry(ZI, 1, 160, 2), some('#8fc0c6', { escala: 26, relevo: 0.05 })));
  por(peca('ov_citoplasma', new THREE.CircleGeometry(R, 256), some('#d98f78', { escala: 30, relevo: 0.05 })));
  por(peca('ov_perivitelino', new THREE.RingGeometry(R, ZI, 128, 1).translate(0, 0, -0.0005), membrana('#9fd8d0', { centro: 0.05, borda: 0.2, curva: 1 })), 'ov_zona');
  por(peca('ov_oolema', new THREE.TorusGeometry(R, 0.0011, 6, 256), some('#ffd0b0', { escala: 40 })), 'ov_citoplasma');

  // ----- organelas na face do corte -----
  const r = sorteio(21), mitos = [], reticulo = [], vesiculas = [], centros = [], grade = new Map();
  const tons = ['#f07f5f', '#e56a52', '#f59a78'].map((c) => new THREE.Color(c)), chave = (x, y) => `${Math.floor(x / 0.012)},${Math.floor(y / 0.012)}`;
  const noFuso = (p, folga) => Math.hypot(p.x / (0.08 + folga), (p.y - FUSO) / (MEIO_FUSO + 0.012 + folga)) < 1;
  const cabe = (p, l) => { const a = Math.floor(p.x / 0.012), b = Math.floor(p.y / 0.012); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of grade.get(`${a + i},${b + j}`) ?? []) if (Math.hypot(q.p.x - p.x, q.p.y - p.y) < (q.l + l) * 0.98) return false; return true; };
  const mito = (p, giro, anel) => {
    const e = MR / (RE + E) * (0.75 + r() * (anel ? 0.25 : 0.6)), longa = Math.min(0.85 + r() * (anel ? 0.15 : 0.45), (0.35 * MU) / (e * (MH + RE + E))), l = e * longa * (MH + RE + E); // 0,3 a 0,7 µm, de redonda a oval
    if (Math.hypot(p.x, p.y) > R - 0.011 || noFuso(p, 0) || !cabe(p, l)) return;
    const m = new THREE.Matrix4().compose(p, noEixoZ(giro), V(e, e * longa, e));
    mitos.push({ p, m, cor: tons[mitos.length % 3], e });
    const c = chave(p.x, p.y); grade.set(c, [...(grade.get(c) ?? []), { p, l }]);
  };
  // agregados de retículo liso cercados de mitocôndrias, mais comuns na periferia
  const ALVO = 0.6; // um deles fica onde a câmera chega
  for (let i = 0; i < 400 && reticulo.length < 30; i++) {
    const p = i ? polar(R - 0.045 - r() * 0.13, r() * PI2) : polar(R - 0.045, ALVO + 0.012), t = 0.0165 * (0.8 + r() * 0.35);
    if (noFuso(p, 0.03) || centros.some((c) => c.distanceTo(p) < 0.075)) continue;
    centros.push(p); reticulo.push({ p, m: new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), V(t, t, t)), t });
  }
  for (let i = 0; i < 400 && vesiculas.length < 46; i++) {
    const p = i ? polar(Math.sqrt(r()) * (R - 0.03), r() * PI2) : polar(R - 0.024, ALVO - 0.045), t = 0.0062 * (0.8 + r() * 0.5);
    if (noFuso(p, 0.015) || centros.some((c) => c.distanceTo(p) < 0.045)) continue;
    centros.push(p); vesiculas.push({ p, m: new THREE.Matrix4().compose(p, RETO, V(t, t, t)), t });
  }
  for (const { p, t } of [...reticulo, ...vesiculas]) { const q = Math.round((t + 0.0045) * PI2 / 0.0092), a0 = r() * 6; for (let i = 0; i < q; i++) { const a = a0 + i / q * PI2; mito(polar(t + 0.0045, a, (r() - 0.4) * 0.002).add(V(p.x, p.y, 0)), -a + Math.PI / 2, true); } }
  const livre = (p, folga) => [...reticulo, ...vesiculas].every((x) => Math.hypot(x.p.x - p.x, x.p.y - p.y) > x.t + folga);
  for (let i = 0; i < 9000 && mitos.length < 2600; i++) { const p = polar(Math.sqrt(r()) * R, r() * PI2, (r() - 0.5) * 0.002); if (livre(p, 0.008)) mito(p, r() * 6); }
  const capsula = (a, b) => new THREE.CapsuleGeometry(RE + E, 2 * MH, a, b), simples = new THREE.OctahedronGeometry(1, 0).scale(1, 1.35, 1);
  const cMito = campo('ov_mitocondrias', mitos, some('#ffffff', { escala: 1.4, relevo: 0.03 }), simples, [capsula(2, 7), capsula(5, 14)], 640);
  const emaranhado = mergeGeometries(Array.from({ length: 15 }, () => { // túbulos enovelados
    const d = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), pts = [-0.9, -0.35, 0.3, 0.9].map((h) => d.clone().multiplyScalar(h).add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.0)).clampLength(0, 0.9));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.1, 6);
  }));
  const azul = some('#86a4e6', { escala: 3, relevo: 0.03 }), cRet = campo('ov_reticulo', reticulo, azul, new THREE.IcosahedronGeometry(0.85, 1), [emaranhado, emaranhado], 8);
  const cVes = campo('ov_reticulo', vesiculas, some('#b4c8f5', { escala: 2 }), new THREE.IcosahedronGeometry(1, 0), [new THREE.SphereGeometry(1, 10, 7), new THREE.SphereGeometry(1, 24, 16)], 24);
  // grânulos corticais: perto de 9 a cada 10 µm, com 0,3 a 0,4 µm, logo abaixo da membrana
  const gran = [];
  for (let i = 0; i < 340; i++) { const a = (i + r() * 0.7) / 340 * PI2, p = polar(R - (0.5 + r() * r() * 0.7) * MU, a, (r() - 0.5) * 0.0015), t = (0.15 + r() * 0.05) * MU; gran.push({ p, m: new THREE.Matrix4().compose(p, RETO, V(t, t, t)) }); }
  const cGra = campo('ov_granulos', gran, some('#6b2f5c', { escala: 2 }), new THREE.OctahedronGeometry(1, 0), [new THREE.IcosahedronGeometry(1, 1), new THREE.IcosahedronGeometry(1, 3)], 160);
  // microvilosidades: 15 a cada 10 µm no contorno, e outras fileiras atrás, na superfície que o corte deixa ver
  const vilos = [];
  for (let k = 0; k < 15; k++) for (let i = 0; i < 566; i++) {
    const a = (i + (k % 2) / 2 + r() * 0.5) / 566 * PI2, z = -(k + (k ? r() * 0.5 : 0)) * 0.0078, d = V(Math.sin(a) * Math.sqrt(R * R - z * z), Math.cos(a) * Math.sqrt(R * R - z * z), z).normalize();
    const p = d.clone().multiplyScalar(R), torto = d.clone().add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.5)).normalize();
    vilos.push({ p, m: new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), torto), V(0.0008, (0.75 + r() * 0.45) * MU, 0.0008)) });
  }
  const dedo = new THREE.LatheGeometry([[1.25, -0.03], [1, 0.12], [0.95, 0.88], [0.62, 0.97], [0.001, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 6);
  const cVil = campo('ov_microvilos', vilos, some('#ffc3a6', { escala: 1 }), null, [new THREE.CylinderGeometry(0.6, 1.1, 1, 4, 1, true).translate(0, 0.5, 0), dedo], 900);
  for (const c of [cMito, cRet, cVes, cGra, cVil]) c.pecas.forEach((m) => por(m, 'ov_citoplasma'));

  // ----- mitocôndria que abre no lugar: redonda, com poucas cristas em arco -----
  const reta = { escala: 1, geometria: (x) => { x.computeVertexNormals(); return x; }, matriz: (p, e) => new THREE.Matrix4().compose(p, RETO, e) };
  const molde = interiorMitocondria(MH, reta, { reta: 4, quantos: 260, aneis: [[0.36, 0.06]], lista: [{ y: 0.42, lado: 1, ate: 0.3, arco: 0.2 }, { y: -0.1, lado: -1, ate: -0.06, arco: -0.06 }, { y: -0.46, lado: 1, ate: 0.26, arco: -0.17 }] });
  const tampaGeo = new THREE.CapsuleGeometry((RE + E) * 1.012, 2 * MH, 10, 28);
  const vagas = [0, 1].map(() => {
    const sumiu = { value: 0 }, grupo = new THREE.Group(), tampa = marcar(peca('ov_mitocondrias', tampaGeo, tecido('#fff', { escala: 1.4, relevo: 0.03, some: sumiu })), 'ov_citoplasma');
    tampa.userData.furo = () => sumiu.value > 0.5;
    const pecas = molde.map((m) => { const c = m.clone(); c.userData = { ...m.userData }; return marcar(c, 'ov_citoplasma'); });
    grupo.matrixAutoUpdate = false; grupo.add(tampa, ...pecas); base.add(grupo);
    return { some: sumiu, grupo, tampa, pecas, qual: -1, quer: 0 };
  });

  // ---------- o que muda conforme a câmera chega perto ----------
  let zona = null, feito = '';
  const X = V(0, 0, 0), para = V(0, 0, 0), alvoL = V(0, 0, 0), eixoFuso = V(0, FUSO, 0), mt = new THREE.Matrix4();
  /** Vira a face do corte para `de`, sem sair do eixo do fuso. */
  function virar(de) {
    const v = de.clone().addScaledVector(EIXO, -de.dot(EIXO));
    if (v.lengthSq() < 0.02) return;
    n.copy(v.normalize()); X.crossVectors(EIXO, n);
    base.quaternion.setFromRotationMatrix(mt.makeBasis(X, EIXO, n)); base.updateMatrixWorld(true);
  }
  virar(V(0, 0.12, 1));
  /** Onde a linha de visão encontra a face do corte. */
  const naFace = (o, dir) => { const c = dir.dot(n); if (c > -0.12) return null; const p = o.clone().addScaledVector(dir, -o.dot(n) / c); return p.length() < 1.04 ? p : null; };

  function atualizar(camera, alvo, k) {
    const d = camera.position.distanceTo(alvo), p = para.copy(camera.position).sub(alvo).divideScalar(d);
    if (!abre.value && d < 6 && p.dot(n) < 0.9) virar(p);
    const olhar = p.clone().negate(), h = naFace(camera.position, olhar), quer = h ? suave(4.8, 3.2, d) : 0;
    let mudou = andar(abre, quer, k), trocou = false;
    fechado.value = 1 - abre.value;
    const aberto = abre.value > 0;
    trocou = existe(dentro, aberto) || trocou;
    const foco = h ? base.worldToLocal(alvoL.copy(h)) : null, larga = camera.fov > 32, raio = d * Math.tan(camera.fov * Math.PI / 360) * Math.hypot(1, camera.aspect) * 1.25; // na nave a visão é larga e alcança o horizonte
    trocou = existe([corona], !(aberto && foco && d < 1.2 && foco.length() + raio < 1.02)) || trocou;
    trocou = existe([grosso], abre.value < 1) || trocou;
    trocou = existe([f.children[1], f.children[3]], d < 2.4) || trocou; // feixes presos aos cromossomos e cinetocoros: pequenos demais de longe

    // a mitocôndria mais perto do centro da tela abre
    const aMi = foco && aberto ? suave(0.11, 0.055, d) : 0;
    let qual = -1, dist = 0.02; const atual = vagas.find((v) => v.quer);
    if (aMi) mitos.forEach((m, i) => { let x = Math.hypot(m.p.x - foco.x, m.p.y - foco.y); if (atual?.qual === i) x *= 0.6; if (x < dist) { dist = x; qual = i; } });
    for (const v of vagas) v.quer = v.qual === qual && qual >= 0 ? aMi : 0;
    if (qual >= 0 && !vagas.some((v) => v.qual === qual)) {
      const v = vagas.find((x) => x.qual < 0);
      if (v) { v.qual = qual; v.quer = aMi; v.grupo.matrix.copy(mitos[qual].m); v.grupo.matrixWorldNeedsUpdate = true; v.grupo.updateMatrixWorld(true); v.tampa.material.color.copy(mitos[qual].cor); }
      mudou = true;
    }
    for (const v of vagas) {
      mudou = andar(v.some, v.quer, k) || mudou;
      if (v.qual >= 0 && !v.quer && !v.some.value) { v.qual = -1; mudou = true; }
      trocou = existe([v.tampa], v.qual >= 0 && v.some.value < 1) || trocou;
      trocou = existe(v.pecas, v.qual >= 0 && v.some.value > 0) || trocou;
    }

    // forma fina só perto do centro da tela; refaz quando a câmera anda o bastante
    if (aberto) {
      const perto = foco && d < (larga ? 2 : 1.1) ? raio * 1.25 : 0, passo = Math.max(larga ? 0.02 : 1e-4, perto * 0.16), fino = d < 0.24, bem = d < 0.7 || larga, usadas = vagas.map((v) => v.qual);
      const marca = perto ? `${Math.round(foco.x / passo)},${Math.round(foco.y / passo)},${Math.round(Math.log(perto) * 6)},${fino},${d < 0.7},${larga},${usadas}` : `longe${usadas}${d > 1.3}`;
      if (marca !== feito) {
        feito = marca; mudou = true;
        const f0 = foco ?? V(0, 0, 0), sem = new Set(usadas.filter((i) => i >= 0));
        cMito.atualizar(f0, bem ? perto : 0, fino, sem, d > 1.3, larga); cRet.atualizar(f0, perto && perto + 0.02, fino); cVes.atualizar(f0, larga && perto ? 3 : perto, fino && !larga); cGra.atualizar(f0, bem ? perto : 0, fino, null, false, larga); cVil.atualizar(f0, perto, fino);
      }
    }
    zona = !foco || abre.value < 0.5 ? null : vagas.some((v) => v.some.value > 0.5) ? 'ov_mito' : d > 1.1 ? null : foco.distanceTo(eixoFuso) < 0.125 ? 'ov_fuso_perto' : 'ov_interior';
    return { mudou: mudou || trocou, trocou };
  }

  /** Para onde a câmera viaja em cada parte. `de` é a direção atual da câmera, a partir do alvo. */
  function destino(id, de) {
    if (!abre.value) virar(de.clone().normalize());
    const mundo = (p) => base.localToWorld(p), dir = (x, y, z) => V(x, y, z).normalize().applyQuaternion(base.quaternion);
    const fora = polar(1, ALVO);
    if (id === 'ov_interior') return { alvo: mundo(polar(R - 0.012, ALVO)), dir: dir(fora.x * 0.3, fora.y * 0.3, 0.95), d: 0.27 };
    if (id === 'ov_fuso_perto') return { alvo: mundo(V(0, FUSO, 0)), dir: dir(0.12, 0.3, 0.95), d: 0.58 };
    if (id === 'ov_mito') {
      let m = mitos[0], x = Infinity;
      for (const q of mitos) { const y = q.p.distanceTo(polar(R - 0.05, ALVO - 0.03)) - q.e * 8; if (y < x) { x = y; m = q; } }
      return { alvo: mundo(m.p.clone()), dir: dir(0.1, 0.18, 0.97), d: 0.026 };
    }
    return null;
  }
  /** Para a nave: o ponto da face do corte à frente e abaixo dela, para o interior continuar aberto mesmo olhando para o horizonte. */
  function radar(pos, frente) {
    const h = pos.dot(n);
    if (!abre.value || h <= 0) { const d = pos.length(); return { alvo: V(0, 0, 0), d: Math.max(0.05, d), guia: true }; }
    const pe = pos.clone().addScaledVector(n, -h), ao = frente.clone().addScaledVector(n, -frente.dot(n)), desce = -frente.dot(n);
    const anda = Math.min(2.2 * h, desce > 0.05 ? h * ao.length() / desce : Infinity);
    if (ao.lengthSq() > 1e-6) pe.addScaledVector(ao.normalize(), anda);
    if (pe.length() > 1) pe.setLength(1);
    return { alvo: pe, d: pe.distanceTo(pos), guia: true, piso: pos.clone().addScaledVector(n, -h).length() < 1.02 ? { d: h, normal: n } : null };
  }
  return {
    grupo: g, atualizar, destino, radar, minimo: 0.009, get zona() { return zona; },
    /** O gesto de aproximar mira a face do corte, mesmo antes de ela abrir. */
    mira(o, dir) { if (!abre.value) virar(dir.clone().negate()); return naFace(o, dir); },
  };
}
