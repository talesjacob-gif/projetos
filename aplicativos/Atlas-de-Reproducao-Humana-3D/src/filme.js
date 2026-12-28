// Filme em linha do tempo: do folículo à implantação, numa imagem só. O embrião fica no centro e o corpo passa por ele.
// O tempo `t` é o dia contado da fecundação. De -1 a 0 está o que vem antes, sem escala. Modelo esquemático: o embrião aparece muito aumentado.
import * as THREE from 'three';
import { tecido } from './materiais.js';
import { V, sorteio, direcoes, varias, criarCena, espermatozoide } from './celulas.js';

const PI = Math.PI, mix = THREE.MathUtils.lerp;
const entre = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Valor no instante t, por pontos [t, valor], com passagem suave. */
const curso = (t, ps) => { let i = 0; while (i < ps.length - 2 && t > ps[i + 1][0]) i++; return mix(ps[i][1], ps[i + 1][1], entre(ps[i][0], ps[i + 1][0], t)); };
const FORA = new THREE.Matrix4().makeScale(0, 0, 0);

/** Superfície que se refaz: `forma(u, v)` devolve o ponto. */
function malha(id, nu, nv, material) {
  const g = new THREE.BufferGeometry(), p = new Float32Array((nu + 1) * (nv + 1) * 3), ix = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(ix); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Mesh(g, material); m.userData.id = id;
  m.refazer = (forma) => {
    for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k += 3) forma(i / nu, j / nv).toArray(p, k);
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
    return m;
  };
  return m;
}
const mostrar = (o, sim) => o.traverse((m) => { if (m.isMesh) { m.userData.fora = !sim; m.visible = sim; } });

// ---------- o caminho ----------
const RUMO = [[-1, 0], [-0.62, 0], [-0.42, 6], [-0.2, 10.5], [0.1, 13], [1.2, 15], [2, 18], [3, 22], [4.1, 27], [5, 31.5], [6, 35], [7, 35.4]];
const CHAO = -2.7, PISO = 26; // altura do endométrio e onde ele começa
const raioDaTuba = (x) => curso(x, [[5, 4.6], [7.5, 3.1], [14, 2.75], [19, 1.75], [24, 1.7], [PISO, 2.7], [PISO + 3, 6]]);

/** Ovário em corte: o folículo cresce e se abre. */
function ovario(g) {
  const O = V(-3.3, 0, 0), R = 7, s = sorteio(3), carne = tecido('#8f4f44', { amplo: true, escala: 1.6, relevo: 0.05 }), pele = tecido('#a8645a', { amplo: true, escala: 2.2 });
  const fora = (a) => { const b = Math.cos(a) * -O.x; return -b + Math.sqrt(b * b + R * R - O.x * O.x); }; // do centro do folículo até a face do ovário
  let F = 0.62, abre = 0;
  const borda = (a) => { const l = Math.min(a, PI * 2 - a) - abre; return abre ? mix(F + 0.12, fora(a), 1 - Math.exp(-l * 5)) : fora(a); }; // na abertura, a parede fica fina
  const corte = malha('jo_foliculo', 120, 5, carne), parede = malha('jo_foliculo', 64, 28, pele), casca = malha('jo_foliculo', 48, 10, carne);
  const dirs = direcoes(620).filter((d) => d.z < 0.04), granulosa = varias('jo_foliculo', new THREE.SphereGeometry(1, 7, 5), tecido('#d9a273', { escala: 3 }), dirs.map(() => FORA));
  // a reserva: folículos que ainda não cresceram, na mesma face
  const lugares = [];
  for (let n = 0; n < 4000 && lugares.length < 90; n++) { const a = s() * PI * 2, r = Math.sqrt(s()) * 7, p = V(O.x + Math.cos(a) * r, Math.sin(a) * r, 0.03); if (Math.hypot(p.x, p.y) > 1.15 && r < 6.5 && lugares.every((q) => q.distanceTo(p) > 0.72)) lugares.push(p); }
  const reserva = [varias('jo_primordiais', new THREE.SphereGeometry(1, 12, 8), tecido('#d9a273', { escala: 4 }), lugares.map(() => FORA)), varias('jo_primordiais', new THREE.SphereGeometry(1, 12, 8), tecido('#f0a48d', { escala: 4 }), lugares.map(() => FORA))];
  g.add(corte, parede, casca, granulosa, ...reserva);
  const q = new THREE.Quaternion(), m = new THREE.Matrix4();
  return (t) => {
    F = curso(t, [[-1, 0.62], [-0.66, 3.1], [-0.4, 2.9], [0, 2.7]]);
    abre = 0.62 * entre(-0.66, -0.56, t);
    corte.refazer((u, v) => { const a = mix(abre, PI * 2 - abre, u), r = mix(F * 0.97, borda(a), v); return V(Math.cos(a) * r, Math.sin(a) * r, -0.05 * Math.sin(v * PI)); });
    parede.refazer((u, v) => { const a = mix(abre, PI, v), b = PI + u * PI, r = F * (1 + 0.012 * Math.sin(a * 9 + b * 5)); return V(Math.cos(a) * r, Math.sin(a) * Math.cos(b) * r, Math.sin(a) * Math.sin(b) * r); });
    casca.refazer((u, v) => { const a = mix(abre, PI * 2 - abre, u), r = borda(a); return V(Math.cos(a) * r, Math.sin(a) * r, -v * 1.6).sub(V(Math.cos(a), Math.sin(a), 0).multiplyScalar(v * v * 0.9)); });
    lugares.forEach((p, i) => { const k = entre(F + 0.15, F + 0.5, Math.hypot(p.x, p.y)); [0.27, 0.19].forEach((r, j) => reserva[j].setMatrixAt(i, k < 0.02 ? FORA : m.compose(V(p.x, p.y, 0.03 + j * 0.09), q, V(r, r, r * 0.55).multiplyScalar(k)))); }); // o folículo que cresce ocupa o lugar dos vizinhos
    for (const r of reserva) { r.instanceMatrix.needsUpdate = true; r.computeBoundingSphere(); r.computeBoundingBox(); }
    const e = 0.125 * Math.min(1, F / 1.6);
    dirs.forEach((d, i) => granulosa.setMatrixAt(i, Math.acos(d.x) < abre + 0.06 ? FORA : m.compose(V(0, 0, 0).addScaledVector(d, F - e * 0.7), q, V(e, e, e).multiplyScalar(1 + 0.2 * Math.sin(i * 7)))));
    granulosa.instanceMatrix.needsUpdate = true; granulosa.computeBoundingSphere(); granulosa.computeBoundingBox();
  };
}

