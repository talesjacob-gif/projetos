# Gera os sons do teste por código (sem gravações de terceiros).
# Rodar: python3 ferramentas/gerar_sons.py  (cria os arquivos em sons/)
import math, random, struct, wave, os

TAXA = 22050
random.seed(7)
PASTA = os.path.join(os.path.dirname(__file__), "..", "sons")


def salvar(nome, amostras, vol=0.8):
    pico = max(1e-6, max(abs(a) for a in amostras))
    with wave.open(os.path.join(PASTA, nome), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(TAXA)
        w.writeframes(b"".join(struct.pack("<h", int(a / pico * vol * 32767)) for a in amostras))


def env(t, dur, ataque=0.008, queda=0.06):
    if t < ataque:
        return t / ataque
    if t > dur - queda:
        return max(0.0, (dur - t) / queda)
    return 1.0


def silaba(f0_ini, f0_fim, dur, formantes=((420, 1.0), (2400, 0.55), (3100, 0.25))):
    """Uma sílaba de voz fofa: harmônicos realçados perto das formantes do 'i'."""
    out = []
    fase = 0.0
    for i in range(int(dur * TAXA)):
        t = i / TAXA
        p = t / dur
        # sobe um pouco e cai, como "hi"
        f0 = f0_ini + (f0_fim - f0_ini) * p + 120 * math.sin(math.pi * p)
        f0 *= 1 + 0.02 * math.sin(2 * math.pi * 28 * t)
        fase += 2 * math.pi * f0 / TAXA
        s = 0.0
        for k in range(1, 9):
            fk = f0 * k
            g = sum(a * math.exp(-((fk - fc) / 380.0) ** 2) for fc, a in formantes) + 0.08 / k
            s += g * math.sin(k * fase)
        sopro = (random.random() * 2 - 1) * 0.35 * max(0.0, 1 - t / 0.02)
        out.append((s + sopro) * env(t, dur, 0.006, dur * 0.45))
    return out


def risada(base, n, nome):
    out = []
    for j in range(n):
        f = base * (1 - 0.06 * j) + random.uniform(-25, 25)
        out += silaba(f, f * 0.86, random.uniform(0.085, 0.11))
        out += [0.0] * int(random.uniform(0.045, 0.07) * TAXA)
    salvar(nome, out, 0.7)


def gelatina():
    # "bloim": som de gelatina batendo e balançando
    out = []
    dur = 0.42
    fase = 0.0
    for i in range(int(dur * TAXA)):
        t = i / TAXA
        f = 150 + 260 * math.exp(-t * 9) + 45 * math.sin(2 * math.pi * 17 * t) * math.exp(-t * 5)
        fase += 2 * math.pi * f / TAXA
        s = math.sin(fase) + 0.3 * math.sin(2 * fase)
        baque = (random.random() * 2 - 1) * math.exp(-t * 70) * 0.5
        out.append((s * math.exp(-t * 7.5) + baque) * min(1, t / 0.004))
    salvar("gelatina.wav", out, 0.85)


def toque():
    out = []
    dur = 0.09
    fase = 0.0
    for i in range(int(dur * TAXA)):
        t = i / TAXA
        f = 520 + 700 * (t / dur)
        fase += 2 * math.pi * f / TAXA
        out.append(math.sin(fase) * math.exp(-t * 35) * min(1, t / 0.003))
    salvar("toque.wav", out, 0.6)


def lingua():
    out = []
    dur = 0.13
    fase = 0.0
    ant = 0.0
    for i in range(int(dur * TAXA)):
        t = i / TAXA
        p = t / dur
        f = 280 + 1700 * p * p
        fase += 2 * math.pi * f / TAXA
        r = random.random() * 2 - 1
        ant = ant * 0.6 + r * 0.4
        out.append((0.6 * math.sin(fase) + 0.5 * ant) * math.sin(math.pi * p))
    salvar("lingua.wav", out, 0.6)


def engolir():
    out = []
    dur = 0.2
    fase = 0.0
    for i in range(int(dur * TAXA)):
        t = i / TAXA
        f = 320 * math.exp(-t * 6) + 90
        fase += 2 * math.pi * f / TAXA
        out.append(math.sin(fase) * math.sin(math.pi * t / dur) ** 0.7)
    salvar("engolir.wav", out, 0.75)


def uiii():
    # gritinho de susto ao cair
    out = []
    dur = 0.34
    fase = 0.0
    for i in range(int(dur * TAXA)):
        t = i / TAXA
        p = t / dur
        f = 650 + 520 * p + 25 * math.sin(2 * math.pi * 9 * t)
        fase += 2 * math.pi * f / TAXA
        s = 0.0
        for k in range(1, 7):
            fk = f * k
            g = math.exp(-((fk - 2300) / 500.0) ** 2) * 0.6 + math.exp(-((fk - 700) / 300.0) ** 2) + 0.05
            s += g * math.sin(k * fase)
        out.append(s * env(t, dur, 0.02, 0.12))
    salvar("uiii.wav", out, 0.55)


def zumbido():
    # 1 segundo que repete sem emenda: 190 ciclos e 6 ondulações inteiras
    out = []
    n = TAXA
    for i in range(n):
        t = i / n
        fase = 2 * math.pi * (190 * t + 0.8 / (2 * math.pi) * math.sin(2 * math.pi * 6 * t))
        serra = sum(math.sin(k * fase) / k for k in range(1, 7))
        out.append(serra * (0.75 + 0.25 * math.sin(2 * math.pi * 12 * t)))
    salvar("zumbido.wav", out, 0.5)


os.makedirs(PASTA, exist_ok=True)
risada(980, 5, "risada1.wav")
risada(1080, 4, "risada2.wav")
risada(900, 6, "risada3.wav")
gelatina()
toque()
lingua()
engolir()
uiii()
zumbido()
print("sons ok")
