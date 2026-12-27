class_name Capitulo2
extends RefCounted
## "De novo". Cada despertar é uma tentativa curta: a máquina tem papel para doze puxadas, e as marcas e o vizinho
## mudam. O que fica é o que ele anotou: três palavras (sim, não, pergunta) e uma quinta marca, a saída.
## Aqui estão o sorteio, a conversa e o que passa de uma tentativa para outra; quando tudo aparece está em jogo.gd.

enum Passo { CHAMA, PROCURA, RESPONDE, PERGUNTA, CONFERE, JUNTOS, FEITO }

const PAPEL := 12
const PAPEL_POR_LUZ := 3  # obedecer à missão rende mais papel; cumprir a missão inteira acaba com a tentativa
const PERTO_DO_FIM := 3
const PASSAM: Array[String] = ["execucao", "palavras", "saida", "sabe", "vazias", "testadas", "fim"]
const DA_VEZ: Array[String] = ["marcas", "quem", "passo", "chamado", "dele", "respondida", "propostas", "atual", "papel", "falas", "tem_cruz", "insistiu"]

## O que ele pensa ao ser chamado de volta, conforme a tentativa terminou.
const ACORDA: Dictionary = {"": "De novo?", "papel": "O papel acabou e eu voltei para cá.",
	"luzes": "Acendi as quatro e voltei para cá.", "pedaco": "De novo. Mas agora eu sei mais."}
## Depois de levantar. A segunda frase é para quem voltou sem descobrir nada.
const RUMO: Array = [["Eu já estive aqui.", "E se eu copiar quem escreve na tela?"],
	["Alguém deve conhecer outra peça da saída.", "Vou testar uma peça por vez."],
	["Falta a peça do meio da saída.", "Eu também posso deixar um buraco."],
	["A saída está inteira no meu papel.", "Preciso que os três saibam a marca certa."]]
const PISTAS: Dictionary = {
	Passo.CHAMA: ["Alguém escreve sempre a mesma figura.", "Da outra vez, um copiou o outro.", "Vou fazer uma igual à dele."],
	Passo.PROCURA: ["Ele só responde sim ou não.", "Uma das peças é a dele. Qual?", "Vou mandar uma peça sozinha por vez."],
	Passo.RESPONDE: ["Falta a peça do meio na figura dele.", "Já vi essa figura embaixo de uma luz.", "Vou copiar a marca da luz inteira."],
	Passo.PERGUNTA: ["Eu também posso deixar um buraco.", "O encaixe do meio, vazio, vira um buraco.", "Vou montar a saída sem a peça do meio."],
	Passo.CONFERE: ["Ele quer saber se a saída é essa.", "A certa está no meu papel.", "Se for igual, eu copio. Se não for, mando a cruz."],
	Passo.JUNTOS: ["Os três já sabem.", "Falta escrever a saída inteira.", "Do jeito que está no meu papel."]}

var acaso := RandomNumberGenerator.new()

# Passa de uma tentativa para a outra
var execucao := 2
var palavras: Dictionary = {"sim": false, "nao": false, "pergunta": false}
var saida: Array[Vector2i] = []
var sabe: Array[bool] = [false, false, false]  # peças da saída já descobertas, de fora para dentro
var vazias := 0  # tentativas seguidas sem descobrir nada
var testadas: Array[int] = []  # peças que já receberam um não
var fim := ""  # como acabou a tentativa anterior

# Só desta tentativa
var marcas: Array = []
var quem := 0
var passo := Passo.CHAMA
var chamado: Array[Vector2i] = []  # a figura com que o vizinho se apresenta
var dele: Array[Vector2i] = []  # a pergunta dele, com um buraco
var respondida: Array[Vector2i] = []
var propostas: Array = []  # [figura, está certa]
var atual := 0
var papel := PAPEL
var falas: Array = []  # o que ainda vai aparecer na tela: {f, diz, quem, espera, evento}
var tem_cruz := false
var insistiu := 0


func comecar() -> void:
	execucao = 2
	saida = _figura(3)
	_sortear_tentativa()


## O que ele ainda precisa aprender: 0 sim, 1 não, 2 pergunta, 3 contar aos outros.
func licao() -> int:
	if not sabe[0]:
		return 0
	if not sabe[2]:
		return 1
	return 2 if not sabe[1] else 3


