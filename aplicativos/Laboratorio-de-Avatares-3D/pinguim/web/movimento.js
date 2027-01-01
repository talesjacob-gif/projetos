import { Atuacao } from './expressoes.js'
// Matrizes em ordem de colunas, em coordenadas do Blender. Frente em -Y.
const { sin, cos, PI, exp, abs, max, min } = Math,
  rad = PI / 180
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x))
const sm = (x) => ((x = clamp(x)), x * x * (3 - 2 * x))
const rise = (t, a, b) => sm((t - a) / (b - a))
const pulse = (t, a, b, c) => rise(t, a, b) * rise(t, c, b)
const win = (t, a, b, c, d) => rise(t, a, b) * rise(t, d, c)
const blend = (a, b, t) => a + (b - a) * t
const chase = (a, b, d, k) => blend(a, b, 1 - exp(-d * k))
const T = (x = 0, y = 0, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]
const S = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]
function X(d) {
  const c = cos(d * rad),
    s = sin(d * rad)
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]
}
function Y(d) {
  const c = cos(d * rad),
    s = sin(d * rad)
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]
}
function Z(d) {
  const c = cos(d * rad),
    s = sin(d * rad)
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
}
const mul = (a, b) => {
  const p = Array(16)
  for (let j = 0; j < 16; j += 4)
    for (let i = 0; i < 4; i++)
      p[i + j] = a[i] * b[j] + a[i + 4] * b[j + 1] + a[i + 8] * b[j + 2] + a[i + 12] * b[j + 3]
  return p
}
const M = (...args) => args.reduce(mul)
const pt = (a, x, y, z) => [0, 1, 2].map((i) => a[i] * x + a[i + 4] * y + a[i + 8] * z + a[i + 12])
const at = (x, y, z, ...args) => M(T(x, y, z), ...args, T(-x, -y, -z))
const interp = (a, b, k) => a.map((v, i) => blend(v, b[i], k))
const sides = [
  [-1, '.D'],
  [1, '.E'],
]

