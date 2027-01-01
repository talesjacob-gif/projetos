# Executar em projeto temporário, com o diretório do Laboratório depois de --.
extends SceneTree

func verificar(caminho: String, clipes: Array) -> void:
    var doc := GLTFDocument.new()
    var dados := GLTFState.new()
    assert(doc.append_from_file(caminho, dados) == OK)
    var cena := doc.generate_scene(dados)
    if caminho.ends_with("Pasqualin.glb"):
        var triangulos := 0
        for objeto in cena.find_children("*", "MeshInstance3D", true, false):
            triangulos += objeto.mesh.get_faces().size()/3
        assert(triangulos==49964)
        print("Triângulos ", triangulos)
    var grupos := cena.find_children("*", "AnimationPlayer", true, false)
    assert(not grupos.is_empty())
    var player: AnimationPlayer = grupos[0]
    for nome in clipes:
        assert(player.has_animation(nome))
        var a := player.get_animation(nome)
        assert(a.length > 0 and a.get_track_count() > 0)
    var saida := GLTFState.new()
    assert(doc.append_from_scene(cena, saida) == OK)
    var arq := "user://movimentos-" + caminho.get_file()
    assert(doc.write_to_filesystem(saida, arq) == OK)
    var reler := GLTFState.new()
    assert(doc.append_from_file(arq, reler) == OK)
    var reaberta := doc.generate_scene(reler)
    var animador: AnimationPlayer = reaberta.find_children("*", "AnimationPlayer", true, false)[0]
    for nome in clipes:
        assert(animador.has_animation(nome))
    print("OK ", caminho.get_file(), " ", animador.get_animation_list())
    cena.free()
    reaberta.free()

func _initialize():
    var pasta = OS.get_cmdline_user_args()[0]
    verificar(pasta+"/pasqualin/v10/Pasqualin.glb", ["observar","respirar","capturar","surpresa","quase","celebrar"])
    verificar(pasta+"/movimentos/kenney/character.glb", ["idle","walk","jump"])
    verificar(pasta+"/acervo/pinguim.glb", ["Respirar_e_olhar","vergonha","pulo"])
    print("Movimentos reabertos")
    quit()
