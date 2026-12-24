class_name Camada
extends Node2D
# Uma camada do cenário. Quem desenha é a função "pintor", que recebe esta
# camada. "fator" é o quanto ela acompanha a câmera (efeito de profundidade):
# 0 fica presa à tela, 1 anda junto com o mundo.

var pintor: Callable
var fator: float = 1.0
var animada: bool = false
var cam_x: float = 0.0
var tela: Vector2 = Vector2(1280, 720)
var t: float = 0.0


func _process(delta: float) -> void:
	if animada:
		t += delta
		queue_redraw()


func _draw() -> void:
	if pintor.is_valid():
		pintor.call(self)