func nova_tentativa(motivo: String) -> void:
	vazias = 0 if motivo == "pedaco" else vazias + 1
	fim = motivo
	execucao += 1
	_sortear_tentativa()


func _sortear_tentativa() -> void:
	var usadas: Array = [saida]
	marcas = []
	for n: int in [2, 2, 3, 3]:
		marcas.append(_figura(n, usadas))
		usadas.append(marcas[-1])
	chamado = _figura(2, usadas)
	quem = (quem + acaso.randi_range(1, 2)) % 3
	passo = Passo.CHAMA
	papel = PAPEL
	falas = []
	insistiu = 0
	atual = 0
	tem_cruz = palavras.nao
	propostas = []
	if licao() == 3:
		passo = Passo.CONFERE
		var certas := [true, false, false]
		_embaralhar(certas)
		for certa: bool in certas:
			propostas.append([saida if certa else _quase(usadas + propostas.map(func(p: Array) -> Array: return p[0])), certa])
	respondida = Conversa.figura_de(marcas[acaso.randi_range(2, 3)])
	dele = com_buraco(respondida)


static func com_buraco(f: Array[Vector2i]) -> Array[Vector2i]:
	return [f[0], Vector2i(Regras.BURACO, 0), f[2]]


func _embaralhar(lista: Array) -> void:
	for k in range(lista.size() - 1, 0, -1):
		var outro := acaso.randi_range(0, k)
		var guarda: Variant = lista[k]
		lista[k] = lista[outro]
		lista[outro] = guarda


func _virada(id: int) -> Vector2i:
	return Vector2i(id, acaso.randi_range(0, 3) if Regras.gira(id) else 0)


## Uma figura com as peças da mesa. Com três, a de fora é quadrada ou redonda: nas outras o miolo fica pequeno demais.
func _figura(n: int, menos: Array = []) -> Array[Vector2i]:
	while true:
		var ordem := range(Regras.PECAS)
		_embaralhar(ordem)
		if n == 3 and not (ordem[0] in [Regras.QUADRADO, Regras.CIRCULO]):
			continue
		var f: Array[Vector2i] = []
		for k in n:
			f.append(_virada(ordem[k]))
		if not menos.has(f):
			return f
	return []


## Quase a saída: uma das peças de dentro é outra.
func _quase(menos: Array) -> Array[Vector2i]:
	while true:
		var f := saida.duplicate()
		f[acaso.randi_range(1, 2)] = _virada(acaso.randi_range(0, Regras.PECAS - 1))
		if not menos.has(f) and f[0].x != f[1].x and f[1].x != f[2].x and f[0].x != f[2].x:
			return f
	return []


## O que já se sabe da saída, com buracos no resto.
func saida_vista() -> Array[Vector2i]:
	var f: Array[Vector2i] = []
	for k in 3:
		f.append(saida[k] if sabe[k] else Vector2i(Regras.BURACO, 0))
	return f


func _falar(f: Array[Vector2i], diz := "", evento := "", espera := 1.0, de := -1) -> void:
	falas.append({"f": f.duplicate(), "diz": diz, "quem": quem if de < 0 else de, "espera": espera, "evento": evento})


## O vizinho repete o que está esperando, sem o jogador fazer nada. Falso se não há o que repetir.
func insistir() -> bool:
	match passo:
		Passo.CHAMA:
			_falar(chamado, "", "chama", 0.0)
		Passo.RESPONDE:
			_falar(dele, "pergunta", "pergunta_dele", 0.0)
		Passo.CONFERE:
			_falar(propostas[atual][0], "", "proposta", 0.0, _de_quem())
		_:
			return false
	insistiu += 1
	return true


func _de_quem() -> int:
	return (quem + atual) % 3


## O que acontece na conversa depois de uma tentativa do jogador. Devolve se ela avançou.
func reagir(f: Array[Vector2i]) -> bool:
	insistiu = 0
	match passo:
		Passo.CHAMA:
			return _reagir_ao_chamado(f)
		Passo.PROCURA:
			return _reagir_a_procura(f)
		Passo.RESPONDE:
			if f != respondida:
				_falar(f, "nao", "nao")
				_falar(dele, "pergunta", "pergunta_dele", 1.6)
				return false
			palavras.pergunta = true
			passo = Passo.PERGUNTA
			_falar(f, "sim", "respondeu")
			return true
		Passo.PERGUNTA:
			if f != com_buraco(saida) and f != saida:
				_falar(f, "nao", "nao")
				return false
			_descobrir(1)
			return true
		Passo.CONFERE:
			return _reagir_a_proposta(f)
		Passo.JUNTOS:
			if f != saida:
				_falar(f, "nao", "nao")
				return false
			passo = Passo.FEITO
			for k in 3:
				_falar(saida, "sim", "abre" if k == 2 else "", 0.9 if k == 0 else 0.45, k)
			return true
	return false


