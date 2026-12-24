class_name Mosca
extends Node2D
## Mosquinha que voa pela casinha. Pequena, desenhada no Godot:
## o pacote de arte nao tem mosca (ver README).

const VELOCIDADE := 260.0

var capturada := false
var area := Rect2(160, 420, 830, 900)
var alvo := Vector2.ZERO
var vel := Vector2.ZERO
var tempo := 0.0
var volta_em := -1.0
var personagem: Personagem
var espera_lingua := 2.5


func _ready() -> void:
	add_to_group("mosca")
	z_index = 5
	position = Vector2(area.end.x, area.position.y + 80)
	_novo_alvo()


func _novo_alvo() -> void:
	alvo = Vector2(randf_range(area.position.x, area.end.x), randf_range(area.position.y, area.end.y))
	# de vez em quando passa perto da boca dele
	if personagem != null and randf() < 0.45:
		alvo = personagem._boca_mundo() + Vector2(randf_range(-320, 320), randf_range(-380, -120))


func _process(dt: float) -> void:
	tempo += dt
	if volta_em >= 0.0:
		volta_em -= dt
		if volta_em < 0.0:
			_voltar()
		return
	queue_redraw()
	if capturada:
		return
	var d := alvo - position
	if d.length() < 40.0:
		_novo_alvo()
	var desejo := d.normalized() * VELOCIDADE
	vel = vel.lerp(desejo, 1.0 - exp(-2.2 * dt))
	# zumbido: tremidinha
	var tremor := Vector2(sin(tempo * 31.0), cos(tempo * 27.0)) * 40.0
	position += (vel + tremor) * dt
	espera_lingua -= dt
	if espera_lingua <= 0.0 and personagem != null:
		if personagem.tentar_pegar(self):
			espera_lingua = 99.0
		else:
			espera_lingua = 0.4


func engolida() -> void:
	visible = false
	capturada = false
	volta_em = randf_range(3.5, 6.0)


func _voltar() -> void:
	visible = true
	capturada = false
	espera_lingua = randf_range(3.0, 6.0)
	var lado := randf() < 0.5
	position = Vector2(area.position.x - 80 if lado else area.end.x + 80, randf_range(area.position.y, area.position.y + 300))
	vel = Vector2.ZERO
	_novo_alvo()


func toque(p: Vector2) -> bool:
	return visible and not capturada and p.distance_to(position) < 70.0


func _draw() -> void:
	var bate := absf(sin(tempo * 70.0))
	var asa := Color(0.92, 0.96, 1.0, 0.55)
	draw_set_transform(Vector2(-3, -6), -0.5 - bate * 0.5, Vector2(1.0, 0.55))
	draw_circle(Vector2(-6, 0), 10.0, asa)
	draw_set_transform(Vector2(3, -6), 0.5 + bate * 0.5, Vector2(1.0, 0.55))
	draw_circle(Vector2(6, 0), 10.0, asa)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.8))
	draw_circle(Vector2.ZERO, 8.0, Color(0.13, 0.13, 0.15))
	draw_circle(Vector2(-4, -3), 3.0, Color(0.55, 0.12, 0.1))
	draw_circle(Vector2(4, -3), 3.0, Color(0.55, 0.12, 0.1))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
