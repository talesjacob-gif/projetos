extends SceneTree

const Circuito := preload("res://circuito.gd")
const Cena := preload("res://jogo.tscn")
var cena: Node
var verificacoes := 0
var falhas := 0

func _initialize() -> void:
	call_deferred("_rodar")

func conferir(ok: bool, msg: String) -> void:
	verificacoes += 1
	if not ok:
		falhas += 1
		push_error(msg)

func _rodar() -> void:
	# Rodar em XDG_DATA_HOME descartável, nunca sobre uma partida existente.
	if FileAccess.file_exists("user://Metalepsis A.save"):
		printerr("Teste cancelado para preservar a partida.")
		quit(2)
		return
	cena = Cena.instantiate()
	root.add_child(cena)
	cena.set_process(false)
	cena._process(0.01)
	_testar_circuito()
	_testar_gesto()
	_testar_partida()
	cena.free()
	await create_timer(1.1).timeout
	print("%d verificações, %d falhas" % [verificacoes, falhas])
	quit(1 if falhas else 0)

func _testar_circuito() -> void:
	var c := Circuito.new()
	conferir(c.caminho().saida == -1,"Caminho interrompido")
	for i in 12:
		var inicial: int = c.pecas[i]
		for _j in 4:
			c.girar(i)
		conferir(c.pecas[i] == inicial,"Volta completa")
	c.luzes = 3
	for i in range(1,14):
		var pista := c.executar(-1,i%2==0)
		conferir(c.nivel == mini(3,floori(i/3.0)), "Pista na tentativa %d" % i)
		conferir(pista == (i%3==0),"Cadência")
		conferir(not c.contato and c.luzes==3,"Sem falso acerto")
	c = Circuito.new()
	c.luzes = 3
	c.executar(0,false)
	c.executar(0,false)
	c.executar(1,false)
	conferir(c.nivel==0 and c.falhas==0,"Avanço interrompe série")
	c.executar(1,false)
	c.executar(1,false)
	c.executar(1,false)
	conferir(c.nivel==1,"Repetições não são progresso")
	c.executar(3,false)
	conferir(c.nivel==1 and c.falhas==0 and not c.contato,"Duas saídas em instantes diferentes")
	var salvo := Circuito.new()
	conferir(salvo.restaurar(c.dados()),"Cópia")
	conferir(salvo.dados()==c.dados(),"Estado restaurado")
	for _i in 4:
		c.executar(2,false)
	c.executar(-1,true)
	conferir(not c.contato,"A gravação expira")
	salvo.executar(-1,true)
	conferir(salvo.contato and salvo.luzes==3,"Contato, quarta apagada")
	var malformado := salvo.dados()
	malformado.pecas = [0]
	conferir(not c.restaurar(malformado),"Arquivo incompleto")

func _tocar(p: Vector2, baixo: bool, cancelar := false, indice := 0) -> void:
	var e := InputEventScreenTouch.new()
	e.index = indice
	e.position = cena.to_global(p)
	e.pressed = baixo
	e.canceled = cancelar
	cena._input(e)

func _arrastar(i: int,j: int,hz := 60,desvio := 0.0,cancelar := false) -> void:
	var a: Vector2 = cena._centro(i)
	var b: Vector2 = cena._centro(j)+Vector2(desvio,0)
	_tocar(a,true)
	for k in range(1,hz+1):
		var e := InputEventScreenDrag.new()
		e.position = cena.to_global(a.lerp(b,float(k)/hz))
		cena._input(e)
	_tocar(b,false,cancelar)

func _apertar(p: Vector2) -> void:
	_tocar(p,true)
	_tocar(p,false)

func _testar_gesto() -> void:
	for hz: int in [30,60,120]:
		for desvio: float in [-30.0,30.0,-32.0,32.0]:
			cena.jogo = Circuito.new()
			_arrastar(1,5,hz,desvio)
			conferir((cena.jogo.pecas[5]==6) == (absf(desvio)<31),"Destino em %d Hz e %+d" % [hz,desvio])
		cena.jogo = Circuito.new()
		_arrastar(1,5,hz,0,true)
		conferir(cena.jogo.pecas==Circuito.INICIO,"Cancelar")
	_tocar(cena._centro(1),true)
	_tocar(cena._centro(2),true,false,1)
	_tocar(cena._centro(2),false,false,1)
	cena._notification(NOTIFICATION_APPLICATION_FOCUS_OUT)
	_tocar(cena._centro(1),false)
	cena._notification(NOTIFICATION_APPLICATION_FOCUS_IN)
	conferir(cena.dedo==-1 and cena.jogo.pecas==Circuito.INICIO,"Interrupção e multitoque")

func _avancar(seg: float) -> void:
	for i in ceili(seg*60):
		cena._process(1.0/60)

func _enviar(esperado: int) -> void:
	conferir(cena.rota.saida==esperado,"Saída %d" % esperado)
	_apertar(cena.FONTE)
	_avancar(0.72)
	conferir(cena.impacto>0 and cena.chegou==esperado,"Resposta da saída %d" % esperado)

func _testar_partida() -> void:
	cena.rota = cena.jogo.caminho()
	_enviar(-1)
	_apertar(cena._centro(4))
	_enviar(0)
	conferir(cena.jogo.luzes==1,"Primeira luz")
	_arrastar(4,1)
	_enviar(1)
	_arrastar(4,1)
	_enviar(0)
	_arrastar(4,1)
	_enviar(1)
	conferir(cena.jogo.luzes==2,"Segunda luz")
	_arrastar(5,9)
	_arrastar(9,6)
	_apertar(cena._centro(2))
	_enviar(2)
	_arrastar(6,7)
	_apertar(cena._centro(6))
	_arrastar(1,3)
	_enviar(3)
	_arrastar(4,2)
	_enviar(0)
	_arrastar(4,2)
	_arrastar(6,7)
	_enviar(2)
	conferir(cena.jogo.luzes==3,"Terceira luz")
	for j in 9:
		_enviar(2)
		conferir(cena.jogo.nivel==floori((j+1)/3.0),"Contagem de pistas")
	_arrastar(5,6)
	_arrastar(1,3)
	_enviar(1)
	_arrastar(5,7)
	_arrastar(1,3)
	_enviar(3)
	var anterior: Dictionary = cena.jogo.dados()
	cena.free()
	cena = Cena.instantiate()
	root.add_child(cena)
	cena.set_process(false)
	conferir(cena.jogo.dados()==anterior,"Retomar progresso")
	_apertar(cena.TOCAR_FITA)
	_avancar(3)
	conferir(cena.jogo.contato,"Resposta")
	_avancar(12)
	conferir(cena.distancia<0.13 and cena.jogo.luzes==3,"Zoom")
	conferir(not FileAccess.file_exists(cena.ARQUIVO),"Reinício limpo")
