"""Gera todos os sons provisórios do protótipo por síntese, sem nenhuma gravação ou biblioteca de terceiros.

Uso, na pasta do jogo: python receitas/gerar_sons.py   (precisa de numpy e soundfile)
"""
from pathlib import Path
import numpy as np
import soundfile as sf

TAXA = 44100
SAIDA = Path(__file__).resolve().parent.parent / "godot" / "sons"
acaso = np.random.default_rng(127)

# Ré menor. As duas metades da quarta luz são vizinhas de semitom: dó e dó sustenido.
NOTA = {n: 440.0 * 2 ** ((m - 69) / 12) for n, m in {
    "D2": 38, "A2": 45, "Bb2": 46, "C3": 48, "D3": 50, "F3": 53, "G3": 55, "A3": 57, "Bb3": 58, "C4": 60, "C#4": 61,
    "D4": 62, "E4": 64, "F4": 65, "G4": 67, "A4": 69, "Bb4": 70, "C5": 72, "C#5": 73, "D5": 74, "F5": 77, "A5": 81}.items()}


def tempo(d):
    return np.arange(int(d * TAXA)) / TAXA


def piano(f, d=3.5, forca=1.0):
    t = tempo(d)
    s = np.zeros_like(t)
    for n in range(1, 11):
        fn = f * n * np.sqrt(1 + 0.00035 * n * n)
        if fn > 9000:
            break
        peso = forca ** (n * 0.35) / n ** 1.35 * (0.55 if n == 7 else 1)
        cai = 0.55 + n * 0.42 + f / 900
        for desafino in (-0.35, 0.35):
            s += 0.5 * peso * np.sin(2 * np.pi * (fn + desafino) * t) * (0.75 * np.exp(-cai * t) + 0.25 * np.exp(-cai * 0.3 * t))
    martelo = acaso.normal(size=t.size) * np.exp(-t * 90) * 0.05
    martelo = np.convolve(martelo, np.ones(24) / 24, "same")
    s = (s + martelo) * np.minimum(t / 0.004, 1) * np.minimum((d - t) / 0.25, 1)
    return s * forca * 0.42


def arco(f, d=2.4, forca=1.0, ataque=0.28):
    """Segundo instrumento: arco grave, de ataque lento, para nunca se confundir com o piano."""
    t = tempo(d)
    vibra = 1 + 0.0035 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - 0.4) / 0.6, 0, 1)
    fase = 2 * np.pi * np.cumsum(f * vibra) / TAXA
    s = sum(np.sin(n * fase + n * 0.7) / n ** 1.25 * np.exp(-((n * f - 700) / 1500) ** 2 * 0.8) for n in range(1, 14) if n * f < 7000)
    sopro = np.convolve(acaso.normal(size=t.size), np.ones(12) / 12, "same") * 0.05
    env = np.minimum(t / ataque, 1) ** 1.5 * np.minimum((d - t) / min(0.9, d * 0.45), 1) ** 1.3
    return (s + sopro) * env * forca * 0.3


def coro(freqs, d, forca=1.0):
    t = tempo(d)
    s = np.zeros_like(t)
    for f in freqs:
        for k in (-1.1, -0.4, 0.5, 1.2):
            s += np.sin(2 * np.pi * (f + k) * t + acaso.uniform(0, 6.28)) + 0.3 * np.sin(4 * np.pi * (f + k) * t)
    env = np.minimum(t / (d * 0.4), 1) * np.minimum((d - t) / (d * 0.35), 1)
    return s * env * forca * 0.05


def sala(s, cauda=1.6, mistura=0.22, voltar=False):
    """Reverberação curta. Com voltar=True a cauda entra no começo, e o trecho repete sem emenda."""
    n = int(cauda * TAXA)
    r = acaso.normal(size=n) * np.exp(-np.arange(n) / TAXA * 4.2)
    r = np.convolve(r, np.ones(6) / 6, "same")
    r /= np.sqrt(np.sum(r ** 2))
    tam = s.size + n
    m = np.fft.irfft(np.fft.rfft(s, tam) * np.fft.rfft(r, tam), tam) * mistura
    if voltar:
        m[:n] += m[s.size:]
        return s + m[:s.size]
    m[:s.size] += s
    return m


