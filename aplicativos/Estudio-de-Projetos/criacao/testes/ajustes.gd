# As mudanças das salas chegam ao jogo de verdade.
# AJUSTES='{"meta":2,"tempo":45,...}' godot --headless --path PASTA_GERADA --script ajustes.gd
extends SceneTree
func _initialize() -> void:
    iniciar.call_deferred()
func tocar(pos: Vector2) -> void:
    for p in [true, false]:
        var t := InputEventScreenTouch.new()
        t.position = pos
        t.index = 7
        t.pressed = p
        root.push_input(t, true)
func iniciar() -> void:
    change_scene_to_file("res://jogo.tscn")
    await scene_changed
    var j := current_scene
    assert(j.META == 2 and j.restante == 45.0 and j.ALCANCE == 50.0)
    assert(is_equal_approx(j.mosca.scale.x, 1.4) and j.mosca.corpo[1] == Color("86c9ff"))
    assert(j.get_node("Fundo/Luz").material.get_shader_parameter("hora") == 2)
    var v0: float = j.mosca.voo
    j.mosca.voar(1.0, 4)
    assert(is_equal_approx(j.mosca.voo - v0, 0.78 * 0.5))
    tocar(Vector2(20, 600))
    await create_timer(0.3).timeout
    assert(j.avatar.curioso > 0.8 and j.pontos == 0)
    await create_timer(0.3).timeout
    for i in 2:
        tocar(j.mosca.position + Vector2(45, 0))
        assert(j.pontos == i + 1)
        await create_timer(0.5).timeout
    assert(j.estado == j.Estado.VITORIA)
    print("OK ajustes no jogo")
    quit()