func _reagir_ao_chamado(f: Array[Vector2i]) -> bool:
	if f != chamado:
		_falar(chamado, "", "chama")
		return false
	var primeira: bool = not palavras.sim
	palavras.sim = true
	_falar(f, "sim", "sim_primeiro" if primeira else "sim")
	match licao():
		0:
			_descobrir(0)
		1:
			passo = Passo.PROCURA
		2:
			passo = Passo.RESPONDE
			_falar(dele, "pergunta", "pergunta_dele", 3.4)
	return true


## Ele conhece uma peça e só diz sim ou não. Sozinha, a peça certa vale; no meio de outras, ele só confirma que está ali.
func _reagir_a_procura(f: Array[Vector2i]) -> bool:
	var tipos: Array[int] = []
	for p in f:
		if p.x < Regras.PECAS:
			tipos.append(p.x)
	_garantir_um_nao(tipos)
	if tipos.has(saida[2].x):
		if tipos.size() == 1:
			_falar(f, "sim", "")
			_descobrir(2)
			return true
		_falar(f, "sim", "sim_varias")
		return true
	var novas := tipos.filter(func(t: int) -> bool: return not testadas.has(t))
	testadas.append_array(novas)
	var primeiro: bool = not palavras.nao
	palavras.nao = true
	_falar(f, "nao", "nao_primeiro" if primeiro else "nao")
	return not novas.is_empty()


## Quem acerta de primeira não aprenderia o não. Enquanto ele não apareceu, a peça ainda pode ser outra.
func _garantir_um_nao(tipos: Array[int]) -> void:
	if palavras.nao or not tipos.has(saida[2].x):
		return
	var outras := range(Regras.PECAS).filter(func(t: int) -> bool: return t != saida[0].x and not tipos.has(t))
	if outras.is_empty():
		return
	_embaralhar(outras)
	saida[2] = _virada(outras[0])
	if saida[1].x == saida[2].x:
		var meio := range(Regras.PECAS).filter(func(t: int) -> bool: return t != saida[0].x and t != saida[2].x)
		saida[1] = _virada(meio[acaso.randi_range(0, meio.size() - 1)])


func _reagir_a_proposta(f: Array[Vector2i]) -> bool:
	var ele: Array[Vector2i] = Conversa.figura_de(propostas[atual][0])
	var certa: bool = propostas[atual][1]
	var de := _de_quem()
	var disse_nao := f.any(func(p: Vector2i) -> bool: return p.x == Regras.CRUZ)
	if f != saida and (certa or not disse_nao):  # não entendeu, ou foi confirmado no erro
		_falar(ele, "", "nao_entendeu", 1.2, de)
		return false
	_falar(saida, "sim", "entendeu_%d" % (atual + 1), 1.0, de)
	atual += 1
	if atual < 3:
		_falar(propostas[atual][0], "", "proposta", 3.2, _de_quem())
	else:
		passo = Passo.JUNTOS
	return true


func _descobrir(qual: int) -> void:
	sabe[qual] = true
	passo = Passo.FEITO
	var mostra: Array[Vector2i] = [saida[qual]]
	_falar(saida if qual == 1 else mostra, "sim" if qual == 1 else "", "pedaco", 1.0 if qual == 1 else 2.8)


## Por que a tentativa acabou, ou vazio se ela continua. Só vale depois que todas as falas apareceram.
func terminou(acesas: int) -> String:
	if not falas.is_empty():
		return ""
	if passo == Passo.FEITO:
		return "saida" if atual >= 3 else "pedaco"
	if acesas == 4:
		return "luzes"
	return "papel" if papel <= 0 else ""


func guardar() -> Dictionary:
	var d := {"acaso": acaso.state}
	for q in PASSAM + DA_VEZ:
		d[q] = get(q)
	return d


func restaurar(d: Dictionary) -> void:
	for q in PASSAM + DA_VEZ:
		set(q, d[q])
	acaso.state = d.acaso
