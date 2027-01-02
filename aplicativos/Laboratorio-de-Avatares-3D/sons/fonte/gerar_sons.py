"""Sons dos dois cavaleiros de teste e do aplicativo, feitos por código. Nada foi gravado nem baixado.
Uso: python3 sons/fonte/gerar_sons.py   (precisa de numpy e, para as amostras, ffmpeg)
Cada voz é um pulso de garganta passado por quatro ressonâncias, que formam as vogais."""
from pathlib import Path
import subprocess, wave
import numpy as np

R = 32000
PASTA = Path(__file__).resolve().parents[1]
acaso = np.random.default_rng(143)
VOGAIS = {"a": (760, 1180, 2500, 3500), "e": (480, 1850, 2550, 3500), "i": (290, 2250, 3000, 3600),
          "o": (520, 880, 2450, 3400), "u": (320, 820, 2300, 3300), "m": (250, 1000, 2200, 3200)}


def tempo(d): return np.arange(int(d * R)) / R
def db(x): return 10 ** (x / 20)


def faixa(x, baixo, alto):
    """Filtro suave por frequência."""
    f = np.fft.rfftfreq(len(x), 1 / R)
    g = 1 / np.sqrt(1 + (baixo / np.maximum(f, 1)) ** 6) / np.sqrt(1 + (f / alto) ** 6)
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


def somar(*partes):
    fim = max(int(q * R) + len(x) for q, x in partes)
    y = np.zeros(fim)
    for q, x in partes:
        i = int(q * R)
        y[i:i + len(x)] += x
    return y


def metal(d, notas, queda, brilho=1.0):
    t = tempo(d)
    y = sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t * queda * (1 + k * .35))
            for k, (f, a, p) in enumerate((f, brilho ** k / (1 + k * .5), acaso.uniform(0, 6.28)) for k, f in enumerate(notas)))
    return y * np.minimum(1, t / .0008)


def malha(d, quantos, grave):
    """Argolas e placas da armadura se mexendo: muitos toques pequenos."""
    return somar((d, np.zeros(1)), *[(q, acaso.uniform(.25, 1) * np.exp(-3 * q / d) * metal(.05, grave * acaso.uniform(.8, 1.3, 4) * np.array([1, 1.47, 2.09, 2.76]), 90))
                  for q in np.sort(acaso.uniform(0, d, quantos))])


def baque(d, de, ate, queda):
    t = tempo(d)
    f = ate + (de - ate) * np.exp(-t * 45)
    return np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-t * queda) * np.minimum(1, t / .0015)


def chiado(d, baixo, alto, queda):
    t = tempo(d)
    x = faixa(acaso.normal(size=len(t)), baixo, alto)
    return x / (np.abs(x).max() + 1e-9) * np.exp(-t * queda) * np.minimum(1, t / .001)


def voz(silabas, corpo, sopro=.05, rouca=.0):
    """silabas: (duração, tom inicial, tom no meio, tom final, vogal inicial, vogal final, força) ou (pausa,)."""
    f0, forca, forma = [], [], []
    for s in silabas:
        n = int(s[0] * R)
        if len(s) == 1:
            f0.append(np.full(n, 100.)); forca.append(np.zeros(n)); forma.append(np.tile(VOGAIS["m"], (n, 1)).astype(float)); continue
        d, a, b, c, v, w, g = s
        u = np.linspace(0, 1, n)
        f0.append(np.interp(u, [0, .35, 1], [a, b, c]))
        forca.append(g * np.minimum(1, u * d / .018) * np.minimum(1, (1 - u) * d / .07) ** 1.3)
        m = np.clip((u - .15) / .45, 0, 1)[:, None]; m = m * m * (3 - 2 * m)
        forma.append(np.array(VOGAIS[v]) * (1 - m) + np.array(VOGAIS[w]) * m)
    f0, forca, forma = np.concatenate(f0), np.concatenate(forca), np.concatenate(forma) * corpo
    n = len(f0); t = np.arange(n) / R
    k = np.exp(-np.arange(int(.03 * R)) / (.006 * R)); k /= k.sum()
    forma = np.stack([np.convolve(np.pad(forma[:, j], (len(k), 0), mode="edge"), k)[len(k):len(k) + n] for j in range(4)], 1)
    tremor = np.interp(t, np.arange(0, t[-1] + .02, .011), acaso.normal(0, .010 + rouca * .03, len(np.arange(0, t[-1] + .02, .011))))
    f0 = f0 * (1 + tremor + .012 * np.sin(2 * np.pi * 5.6 * t) * np.clip(t / .25, 0, 1))
    fase = np.cumsum(f0) / R % 1
    pulso = np.where(fase < .42, .5 * (1 - np.cos(np.pi * fase / .42)), np.where(fase < .6, np.cos(np.pi / 2 * (fase - .42) / .18), 0))
    fonte = np.diff(pulso, prepend=0) * 6 + acaso.normal(size=n) * sopro * (.4 + pulso)
    x = fonte * forca
    for j, banda in enumerate((75, 95, 140, 220)):
        f = np.minimum(forma[:, j], R * .45)
        c = -np.exp(-2 * np.pi * banda / R); b = 2 * np.exp(-np.pi * banda / R) * np.cos(2 * np.pi * f / R); a = 1 - b - c
        y = np.zeros(n); y1 = y2 = 0.
        for i in range(n):
            v = a[i] * x[i] + b[i] * y1 + c * y2
            y2, y1 = y1, v; y[i] = v
        x = y
    x = x / (np.abs(x).max() + 1e-9)
    return faixa(x + 1.1 * faixa(x, 900, 4200) + 1.5 * faixa(x, 2000, 7500), 90, 9500)


