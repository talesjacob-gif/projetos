// Formação dos órgãos internos no embrião, da semana 6 à 12, na mesma imagem. Modelo esquemático feito por código, visto de frente.
// Na semana 6 os dois sexos são iguais. Cada ducto é um tubo que muda de caminho e de espessura conforme a semana.
import * as THREE from 'three';
import { tecido, membrana } from './materiais.js';
import { V, peca, varias } from './celulas.js';

const SEMANAS = [6, 8, 10, 12], ALTO = 0.22; // o desenho sobe um pouco, para ficar no centro da tela
const entre = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const mix = THREE.MathUtils.lerp;
/** Valor na semana pedida, a partir dos valores nas semanas 6, 8, 10 e 12. */
function na(t, v) {
  const k = Math.min(2.9999, Math.max(0, (t - SEMANAS[0]) / 2)), i = Math.floor(k), f = k - i;
  const m = (a, b) => (Array.isArray(a) ? a.map((x, j) => m(x, b[j])) : mix(a, b, f));
  return m(v[i], v[i + 1]);
}

/** Tubo que se refaz sem criar geometria nova. `caminho(u)` devolve o ponto e `grossura(u)`, o raio. */
function tubo(id, material, n = 60, lados = 9) {
  const g = new THREE.BufferGeometry(), total = (n + 1) * (lados + 1), p = new Float32Array(total * 3), nor = new Float32Array(total * 3), ix = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < lados; j++) { const a = i * (lados + 1) + j, b = a + lados + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const cheio = Uint16Array.from(ix); g.setIndex(new THREE.BufferAttribute(cheio.slice(), 1)); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const m = peca(id, g, material), lado = V(0, 0, 0), cima = V(0, 0, 0), t = V(0, 0, 0), q = V(0, 0, 0);
  m.refazer = (caminho, grossura) => {
    const c = Array.from({ length: n + 1 }, (_, i) => caminho(i / n)); let maior = 0;
    lado.set(0, 0, 1); const raios = [];
    for (let i = 0, k = 0; i <= n; i++) {
      t.subVectors(c[Math.min(n, i + 1)], c[Math.max(0, i - 1)]).normalize();
      lado.addScaledVector(t, -lado.dot(t)); if (lado.lengthSq() < 1e-6) lado.set(1, 0, 0).addScaledVector(t, -t.x);
      lado.normalize(); cima.crossVectors(t, lado);
      const u = i / n, ponta = Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, Math.min(u, 1 - u) * n / 2.5)) ** 2)), r = Math.max(0, grossura(u)) * ponta; // pontas arredondadas
      maior = Math.max(maior, r); raios.push(r);
      for (let j = 0; j <= lados; j++, k += 3) {
        const a = (j / lados) * Math.PI * 2; q.copy(lado).multiplyScalar(Math.cos(a)).addScaledVector(cima, Math.sin(a));
        nor[k] = q.x; nor[k + 1] = q.y; nor[k + 2] = q.z; p[k] = c[i].x + q.x * r; p[k + 1] = c[i].y + q.y * r; p[k + 2] = c[i].z + q.z * r;
      }
    }
    // onde o ducto já sumiu não fica nem um fio: os triângulos desse trecho viram um ponto
    const faixa = lados * 6; for (let i = 0; i < n; i++) { const vale = raios[i] > 0.002 || raios[i + 1] > 0.002; for (let k = i * faixa; k < (i + 1) * faixa; k++) g.index.array[k] = vale ? cheio[k] : 0; }
    g.index.needsUpdate = true;
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    g.computeBoundingBox(); g.computeBoundingSphere();
    m.userData.fora = maior < 0.004; m.visible = !m.userData.fora;
  };
  return m;
}
const curva = (pontos, l) => { const c = new THREE.CatmullRomCurve3(pontos.map(([x, y, z]) => V(x * l, y, z)), false, 'centripetal'); return (u) => c.getPoint(u); };

