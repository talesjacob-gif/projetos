// Confere, triângulo a triângulo, se os volumes de uma cena se atravessam. Roda na página, chamado por testes/tela.cjs.
import * as THREE from 'three';

const ZONA = 0.88; // a zona pelúcida vai de 0,88 a 1 do raio dela
/** Peças que são uma coisa só, ou que no corpo se atravessam de verdade. */
const JUNTAS = [
  ['fe_penetra', 'ov_zona'], // é o espermatozoide que está atravessando a zona
  ['tu_tubulos', 'tu_rede'], ['tu_septos', 'tu_rede'], ['tu_eferentes', 'tu_rede'], ['tu_eferentes', 'epididimo'], ['epididimo', 'ducto_deferente'], ['fo_cumulus', 'fo_granulosa'], // o cumulus é a granulosa em volta do ovócito
  ...['od_medula', 'jo_primordiais', 'od_crescimento', 'od_maduro', 'od_luteo'].flatMap((x) => [['od_cortex', x], ['od_albuginea', x]]), ['od_cortex', 'od_albuginea'], // embutidos no córtex e dentro da casca
  ...['tu_septos', 'tu_tubulos', 'tu_rede', 'tu_eferentes'].map((x) => ['tu_albuginea', x]), ...['fo_granulosa', 'fo_antro', 'fo_cumulus', 'fo_ovocito'].map((x) => ['fo_teca', x]), ['fo_antro', 'fo_granulosa'], ['fo_antro', 'fo_cumulus'], ['fo_antro', 'fo_ovocito'], // dentro da casca e da cavidade, que são abertas na frente
  ...[['tb_lamina', 'tb_epitelio'], ['tb_lamina', 'tb_circular'], ['tb_circular', 'tb_longitudinal'], ['tb_longitudinal', 'tb_serosa'], ['istmo_tuba', 'ampola_tuba'], ['ampola_tuba', 'infundibulo_tuba'], ['infundibulo_tuba', 'fimbrias'], ['fimbrias', 'tb_pregas'], ['ampola_tuba', 'tb_pregas'], ['infundibulo_tuba', 'tb_pregas'], ['te_lamina', 'te_vasos'], ['te_lamina', 'te_ciliada'], ['te_lamina', 'te_secretora'], ['te_lamina', 'te_intercalar']], // camadas que encostam uma na outra, ou vasos embutidos
  ...[['ut_miometrio', ['ut_perimetrio', 'ut_endometrio', 'istmo_utero']], ['ut_endometrio', ['ut_cavidade', 'istmo_utero', 'colo_utero']], ['istmo_utero', ['ut_perimetrio', 'colo_utero']], ['colo_utero', ['ut_cavidade']], ['istmo_tuba', ['ut_perimetrio', 'ut_miometrio', 'ut_endometrio', 'ut_cavidade']]].flatMap(([x, t]) => t.map((y) => [x, y])), // um órgão só: regiões vizinhas, e a tuba que entra por todas
  ...['en_funcional', 'en_basal', 'ut_miometrio'].flatMap((x, i, t) => [...t.slice(i + 1), 'en_glandulas', 'en_epitelio', 'en_espirais', 'en_retas'].map((y) => [x, y])), ['en_epitelio', 'en_glandulas'], ['en_espirais', 'en_retas'], // glândulas e artérias embutidas no estroma
  ['ee_estroma', 'ee_ciliada'], ['ee_estroma', 'ee_secretora'], ['ee_estroma', 'en_espirais'],
  // no testículo, um canal continua no outro, e os septos saem do mediastino
  ['fu_microtubulos', 'fu_cromossomos'], ['fu_microtubulos', 'fu_cinetocoros'], ['fu_cinetocoros', 'fu_cromossomos'], // as fibras se prendem ao cromossomo
  ...['ts_gonia', 'ts_citos', 'ts_espermatides', 'ts_barreira'].map((x) => ['ts_sertoli', x]), // encaixadas na célula de Sertoli
  ['em_muller', 'em_canal'], ['em_wolff', 'em_mesonefro'], ['em_gonada', 'em_mesonefro'], ['em_gonada', 'em_gubernaculo'], ['em_wolff', 'em_vesicula'], ...['em_wolff', 'em_muller', 'em_canal', 'em_prostata'].map((x) => ['em_seio', x]), // um nasce do outro ou chega a ele
];
const UNIDAS = new Set(['istmo_tuba', 'ampola_tuba', 'infundibulo_tuba', 'fimbrias', 'tb_pregas', 'tb_serosa', 'tb_longitudinal', 'tb_circular', 'tb_lamina', 'tb_epitelio', 'te_ciliada', 'te_secretora', 'te_intercalar', 'te_lamina', 'te_vasos', 'ut_perimetrio', 'ut_miometrio', 'ut_endometrio', 'ut_cavidade', 'istmo_utero', 'colo_utero', 'en_epitelio', 'en_glandulas', 'en_funcional', 'en_basal', 'en_espirais', 'en_retas', 'ee_ciliada', 'ee_secretora', 'ee_secrecao', 'ee_estroma', 'fo_teca', 'tu_albuginea', 'tu_septos', 'tu_tubulos', 'tu_rede', 'tu_eferentes', 'epididimo', 'ducto_deferente', 'od_cortex', 'od_medula', 'od_albuginea', 'jo_primordiais', 'od_crescimento', 'od_maduro', 'od_luteo', 'fo_granulosa', 'fo_cumulus', 'fo_ovocito', 'em_gonada', 'em_wolff', 'em_muller', 'em_mesonefro', 'em_gubernaculo', 'em_canal', 'em_seio', 'em_prostata', 'em_vesicula', 'ts_gonia', 'ts_citos', 'ts_espermatides', 'ts_espermatozoides', 'ts_sertoli', 'ts_parede', 'ts_leydig', 'fe_penetra', 'fe_espermatozoides', 'im_endometrio', 'im_sincicio', 'ov_fuso', 'fu_microtubulos']); // partes do mesmo corpo
/** Quem pode estar inteiro dentro de quem. */
const DENTRO = [
  ['tb_epitelio', 'tb_serosa'], ['ut_endometrio', 'ut_perimetrio'], ['ut_cavidade', 'ut_perimetrio'], ['ut_cavidade', 'ut_miometrio'],
  ...['em_gonada', 'em_wolff', 'em_muller', 'em_mesonefro', 'em_gubernaculo', 'em_seio', 'em_canal', 'em_coracao', 'em_figado', 'em_intestino', 'em_coluna'].map((x) => [x, 'em_corpo']),
  ['zi_pronucleos', 'zi_celula'], ['zi_celula', 'zi_celula'], ['zi_pronucleos', 'zi_pronucleos'],
  ['cl_blastomeros', 'cl_blastomeros'], ['ov_fuso', 'ov_citoplasma'], ['fu_microtubulos', 'ov_citoplasma'], ['fu_cromossomos', 'ov_citoplasma'], ['fu_cinetocoros', 'ov_citoplasma'], ['ov_citoplasma', 'ov_citoplasma'],
];