def no_iphone(x):
    """Força dos 50 ms mais altos, só no que o alto-falante do celular consegue tocar."""
    y = faixa(np.pad(x, 800), 350, 12000)
    return 10 * np.log10(np.convolve(y * y, np.ones(1600) / 1600).max() + 1e-12)


def gravar(destino, x, alvo):
    x = x - x.mean()
    x = np.tanh(x / np.abs(x).max() * 1.5)
    x = x * min(db(alvo - no_iphone(x)), db(-1.5) / np.abs(x).max())
    fim = int(.008 * R); x[-fim:] *= np.linspace(1, 0, fim)
    with wave.open(str(destino), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
        w.writeframes((x * 32767).astype("<i2").tobytes())


# Corajosa: grave, pesada, aço grosso. Azul: aguda, leve, placas finas.
def cavaleiro():
    passo = lambda a: somar((0, .9 * baque(.13, 150 * a, 58 * a, 30)), (0, .6 * baque(.09, 620 * a, 300 * a, 42)), (0, .5 * chiado(.05, 400, 2600, 70)), (.012, .28 * malha(.12, 11, 2100 * a)))
    escudo = somar((0, metal(.55, [233, 521, 874, 1310, 1990, 2870], 11, .9)), (0, 1.1 * baque(.16, 190, 75, 24)), (0, .4 * chiado(.03, 800, 6000, 120)))
    return {"passo-1": (passo(1), -22), "passo-2": (passo(.9), -22.5),
            "pulo": (somar((0, .5 * chiado(.12, 200, 1800, 30)), (0, .5 * malha(.16, 12, 1900))), -27),
            "queda": (somar((0, 1.2 * baque(.24, 130, 44, 15)), (0, .7 * baque(.14, 560, 260, 26)), (0, .55 * chiado(.07, 400, 2400, 50)), (.01, .45 * malha(.26, 26, 1900))), -18),
            "espada": (somar((0, golpe(.26, 420, 2300)), (.09, .16 * metal(.4, [1480, 2630, 3910, 5230], 9))), -19),
            "escudo": (escudo, -18), "armadura": (malha(.3, 24, 1900), -29),
            "voz-festa": (voz([(.16, 120, 165, 180, "e", "e", .75), (.05,), (.62, 175, 232, 150, "e", "i", 1)], 1, .07, .35), -14),
            "voz-ataque": (voz([(.3, 150, 205, 105, "a", "a", 1)], 1, .12, .6), -14),
            "voz-pulo": (voz([(.15, 118, 150, 190, "o", "u", 1)], 1, .1, .3), -17),
            "voz-defesa": (voz([(.24, 135, 118, 92, "u", "m", 1)], 1, .08, .5), -17)}


def cavaleiro_azul():
    passo = lambda a: somar((0, .6 * baque(.08, 250 * a, 110 * a, 48)), (0, .4 * baque(.05, 900 * a, 520 * a, 70)), (0, .4 * chiado(.03, 700, 4200, 100)), (.008, .3 * malha(.08, 8, 3100 * a)))
    escudo = somar((0, metal(.5, [418, 930, 1530, 2390, 3480, 4700], 12, .95)), (0, .6 * baque(.1, 280, 130, 36)), (0, .3 * chiado(.02, 1500, 8000, 160)))
    return {"passo-1": (passo(1), -22), "passo-2": (passo(1.12), -22.5),
            "pulo": (somar((0, .4 * chiado(.1, 500, 3200, 36)), (0, .5 * malha(.12, 9, 3000))), -27),
            "queda": (somar((0, .8 * baque(.15, 220, 90, 26)), (0, .35 * chiado(.04, 500, 3600, 80)), (.01, .45 * malha(.2, 18, 2900))), -18),
            "espada": (somar((0, golpe(.19, 900, 4600)), (.06, .16 * metal(.35, [2450, 4100, 6020, 7900], 11))), -19),
            "escudo": (escudo, -18), "armadura": (malha(.24, 18, 3000), -29),
            "voz-festa": (voz([(.13, 300, 345, 360, "i", "u", .85), (.055,), (.6, 400, 520, 430, "i", "i", 1)], 1.17, .05, .05), -14),
            "voz-ataque": (voz([(.27, 330, 430, 270, "i", "a", 1)], 1.17, .07, .1), -14),
            "voz-pulo": (voz([(.14, 290, 350, 440, "o", "o", 1)], 1.17, .06, .05), -17),
            "voz-defesa": (voz([(.2, 420, 400, 310, "u", "i", 1)], 1.17, .06, .05), -17)}


def golpe(d, baixo, alto):
    """Espada cortando o ar: o chiado sobe e desce."""
    t = tempo(d); x = acaso.normal(size=len(t)); u = t / d
    c = baixo + (alto - baixo) * np.sin(np.pi * u ** .8) ** 2
    blocos = [faixa(x, f * .6, f * 1.7) for f in np.geomspace(baixo, alto, 7)]
    pos = np.interp(np.log(c), np.log(np.geomspace(baixo, alto, 7)), np.arange(7))
    y = sum(bl * np.clip(1 - np.abs(pos - k), 0, 1) / (bl.std() + 1e-9) for k, bl in enumerate(blocos))
    return y * np.sin(np.pi * u ** .7) ** 1.6 * .3


def nota(d, f, queda):
    """Nota macia de sino: entra sem estalo e some sozinha."""
    t = tempo(d)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * queda * k ** .7) for k, a in ((1, 1), (2, .32), (3, .1))) * np.minimum(1, t / .006)


