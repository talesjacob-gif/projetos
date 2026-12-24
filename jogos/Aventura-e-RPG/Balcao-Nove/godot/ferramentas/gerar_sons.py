# Gera todos os sons e as músicas do jogo, do zero, sem arquivos de fora.
# Uso: python3 ferramentas/gerar_sons.py   (dentro da pasta godot)
import math, random, wave, array, os

TAXA = 22050
random.seed(9)
PASTA = os.path.join(os.path.dirname(__file__), "..", "sons")


def vazio(seg):
    return [0.0] * int(seg * TAXA)


def salvar(nome, s, ganho=1.0):
    pico = max(1e-6, max(abs(x) for x in s))
    k = 0.89 / pico * ganho
    a = array.array("h", (int(max(-1.0, min(1.0, x * k)) * 32767) for x in s))
    with wave.open(os.path.join(PASTA, nome + ".wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(TAXA)
        w.writeframes(a.tobytes())
    print(nome, round(len(s) / TAXA, 1), "s")


def passa_baixa(s, corte):
    a = 1.0 - math.exp(-2.0 * math.pi * corte / TAXA)
    y = 0.0
    out = []
    for x in s:
        y += a * (x - y)
        out.append(y)
    return out


def passa_alta(s, corte):
    b = passa_baixa(s, corte)
    return [x - y for x, y in zip(s, b)]


def ruido(seg):
    return [random.uniform(-1, 1) for _ in range(int(seg * TAXA))]


def somar(dest, src, ini, vol=1.0):
    i0 = int(ini * TAXA)
    for i, x in enumerate(src):
        j = i0 + i
        if 0 <= j < len(dest):
            dest[j] += x * vol


def emendar(s, seg):
    # deixa o fim cair suavemente no começo para tocar em laço
    n = int(seg * TAXA)
    fim = s[-n:]
    corpo = s[:-n]
    for i in range(n):
        t = i / n
        corpo[i] = corpo[i] * t + fim[i] * (1 - t)
    return corpo


def nota(freq, dur, parciais=((1, 1.0), (2, 0.35), (3, 0.12)), decai=1.6, ataque=0.004, vol=1.0):
    n = int(dur * TAXA)
    out = [0.0] * n
    for mult, amp in parciais:
        f = freq * mult
        if f > TAXA / 2.2:
            continue
        w = 2 * math.pi * f / TAXA
        d = decai / (1 + 0.6 * (mult - 1))
        for i in range(n):
            t = i / TAXA
            env = min(1.0, t / ataque) * math.exp(-t / d)
            out[i] += amp * env * math.sin(w * i)
    return [x * vol for x in out]


def pad(freq, dur, vol=1.0):
    # acorde macio: senoides levemente desafinadas com entrada e saída lentas
    n = int(dur * TAXA)
    out = [0.0] * n
    for det, amp in ((1.0, 1.0), (1.003, 0.6), (0.997, 0.6), (2.0, 0.18)):
        w = 2 * math.pi * freq * det / TAXA
        fase = random.random() * 6.28
        for i in range(n):
            out[i] += amp * math.sin(w * i + fase)
    a = int(min(1.2, dur / 3) * TAXA)
    for i in range(n):
        e = 1.0
        if i < a:
            e = i / a
        elif i > n - a:
            e = (n - i) / a
        out[i] *= e * vol
    return out


def hz(nome):
    notas = {"C": -9, "C#": -8, "D": -7, "Eb": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "Ab": -1, "A": 0, "Bb": 1, "B": 2}
    oit = int(nome[-1])
    return 440.0 * 2 ** ((notas[nome[:-1]] + 12 * (oit - 4)) / 12)


# ---------- ambiente: sala quieta, chuva fina no telhado de vidro ----------
def ambiente():
    seg = 26
    base = passa_baixa(ruido(seg), 180)
    base = passa_baixa(base, 240)
    chuva = passa_alta(passa_baixa(ruido(seg), 3200), 900)
    s = vazio(seg)
    for i in range(len(s)):
        t = i / TAXA
        s[i] = base[i] * 2.2 + chuva[i] * (0.10 + 0.03 * math.sin(t * 0.7)) + 0.012 * math.sin(2 * math.pi * 100 * t)
    for _ in range(90):  # gotas soltas
        g = nota(random.uniform(1800, 3400), 0.05, ((1, 1.0),), decai=0.012, vol=random.uniform(0.03, 0.09))
        somar(s, g, random.uniform(0, seg - 0.1))
    salvar("ambiente", emendar(s, 2.0), 0.5)


# ---------- um trem partindo, longe ----------
def trem():
    seg = 11
    r = passa_baixa(passa_baixa(ruido(seg), 120), 160)
    s = vazio(seg)
    for i in range(len(s)):
        t = i / TAXA
        env = min(1.0, t / 1.5) * max(0.0, 1 - t / seg) ** 1.4
        s[i] = r[i] * 4.0 * env
    # batidas dos trilhos acelerando e sumindo
    t = 1.2
    passo = 0.9
    while t < seg - 0.5:
        v = 0.35 * max(0.0, 1 - t / seg) ** 1.2
        for off in (0.0, 0.11):
            c = passa_baixa(nota(70, 0.12, ((1, 1.0), (2.3, 0.5)), decai=0.04), 900)
            somar(s, c, t + off, v)
        t += passo
        passo = max(0.32, passo * 0.9)
    # apito distante
    for f in (hz("A4"), hz("C#5")):
        a = nota(f, 1.6, ((1, 1.0), (2, 0.3)), decai=3.0, ataque=0.15, vol=0.09)
        n = len(a)
        for i in range(n):
            a[i] *= min(1.0, (n - i) / (0.4 * TAXA))
        somar(s, a, 0.2)
    salvar("trem", s, 0.6)


def sino():
    s = nota(1760, 2.4, ((1, 1.0), (2.76, 0.45), (5.4, 0.2), (8.9, 0.08)), decai=1.3, ataque=0.001)
    salvar("sino", s, 0.7)


def toque():
    s = nota(300, 0.18, ((1, 1.0), (2.4, 0.3)), decai=0.035, ataque=0.001)
    somar(s, passa_baixa(ruido(0.02), 2500), 0, 0.3)
    salvar("toque", s, 0.5)


def papel():
    r = passa_alta(ruido(0.6), 1500)
    s = []
    for i, x in enumerate(r):
        t = i / TAXA
        env = (math.sin(t * 31) * 0.5 + 0.5) * math.exp(-t * 4) * min(1, t / 0.02)
        s.append(x * env)
    salvar("papel", s, 0.4)


def certo():
    s = vazio(2.6)
    for k, n in enumerate(("D5", "F#5", "A5", "D6")):
        somar(s, nota(hz(n), 2.0, ((1, 1.0), (2, 0.25), (3, 0.08)), decai=0.9), k * 0.11, 0.5)
    salvar("certo", s, 0.6)


def errado():
    s = vazio(1.4)
    somar(s, nota(hz("A3"), 0.9, decai=0.4), 0, 0.6)
    somar(s, nota(hz("F3"), 1.0, decai=0.5), 0.22, 0.6)
    salvar("errado", passa_baixa(s, 1200), 0.45)


def passos():
    s = vazio(1.6)
    for k in range(3):
        p = passa_baixa(ruido(0.09), 500)
        p = [x * math.exp(-i / TAXA * 40) for i, x in enumerate(p)]
        somar(s, p, 0.1 + k * 0.45, 0.8 - k * 0.15)
    salvar("passos", s, 0.35)


def vidro():
    s = vazio(0.9)
    for k in range(2):
        somar(s, nota(2400, 0.4, ((1, 1.0), (1.32, 0.6), (2.1, 0.3)), decai=0.07, ataque=0.0005), k * 0.17, 0.6)
        somar(s, passa_baixa(ruido(0.02), 1500), k * 0.17, 0.4)
    salvar("vidro", s, 0.4)


def telefone():
    s = vazio(8.0)
    for ini in (0.0, 4.0):
        n = int(2.0 * TAXA)
        for i in range(n):
            t = i / TAXA
            mod = 1.0 if math.sin(2 * math.pi * 20 * t) > 0 else 0.25
            env = min(1, t / 0.01) * min(1, (2.0 - t) / 0.02)
            v = (math.sin(2 * math.pi * 440 * t) + math.sin(2 * math.pi * 480 * t)) * mod * env
            j = int(ini * TAXA) + i
            s[j] += v
    s = passa_baixa(passa_alta(s, 300), 2500)
    salvar("telefone", s, 0.35)


def abrir():
    s = vazio(0.9)
    r = passa_baixa(ruido(0.9), 700)
    for i in range(len(s)):
        t = i / TAXA
        f = 90 + 60 * t
        s[i] = r[i] * (0.6 + 0.4 * math.sin(2 * math.pi * f * t)) * math.sin(math.pi * t / 0.9)
    somar(s, nota(180, 0.2, decai=0.05), 0.75, 0.5)
    salvar("abrir", s, 0.5)


def brilho():
    s = vazio(4.0)
    for k, n in enumerate(("A5", "E6", "C#6", "B5", "E6", "A6")):
        somar(s, nota(hz(n), 2.4, ((1, 1.0), (2.0, 0.2)), decai=1.2), 0.25 + k * 0.32, 0.35)
    somar(s, pad(hz("A3"), 4.0, 0.25), 0)
    salvar("brilho", s, 0.55)


def lampada():
    s = vazio(0.5)
    for i in range(len(s)):
        t = i / TAXA
        on = 1.0 if (int(t * 37) % 3) else 0.0
        s[i] = on * (math.sin(2 * math.pi * 100 * t) * 0.6 + math.sin(2 * math.pi * 300 * t) * 0.2) * math.exp(-t * 3)
    salvar("lampada", passa_baixa(s, 2000), 0.25)


# ---------- músicas ----------
TEMA = [  # (nota, tempos) — melodia própria em ré menor dórico, caixinha de música
    ("A4", 1), ("D5", 1), ("E5", 1), ("F5", 1), ("E5", 2), ("D5", 1), ("C5", 1),
    ("D5", 1), ("A4", 1), ("Bb4", 2), ("G4", 3), (None, 1),
    ("F4", 1), ("A4", 1), ("C5", 1), ("F5", 1), ("E5", 1.5), ("D5", 0.5), ("C5", 2),
    ("D5", 1), ("E5", 1), ("C5", 1), ("A4", 1), ("B4", 3), (None, 1),
    ("A4", 1), ("D5", 1), ("E5", 1), ("F5", 1), ("G5", 2), ("F5", 1), ("E5", 1),
    ("D5", 1), ("F5", 1), ("E5", 2), ("C5", 3), (None, 1),
    ("D5", 1), ("C5", 1), ("Bb4", 1), ("A4", 1), ("G4", 1.5), ("A4", 0.5), ("Bb4", 2),
    ("A4", 1), ("E4", 1), ("G4", 1), ("F4", 1), ("D4", 3), (None, 1),
]
ACORDES = [("D3", "A3", "F4"), ("Bb2", "F3", "D4"), ("F2", "C3", "A3"), ("G2", "D3", "B3"),
           ("D3", "A3", "F4"), ("Bb2", "F3", "D4"), ("C3", "G3", "E4"), ("D3", "A3", "D4")]


def musica(nome, bpm, transp, caixinha=True, laco=True, cauda=0.0):
    tempo = 60.0 / bpm
    total = sum(d for _, d in TEMA) * tempo
    s = vazio(total + 4.0 + cauda)
    k = 2 ** (transp / 12)
    t = 0.0
    for n, d in TEMA:
        if n:
            f = hz(n) * k
            if caixinha:
                somar(s, nota(f, 2.2, ((1, 1.0), (2, 0.18), (4.1, 0.08)), decai=0.9, ataque=0.002), t, 0.32)
            else:
                somar(s, nota(f, 3.0, ((1, 1.0), (2, 0.3), (3, 0.1)), decai=1.4, ataque=0.01), t, 0.3)
        t += d * tempo
    barra = total / len(ACORDES)
    for i, ac in enumerate(ACORDES):
        for n in ac:
            somar(s, pad(hz(n) * k, barra + 1.0, 0.07), i * barra)
        somar(s, nota(hz(ac[0]) * k / 2, barra, ((1, 1.0), (2, 0.4)), decai=1.8, ataque=0.02), i * barra, 0.22)
    s = passa_baixa(s, 5000)
    if laco:
        # o que sobrar depois do fim volta por cima do começo
        n = int(total * TAXA)
        resto = s[n:]
        s = s[:n]
        for i, x in enumerate(resto):
            if i < n:
                s[i] += x
    else:
        n = len(s)
        f = int(3.0 * TAXA)
        for i in range(f):
            s[n - f + i] *= 1 - i / f
    salvar(nome, s, 0.7)


if __name__ == "__main__":
    os.makedirs(PASTA, exist_ok=True)
    for f in (ambiente, trem, sino, toque, papel, certo, errado, passos, vidro, telefone, abrir, brilho, lampada):
        f()
    musica("musica", 66, 0)
    musica("final", 50, 3, caixinha=False, laco=False, cauda=4.0)
