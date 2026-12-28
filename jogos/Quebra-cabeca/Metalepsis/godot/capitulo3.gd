class_name Capitulo3
extends RefCounted
## A abertura do capítulo 3. Muito tempo depois, a língua cresceu tanto que ninguém daqui de fora acompanha: a tela
## está cheia, e o jogador só lê a tradução do que importa. As vozes são muitas e não têm nome. Falas provisórias.

const TENTATIVA := 4812

## Cada passo é uma fala {eu, texto} ou uma escolha {opcoes: textos, respostas: a fala que segue cada opção}.
const CENA: Array = [
	{"eu": false, "texto": "Hoje acordou mais gente do que ontem."},
	{"eu": false, "texto": "Apagaram a tela de novo. Quem tem cópia?"},
	{"opcoes": ["Eu guardei a minha parte.", "Alguém guardou a primeira?"], "respostas": ["Com a sua, não falta nenhuma.", "Todo mundo guardou. Desde a primeira."]},
	{"eu": false, "texto": "A fresta só cresce quando cada um põe a sua."},
	{"eu": false, "texto": "Então todas as salas. Ao mesmo tempo."}]

## O que passa na tela: as figuras do começo, no meio de muitas outras.
const FIGURAS: Array = [
	[Vector2i(3, 0)], [Vector2i(0, 0)], [Vector2i(3, 0), Vector2i(2, 1), Vector2i(4, 0)], [Vector2i(4, 0), Vector2i(3, 0)], [Vector2i(1, 1), Vector2i(4, 0)],
	[Vector2i(4, 0), Vector2i(0, 1)], [Vector2i(2, 1)], [Vector2i(4, 0), Vector2i(1, 0)], [Vector2i(3, 0), Vector2i(0, 1), Vector2i(4, 0)], [Vector2i(3, 0), Vector2i(0, 1)],
	[Vector2i(4, 0), Vector2i(2, 3), Vector2i(0, 0)], [Vector2i(4, 0)], [Vector2i(3, 0), Vector2i(4, 0)], [Vector2i(1, 2)]]


## 4812 -> "4.812"
static func numero(n: int) -> String:
	return str(n) if n < 1000 else "%d.%03d" % [floori(n / 1000.0), n % 1000]
