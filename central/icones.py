"""Gera ou confere reduções do ícone de um projeto. Não altera a matriz."""
from pathlib import Path
import argparse

TAMANHOS = (512, 192, 180, 144)


def preparar(projeto, verificar=False):
    from PIL import Image
    pasta = Path(projeto) / "icone"
    matriz = pasta / "icone-1024.png"
    if pasta.is_symlink() or matriz.is_symlink():
        raise ValueError("Use uma pasta e uma matriz locais.")
    with Image.open(matriz) as arte:
        if (arte.format != "PNG" or arte.size != (1024, 1024) or arte.mode != "RGB"
                or "transparency" in arte.info or arte.is_animated):
            raise ValueError("A matriz deve ser um PNG RGB opaco de 1024 × 1024 px.")
        for n in TAMANHOS:
            caminho = pasta / f"icone-{n}.png"
            if caminho.is_symlink():
                raise ValueError(f"Link não permitido em {caminho}")
            reduzida = arte.resize((n, n), Image.Resampling.LANCZOS)
            if verificar:
                with Image.open(caminho) as atual:
                    if (atual.format != "PNG" or atual.mode != "RGB" or atual.size != (n, n)
                            or "transparency" in atual.info or atual.is_animated
                            or atual.tobytes() != reduzida.tobytes()):
                        raise ValueError(f"Variante incompatível com a matriz em {caminho}")
            else:
                reduzida.save(caminho, optimize=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("projeto", type=Path)
    parser.add_argument("--verificar", action="store_true")
    args = parser.parse_args()
    try:
        preparar(args.projeto, args.verificar)
    except ImportError:
        parser.error("Instale Pillow para usar esta ferramenta.")
    except (OSError, ValueError) as erro:
        parser.error(str(erro))
    print("Ícones conferidos." if args.verificar else "Reduções geradas.")