/** Tuba uterina aberta: só a metade de trás, com as pregas. Largas e altas na ampola, baixas no istmo. */
function tuba(g) {
  const rosa = tecido('#8c2f38', { amplo: true, escala: 1.5, relevo: 0.07 }), musculo = tecido('#6b2229', { amplo: true, escala: 2 });
  const prega = (x, b) => { const alta = mix(0.3, 0.1, entre(13, 20, x)) * mix(1, 0, entre(PISO - 1, PISO + 3, x)); return 1 - alta * (0.55 * Math.abs(Math.sin(b * 5.5 + 0.35 * Math.sin(x * 0.9))) ** 1.6 + 0.3 * Math.abs(Math.sin(b * 13 + x * 0.5))) * Math.sin(Math.min(1, Math.min(b, PI - b) / 0.25) * PI / 2); };
  // no fim, a parede de cima se abre para a cavidade do útero e a de baixo encontra o endométrio
  const raio = (x, b) => { const r = raioDaTuba(x), baixo = (1 - Math.cos(b)) / 2; return x > PISO - 2 ? mix(r, Math.min(r, -CHAO), baixo) : r; };
  const ponto = (x, b, k = 1) => { const r = raio(x, b) * k, franja = x < 6.5 ? 0.35 * Math.sin(b * 16) * (6.5 - x) : 0; return V(x + franja, Math.cos(b) * r, -Math.sin(b) * r); };
  const dentro = malha('jo_tuba', 170, 72, rosa).refazer((u, v) => { const b = v * PI, x = mix(5, PISO + mix(3, 0.3, (1 - Math.cos(b)) / 2) + 0.12 * Math.sin(b * 9), u); return ponto(x, b, prega(x, b)); });
  g.add(dentro);
  for (const lado of [0, PI]) g.add(malha('jo_tuba', 120, 6, musculo).refazer((u, v) => { const x = mix(5.4, PISO + (lado ? 0 : 3), u), p = ponto(x, lado); p.y *= 1 + v * (0.5 + 9 * entre(22.4, PISO, x)) / raioDaTuba(x); /* junto do útero, a parede muscular é grossa */ p.z = 0.01 - 0.1 * v * v; return p; }));
}

