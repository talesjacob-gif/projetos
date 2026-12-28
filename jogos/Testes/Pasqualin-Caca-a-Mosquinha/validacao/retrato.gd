extends SceneTree
# Exporta a cena do jogo antes da composição com a clareira e a interface.
var pasta: String
var tela: SubViewport
var avatar: Node

func _initialize() -> void:
    pasta = OS.get_environment("CAPTURAS")
    assert(not pasta.is_empty())
    iniciar.call_deferred()

func foto(pose: String) -> void:
    await process_frame
    await RenderingServer.frame_post_draw
    var imagem := tela.get_texture().get_image()
    assert(imagem.save_png(pasta.path_join("godot-" + pose + ".png")) == OK)

func iniciar() -> void:
    change_scene_to_file("res://jogo.tscn")
    await scene_changed
    current_scene.set_physics_process(false)
    avatar = current_scene.avatar
    tela = avatar.get_viewport()
    # O primeiro quadro usa a câmera, os materiais e a expressão reais da fase.
    current_scene._physics_process(1.0 / 60.0)
    assert(tela.size == Vector2i(732, 732))
    await foto("desconfiado")
    avatar.expressao(1.0, 0.0, 0.0)
    await foto("sorriso")
    avatar.expressao(0.0, 1.0, 0.0)
    await foto("curioso")
    quit()