// Caminhos do lado x > 0, de cima para baixo. O outro lado é o espelho.
const WOLFF = {
  comum: [[0.6, 0.76, 0], [0.66, 0.5, 0], [0.65, 0.2, 0], [0.57, -0.12, 0], [0.42, -0.4, -0.02], [0.27, -0.66, -0.04], [0.1, -0.93, 0.07]],
  f10: [[0.62, 0.76, 0], [0.7, 0.5, 0], [0.69, 0.2, -0.02], [0.6, -0.12, -0.02], [0.42, -0.4, -0.02], [0.27, -0.66, -0.04], [0.1, -0.93, 0.07]],
  f12: [[0.66, 0.76, 0], [0.78, 0.5, -0.02], [0.8, 0.2, -0.08], [0.7, -0.12, -0.1], [0.46, -0.4, -0.06], [0.27, -0.66, -0.04], [0.1, -0.93, 0.07]],
  m10: [[0.52, 0.42, 0.02], [0.66, 0.26, 0.03], [0.7, 0.02, 0.02], [0.6, -0.2, 0], [0.42, -0.42, -0.02], [0.27, -0.66, -0.04], [0.09, -0.94, 0.07]],
  m12: [[0.5, 0.215, 0.04], [0.715, 0.1, 0.05], [0.76, -0.14, 0.03], [0.62, -0.38, -0.05], [0.4, -0.36, -0.1], [0.24, -0.6, -0.06], [0.08, -0.95, 0.07]],
};
const MULLER = {
  cedo: [[0.76, 0.72, 0.05], [0.81, 0.46, 0.05], [0.79, 0.16, 0.08], [0.68, -0.12, 0.17], [0.44, -0.36, 0.18], [0.2, -0.55, 0.09], [0.056, -0.72, 0.02], [0.054, -0.88, 0.02]],
  f10: [[0.86, 0.46, 0.06], [0.86, 0.26, 0.07], [0.76, 0.06, 0.15], [0.6, -0.1, 0.18], [0.42, -0.2, 0.17], [0.26, -0.28, 0.06], [0.14, -0.35, 0.03], [0.06, -0.42, 0.02]],
  f12: [[0.86, 0.0, 0.1], [0.84, 0.15, 0.12], [0.72, 0.18, 0.15], [0.57, 0.09, 0.15], [0.42, -0.04, 0.1], [0.29, -0.14, 0.05], [0.18, -0.21, 0.03], [0.08, -0.28, 0.02]],
  m10: [[0.46, 0.58, 0.12], [0.58, 0.46, 0.15], [0.76, 0.26, 0.14], [0.78, 0.02, 0.12], [0.46, -0.34, 0.2], [0.2, -0.55, 0.07], [0.04, -0.78, 0.02], [0.03, -0.93, 0.02]],
  m12: [[0.4, 0.22, 0.12], [0.43, 0.07, 0.14], [0.7, 0.1, 0.2], [0.7, -0.12, 0.2], [0.44, -0.36, 0.13], [0.18, -0.55, 0.06], [0.02, -0.82, 0.02], [0.015, -0.95, 0.02]],
};
const GONADA = { // centro, tamanho e giro
  feminino: [[0.42, 0.36, 0.06, 0.1, 0.3, 0.1, -0.06], [0.43, 0.32, 0.06, 0.115, 0.27, 0.11, -0.1], [0.52, 0.16, -0.01, 0.12, 0.23, 0.11, -0.45], [0.6, -0.12, -0.04, 0.115, 0.21, 0.1, -1.15]],
  masculino: [[0.42, 0.36, 0.06, 0.1, 0.3, 0.1, -0.06], [0.42, 0.3, 0.06, 0.14, 0.25, 0.13, -0.04], [0.47, 0.13, 0.06, 0.16, 0.23, 0.14, 0], [0.52, -0.1, 0.05, 0.165, 0.23, 0.15, 0.06]],
};

