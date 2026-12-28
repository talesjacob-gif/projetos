extends Node3D

const ALTURA := 1.34
const SUAVIDADE := 9.0
const FASES := [1.0, 2.0, 3.0, -1.0, -2.0]
var camera := Camera3D.new()
var olhos: Array[Node3D] = []
var origens: Array[Basis] = []
var palpebras: Array[MeshInstance3D] = []
var cabeca: Node3D
var base: Basis
var rosto: MeshInstance3D
var boca: MeshInstance3D
var sorriso := 0.0
var direcao := Vector2.ZERO

func material_v91(original: StandardMaterial3D, parte: String) -> ShaderMaterial:
    var m := ShaderMaterial.new()
    m.shader = preload("res://acabamento.gdshader")
    var nome := original.resource_name
    if nome.begins_with("Escamas"):
        var pequenas := "pequenas" in nome
        m.set_shader_parameter("densidade", 60.0 if pequenas else 41.0)
        m.set_shader_parameter("relevo", 0.048 if pequenas else 0.107)
        m.set_shader_parameter("rosto", parte == "Rosto")
        m.set_shader_parameter("rugosidade", 0.48 if pequenas else 0.495)
        m.set_shader_parameter("reflexo", 0.48 if pequenas else 0.34)
    elif nome.begins_with("Olhos"):
        m.set_shader_parameter("olho", true)
        m.set_shader_parameter("rugosidade", 0.42)
        m.set_shader_parameter("reflexo", 0.24)
    else:
        m.set_shader_parameter("rugosidade", original.roughness)
        m.set_shader_parameter("reflexo", 0.64)
        if nome.begins_with("Sorriso"):
            m.set_shader_parameter("pigmento", Vector3(0.270498, 0.104616, 0.030713))
        elif "céu" in nome:
            m.set_shader_parameter("brilho", Vector3(0.002142, 0.009244, 0.014818))
        elif "janela" in nome:
            m.set_shader_parameter("brilho", Vector3(0.533728, 0.272871, 0.069206))
    return m

func _ready() -> void:
    var modelo: Node3D = preload("res://modelos/pasqualin.glb").instantiate()
    add_child(modelo)
    # O GLB traz as cores da íris e das escamas em COLOR_0.
    for parte in modelo.find_children("*", "MeshInstance3D"):
        for i in parte.mesh.get_surface_count():
            var material: StandardMaterial3D = parte.get_active_material(i)
            if material:
                parte.set_surface_override_material(i, material_v91(material, parte.name))
    rosto = modelo.find_child("Rosto")
    boca = modelo.find_child("Boca")
    cabeca = rosto.get_parent()
    base = cabeca.basis
    for lado in ["E", "D"]:
        var olho: Node3D = modelo.find_child("Olhar_" + lado)
        olhos.append(olho)
        origens.append(olho.basis)
        for parte in ["superior", "inferior"]:
            palpebras.append(modelo.find_child("Palpebra_" + parte + "_" + lado))
    add_child(camera)
    camera.projection = Camera3D.PROJECTION_ORTHOGONAL
    camera.size = 3.36
    camera.near = 6.0
    camera.far = 14.0
    camera.position = Vector3(-0.026, ALTURA + sin(0.1) * 10.0, cos(0.1) * 10.0)
    camera.look_at(Vector3(-0.026, ALTURA, 0))
    var luz := DirectionalLight3D.new()
    add_child(luz)
    luz.position = Vector3(4, 3.65, 1.8)
    luz.look_at(Vector3.ZERO)
    luz.shadow_enabled = true
    luz.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
    luz.directional_shadow_max_distance = 13.0
    luz.shadow_bias = 0.11
    luz.shadow_normal_bias = 1.65

func ponta() -> Vector2:
    var palco: SubViewportContainer = get_viewport().get_parent()
    return palco.get_global_transform() * camera.unproject_position(boca.to_global(Vector3(0.0, -0.08, 1.263)))

func reagir(alvo: Vector2, t: float, feliz: bool, delta: float, mirando: bool = true) -> void:
    var k := 1.0 - exp(-SUAVIDADE * delta)
    # Começar com a V9.1 desconfiada. Durante a caça as pupilas guiam a cabeça.
    var mira := Vector2.ZERO
    if mirando:
        mira.x = clampf((alvo.x - 180.0) / 180.0, -1.0, 1.0)
        mira.y = clampf((520.0 - alvo.y) / 260.0, -1.0, 1.0)
    direcao = direcao.lerp(mira, k)
    sorriso = lerpf(sorriso, float(feliz), k)
    cabeca.basis = base * Basis(Vector3.UP, direcao.x * 0.065) * Basis(Vector3.RIGHT, -0.042 * direcao.y)
    var lateral := direcao.x * 0.31 - 0.16 * direcao.y
    for i in olhos.size():
        olhos[i].basis = origens[i] * Basis(Vector3.UP, lateral) * Basis(Vector3.RIGHT, -0.16 * direcao.y)
    var fecho := smoothstep(0.0, 1.0, maxf(0.0, 1.0 - absf(fmod(t, 4.4) - 3.6) / 0.16))
    expressao(sorriso, 0.0, fecho)

func expressao(alegria: float, curiosidade: float, fecho: float) -> void:
    rosto.set_blend_shape_value(rosto.find_blend_shape_by_name("Sorriso"), alegria)
    rosto.set_blend_shape_value(rosto.find_blend_shape_by_name("Curioso"), curiosidade)
    boca.set_blend_shape_value(0, alegria)
    for p in palpebras:
        var inicio := (1.02 * alegria if "inferior" in p.name else 0.0) - 2.0 * curiosidade
        var passo := lerpf(inicio, 3.0, fecho)
        for j in FASES.size():
            p.set_blend_shape_value(j, maxf(0.0, 1.0 - absf(passo - FASES[j])))