function solidos(pecas) {
  const r = [], v = new THREE.Vector3(), mt = new THREE.Matrix4();
  for (const m of pecas) {
    if (m.userData.fora || m.userData.mole) continue; // os cílios se dobram sobre as vizinhas
    m.updateWorldMatrix(true, false);
    const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count;
    for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) {
      if (m.isInstancedMesh) { m.getMatrixAt(k, mt); if (!mt.elements[0] && !mt.elements[1] && !mt.elements[2]) continue; mt.premultiply(m.matrixWorld); } else mt.copy(m.matrixWorld);
      const t = new Float64Array(n * 3), cx = new THREE.Box3();
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(mt); v.toArray(t, i * 3); cx.expandByPoint(v); }
      r.push({ id: m.userData.id, t, cx });
    }
  }
  return r;
}
const naCaixa = (s, c) => {
  const r = [], { t } = s;
  for (let i = 0; i < t.length; i += 9) {
    let fora = false;
    for (let e = 0; e < 3 && !fora; e++) { const a = t[i + e], b = t[i + 3 + e], d = t[i + 6 + e], x = 'xyz'[e]; fora = Math.max(a, b, d) < c.min[x] || Math.min(a, b, d) > c.max[x]; }
    if (!fora) r.push(i);
  }
  return r;
};
/** O segmento p-q fura o triângulo que começa em k? Devolve a fração do caminho, ou null. */
function fura(t, k, p, q, reta = false) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], a = [t[k + 3] - t[k], t[k + 4] - t[k + 1], t[k + 5] - t[k + 2]], b = [t[k + 6] - t[k], t[k + 7] - t[k + 1], t[k + 8] - t[k + 2]];
  const h = [d[1] * b[2] - d[2] * b[1], d[2] * b[0] - d[0] * b[2], d[0] * b[1] - d[1] * b[0]], det = a[0] * h[0] + a[1] * h[1] + a[2] * h[2];
  if (Math.abs(det) < 1e-9 * Math.hypot(...a) * Math.hypot(...b) * Math.hypot(...d)) return null; // no mesmo plano, encosta mas não fura: o resto seria arredondamento
  const s = [p[0] - t[k], p[1] - t[k + 1], p[2] - t[k + 2]], u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det;
  if (u < 0 || u > 1) return null;
  const c = [s[1] * a[2] - s[2] * a[1], s[2] * a[0] - s[0] * a[2], s[0] * a[1] - s[1] * a[0]], w = (d[0] * c[0] + d[1] * c[1] + d[2] * c[2]) / det;
  if (w < 0 || u + w > 1) return null;
  const f = (b[0] * c[0] + b[1] * c[1] + b[2] * c[2]) / det;
  return f >= 0 && (reta || f <= 1) ? f : null;
}
function superficiesCruzam(a, b) {
  const c = a.cx.clone().intersect(b.cx), A = naCaixa(a, c), B = naCaixa(b, c);
  const lado = (x, X, y, Y) => {
    const caixas = Y.map((j) => [0, 1, 2].flatMap((e) => [Math.min(y.t[j + e], y.t[j + 3 + e], y.t[j + 6 + e]), Math.max(y.t[j + e], y.t[j + 3 + e], y.t[j + 6 + e])]));
    for (const i of X) for (let e = 0; e < 3; e++) {
      const p = x.t.subarray(i + e * 3, i + e * 3 + 3), k = i + ((e + 1) % 3) * 3, q = x.t.subarray(k, k + 3);
      for (let n = 0; n < Y.length; n++) {
        const z = caixas[n];
        if ((p[0] < z[0] && q[0] < z[0]) || (p[0] > z[1] && q[0] > z[1]) || (p[1] < z[2] && q[1] < z[2]) || (p[1] > z[3] && q[1] > z[3]) || (p[2] < z[4] && q[2] < z[4]) || (p[2] > z[5] && q[2] > z[5])) continue;
        if (fura(y.t, Y[n], p, q) !== null) return true;
      }
    }
    return false;
  };
  return lado(a, A, b, B) || lado(b, B, a, A);
}
/** a está dentro de b? Vale quando as superfícies não se cruzam. */
function dentro(a, b) {
  if (!b.cx.containsBox(a.cx)) return false;
  const p = a.t.subarray(0, 3), q = [p[0] + 0.317, p[1] + 0.853, p[2] + 0.4142]; let n = 0;
  for (let k = 0; k < b.t.length; k += 9) if (fura(b.t, k, p, q, true) !== null) n++;
  return n % 2 === 1;
}
const par = (lista, a, b) => lista.some(([x, y]) => x === a && y === b);