def por(base, s, inicio, volume=1.0, circular=False):
    i = int(inicio * TAXA)
    if circular:
        idx = (i + np.arange(s.size)) % base.size
        np.add.at(base, idx, s * volume)
    else:
        fim = min(base.size, i + s.size)
        base[i:fim] += s[:fim - i] * volume


def ruido(d, passa, cai):
    t = tempo(d)
    s = np.convolve(acaso.normal(size=t.size), np.ones(passa) / passa, "same") * np.sqrt(passa)
    return s * np.exp(-t * cai)


def bate(f, d, cai):
    t = tempo(d)
    return np.sin(2 * np.pi * f * (t + 0.02 * np.exp(-t * 60))) * np.exp(-t * cai)


def gravar(nome, s, pico, q=0.45):
    s = s - s.mean()
    s = s / np.max(np.abs(s)) * pico
    with sf.SoundFile(SAIDA / f"{nome}.ogg", "w", TAXA, 1, format="OGG", subtype="VORBIS", compression_level=1 - q) as arquivo:
        for i in range(0, s.size, TAXA):  # aos poucos: um som longo de uma vez só derruba a biblioteca
            arquivo.write(s[i:i + TAXA].astype(np.float32))
    print(f"{nome:12s} {s.size / TAXA:6.2f} s  pico {pico:.2f}")


def efeitos():
    d = 0.3
    gravar("pegar", ruido(d, 5, 60) * 0.3 + bate(420, d, 45) * 0.5, 0.30)
    gravar("encaixar", ruido(d, 9, 45) + bate(150, d, 26) * 1.6 + bate(610, d, 60) * 0.4, 0.55)
    gravar("girar", ruido(0.16, 3, 90) * 0.7 + bate(880, 0.16, 80) * 0.6, 0.34)
    gravar("soltar", ruido(d, 16, 38) + bate(110, d, 30), 0.38)
    alavanca = np.zeros(int(0.9 * TAXA))
    por(alavanca, ruido(0.12, 4, 60), 0.0, 0.6)
    por(alavanca, ruido(0.35, 22, 16) + bate(74, 0.6, 9)[:int(0.35 * TAXA)] * 2.2, 0.09, 1.0)
    por(alavanca, bate(52, 0.75, 6), 0.1, 1.2)
    gravar("alavanca", alavanca, 0.62)
    gravar("trava", ruido(0.2, 8, 55) * 0.6 + bate(210, 0.2, 50), 0.32)
    t = tempo(0.55)
    zumbe = np.sin(2 * np.pi * (90 + 160 * t) * t) * np.sin(np.pi * t / 0.55) + 0.3 * np.sin(2 * np.pi * (270 + 480 * t) * t) * np.sin(np.pi * t / 0.55)
    gravar("corrente", zumbe, 0.22)
    trava = np.zeros(int(2.6 * TAXA))
    por(trava, ruido(0.2, 6, 60) + bate(190, 0.2, 30), 0, 0.7)
    for k, n in enumerate(("D4", "A4", "D5")):
        por(trava, piano(NOTA[n], 2.4, 0.8), 0.03 + k * 0.05, 0.8)
    gravar("acendeu", sala(trava, 1.2, 0.25), 0.62)
    risca = np.zeros(int(0.5 * TAXA))
    for i in (0.0, 0.13, 0.24, 0.36):
        g = ruido(0.1, 2, 1)
        por(risca, g * np.sin(np.pi * np.arange(g.size) / g.size) ** 2, i, 1)
    gravar("papel", risca, 0.16)
    vidro = sum(bate(f, 0.7, c) * p for f, c, p in ((1870, 14, 1), (2960, 20, 0.5), (4310, 28, 0.3)))
    gravar("vidro", vidro, 0.22)
    gravar("letra", ruido(0.05, 3, 120) + bate(1200, 0.05, 120) * 0.4, 0.16)
    gravar("lampiao", ruido(0.5, 30, 12) * 0.5 + bate(320, 0.5, 14) * 0.5, 0.30)


