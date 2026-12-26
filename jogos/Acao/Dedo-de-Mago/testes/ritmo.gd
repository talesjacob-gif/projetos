extends SceneTree

# Estima a pressão das ondas. Não mede tempo de reação ou FPS do aparelho.
const CENA := preload("res://jogo.tscn")
const AMOSTRAS := 60
const PASSO := 1.0 / 30


func _initialize() -> void:
	Progresso.arquivo = ""
	Sons.ligado = false
	_simular.call_deferred()


func _simular() -> void:
	for ritmo: float in [1.7, 2.2, 2.7, 3.2]:
		for critico: bool in [true, false]:
			var vitorias := 0
			var duracao := 0.0
			for i in AMOSTRAS:
				var jogo: Partida = CENA.instantiate()
				root.add_child(jogo)
				jogo.set_physics_process(false)
				seed(i + 115)
				_jogar(jogo, ritmo, critico)
				if jogo.tela == Partida.Tela.VITORIA:
					vitorias += 1
					duracao += jogo.tempo
				jogo.free()
				await process_frame
			var media := duracao / maxi(1, vitorias)
			print("%.1f s, crítico %s, vitórias %d/%d, média nas vitórias %.1f s" % [
				ritmo, critico, vitorias, AMOSTRAS, media])
	quit()


func _jogar(jogo: Partida, ritmo: float, critico: bool) -> void:
	var proximo := ritmo
	while jogo.tela not in [Partida.Tela.VITORIA, Partida.Tela.DERROTA]:
		if jogo.tempo >= 500:
			quit(1)
			return
		if jogo.tela == Partida.Tela.CARTAS:
			jogo._botao(jogo.area_botao(randi_range(0, 2)).get_center())
		if jogo.tela == Partida.Tela.JOGO and jogo.tempo >= proximo and not jogo.alvos.is_empty():
			var alvo := jogo._prioridade()
			jogo.magia = alvo.tipo
			jogo.preparada = jogo.tempo - (0.5 if critico else 2.0)
			jogo.travado = alvo
			jogo._lancar()
			jogo._cancelar()
			proximo = jogo.tempo + ritmo
		jogo._physics_process(PASSO)