// Abertura: o embrião inteiro, as camadas de dentro e, por fim, só os órgãos sexuais, na mesma imagem.
const NO_EMBRIAO = { em_corpo: '#e6ab93', em_coracao: '#c04a44', em_figado: '#9a4a3e', em_intestino: '#e0a58c', em_coluna: '#e6e2cf' };
/** `malhas` são as peças de modelos/embriao.glb, já na mesma medida dos ductos. */
function abertura(malhas, novo) {
  const pecas = malhas.map((x) => { const m = tecido(NO_EMBRIAO[x.name], { escala: 3, relevo: 0.012 }); m.vertexColors = Boolean(x.geometry.attributes.color); return novo(peca(x.name, x.geometry, m)); });
  const casca = novo(peca('em_corpo', malhas.find((x) => x.name === 'em_corpo').geometry, membrana('#f0c4b0', { centro: 0.07, borda: 0.62, curva: 1.9 })));
  casca.renderOrder = 3;
  const alfa = (m, a) => { m.userData.alfa = a; m.userData.fora = a < 0.01; m.visible = !m.userData.fora; };
  return (t) => {
    const abre = entre(4.3, 4.75, t);
    for (const m of pecas) alfa(m, m.userData.id === 'em_corpo' ? 1 - abre : m.userData.id === 'em_coluna' ? 1 - entre(5.55, 5.95, t) : 1 - entre(4.95, 5.3, t));
    alfa(casca, abre * (1 - entre(5.5, 5.95, t)));
  };
}

