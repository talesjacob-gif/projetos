extends Node2D

const Ator = preload("personagem.gd")
var ator := Ator.new()

func _ready() -> void:
	add_child(ator)
	if not ator.carregar("res://ator.json"):
		push_error("Não foi possível abrir o pacote")
		return
	get_viewport().size_changed.connect(_ajustar)
	_ajustar()
	print("Personagem carregado ", ator.dados.nome)

func _ajustar() -> void:
	var centro := get_viewport_rect().size * 0.5
	ator.position = centro - Vector2(375,400)
	queue_redraw()

func _draw() -> void:
	var tela := get_viewport_rect().size
	var centro := tela * 0.5
	var dia: bool = ProjectSettings.get_setting("application/config/name") == "Jardim"
	draw_rect(Rect2(Vector2.ZERO,tela),Color("fae7c2" if dia else "1d2335"))
	draw_circle(centro,427,Color("fdd599" if dia else "2e3b58"))
	draw_rect(Rect2(0,centro.y+300,tela.x,tela.y),Color("dca581" if dia else "252d46"))
	draw_set_transform(centro + Vector2(0,338),0,Vector2(1,0.095))
	draw_circle(Vector2.ZERO,334,Color(0,0,0,0.2))

func _input(evento: InputEvent) -> void:
	if evento is InputEventScreenTouch or evento is InputEventScreenDrag or evento is InputEventMouseMotion:
		ator.seguir(ator.to_local(evento.position))
	if evento is InputEventScreenTouch and evento.pressed:
		ator.reagir()