def clique(f, d=0.5):
    """Toque seco, de coisa pequena."""
    s = ruido(d, 6, 110) * 0.5
    for m, c, p in ((1, 16, 1), (2.3, 26, 0.45), (4.1, 40, 0.2)):
        s += bate(f * m, d, c) * p
    return s


def impressora():
    """Uma linha saindo na máquina: motor curto e agulhas batendo depressa. Tem o seu próprio sorteio."""
    d = 0.42
    t = tempo(d)
    s = np.sin(2 * np.pi * 118 * t) * np.sin(np.pi * t / d) * 0.12
    chiado = np.random.default_rng(129).normal(size=t.size)
    for k in range(9):
        i = int((0.02 + k * 0.038) * TAXA)
        q = np.arange(t.size - i) / TAXA
        s[i:] += (chiado[i:] * 0.35 + np.sin(2 * np.pi * (1500 if k % 2 else 1240) * q)) * np.exp(-q * 190)
    fim = int(0.37 * TAXA)
    s[fim:] += bate(230, d, 60)[:t.size - fim] * 0.8
    gravar("impressora", s * np.minimum((d - t) / 0.02, 1), 0.24)


def risco():
    """Um rastro entrando na tela."""
    s = np.zeros(int(0.5 * TAXA))
    for i in (0.0, 0.19):
        g = ruido(0.16, 3, 2)
        por(s, g * np.sin(np.pi * np.arange(g.size) / g.size) ** 1.5, i, 1)
    gravar("risco", s, 0.3)


def varrer():
    """A tela se apagando: um sopro que corre da esquerda para a direita. Tem o seu próprio sorteio."""
    d = 0.85
    t = tempo(d)
    s = np.random.default_rng(128).normal(size=t.size)
    grave = np.convolve(s, np.ones(60) / 60, "same") * 3
    fio = np.sin(2 * np.pi * np.cumsum(300 + 900 * (t / d) ** 2) / TAXA) * 0.18
    env = np.minimum(t / 0.08, 1) * (1 - t / d) ** 1.4
    gravar("varrer", (s * 0.12 + grave + fio) * env, 0.32)


def muitos_ao_longe(base):
    """No afastamento os rastros de todos se multiplicam até virarem chuva, e a chuva some ao longe."""
    cliques = [np.convolve(clique(f), np.ones(k) / k, "same") for f, k in ((294, 8), (262, 10), (349, 12), (220, 14), (440, 18))]
    t = 8.5
    while t < 31.0:
        perto = max(0.0, 1 - (t - 8.5) / 23)
        por(base, cliques[acaso.integers(len(cliques))], t, 0.05 + 0.30 * perto ** 1.5)
        t += acaso.exponential(0.55 * np.exp(-(t - 8.5) / 4.2) + 0.012)


def notas():
    for nome, nota in (("luz1", "D4"), ("luz2", "F4"), ("luz3", "A4"), ("luz4a", "C5"), ("luz4b", "C#5")):
        gravar(nome, sala(piano(NOTA[nota], 2.2, 0.85), 1.0, 0.22), 0.46)
    gravar("outro_a", sala(arco(NOTA["C4"], 1.7), 1.6, 0.4), 0.5)
    gravar("outro_b", sala(arco(NOTA["C#4"], 1.7), 1.6, 0.4), 0.5)


# Motivo: ré, fá, lá, e a quarta nota nunca decide entre dó e dó sustenido.
FRASES = [
    [("D4", 0), ("F4", 1), ("A4", 2), ("C5", 3.5)], [("Bb4", 0), ("A4", 1.5), ("F4", 3)],
    [("D4", 0), ("F4", 1), ("A4", 2), ("C#5", 3.5)], [("D5", 0), ("A4", 2)],
    [("G4", 0), ("Bb4", 1), ("D5", 2), ("F5", 3.5)], [("E4", 0), ("G4", 1.5), ("C5", 3)],
    [("F4", 0), ("E4", 1), ("D4", 2), ("C#4", 3.5)], [("D4", 0)]]
