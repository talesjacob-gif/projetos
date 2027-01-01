# godot --headless --script godot.gd -- /caminho/para/Pasqualin.glb
extends SceneTree
func _initialize():
 var arquivo = OS.get_cmdline_user_args()[0]
 var leitor = GLTFDocument.new()
 var estado = GLTFState.new()
 assert(leitor.append_from_file(arquivo, estado) == OK)
 var raiz = leitor.generate_scene(estado)
 var total = 0
 var alvos = 0
 for objeto in raiz.find_children("*","MeshInstance3D",true,false):
  total += objeto.mesh.get_faces().size()/3
  alvos += objeto.mesh.get_blend_shape_count()
 print("Triângulos ",total," • Alvos ",alvos)
 assert((total in [39678,42464] and alvos == 12) or (total in [47279,48112,49456,49606,49834,49888,49584] and alvos == 23) or (total == 36174 and alvos == 0))
 var saida = GLTFState.new()
 assert(leitor.append_from_scene(raiz,saida)==OK)
 assert(leitor.write_to_filesystem(saida,"user://teste-pasqualin.glb")==OK)
 raiz.free()
 print("Importação e reexportação OK")
 quit()