export function conferir(pecas) {
  const s = solidos(pecas), ruins = new Map(), anotar = (t) => ruins.set(t, (ruins.get(t) ?? 0) + 1);
  let pares = 0;
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
    const a = s[i], b = s[j];
    if (!a.cx.intersectsBox(b.cx) || (a.id === b.id && (UNIDAS.has(a.id) || a.id === 'ov_zona')) || par(JUNTAS, a.id, b.id) || par(JUNTAS, b.id, a.id)) continue;
    pares++;
    if (superficiesCruzam(a, b)) anotar(`${a.id} atravessa ${b.id}`);
    else if (a.id === 'ov_zona' || b.id === 'ov_zona') continue; // a posição em relação à zona é conferida pelo raio, abaixo
    else if (dentro(a, b)) { if (!par(DENTRO, a.id, b.id)) anotar(`${a.id} dentro de ${b.id}`); } else if (dentro(b, a) && !par(DENTRO, b.id, a.id)) anotar(`${b.id} dentro de ${a.id}`);
  }
  // Em relação à zona: tudo por dentro da face interna, menos a corona e os espermatozoides, que ficam do lado de fora.
  const zonas = s.filter((x) => x.id === 'ov_zona'), raio = (x, f) => { let r = f === Math.min ? Infinity : 0; for (let i = 0; i < x.t.length; i += 3) r = f(r, Math.hypot(x.t[i], x.t[i + 1], x.t[i + 2])); return r; };
  const medidas = {};
  if (zonas.length) {
    const externo = Math.max(...zonas.map((z) => raio(z, Math.max))), interno = externo * ZONA;
    for (const x of s) {
      if (x.id === 'ov_zona' || x.id === 'fe_penetra') continue;
      const [de, ate] = [raio(x, Math.min), raio(x, Math.max)];
      if (['ov_corona', 'fe_espermatozoides'].includes(x.id)) { if (de < externo * 0.999) anotar(`${x.id} entra na zona`); } else if (ate > interno) anotar(`${x.id} chega a ${ate.toFixed(3)}, e a zona começa em ${interno.toFixed(3)}`);
      if (x.id.includes('polar')) (medidas.corpusculos ??= []).push([de, ate].map((n) => +n.toFixed(3)));
    }
  }
  return { pares, ruins: [...ruins].map(([t, n]) => (n > 1 ? `${t} (${n}×)` : t)), ...medidas };
}