/** Endométrio em corte. A superfície cede em volta do embrião. */
function utero(g) {
  const carne = tecido('#96413f', { amplo: true, escala: 1.7, relevo: 0.06 }), X0 = PISO - 0.4, X1 = 46, s = sorteio(8);
  const topo = (x, z) => CHAO + (0.1 * Math.sin(x * 1.7 + z) + 0.06 * Math.sin(x * 3.9 - z * 2)) * entre(PISO, PISO + 2, x);
  const cima = malha('im_endometrio', 130, 44, carne), frente = malha('im_endometrio', 130, 8, tecido('#a9524d', { amplo: true, escala: 1.7, relevo: 0.04 }));
  const gl = tecido('#d99a86', { escala: 5 }), ar = tecido('#c8202f', { escala: 5 });
  for (let x = PISO + 1.5; x < X1 - 1; x += 1.35) {
    if (Math.abs(x - 35.4) < 1.5) continue;
    const y = topo(x, 0), c = new THREE.CatmullRomCurve3([V(x, y + 0.03, 0.02), V(x + 0.1, y - 0.9, 0.05), V(x - 0.1, y - 1.9, 0.05), V(x + 0.08, y - 3, 0.02)]), m = new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.1, 8), gl);
    m.userData.id = 'im_endometrio'; g.add(m);
  }
  for (let x = PISO + 2.1; x < X1 - 1; x += 1.35) {
    const alto = Math.abs(x - 35.4) < 1.6 ? 1.9 : 0.7 + s() * 0.3, pts = Array.from({ length: 70 }, (_, i) => { const k = i / 69; return V(x + Math.sin(k * 34) * 0.1, CHAO - 5 + k * (5 - alto), 0.03 + Math.cos(k * 34) * 0.06); });
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 110, 0.042, 5), ar); m.userData.id = 'im_endometrio'; g.add(m);
  }
  g.add(cima, frente);
  let antes = null;
  /** `c` é o centro do embrião e `P`, o vão em volta dele. */
  return (c, P) => {
    const chave = `${c.x.toFixed(3)} ${c.y.toFixed(3)} ${P.toFixed(3)}`; if (chave === antes) return; antes = chave;
    const cede = (x, z) => { const y = topo(x, z), d = (x - c.x) ** 2 + z * z, k = P * (1 + 0.04 * Math.sin(x * 9)); return d < k * k ? Math.min(y, c.y - Math.sqrt(k * k - d)) : y; };
    const passo = (u) => mix(X0, X1, u);
    cima.refazer((u, v) => { const x = passo(u);
      if (v < 0.6) { const z = -((v / 0.6) ** 1.5) * 4.6; return V(x, cede(x, z), z); }
      const k = (v - 0.6) / 0.4, a = Math.min(1, k / 0.3) * PI / 2; // no fundo, a parede sobe: é o outro lado da cavidade
      return V(mix(X0 - 1, X1, u), topo(x, -4.6) + (1 - Math.cos(a)) * 1.6 + Math.max(0, k - 0.3) / 0.7 * 9, -4.6 - Math.sin(a) * 1.6 + 0.25 * Math.sin(x * 1.3 + k * 7) * k);
    });
    frente.refazer((u, v) => { const x = passo(u), y = cede(x, 0); return V(x, mix(y, CHAO - 5, v), 0); });
  };
}

