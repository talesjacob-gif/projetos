@tool
extends EditorPlugin

var exportador := PartidaOffline.new()

func _enter_tree() -> void:
	add_export_plugin(exportador)

func _exit_tree() -> void:
	remove_export_plugin(exportador)

class PartidaOffline extends EditorExportPlugin:
	var pagina := ""

	func _get_name() -> String:
		return "PartidaOffline"

	func _export_begin(recursos: PackedStringArray,_debug: bool,caminho: String,_flags: int) -> void:
		pagina = caminho.get_basename() if "web" in recursos else ""

	func _export_end() -> void:
		if pagina.is_empty():
			return
		# No modelo Web do Godot 4.8, o motor e o pacote só entram no cache
		# quando outra página os pede. Instalar tudo antes de substituir a versão antiga.
		var arquivo := pagina+".service.worker.js"
		var texto := FileAccess.get_file_as_string(arquivo)
		var instalar := "cache.addAll(CACHED_FILES)"
		var lista := "CACHED_FILES.concat(CACHEABLE_FILES)"
		var consultar := "let cached = await cache.match(event.request);"
		var entrada := "const CACHED_FILES = ["+JSON.stringify(pagina.get_file()+".html")
		for trecho in [instalar,lista,consultar,entrada]:
			if texto.count(trecho)!=1:
				# A automação do Estúdio interrompe a publicação ao encontrar SCRIPT ERROR.
				push_error("SCRIPT ERROR: confira o modelo de cache do Godot antes de publicar.")
				return
		var extras: Array[String] = []
		for sufixo in [".png",".manifest.json",".144x144.png",".180x180.png",".512x512.png"]:
			extras.append(pagina.get_file()+sufixo)
		# Os nomes dos arquivos não mudam entre versões. Ignore o cache HTTP da anterior.
		texto = texto.replace(instalar,'cache.addAll(FULL_CACHE.map((name) => new Request(name, { cache: "reload" })))')
		texto = texto.replace(lista,"CACHED_FILES.concat(CACHEABLE_FILES, "+JSON.stringify(extras)+")")
		# A página do jogo termina em / no link público e em index.html no ícone.
		texto = texto.replace(consultar,"let cached = await cache.match(isNavigate && url === self.registration.scope ? CACHED_FILES[0] : event.request);")
		var saida := FileAccess.open(arquivo,FileAccess.WRITE)
		if saida==null or not saida.store_string(texto):
			push_error("SCRIPT ERROR: erro ao gravar o cache da partida.")
