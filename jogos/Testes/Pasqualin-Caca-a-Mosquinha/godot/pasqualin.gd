extends Node3D

const ALTURA := 2.53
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
var curioso := 0.0
var direcao := Vector2.ZERO

func sol(posicao: Vector3, cor: Color, potencia: float) -> void:
    var luz := DirectionalLight3D.new()
    add_child(luz)
    luz.position = posicao
    luz.look_at(Vector3.ZERO)
    luz.light_color = cor
    luz.light_energy = potencia

func _ready() -> void:
    var modelo: Node3D = preload("res://modelos/pasqualin.glb").instantiate()
    add_child(modelo)
    # O GLB traz as cores da íris e das escamas em COLOR_0.
    for parte in modelo.find_children("*", "MeshInstance3D"):
        for i in parte.mesh.get_surface_count():
            var material: StandardMaterial3D = parte.get_active_material(i)
            if material:
                material.vertex_color_use_as_albedo = true
                material.roughness = 0.45 if material.resource_name.begins_with("Olhos") else 0.57
                material.metallic_specular = 0.17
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
    camera.size = 7.16
    camera.position = Vector3(-0.025, ALTURA + 1.0, 10)
    camera.look_at(Vector3(-0.025, ALTURA, 0))
    var ambiente := Environment.new()
    ambiente.background_mode = Environment.BG_COLOR
    ambiente.background_color = Color("376b44")
    ambiente.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    ambiente.ambient_light_color = Color("fff1cf")
    ambiente.ambient_light_energy = 0.58
    camera.environment = ambiente
    sol(Vector3(4, 3.65, 1.8), Color("fff2ac"), 1.08)
    sol(Vector3(-3, 1.65, -4.7), Color("fff4c2"), 1.25)
    sol(Vector3(-3, 1, 3), Color("fff6e4"), 0.45)
    var foco := OmniLight3D.new()
    foco.position = Vector3(0.45, 1.89, 2.79)
    foco.omni_range = 1.5
    foco.light_color = Color("ffed75")
    foco.light_energy = 0.55
    add_child(foco)

func ponta() -> Vector2:
    return camera.unproject_position(boca.to_global(Vector3(0.0, -0.08, 1.263)))

func reagir(alvo: Vector2, t: float, feliz: bool, delta: float) -> void:
    var k := 1.0 - exp(-SUAVIDADE * delta)
    var mira := Vector2(clampf((alvo.x - 180.0) / 180.0, -1.0, 1.0), clampf((520.0 - alvo.y) / 260.0, -1.0, 1.0))
    direcao = direcao.lerp(mira, k)
    sorriso = lerpf(sorriso, float(feliz), k)
    curioso = lerpf(curioso, 0.68 * (1.0 - sorriso), k)
    cabeca.basis = base * Basis(Vector3.UP, direcao.x * 0.095) * Basis(Vector3.RIGHT, -0.065 * direcao.y + sin(t * 2.5) * 0.009)
    for i in olhos.size():
        olhos[i].basis = origens[i] * Basis(Vector3.UP, -0.25 + 0.34 * direcao.x) * Basis(Vector3.RIGHT, -0.22 * direcao.y)
    rosto.set_blend_shape_value(rosto.find_blend_shape_by_name("Sorriso"), sorriso)
    rosto.set_blend_shape_value(rosto.find_blend_shape_by_name("Curioso"), curioso)
    boca.set_blend_shape_value(0, sorriso)
    var fecho := smoothstep(0.0, 1.0, maxf(0.0, 1.0 - absf(fmod(t, 4.4) - 3.6) / 0.16))
    for p in palpebras:
        var inicio := (1.02 * sorriso if "inferior" in p.name else 0.0) - 2.0 * curioso
        var passo := lerpf(inicio, 3.0, fecho)
        for j in FASES.size():
            p.set_blend_shape_value(j, maxf(0.0, 1.0 - absf(passo - FASES[j])))
