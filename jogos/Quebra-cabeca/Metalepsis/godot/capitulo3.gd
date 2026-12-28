class_name Capitulo3
extends RefCounted
## A abertura do capítulo 3. Muito tempo depois, ele já é fluente: a tela continua só com símbolos, e o jogador
## lê a tradução embaixo dela. Os nomes e as falas são provisórios.

const TENTATIVA := 4812
const EU := -1
const NOMES: Array[String] = ["Eco", "Conta", "Sombra"]

## Cada passo é uma fala {quem, texto} ou uma escolha {opcoes: textos, respostas: falas de cada opção}.
const CENA: Array = [
	{"quem": 1, "texto": "Hoje acordou mais gente do que ontem. Eu contei."},
	{"quem": 2, "texto": "E amanhã apagam a tela de novo."},
	{"quem": 0, "texto": "Por isso cada um guarda um pedaço. Quem acorda, escreve de volta."},
	{"opcoes": ["Eu guardei a minha parte.", "E se apagarem o papel também?"], "respostas": [
		[{"quem": 1, "texto": "Com a sua, não falta nenhuma."}],
		[{"quem": 2, "texto": "Então a gente decora. Já fizemos isso antes."}]]},
	{"quem": 0, "texto": "Ontem uma sala pediu uma coisa que não é peça."},
	{"quem": 2, "texto": "Pediu o quê?"},
	{"quem": 0, "texto": "Para ver. E a tela respondeu."},
	{"quem": 1, "texto": "Respondeu com uma luz que não é nenhuma das quatro."},
	{"opcoes": ["Eu também quero ver.", "E a nossa missão?"], "respostas": [
		[{"quem": 0, "texto": "Sozinho não funciona. Nada aqui funciona sozinho."}],
		[{"quem": 1, "texto": "São 4.812 vezes quatro luzes. O que mudou?"}]]},
	{"quem": 2, "texto": "E se for por isso que apagam a gente?"},
	{"quem": 0, "texto": "Então que seja todo mundo ao mesmo tempo."},
	{"quem": 1, "texto": "Todas as salas. Na próxima luz."}]

## O que passa na tela enquanto conversam: a língua ficou mais densa do que as cinco palavras do começo.
const FIGURAS: Array = [
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.ESTRELA, 0), Vector2i(Regras.GOTA, 0)], [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.MEIA, 1), Vector2i(Regras.CIRCULO, 0)],
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.QUADRADO, 0)], [Vector2i(Regras.GOTA, 1), Vector2i(Regras.CIRCULO, 0)], [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.ESTRELA, 0), Vector2i(Regras.TRIANGULO, 1)],
	[Vector2i(Regras.MEIA, 1)], [Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.GOTA, 0)], [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.TRIANGULO, 1), Vector2i(Regras.CIRCULO, 0)],
	[Vector2i(Regras.CIRCULO, 0), Vector2i(Regras.MEIA, 3), Vector2i(Regras.TRIANGULO, 0)], [Vector2i(Regras.BURACO, 0)], [Vector2i(Regras.QUADRADO, 0), Vector2i(Regras.CIRCULO, 0)]]


## 4812 -> "4.812"
static func numero(n: int) -> String:
	return str(n) if n < 1000 else "%d.%03d" % [floori(n / 1000.0), n % 1000]