export function criarFilme() {
  const grupo = new THREE.Group(), fundo = new THREE.Group(), centro = new THREE.Group(); grupo.add(fundo, centro);
  const partes = { ovario: new THREE.Group(), tuba: new THREE.Group(), utero: new THREE.Group() }; fundo.add(...Object.values(partes));
  const crescer = ovario(partes.ovario), ceder = utero(partes.utero); tuba(partes.tuba);

  // ---------- as fases do embrião ----------
  const fases = {}, zonas = [];
  for (const id of ['fecundacao', 'zigoto', 'c2', 'c4', 'c8', 'morula', 'blastocisto', 'implantacao']) {
    const g = criarCena(id).grupo, tirar = []; fases[id] = g;
    g.traverse((m) => { const x = m.userData.id; if (x === 'ov_zona' || x === 'fe_penetra' || x === 'fe_espermatozoides' || (id === 'implantacao' && x === 'im_endometrio')) tirar.push(m); if (x === 'ov_zona' && id === 'c2') zonas.push(m); });
    tirar.forEach((m) => m.removeFromParent()); centro.add(g);
  }
  const zona = new THREE.Group(); zona.add(...zonas); centro.add(zona);
  const doId = (g, id) => { const r = []; g.traverse((m) => { if (m.isMesh && m.userData.id === id) r.push(m); }); return r; };
  // cada célula nova sai do lugar da célula-mãe
  const celulas = { c2: 2, c4: 2, c8: 2, morula: 1 }, divide = {};
  let maes = [V(0, 0, 0)], raioMae = 0.74;
  for (const [id, por] of Object.entries(celulas)) {
    const ms = doId(fases[id], id === 'morula' ? 'mo_celulas' : 'cl_blastomeros'), r = { c2: 0.47, c4: 0.4, c8: 0.33, morula: 0.3 }[id], uso = maes.map(() => 0), lim = Math.ceil(ms.length / por / maes.length);
    const itens = []; for (let i = 0; i < ms.length; i += por) { const fim = ms[i].position.clone(), k = maes.map((m, j) => [uso[j] >= lim ? 99 : m.distanceTo(fim), j]).sort((a, b) => a[0] - b[0])[0][1]; uso[k]++; for (let j = 0; j < por; j++) itens.push({ m: ms[i + j], fim, de: maes[k], nucleo: j === 1 }); }
    const cresce = Math.min(1.5, raioMae / r) * 0.94;
    divide[id] = (k) => itens.forEach(({ m, fim, de, nucleo }) => { m.position.lerpVectors(de, fim, k); m.scale.setScalar(nucleo ? mix(0.8, 1, k) : mix(cresce, 1, k)); });
    maes = itens.filter((x) => !x.nucleo).map((x) => x.fim); raioMae = r;
  }
  const pro = doId(fases.zigoto, 'zi_pronucleos').map((m) => ({ m, fim: m.position.clone(), lado: Math.sign(m.position.x) }));
  const casca = doId(fases.blastocisto, 'bl_trofoblasto')[0], massa = doId(fases.blastocisto, 'bl_embrioblasto').map((m) => ({ m, fim: m.position.clone() })), cavidade = doId(fases.blastocisto, 'bl_cavidade')[0];
  const sincicio = doId(fases.implantacao, 'im_sincicio')[0], POUSO = 0.62 / 0.884; // raio do blastocisto na implantação

  // ---------- corona e espermatozoides ----------
  const janela = V(0.2, 0.15, 0.97).normalize(), s = sorteio(17);
  const nuvem = [1.12, 1.33, 1.55].flatMap((r, i) => direcoes(130 - i * 25).filter((d) => d.dot(janela) < 0.56).map((d) => ({ d, r: r + (s() - 0.5) * 0.08, e: 0.115 + s() * 0.03, solta: s() })));
  const corona = varias('ov_corona', new THREE.SphereGeometry(1, 8, 6), tecido('#f2c879', { escala: 3 }), nuvem.map(() => FORA)); corona.frustumCulled = false; centro.add(corona);
  const nadam = [[-0.78, 0.1, 0.62], [-0.2, -0.9, 0.4], [0.9, -0.35, 0.3], [-0.95, -0.4, -0.1], [0.55, 0.1, 0.85], [-0.6, 0.8, 0.05], [0.85, 0.5, -0.3], [0.2, 0.95, 0.3], [-0.45, -0.75, -0.4], [0.6, -0.7, 0.35], [0.95, 0.15, 0.1], [-0.15, 0.6, 0.78], [-0.75, 0.5, -0.4]].map((v, i) => {
    const e = espermatozoide(i ? 'fe_espermatozoides' : 'fe_penetra', i ? undefined : ['#3ee6a8', '#d6f58a', '#2fb98a', '#a5f0d2']), dir = V(...v).normalize();
    e.grupo.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().negate()); centro.add(e.grupo);
    return { ...e, dir, atraso: i ? 0.03 + s() * 0.12 : 0, fase: s() * 6, vem: V(1, (s() - 0.5) * 1.6, 0.5 + s() * 0.8) }; // eles vêm do lado do útero
  });
  const fuso = doId(fases.fecundacao, 'ov_fuso');

  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), p = V(0, 0, 0);
  let agora = -1;
  function tempo(t) {
    agora = t;
    // chegada ao endométrio: desce, encosta pelo polo do embrioblasto e afunda
    const entra = entre(6.2, 7, t);
    const x = curso(t, RUMO), y = curso(t, [[-1, 0], [4.4, 0], [5.3, 0.15], [5.6, 0.2], [6.15, CHAO + 0.74], [6.3, CHAO + 0.7], [7, CHAO + 0.06]]);
    fundo.position.set(-x, -y, 0);
    mostrar(partes.ovario, t < -0.2); if (t < -0.2) crescer(t);
    mostrar(partes.tuba, t > -0.68 && t < 5.1);
    mostrar(partes.utero, t > 2); if (t > 2) ceder(V(x, y, 0), 0.7 + 0.17 * entra);

    const tam = curso(t, [[-1, 0.2], [-0.7, 1], [0, 1]]); centro.scale.setScalar(tam); // o ovócito cresce junto com o folículo
    // uma fase de cada vez; a seguinte começa na forma em que a anterior terminou
    const fase = t < 0.42 ? 'fecundacao' : t < 1.4 ? 'zigoto' : t < 2 ? 'c2' : t < 3 ? 'c4' : t < 4 ? 'c8' : t < 5 ? 'morula' : t < 6.12 ? 'blastocisto' : 'implantacao';
    for (const [id, g] of Object.entries(fases)) mostrar(g, id === fase);
    if (fase === 'fecundacao') { if (t < -0.75) fuso.forEach((m) => { m.userData.fora = true; }); }
    if (fase === 'zigoto') { const k = entre(0.45, 1.2, t); pro.forEach(({ m, fim, lado }) => { m.position.copy(fim).add(p.set(lado * 0.27 * (1 - k), -lado * -0.18 * (1 - k), 0)); }); }
    const ini = { c2: 1.4, c4: 2, c8: 3, morula: 4 }[fase]; if (ini) divide[fase](entre(ini, ini + 0.3, t));
    if (fase === 'blastocisto') {
      const k = entre(5, 5.45, t); // o líquido entra e empurra as células para um lado
      casca.scale.setScalar(mix(0.86, 1, k)); cavidade.scale.setScalar(Math.max(0.05, k)); massa.forEach(({ m, fim }) => { m.position.copy(fim).multiplyScalar(mix(0.5, 1, k)); m.scale.setScalar(mix(1.5, 1, k)); });
      fases.blastocisto.scale.setScalar(mix(1, POUSO, entre(5.75, 6.1, t))); fases.blastocisto.rotation.z = PI * entre(5.35, 6, t);
    }
    if (fase === 'implantacao') { const k = entre(6.15, 6.95, t); sincicio.userData.fora = k < 0.02; sincicio.scale.setScalar(mix(0.84, 1, k)); }
    // a zona fica para trás quando o blastocisto sai dela
    const sai = entre(5.6, 6.1, t); mostrar(zona, sai < 0.98);
    zona.scale.setScalar(mix(1, 1.06, entre(5, 5.45, t)) * (1 - 0.25 * sai)); zona.position.set(-3.2 * sai, 1.5 * sai, -0.6 * sai);

    const solta = entre(-0.1, 0.3, t); mostrar(corona, t < 0.34);
    if (t < 0.34) { nuvem.forEach(({ d, r, e, solta: z }, i) => { const longe = solta * (0.7 + z * 2.4), k = e * (1 - entre(0.6, 1, solta)); corona.setMatrixAt(i, k < 0.004 ? FORA : m4.compose(p.copy(d).multiplyScalar(r + longe).add(V(-longe * 0.8, 0, 0)), q0, V(k, k, k))); }); corona.instanceMatrix.needsUpdate = true; }
    nadam.forEach((n, i) => {
      const chega = entre(-0.24 + n.atraso, 0.1 + n.atraso, t), vai = i ? entre(0.42, 0.9, t) : 0, dentro = i ? 0 : entre(0.12, 0.4, t);
      const viva = t > -0.24 + n.atraso && (i ? vai < 0.97 : t < 0.5); mostrar(n.grupo, viva); if (!viva) return;
      n.grupo.position.copy(n.dir).multiplyScalar(mix(1.14, 0.66, dentro)).addScaledVector(n.vem, (1 - chega) * 7).add(p.set(-5 * vai, -1.2 * vai, 0));
      n.grupo.scale.setScalar(0.165 * (1 - 0.6 * (i ? 0 : entre(0.36, 0.5, t))));
    });
    animar(relogio);
    grupo.updateMatrixWorld(true);
  }
  let relogio = 0;
  /** As caudas batem mesmo com o filme parado. */
  function animar(s) { relogio = s; if (agora < -0.25 || agora > 0.9) return false; nadam.forEach((n) => { if (n.grupo.children[0].visible) n.ondular(s * 1.4 + n.fase); }); return true; }
  tempo(-1);
  return { grupo, tempo, animar, quando: { jo_foliculo: -0.75, jo_primordiais: -1, ov_corona: -0.8, ov_citoplasma: -0.3, ov_fuso: -0.3, ov_polar1: -0.3, jo_tuba: -0.1, fe_penetra: 0.15, fe_espermatozoides: 0.15, ov_zona: 1, zi_celula: 1, zi_pronucleos: 1, zi_polares: 1, cl_blastomeros: 2.5, mo_celulas: 4.6, bl_embrioblasto: 5.5, bl_trofoblasto: 5.5, bl_cavidade: 5.5, im_endometrio: 7, im_sincicio: 7, im_cito: 7, im_embrioblasto: 7 } };
}