export function criarFormacao(sexo, malhas) {
  const g = new THREE.Group(), f = sexo === 'feminino', tudo = [];
  g.position.y = ALTO;
  const novo = (m, ...r) => { g.add(m); tudo.push(m); return r.length ? [m, ...r] : m; };
  const cor = { gonada: tecido('#f0c057', { escala: 9 }), wolff: tecido('#5aa9e6', { escala: 8 }), muller: tecido('#ee6f97', { escala: 8 }), canal: tecido('#c8446f', { escala: 7 }), meso: tecido('#7cc4c0', { escala: 9 }), seio: tecido('#e2d5b8', { escala: 6 }), guber: tecido('#b9a3dc', { escala: 12 }), prostata: tecido('#d98a4a', { escala: 14 }), vesicula: tecido('#3f78c9', { escala: 10 }) };
  const lados = [1, -1].map((l) => ({
    l,
    gonada: novo(peca('em_gonada', new THREE.SphereGeometry(1, 30, 24), cor.gonada)),
    wolff: novo(tubo('em_wolff', cor.wolff, f ? 60 : 200, f ? 9 : 8)), muller: novo(tubo('em_muller', cor.muller, 84, 10)),
    meso: Array.from({ length: 8 }, () => novo(tubo('em_mesonefro', cor.meso, 14, 6))),
    guber: novo(tubo('em_gubernaculo', cor.guber, 48, 8)), vesicula: f ? null : novo(tubo('em_vesicula', cor.vesicula, 50, 8)),
  }));
  const canal = f && novo(tubo('em_canal', cor.canal, 40, 18));
  // bexiga em cima, uretra embaixo: na frente dos ductos, que chegam por trás
  const perfil = [[0, -0.66], [0.07, -0.67], [0.13, -0.72], [0.155, -0.8], [0.135, -0.89], [0.085, -0.97], [0.068, -1.04], [0.066, -1.16], [0.074, -1.3], [0.05, -1.34], [0, -1.345]].map(([x, y]) => new THREE.Vector2(x, y));
  const seio = new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(36).map((v) => new THREE.Vector2(Math.max(0.002, v.x), v.y)).reverse(), 28); seio.normalizeNormals(); // a última volta do torno sai com a normal sem medida
  novo(peca('em_seio', seio, cor.seio, V(0, 0, 0.15)));
  const brotos = !f && novo(varias('em_prostata', new THREE.CapsuleGeometry(1, 2.4, 4, 9), cor.prostata, Array.from({ length: 18 }, () => new THREE.Matrix4())));

  const camadas = abertura(malhas, novo), giroX = new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), MEIO = V(0, 0.68, 1.05);
  const eixoZ = V(0, 0, 1), q = new THREE.Quaternion(), c = V(0, 0, 0);
  /** Refaz tudo para a semana t, de 6 a 12. De 4 a 6 é a aproximação, do embrião inteiro, de lado, até os órgãos, de frente. */
  let feita = null;
  function semana(quando) {
    const perto = entre(5.05, 6, quando), k = mix(Math.log(0.36), 0, perto), t = Math.max(6, quando);
    camadas(quando); g.scale.setScalar(Math.exp(k));
    g.quaternion.setFromAxisAngle(Y, mix(-1.02, 0, entre(4.75, 5.9, quando))).multiply(giroX.setFromAxisAngle(X, mix(-0.3, 0, perto)));
    g.position.copy(MEIO).multiplyScalar(-Math.exp(k) * (1 - perto)).applyQuaternion(g.quaternion); g.position.y += ALTO * perto;
    if (feita === t) return g.updateMatrixWorld(true); // na aproximação, os ductos ficam como na semana 6
    feita = t;
    const some = f ? entre(7.8, 11.6, t) : entre(7.6, 9.9, t); // o ducto que regride perde espessura aos poucos, em falhas
    const falhas = (u, k) => Math.max(0, 1 - some * (1.6 + 0.6 * Math.sin(u * 31 + k)));
    for (const { l, gonada, wolff, muller, meso, guber, vesicula } of lados) {
      const [x, y, z, a, b, d, giro] = na(t, GONADA[sexo]);
      gonada.position.set(x * l, y, z); gonada.scale.set(a, b, d); gonada.quaternion.setFromAxisAngle(eixoZ, giro * l);
      const w = curva(na(t, f ? [WOLFF.comum, WOLFF.comum, WOLFF.f10, WOLFF.f12] : [WOLFF.comum, WOLFF.comum, WOLFF.m10, WOLFF.m12]), l);
      const enrola = f ? 0 : entre(10, 12, t) * 0.034; // o alto do ducto se enovela: é o futuro epidídimo
      wolff.refazer((u) => { const p = w(u), k = enrola * entre(0, 0.05, u) * (1 - entre(0.42, 0.52, u)), v = u * 175; return p.add(V(Math.cos(v) * k, Math.sin(v * 0.5) * k * 0.35, Math.sin(v) * k)); },
        (u) => (f ? 0.03 * falhas(u, 2) : mix(0.03, u < 0.47 ? 0.0165 : 0.029, entre(9.6, 11.6, t)) * mix(1, 1.12, entre(8, 10, t))));
      const desce = mix(0.16, 1, entre(5.6, 8, t)), mu = curva(na(t, f ? [MULLER.cedo, MULLER.cedo, MULLER.f10, MULLER.f12] : [MULLER.cedo, MULLER.cedo, MULLER.m10, MULLER.m12]), l);
      const funil = (u) => 1 + 1.15 * (1 - entre(0, 0.09, u));
      const resto = (u) => Math.max(0.95 * (1 - entre(0.05, 0.1, u)), 0.6 * entre(0.9, 0.95, u)); // apêndice do testículo, em cima, e utrículo, embaixo
      muller.refazer((u) => mu(u * desce), f ? (u) => (0.034 + 0.008 * entre(10, 12, t)) * funil(u) : (u) => 0.034 * funil(u) * Math.max(falhas(u, 0), entre(8, 10, t) * resto(u)));
      const vive = f ? 1 - entre(7.4, 9.8, t) : 1 - 0.25 * entre(8, 12, t);
      meso.forEach((m, i) => { // túbulos em S, da gônada ao ducto de Wolff
        const u = f || t < 8 ? 0.06 + i * 0.066 : 0.06 + i * mix(0.066, 0.02, entre(8, 11.5, t)), fim = w(u), k = 0.78 - i * (f ? 0.2 : mix(0.2, 0.07, entre(8, 11.5, t)));
        const de = V(x * l + l * a * 0.8 * Math.sqrt(Math.max(0, 1 - k * k)), y + b * k * 0.93, z);
        const ondas = 0.028 * Math.min(1, de.distanceTo(fim) / 0.15);
        m.refazer((v) => { c.lerpVectors(de, fim, v); return V(c.x, c.y + Math.sin(v * Math.PI * 2) * ondas, c.z + Math.sin(v * Math.PI) * 0.03); }, () => 0.0125 * (f || i < 6 ? vive : vive * (1 - entre(8.5, 10.5, t))));
      });
      const s = Math.sin(giro * l), base = V(x * l + s * b * 0.92, y - Math.cos(giro) * b * 0.92, z), pe = V(0.66 * l, -1.02, 0.12), gr = f ? 0.017 : mix(0.017, 0.05, entre(8, 11.5, t)); // no masculino o gubernáculo incha
      guber.refazer((u) => { c.lerpVectors(base, pe, u); return V(c.x + l * 0.05 * Math.sin(u * Math.PI), c.y, c.z + (f ? 0.02 : mix(0.02, 0.15, entre(8.8, 10.4, t))) * Math.sin(u * Math.PI)); }, (u) => gr * (0.8 + 0.5 * u));
      if (vesicula) { const n = entre(10.8, 12, t), raiz = w(0.93); vesicula.refazer((u) => V(raiz.x + l * u * 0.2 * n, raiz.y + (u * 0.13 + Math.sin(u * 22) * 0.022 * u) * n, raiz.z - 0.03 + Math.cos(u * 22) * 0.02 * u * n), (u) => 0.026 * n * (0.7 + 0.5 * u)); }
    }
    if (canal) { // as partes de baixo se unem no meio: canal uterovaginal
      const n = entre(7.6, 9, t), alto = na(t, [-0.76, -0.74, -0.4, -0.24]), largo = na(t, [0.05, 0.06, 0.1, 0.15]);
      canal.refazer((u) => V(0, mix(alto, -0.93, u), 0.02), (u) => n * mix(0.066, 0.076, u) * 1.0 + n * (largo - 0.05) * (1 - entre(0.05, 0.5, u)));
    }
    if (brotos) {
      const n = entre(9, 11.6, t), m = new THREE.Matrix4();
      brotos.userData.fora = n < 0.02; brotos.visible = !brotos.userData.fora;
      for (let i = 0; i < brotos.count; i++) { const an = (i / 6) * Math.PI * 2 + Math.floor(i / 6) * 0.5, dir = V(Math.sin(an), 0.18 - Math.floor(i / 6) * 0.18, Math.cos(an)).normalize(), r = 0.02 * (0.4 + 0.6 * n); q.setFromUnitVectors(V(0, 1, 0), dir); brotos.setMatrixAt(i, m.compose(V(0, -1.04 - Math.floor(i / 6) * 0.06, 0.15).addScaledVector(dir, 0.055 + n * 0.045), q, V(r, r * (0.3 + 0.9 * n), r))); }
      brotos.instanceMatrix.needsUpdate = true; brotos.computeBoundingSphere(); brotos.computeBoundingBox();
    }
    g.updateMatrixWorld(true);
  }
  semana(6);
  return { grupo: g, semana, quando: { em_corpo: 4, em_coracao: 4.8, em_figado: 4.8, em_intestino: 4.8, em_coluna: 5.35, em_mesonefro: f ? 7 : 8, em_canal: 10, em_wolff: 8, em_prostata: 12, em_vesicula: 12 } };
}