// Os dois contatos são armazenados no chão, fora do sistema móvel da bacia.
// Ao parar, o último pé se junta ao anterior em vez de cortar a passada.
export class Passos {
  constructor() {
    this.left = 0
    this.right = 0
    this.distance = 0
    this.count = 0
    this.step = null
    this.on = false
    this.drive = 0
    this.weight = 0
    this.periodo = 0.437
  }
  start() {
    const n = this.count++,
      s = n % 2 ? 1 : -1
    const lead = s > 0 ? this.left : this.right,
      from = s > 0 ? this.right : this.left
    const stride = 0.421 + 0.029 * sin(n * 1.793) + 0.018 * sin(n * 0.874)
    const to = this.on ? lead + stride : lead
    this.step = {
      s,
      from,
      to,
      elapsed: 0,
      duration:
        (abs(from - lead) < 0.02 ? 0.562 : this.periodo) +
        0.023 * cos(n * 1.713) +
        (!this.on ? 0.068 : 0),
    }
  }
  tick(dt) {
    if (!this.step && this.on) this.start()
    if (this.step) {
      this.step.elapsed += dt
      if (this.step.elapsed >= this.step.duration) {
        const { s, to, elapsed, duration } = this.step
        if (s === 1) this.right = to
        else this.left = to
        this.step = null
        if (this.on || abs(this.left - this.right) > 0.001) {
          this.start()
          this.step.elapsed = elapsed - duration
        }
      }
    }
    let u = 0,
      s = 0,
      lift = 0,
      footL = this.left,
      footR = this.right,
      rolling = 0
    const a = this.step
    if (a) {
      u = clamp(a.elapsed / a.duration)
      s = a.s
      const h = clamp((u - 0.158) / 0.747)
      const travel = blend(a.from, a.to, sm(h))
      if (s === 1) footR = travel
      else footL = travel
      this.distance =
        (a.from + a.to) * 0.25 +
        (s === 1 ? this.left : this.right) * 0.5 +
        (u - 0.5) * (a.to - a.from) * 0.5
      const ramp = s === 1 ? this.left : this.right
      if (abs(a.from - ramp) < 0.02)
        this.distance = blend(a.from, (a.to + ramp) * 0.5, u * u * (2 - u))
      if (abs(a.to - ramp) < 0.02)
        this.distance = blend((a.from + ramp) * 0.5, a.to, u + u * u * (1 - u))
      lift = sin(PI * h) ** 1.45
      rolling = sin(2 * PI * h) * lift
    } else this.distance = this.left
    this.drive = chase(this.drive, a ? 1 : 0, dt, a ? 10 : 6)
    const sway = -s * sin(PI * u)
    this.weight = chase(this.weight, sway, dt, 30)
    const bob = this.drive * (0.076 * lift - 0.023 * cos(2 * PI * u))
    return {
      speed: this.drive,
      dist: this.distance,
      sway: this.weight,
      bob,
      s,
      u,
      lift,
      rolling,
      left: this.distance - footL,
      right: this.distance - footR,
    }
  }
}
export class Filhote {
  constructor(names) {
    this.names = names
    this.time = 0
    this.gait = new Passos()
    this.atuacao = new Atuacao()
    this.aderecos = true
    this.touch = null
    this.events = { asas: -10, pulo: -10, carinho: -10, oi: -10 }
    this.angle = 0
    this.alert = 0
    this.gesture = 0
    this.gazeX = 0
    this.gazeY = 0
    this.neckX = 0
    this.neckY = 0
    this.lean = 0
    this.bend = 0
    this.tip = 0
    this.mats = new Float32Array(names.length * 16)
    this.wait = null
    this.orbit = false
    this.baseAngle = 0
    this.expand = 0
  }
  expressao(nome) {
    this.atuacao.tocar(nome, this.time)
  }
  action(key) {
    if (key === 'andar') {
      if (this.wait === 'andar') {
        this.wait = null
        return
      }
      if (this.time - this.events.pulo < 1.18 || this.time - this.events.asas < 2.1) {
        this.wait = 'andar'
        return
      }
      this.gait.on = !this.gait.on
      this.wait = null
    } else if (key === 'asas' || key === 'pulo') {
      this.gait.on = false
      if (
        this.gait.step ||
        this.time - this.events.pulo < 1.18 ||
        this.time - this.events.asas < 2.1
      )
        this.wait = key
      else {
        this.wait = null
        this.events[key] = this.time
      }
    } else if (this.time - this.events[key] > (key === 'carinho' ? 1.12 : 0.65))
      this.events[key] = this.time
  }
  update(dt, viewDt = dt) {
    const t = (this.time += dt),
      m = {},
      g = this.gait.tick(dt)
    if (
      this.wait &&
      !this.gait.step &&
      t - this.events.pulo >= 1.18 &&
      t - this.events.asas >= 2.1
    ) {
      const key = this.wait
      this.wait = null
      this.action(key)
    }
    const e = this.atuacao.quadro(t)
    const a = t - this.events.asas,
      j = t - this.events.pulo,
      h = t - this.events.carinho,
      q = t - this.events.oi
    const air = clamp((j - 0.384) / 0.454),
      jump = 4 * air * (1 - air),
      dip = pulse(j, 0, 0.254, 0.384) + pulse(j, 0.838, 0.953, 1.26)
    const spread = win(a, 0.11, 0.72, 1.33, 2.06),
      flap = win(j, 0.232, 0.445, 0.65, 1.03)
    const smile = win(h, 0, 0.28, 0.65, 1.38),
      hello = pulse(q, 0, 0.22, 0.76)
    const { speed, sway, bob, lift, rolling } = g
    const slow = sin(t * 2.41 + 0.41 * sin(t * 1.54)),
      breath = slow + 0.2 * sin(4.82 * t - 0.2)
    // Pequenas sacadas não sincronizadas com a respiração.
    const r = t % 11.71
    const dx =
      -0.56 * win(r, 1.7, 1.8, 2.4, 2.51) +
      0.63 * win(r, 4.47, 4.57, 5.31, 5.52) -
      0.28 * win(r, 8.48, 8.61, 9.23, 9.35)
    const dy =
      0.2 * win(r, 1.72, 1.82, 2.38, 2.54) -
      0.39 * win(r, 4.47, 4.6, 5.25, 5.61) +
      0.4 * win(r, 6.6, 6.74, 7.15, 7.27)
    const target = this.touch
    const sx = target
      ? clamp(target.x - 0.83 * speed, -1.21, 1)
      : dx * (1 - speed * 0.72) * (1 - e.foco)
    const sy = target ? target.y : dy * (1 - speed * 0.68) * (1 - e.foco)
    this.alert = chase(this.alert, target ? 1 : 0, dt, target ? 13 : 3.1)
    this.gesture = smile * 0.3 + hello * 0.72
    this.gazeX = chase(this.gazeX, sx, dt, 35)
    this.gazeY = chase(this.gazeY, sy, dt, 35)
    this.neckX = chase(this.neckX, this.gazeX, dt, 9)
    this.neckY = chase(this.neckY, this.gazeY, dt, 8)
    this.lean = chase(this.lean, this.neckX, dt, 4.6)
    const angle = this.orbit ? this.baseAngle : 34 * speed
    this.angle = chase(this.angle, angle, this.orbit || !dt ? viewDt : dt, 10)
    this.expand = chase(
      this.expand,
      max(win(a, 0, 0.48, 1.58, 2.19), win(j, 0, 0.242, 0.86, 1.3)),
      dt,
      16,
    )
    const turn = 2.77 * sway + 5.6 * this.lean,
      roll = 3.87 * sway + 0.59 * sin(t * 1.94)
    const side =
      -0.097 * (1 - e.foco) * (1 - speed) + 0.236 * sway + 0.044 * this.lean + 0.015 * sin(t * 2.41)
    const up = 0.53 * jump + bob - 0.143 * dip + 0.018 * breath + 0.027 * spread + 0.035 * hello
    const pelvis = M(T(side, -0.038 * speed, up), at(0, 0, 1.28, Z(turn), Y(roll), X(1.53 * speed)))
    const scale =
      0.008 * breath - 0.066 * dip + 0.029 * jump + 0.023 * spread - 0.03 * smile + e.peito
    const chest = M(
      pelvis,
      at(
        0,
        0,
        1.42,
        Y(1.87 * (1 - e.foco) * (1 - speed) + 0.85 * sway + 2.4 * this.lean + e.balanco),
        X(1.64 * speed + 7 * dip - 4.1 * spread + 2.3 * hello),
        S(1 - scale * 0.46, 1 - scale * 0.3 + 0.009 * breath, 1 + scale),
      ),
    )
    m.Raiz = T()
    m.Bacia = pelvis
    m.Peito = chest
    // A pequena inclinação de curiosidade cede à ação, ao toque e à marcha.
    const curioso = (1 - e.foco) * (1 - speed) * (1 - this.alert)
    const yaw =
      5.28 * curioso + 37 * this.neckX + 1.83 * sin(1.72 * t) + 1.31 * sway + 3 * smile + e.virar
    const nod =
      0.6 -
      2.69 * curioso +
      e.erguer +
      (24 - 8 * spread - 7 * jump) * this.neckY +
      1.14 * breath +
      0.76 * sin(t * 3.51) +
      15 * spread +
      11 * jump -
      13 * dip +
      8 * smile +
      9 * hello -
      1.61 * lift
    const tilt =
      (6.86 + 4.8 * cos(t * 1.19)) * curioso +
      1.15 * sway +
      7.41 * this.lean -
      9 * smile -
      4 * hello +
      e.tombar
    const center = pt(chest, 0, -0.19, 4.18)
    center[0] += -0.011 * curioso + 0.076 * this.neckX
    center[1] += e.recuo - 0.042 * smile - 0.036 * hello
    center[2] += 0.027 * breath + 0.045 * spread - 0.075 * smile
    // Na antecipação, as bochechas se alargam e a testa desce.
    // Cabeça encaixada entre os ombros. O ventre já vem arredondado do Blender.
    const alturaRosto = 1.018 + 0.69 * e.esticar
    center[2] += 0.146
    const head = M(
      T(...center),
      Z(yaw),
      X(-nod),
      Y(tilt),
      S(1.055 - 0.55 * e.esticar, 1.06 - 0.38 * e.esticar, alturaRosto),
      T(0, 0.19, -4.18),
    )
    m['Cabeça'] = head
    m['Pescoço'] = interp(chest, head, 0.46)
    const open =
      pulse(q, 0.01, 0.16, 0.35) +
      pulse(q, 0.4, 0.48, 0.64) +
      0.59 * pulse(a, 0.49, 0.78, 1.35) +
      0.63 * pulse(j, 0.31, 0.52, 0.798) +
      0.23 * smile
    const abertura = min(1.28, open + e.boca)
    const macas = e.macas + 0.78 * smile + 0.12 * hello
    const inflar = e.inflar + 0.38 * smile
    const testa = e.testa + 0.34 * hello + 0.16 * this.alert
    m.Bico = M(head, at(0, -1.096, 4.192, X(abertura * 36)))
    // Também usados na pele junto à comissura e no volume sob a mandíbula.
    this.rosto = [macas, abertura, e.torcer, inflar]
    this.expressaoOlhos = [e.pupila, e.inclinarPena, e.giro, e.brilho]
    this.palpebras = []

    this.feicoes = [e.pena, e.franzir, e.bico - 0.65 * smile, e.cor + 0.52 * smile]
    this.efeitos = [e.lingua, this.aderecos ? e.sono : 0, e.flutuar, e.abrir]
    this.detalhes = [
      e.pedra,
      this.aderecos ? e.brilho : 0,
      max(smile, e.arco),
      this.aderecos ? e.giro : 0,
    ]
    this.tip = chase(this.tip, tilt, dt, 10)
    m.Espiral = M(
      head,
      at(
        0.04,
        -0.281,
        5.214,
        Y(1.16 * (this.tip - tilt) + 2.24 * sway),
        X(3 * breath - 12 * jump + 6 * dip + e.topete),
      ),
    )
    const bl = t % 10.53
    this.look = [
      0.48 * this.gazeX + 0.26 * (this.gazeX - this.neckX) + 0.61 * e.olharX,
      0.49 * this.gazeY + 0.2 * (this.gazeY - this.neckY) + 0.56 * e.olharY,
    ]
    this.bend = chase(this.bend, sway, dt, 11)
    this.feet = []
    for (const [s, l] of sides) {
      const bt = bl + 0.009 * s
      const blink = max(
        ...[1.28, 3.62, 3.96, 6.32, 9.67].map(
          (x) => (1 - e.foco) * pulse(bt, x - 0.074, x, x + 0.116),
        ),
        clamp(e.fechar + s * e.defasagem),
        smile,
        pulse(j, 0.145, 0.242, 0.348),
        pulse(j, 0.838, 0.935, 1.085),
      )
      // A abertura recorta a córnea sem esmagar a pupila durante o piscar.
      const abrir =
        e.abrir +
        0.135 * hello +
        0.042 * jump +
        0.077 * this.alert +
        0.042 * s * this.lean -
        0.057 * max(0, -this.neckY)
      this.palpebras.push(blink, abrir)
      const lado = s * e.torcer
      const subir = macas + 0.56 * lado
      const volume = inflar + 0.27 * lado
      const arco = testa - 0.55 * lado
      // As três regiões se sobrepõem na mesma malha, com a máscara e os fios.
      m['Bochecha' + l] = M(
        head,
        T(
          s * (0.093 * volume + 0.036 * subir),
          -0.096 * volume - 0.027 * subir,
          0.113 * subir - 0.028 * abertura,
        ),
      )
      m['Testa' + l] = M(
        head,
        T(s * (0.043 * arco - 0.038 * e.franzir), -0.061 * e.franzir + 0.024 * arco, 0.103 * arco),
        at(s * 0.44, -0.82, 4.73, Y(-s * 14 * e.franzir)),
      )
      m['Órbita' + l] = M(
        head,
        T(
          s * (0.023 * subir - 0.029 * e.franzir),
          -0.033 * abrir - 0.01 * volume,
          0.044 * subir + 0.055 * arco - 0.018 * blink,
        ),
      )
      // A ponta segue o ombro com atraso. O lado livre abre para contrabalançar.
      const wa = a - 0.056 * s,
        wj = j - 0.022 * s
      const stretch = win(wa, 0.11, 0.72, 1.33, 2.06)
      const spreadAngle = 52 * stretch + 54 * flap + 13 * pulse(j, 0.865, 1.02, 1.27)
      const ab =
        1.12 +
        speed * 8.43 -
        4.02 * s * this.bend +
        spreadAngle +
        e.asas +
        s * e.assimetriaAsas +
        4.1 * smile +
        hello * 11 +
        0.97 * sin(2.73 * t + 0.52 * s)
      const fore =
        -1 +
        10 * s * this.bend -
        3 * speed +
        9 * stretch +
        8 * flap +
        5 * smile +
        2.25 * sin(2.11 * t + 0.39 * s)
      // Primeiro leva a nadadeira para a frente, depois aproxima a ponta do rosto.
      // Avança o cotovelo ao cobrir os olhos. A pedrinha usa uma altura menor.
      const proteger = rise(e.levantar, 0.54, 0.94)
      const espiar = s === -1 ? proteger * max(0, -e.defasagem) : 0
      const cobrir = e.levantar * (1 + (s === 1 ? 0.17 * min(0, e.defasagem) : 0))
      // A articulação desliza sobre o tórax arredondado. Compensar a
      // elevação na abertura evita um segundo pico no meio da nadadeira.
      const descer = 0.24 * rise(ab, 1, 64)
      const arm = M(
        chest,
        T(0, -0.437 * proteger - 0.23 * espiar, -descer + 0.094 * proteger),
        at(
          s * 1.135,
          -0.105,
          3.06,
          X(-129 * cobrir),
          Y(s * ((47 - 4 * e.levantar) * e.juntar - ab)),
          X(fore),
          Z(-s * (12 * stretch + 4 * speed + 6 * flap + 19 * cobrir)),
        ),
      )
      const late = win(wa - 0.104, 0.11, 0.72, 1.33, 2.06)
      m['Asa' + l] = arm
      m['Ponta' + l] = M(
        T(0, -0.108 * proteger + 0.12 * espiar, 0.032 * proteger),
        arm,
        at(
          s * 1.535,
          -0.19,
          2.17,
          Y(
            s *
              (1 +
                4 * speed +
                19 * (stretch - late) -
                8 * late +
                14 * win(wj, 0.28, 0.48, 0.64, 0.92)),
          ),
          X(-3 * speed + 3 * s * sway),
          Z(-9 * s * late),
        ),
      )
      const active = s === g.s,
        raise = active ? lift : 0
      const kick = (active ? 16 * rolling : 0) + 9 * jump
      const off = s > 0 ? g.right : g.left
      const foot = M(
        T(0, off, 0.54 * jump + 0.178 * raise),
        at(s * 0.61, -0.28, 0.02, X(kick), Y(-s * (2.7 * raise + 3 * jump)), Z(s * 2.71 * raise)),
      )
      m['Pé' + l] = foot
      m['Dedos' + l] = M(foot, at(s * 0.68, -0.62, 0.06, X(-7 * raise + 5 * jump)))
      m['Coxa' + l] = interp(pelvis, foot, 0.48)
      m['Tornozelo' + l] = interp(pelvis, foot, 0.86)
      this.feet.push(pt(foot, s * 0.63, -0.39, 0.02))
    }
    this.largura = 4.96 + 2.38 * this.expand + 0.42 * g.speed + 0.38 * this.gesture + 0.035 * e.asas
    this.altura = 7.34 + 0.97 * this.expand
    this.height = up
    this.g = g
    this.pose = m
    this.jump = jump
    this.spread = spread
    this.names.forEach((name, i) => this.mats.set(m[name], i * 16))
  }
}