BAIXOS = ["D3", "Bb2", "A2", "D3", "G3", "C3", "A2", "D2"]
COMPASSO = 5.0


def musica():
    total = COMPASSO * len(FRASES)
    base = np.zeros(int(total * TAXA))
    for i, frase in enumerate(FRASES):
        por(base, piano(NOTA[BAIXOS[i]], 5.5, 0.55), i * COMPASSO, 0.8, True)
        for nota, tempo_nota in frase:
            por(base, piano(NOTA[nota], 4.5, 0.62), i * COMPASSO + tempo_nota * 0.92 + acaso.uniform(0, 0.03), 0.75, True)
    gravar("tema", sala(base, 2.2, 0.3, True), 0.42)

    total = 34.0
    fim = np.zeros(int(total * TAXA))
    passo = 3.6
    for i, frase in enumerate(FRASES):
        t0 = i * passo
        por(fim, piano(NOTA[BAIXOS[i]], 5.0, 0.6), t0, 0.8)
        for nota, k in frase:
            por(fim, piano(NOTA[nota], 4.0, 0.7), t0 + k * 0.66, 0.75 if i < 7 else 0.6)
            if i >= 1:  # o segundo instrumento responde ao tema uma oitava abaixo, atrasado
                por(fim, arco(NOTA[nota] / 2, 1.9, 1.0, 0.2), t0 + k * 0.66 + 0.33, 0.62)
        if 2 <= i <= 6:  # cada fileira de salas soma uma camada
            raiz = NOTA[BAIXOS[i]]
            por(fim, coro([raiz * 2, raiz * 3, raiz * 4][: i - 1], passo + 2.2, 1.0), t0, 0.35 + 0.13 * i)
    muitos_ao_longe(fim)
    # Tudo se afasta junto com a imagem; no preto fica só uma nota, e depois o silêncio
    instante = np.arange(fim.size) / TAXA
    fim *= np.clip(1 - (instante - 22.0) / 9.5, 0, 1) ** 1.3
    por(fim, piano(NOTA["A4"], 4.0, 0.5), 30.0, 0.45)
    gravar("zoom", sala(fim, 2.4, 0.34)[: int(36 * TAXA)], 0.62)


def terra():
    """O lado de fora: o mesmo motivo, agora em fá maior e com todos os instrumentos juntos."""
    d = 50.0
    base = np.zeros(int(d * TAXA))
    acordes = [("F3", ["F4", "A4", "C5"]), ("C3", ["E4", "G4", "C5"]), ("D3", ["F4", "A4", "D5"]), ("Bb2", ["F4", "Bb4", "D5"]),
               ("F3", ["A4", "C5", "F5"]), ("C3", ["G4", "C5", "E4"]), ("Bb2", ["D5", "Bb4", "F5"]), ("F3", ["C5", "A4", "F4"])]
    passo = 5.4
    for i, (baixo, notas_do_acorde) in enumerate(acordes):
        t0 = i * passo
        cresce = min(1.0, 0.35 + i * 0.14)
        por(base, piano(NOTA[baixo], 6.0, 0.6), t0, 0.8)
        por(base, coro([NOTA[baixo], NOTA[baixo] * 2] + [NOTA[n] / 2 for n in notas_do_acorde], passo + 3.0, 1.0), t0, 0.9 * cresce)
        for k, n in enumerate(notas_do_acorde + notas_do_acorde[1::-1]):
            por(base, piano(NOTA[n], 4.5, 0.6), t0 + k * passo / 5, 0.55)
        if i >= 1:
            por(base, arco(NOTA[notas_do_acorde[-1]] / 2, passo, 1.0, 0.9), t0, 0.55 * cresce)
    instante = np.arange(base.size) / TAXA
    base *= np.clip((d - 0.5 - instante) / 6.0, 0, 1)
    gravar("terra", sala(base, 2.6, 0.36)[: int(d * TAXA)], 0.55)


if __name__ == "__main__":
    SAIDA.mkdir(parents=True, exist_ok=True)
    efeitos()
    risco()
    impressora()
    varrer()
    notas()
    musica()
    terra()
