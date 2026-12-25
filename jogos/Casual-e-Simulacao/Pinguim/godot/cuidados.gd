extends RefCounted

const ARQUIVO := "user://pinguim.cfg"
const INICIAIS := {"peixe":0.56, "banho":0.82, "dormir":0.68, "brincar":0.43}
const HORAS_PARA_BAIXAR := 14.0
const META := 3
var niveis := INICIAIS.duplicate()
var hoje := ""
var feitos: Array = []
var pedras := 0
var datas: Array = []
var som := true
var musica := false
var crescer := true
var ultima_visita := 0.0
var navegador: JavaScriptObject

var fase: int:
	get:
		if crescer:
			return int(pedras >= 3) + int(pedras >= 7) + int(pedras >= 14)
		return 0

func carregar(web: JavaScriptObject = null) -> void:
	navegador = web
	var dados := ConfigFile.new()
	var copia: String = navegador.lerProgresso() if navegador else ""
	if (not copia.is_empty() and dados.parse(copia) == OK) or dados.load(ARQUIVO) == OK:
		hoje = dados.get_value("dia","data","")
		feitos = dados.get_value("dia","feitos",[])
		pedras = dados.get_value("geral","pedras",0)
		datas = dados.get_value("geral","datas",[])
		# O protótipo só guardava a quantidade.
		while datas.size() < pedras:
			datas.append("")
		musica = dados.get_value("geral","musica",false)
		crescer = dados.get_value("geral","crescer",true)
		som = dados.get_value("geral","som",true)
		ultima_visita = dados.get_value("geral","visita",0.0)
		for nome: String in niveis:
			niveis[nome] = dados.get_value("niveis",nome,INICIAIS[nome])
	atualizar()

func atualizar() -> void:
	var dia := Time.get_date_string_from_system()
	if hoje != dia:
		hoje = dia
		feitos.clear()
	var agora := Time.get_unix_time_from_system()
	if ultima_visita > 0:
		var queda := maxf(0,agora-ultima_visita)/(3600*HORAS_PARA_BAIXAR)
		for nome: String in niveis:
			niveis[nome] = maxf(0.28, niveis[nome]-queda)
	ultima_visita = agora

func cuidar(nome: String) -> bool:
	atualizar()
	if nome not in niveis:
		nome = "brincar"
	niveis[nome] = minf(1, niveis[nome]+0.38)
	if nome not in feitos:
		feitos.append(nome)
		if feitos.size() == META and hoje not in datas:
			datas.append(hoje)
			pedras += 1
			return true
	return false

func salvar() -> void:
	var dados := ConfigFile.new()
	dados.set_value("dia","data",hoje)
	dados.set_value("dia","feitos",feitos)
	dados.set_value("geral","pedras",pedras)
	dados.set_value("geral","datas",datas)
	dados.set_value("geral","musica",musica)
	dados.set_value("geral","crescer",crescer)
	dados.set_value("geral","visita",ultima_visita)
	dados.set_value("geral","som",som)
	for nome: String in niveis:
		dados.set_value("niveis",nome,niveis[nome])
	# A sincronização do arquivo Web pode demorar alguns segundos. A cópia
	# síncrona protege o presente se a aba for fechada logo após o cuidado.
	if navegador:
		navegador.guardarProgresso(dados.encode_to_text())
	dados.save(ARQUIVO)