def chave(grave):
    """A chave do refletor: um clique curto."""
    return somar((0, .7 * chiado(.03, 900, 4200, 160)), (.004, .5 * baque(.05, 900 * grave, 420 * grave, 90)))


def aplicativo():
    """Ficam só no Laboratório: baixos, para não competir com o personagem."""
    troca = lambda f: somar((0, .25 * chiado(.02, 1200, 5000, 220)), (0, nota(.09, f, 42)))
    return {"trocar-1": (troca(587), -29), "trocar-2": (troca(784), -29),
            "usar": (somar((0, 1.1 * chave(1)), (.07, .5 * nota(.9, 523, 5)), (.19, .6 * nota(1.0, 784, 4.5))), -24),
            "desfazer": (somar((0, .5 * nota(.3, 784, 14)), (.1, .6 * nota(.4, 523, 11)), (.2, .5 * chave(.7))), -26)}


if __name__ == "__main__":
    for nome, pecas in (("cavaleiro", cavaleiro()), ("cavaleiro-azul", cavaleiro_azul())):
        pasta = PASTA / nome; pasta.mkdir(exist_ok=True)
        for arquivo, (x, pico) in pecas.items():
            gravar(pasta / f"{arquivo}.wav", x, pico)
        # Amostra para ouvir tudo em sequência: andar, correr, pular, atacar, defender e festejar.
        def ler(n):
            with wave.open(str(pasta / f"{n}.wav")) as w:
                return np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
        hora = [(.1 + k * .53, f"passo-{k % 2 + 1}") for k in range(4)] + [(2.5 + k * .4, f"passo-{k % 2 + 1}") for k in range(4)] + [
            (4.6, "voz-pulo"), (4.62, "pulo"), (4.97, "queda"), (6, "voz-ataque"), (6.02, "espada"), (6.13, "passo-1"),
            (7.2, "escudo"), (7.23, "voz-defesa"), (8.4, "voz-festa"), (8.41, "armadura"), (9.17, "armadura"), (9.8, "armadura")]
        y = np.clip(somar(*[(q, ler(n)) for q, n in hora]), -1, 1)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(R), "-ac", "1", "-i", "-", "-b:a", "128k", str(pasta / "amostra.mp3")],
                       input=(y * 32000).astype("<i2").tobytes(), check=True)
    pasta = PASTA / "aplicativo"; pasta.mkdir(exist_ok=True)
    for arquivo, (x, alvo) in aplicativo().items():
        gravar(pasta / f"{arquivo}.wav", x, alvo)
    y = somar(*[(q, ler(n)) for q, n in ((.2, "trocar-2"), (1, "trocar-1"), (1.8, "trocar-2"), (3, "usar"), (5, "desfazer"), (6.2, "trocar-1"))])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(R), "-ac", "1", "-i", "-", "-b:a", "128k", str(pasta / "amostra.mp3")],
                   input=(y * 32000).astype("<i2").tobytes(), check=True)
