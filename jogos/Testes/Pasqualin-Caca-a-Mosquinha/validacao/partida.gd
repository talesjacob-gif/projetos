extends SceneTree

var jogo: Node
var pasta: String

func _initialize() -> void:
    pasta = OS.get_environment("CAPTURAS")
    iniciar.call_deferred()

func foto(nome: String) -> void:
    if pasta != "":
        await RenderingServer.frame_post_draw
        var imagem := root.get_texture().get_image()
        imagem.save_png(pasta.path_join(nome + ".png"))
        if nome == "inicio":
            # Se o fundo encobrir o GLB ou o importador perder COLOR_0,
            # a pele deixa de aparecer na janela abaixo dos olhos.
            var verdes := 0
            for x in range(65, 230, 2):
                for y in range(405, 565, 2):
                    var c := imagem.get_pixel(x,y)
                    if c.g > c.b + 0.2 and c.g > c.r + 0.075:
                        verdes += 1
            assert(verdes > 600)

func tocar(pos: Vector2, dedo: int = 0) -> void:
    var toque := InputEventScreenTouch.new()
    toque.position = pos
    toque.index = dedo
    toque.pressed = true
    root.push_input(toque, true)
    toque.pressed = false
    root.push_input(toque, true)

func iniciar() -> void:
    change_scene_to_file("res://jogo.tscn")
    await scene_changed
    jogo = current_scene
    await create_timer(0.35).timeout
    print("Alvo ",jogo.mosca.position," boca ",jogo.avatar.ponta())
    assert(jogo.avatar.direcao.is_zero_approx())
    assert(is_zero_approx(jogo.avatar.sorriso))
    var boca: Vector2 = jogo.avatar.ponta()
    assert(boca.distance_to(Vector2(197, 506)) < 3.0)
    await foto("inicio")
    tocar(Vector2(195,400))
    await create_timer(0.48).timeout
    assert(jogo.pontos == 0 and jogo.restante == 30)
    for i in 5:
        tocar(jogo.mosca.position, 12345+i)
        tocar(jogo.mosca.position, 1)
        tocar(jogo.mosca.position)
        assert(jogo.pontos == i + 1)
        if i == 0:
            await create_timer(0.13).timeout
            assert(not jogo.avatar.direcao.is_zero_approx())
            assert(jogo.avatar.sorriso > 0.0)
            await foto("captura")
        await create_timer(0.48).timeout
        if i == 1:
            tocar(jogo.PAUSA.get_center(), 7)
            var t: float = jogo.restante
            await create_timer(0.14).timeout
            assert(jogo.estado == jogo.Estado.PAUSADO and jogo.restante == t)
            tocar(jogo.ACAO.get_center(), 12345)
            assert(jogo.estado == jogo.Estado.PARTIDA)
            jogo.notification(Node.NOTIFICATION_APPLICATION_FOCUS_OUT)
            await create_timer(0.15).timeout
            assert(jogo.estado == jogo.Estado.PAUSADO and jogo.restante == t)
            tocar(jogo.ACAO.get_center(), 7)
    assert(jogo.estado == jogo.Estado.VITORIA)
    await foto("vitoria")
    tocar(jogo.ACAO.get_center(), 7)
    await scene_changed
    jogo = current_scene
    assert(jogo.pontos == 0)
    tocar(jogo.SOM.get_center(), 12345)
    assert(not jogo.som)
    tocar(jogo.mosca.position)
    jogo.restante = 0.2
    await create_timer(0.42).timeout
    assert(jogo.estado == jogo.Estado.FIM and jogo.pontos == 1)
    await foto("fim")
    tocar(jogo.ACAO.get_center(), 7)
    await scene_changed
    assert(current_scene.pontos == 0 and not current_scene.som)
    print("OK toque, erro, multitoque, pausa, vitória, som, derrota e reinícios")
    quit()
