extends SceneTree
# Compõe todos os sons do jogo a partir de matemática (sem gravações de fora)
# e grava em res://sons. Rodar com:
# godot --headless --path . -s res://ferramentas/gerar_sons.gd

const TAXA := 22050
const PASTA := "res://sons/"

var _semente := 7


func _init() -> void:
	DirAccess.make_dir_recursive_absolute(PASTA)
	seed(_semente)
	_ambiente_mar()
	_ambiente_chuva()
	_ambiente_vento()
	_ambiente_dentro()
	_musica_tema()
	_efeitos()
	print("sons prontos")
	quit()


# ---------------------------------------------------------------- utilidades

func _vazio(seg: float) -> PackedFloat32Array:
	var a := PackedFloat32Array()
	a.resize(int(seg * TAXA))
	return a


func _salvar(nome: String, a: PackedFloat32Array, pico: float, laco: bool = false) -> void:
	var maior := 0.0001
	for v in a:
		maior = maxf(maior, absf(v))
	var ganho := pico / maior
	var bytes := PackedByteArray()
	bytes.resize(a.size() * 2)
	for i in a.size():
		bytes.encode_s16(i * 2, int(clampf(a[i] * ganho, -1.0, 1.0) * 32767.0))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = TAXA
	w.stereo = false
	w.data = bytes
	if laco:
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_begin = 0
		w.loop_end = a.size()
	w.save_to_wav(PASTA + nome + ".wav")


# Faz o fim do som emendar no começo, para tocar em laço sem estalo.
func _emendar(a: PackedFloat32Array, n: int) -> PackedFloat32Array:
	var tam := a.size() - n
	var b := a.slice(0, tam)
	for i in n:
		var p := float(i) / n
		b[i] = a[i] * sqrt(p) + a[tam + i] * sqrt(1.0 - p)
	return b


func _coef(fc: float) -> float:
	return 1.0 - exp(-TAU * fc / TAXA)


func _passa_baixa(a: PackedFloat32Array, fc: float) -> PackedFloat32Array:
	var k := _coef(fc)
	var y := 0.0
	for i in a.size():
		y += k * (a[i] - y)
		a[i] = y
	return a


func _passa_alta(a: PackedFloat32Array, fc: float) -> PackedFloat32Array:
	var k := _coef(fc)
	var y := 0.0
	for i in a.size():
		y += k * (a[i] - y)
		a[i] = a[i] - y
	return a


# Filtro ressonante (passa-faixa) com frequência que pode variar a cada amostra.
class Faixa:
	var b0 := 0.0
	var b2 := 0.0
	var a1 := 0.0
	var a2 := 0.0
	var x1 := 0.0
	var x2 := 0.0
	var y1 := 0.0
	var y2 := 0.0

	func ajustar(fc: float, q: float, taxa: float) -> void:
		var w := TAU * fc / taxa
		var al := sin(w) / (2.0 * q)
		var a0 := 1.0 + al
		b0 = al / a0
		b2 = -al / a0
		a1 = -2.0 * cos(w) / a0
		a2 = (1.0 - al) / a0

	func passo(x: float) -> float:
		var y := b0 * x + b2 * x2 - a1 * y1 - a2 * y2
		x2 = x1
		x1 = x
		y2 = y1
		y1 = y
		return y


# Eco de sala (reverberação simples) que devolve o som com a cauda.
func _sala(a: PackedFloat32Array, molhado: float, tamanho: float, cauda: float) -> PackedFloat32Array:
	var extra := int(cauda * TAXA)
	var saida := PackedFloat32Array()
	saida.resize(a.size() + extra)
	var atrasos := [558, 594, 638, 678, 711, 755]
	var pentes: Array = []
	for d in atrasos:
		var buf := PackedFloat32Array()
		buf.resize(int(d * tamanho))
		pentes.append({"b": buf, "i": 0, "f": 0.0})
	var difusores: Array = []
	for d in [112, 170, 61]:
		var buf2 := PackedFloat32Array()
		buf2.resize(d)
		difusores.append({"b": buf2, "i": 0})
	var retorno := 0.80
	var amortece := 0.35
	for n in saida.size():
		var x := a[n] if n < a.size() else 0.0
		var soma := 0.0
		for p in pentes:
			var b: PackedFloat32Array = p["b"]
			var i: int = p["i"]
			var y := b[i]
			p["f"] = y * (1.0 - amortece) + float(p["f"]) * amortece
			b[i] = x * 0.3 + float(p["f"]) * retorno
			p["i"] = (i + 1) % b.size()
			soma += y
		for dif in difusores:
			var b3: PackedFloat32Array = dif["b"]
			var j: int = dif["i"]
			var v := b3[j]
			b3[j] = soma + v * 0.5
			soma = v - soma * 0.5
			dif["i"] = (j + 1) % b3.size()
		saida[n] = x * (1.0 - molhado * 0.5) + soma * molhado * 0.35
	return saida


func _somar(destino: PackedFloat32Array, fonte: PackedFloat32Array, inicio: int, ganho: float = 1.0) -> void:
	for i in fonte.size():
		var j := inicio + i
		if j >= 0 and j < destino.size():
			destino[j] += fonte[i] * ganho


func _midi(n: float) -> float:
	return 440.0 * pow(2.0, (n - 69.0) / 12.0)


# ---------------------------------------------------------------- ambientes

func _ambiente_mar() -> void:
	var seg := 12.0
	var n := int(seg * TAXA)
	var a := PackedFloat32Array()
	a.resize(n)
	var marrom := 0.0
	var k1 := _coef(380.0)
	var k2 := _coef(2600.0)
	var lp1 := 0.0
	var lp2 := 0.0
	var hp := 0.0
	for i in n:
		var t := float(i) / TAXA
		var w := randf_range(-1.0, 1.0)
		marrom = marrom * 0.995 + w * 0.06
		lp1 += k1 * (marrom - lp1)
		lp2 += k2 * (w - lp2)
		hp = w - lp2
		# ondas: uma a cada 4 s e outra a cada 6 s; as duas fecham o laço de 12 s
		var onda1 := pow(sin(PI * t / 4.0), 2.0)
		var onda2 := pow(sin(PI * t / 6.0 + 0.7), 4.0)
		var forca := 0.35 + 0.45 * onda1 + 0.35 * onda2
		var espuma := pow(onda1, 3.0) * 0.5 + pow(onda2, 3.0) * 0.4
		a[i] = lp1 * 3.0 * forca + (lp2 * 0.25 + hp * 0.12) * espuma
	_salvar("mar", a, 0.8, true)


func _ambiente_chuva() -> void:
	var seg := 4.0
	var f := int(0.4 * TAXA)
	var a := _vazio(seg + 0.4)
	var faixa := Faixa.new()
	faixa.ajustar(2800.0, 0.6, TAXA)
	for i in a.size():
		a[i] = faixa.passo(randf_range(-1.0, 1.0)) * 0.6
	# pingos grossos aleatórios
	for g in 520:
		var ini := randi() % (a.size() - 400)
		var forca := randf_range(0.2, 1.0)
		var tom := randf_range(1800.0, 5200.0)
		for j in 300:
			var e := exp(-float(j) / randf_range(25.0, 60.0))
			a[ini + j] += sin(TAU * tom * j / TAXA) * e * forca * 0.35 + randf_range(-1.0, 1.0) * e * forca * 0.2
	_passa_baixa(a, 7000.0)
	_salvar("chuva", _emendar(a, f), 0.7, true)


func _ambiente_vento() -> void:
	var seg := 10.0
	var n := int(seg * TAXA)
	var a := PackedFloat32Array()
	a.resize(n)
	var f1 := Faixa.new()
	var f2 := Faixa.new()
	for i in n:
		var t := float(i) / TAXA
		var rajada := 0.5 + 0.3 * sin(TAU * t / 10.0) + 0.2 * sin(TAU * t / 5.0 + 1.3)
		if i % 32 == 0:
			f1.ajustar(260.0 + 520.0 * rajada, 6.0, TAXA)
			f2.ajustar(700.0 + 900.0 * rajada, 9.0, TAXA)
		var w := randf_range(-1.0, 1.0)
		a[i] = (f1.passo(w) * 1.0 + f2.passo(w) * 0.45) * (0.25 + rajada * rajada)
	_salvar("vento", a, 0.6, true)


func _ambiente_dentro() -> void:
	var seg := 4.0
	var f := int(0.4 * TAXA)
	var a := _vazio(seg + 0.4)
	var marrom := 0.0
	for i in a.size():
		var w := randf_range(-1.0, 1.0)
		marrom = marrom * 0.996 + w * 0.05
		a[i] = w * 0.25 + marrom * 1.5
	for g in 300:
		var ini := randi() % (a.size() - 500)
		var forca := randf_range(0.2, 1.0)
		for j in 450:
			a[ini + j] += randf_range(-1.0, 1.0) * exp(-float(j) / 70.0) * forca * 0.5
	_passa_baixa(a, 900.0)
	_salvar("dentro", _emendar(a, f), 0.5, true)


# ---------------------------------------------------------------- música

const BATIDA := 60.0 / 84.0
const COMPASSO := 3

const ACORDES := [
	[50, 53, 57], [50, 53, 57], [46, 50, 53], [48, 52, 55],
	[50, 53, 57], [45, 48, 52], [46, 50, 53], [45, 49, 52],
	[41, 45, 48], [48, 52, 55], [43, 46, 50], [50, 53, 57],
	[46, 50, 53], [48, 52, 55], [43, 46, 50], [45, 49, 52],
]

const MELODIA := [
	[0, 0, 2, 69], [0, 2, 1, 74],
	[1, 0, 1, 72], [1, 1, 1, 69], [1, 2, 1, 67],
	[2, 0, 2, 65], [2, 2, 1, 62],
	[3, 0, 3, 64],
	[4, 0, 2, 69], [4, 2, 1, 74],
	[5, 0, 2, 76], [5, 2, 1, 72],
	[6, 0, 1, 74], [6, 1, 1, 72], [6, 2, 1, 70],
	[7, 0, 3, 69],
	[8, 0, 2, 72], [8, 2, 1, 69],
	[9, 0, 2, 67], [9, 2, 1, 64],
	[10, 0, 1, 65], [10, 1, 1, 67], [10, 2, 1, 69],
	[11, 0, 3, 62],
	[12, 0, 2, 65], [12, 2, 1, 67],
	[13, 0, 2, 69], [13, 2, 1, 72],
	[14, 0, 1, 70], [14, 1, 1, 69], [14, 2, 1, 67],
	[15, 0, 2, 69],
]


func _nota_ocarina(freq: float, dur: float) -> PackedFloat32Array:
	var a := _vazio(dur + 0.35)
	var fase := 0.0
	for i in a.size():
		var t := float(i) / TAXA
		var vib := 1.0 + 0.006 * sin(TAU * 5.2 * t) * clampf((t - 0.25) * 3.0, 0.0, 1.0)
		fase += TAU * freq * vib / TAXA
		var env := clampf(t / 0.07, 0.0, 1.0)
		if t > dur:
			env *= exp(-(t - dur) / 0.09)
		a[i] = (sin(fase) + 0.18 * sin(2.0 * fase) + 0.05 * sin(3.0 * fase)) * env
		a[i] += randf_range(-1.0, 1.0) * 0.015 * env
	return a


func _nota_caixinha(freq: float) -> PackedFloat32Array:
	var a := _vazio(1.8)
	for i in a.size():
		var t := float(i) / TAXA
		var ataque := clampf(t / 0.003, 0.0, 1.0)
		a[i] = ataque * (sin(TAU * freq * t) * exp(-t / 0.9)
			+ 0.3 * sin(TAU * freq * 2.0 * t) * exp(-t / 0.35)
			+ 0.08 * sin(TAU * freq * 4.17 * t) * exp(-t / 0.12))
	return a


func _nota_pad(notas: Array, dur: float) -> PackedFloat32Array:
	var a := _vazio(dur + 1.2)
	var fases: Array = []
	for x in notas.size() * 3:
		fases.append(randf() * TAU)
	for i in a.size():
		var t := float(i) / TAXA
		var env := clampf(t / 0.9, 0.0, 1.0)
		if t > dur:
			env *= exp(-(t - dur) / 0.45)
		var s := 0.0
		var idx := 0
		for nota in notas:
			var f := _midi(float(nota))
			for desafino in [-0.004, 0.0, 0.004]:
				var ff: float = f * (1.0 + desafino)
				var ph: float = TAU * ff * t + float(fases[idx])
				s += sin(ph) + 0.3 * sin(2.0 * ph) + 0.12 * sin(3.0 * ph)
				idx += 1
		a[i] = s * env
	return _passa_baixa(a, 1400.0)


func _musica_tema() -> void:
	var compasso_seg := BATIDA * COMPASSO
	var total := compasso_seg * ACORDES.size()
	var n := int(total * TAXA)
	var mix := _vazio(total + 3.0)
	for c in ACORDES.size():
		var acorde: Array = ACORDES[c]
		var ini := int(c * compasso_seg * TAXA)
		# fundo de cordas suaves
		var pad := _nota_pad([acorde[0] + 12, acorde[1] + 12, acorde[2] + 12], compasso_seg)
		_somar(mix, pad, ini, 0.045)
		# baixo
		var baixo := _nota_caixinha(_midi(acorde[0] - 12))
		_somar(mix, baixo, ini, 0.32)
		# caixinha em arpejo de colcheias
		var desenho := [0, 2, 1, 2, 0, 1]
		for k in 6:
			var nota: int = acorde[desenho[k]] + 24
			if k == 4:
				nota += 12
			var cx := _nota_caixinha(_midi(nota))
			_somar(mix, cx, ini + int(k * BATIDA * 0.5 * TAXA), 0.10 if k % 2 == 0 else 0.07)
	for m in MELODIA:
		var ini2 := int((m[0] * COMPASSO + m[1]) * BATIDA * TAXA)
		var dur: float = m[2] * BATIDA * 0.92
		var oc := _nota_ocarina(_midi(m[3]), dur)
		_somar(mix, oc, ini2, 0.30)
	var molhado := _sala(mix, 0.7, 1.4, 2.0)
	# a cauda do eco volta para o começo, para o laço ficar contínuo
	var laco := molhado.slice(0, n)
	for i in molhado.size() - n:
		laco[i] += molhado[n + i]
	_salvar("tema", laco, 0.75, true)


# ---------------------------------------------------------------- efeitos

func _efeitos() -> void:
	_salvar("passo_madeira", _passo(180.0, 0.10), 0.5)
	_salvar("passo_pedra", _passo(900.0, 0.06), 0.4)
	_salvar("toque", _toque(), 0.5)
	_salvar("marca", _marca(), 0.5)
	_salvar("voz_marta", _voz(215.0, 760.0, 1250.0), 0.5)
	_salvar("voz_tome", _voz(128.0, 480.0, 850.0), 0.5)
	_salvar("voz_faroleiro", _voz(165.0, 420.0, 1900.0), 0.5)
	_salvar("sino", _sala(_sino(), 0.5, 1.2, 1.5), 0.7)
	_salvar("miau", _miau(), 0.5)
	_salvar("bau_tremor", _tremor(), 0.7)
	_salvar("fechadura", _fechadura(), 0.7)
	_salvar("rangido", _rangido(1.3), 0.6)
	_salvar("porta", _sala(_porta(), 0.4, 1.0, 0.8), 0.7)
	_salvar("acerto", _sala(_acerto(), 0.6, 1.3, 1.5), 0.75)
	_salvar("erro", _sala(_erro(), 0.5, 1.2, 1.2), 0.75)
	_salvar("trovao", _trovao(), 0.9)
	_salvar("luz", _sala(_luz(), 0.6, 1.5, 2.0), 0.8)
	_salvar("papel", _papel(), 0.5)
	_salvar("vidro", _sala(_vidro(), 0.6, 1.0, 1.0), 0.6)
	_salvar("oleo", _oleo(), 0.6)
	_salvar("poeira", _poeira(), 0.5)


func _passo(corte: float, dur: float) -> PackedFloat32Array:
	var a := _vazio(dur)
	for i in a.size():
		var t := float(i) / TAXA
		a[i] = randf_range(-1.0, 1.0) * exp(-t / (dur * 0.25)) + sin(TAU * 90.0 * t) * exp(-t / 0.02) * 0.6
	return _passa_baixa(a, corte)


func _toque() -> PackedFloat32Array:
	var a := _vazio(0.12)
	for i in a.size():
		var t := float(i) / TAXA
		a[i] = sin(TAU * 1320.0 * t) * exp(-t / 0.018) + sin(TAU * 660.0 * t) * exp(-t / 0.03) * 0.5
	return a


func _marca() -> PackedFloat32Array:
	var a := _vazio(0.09)
	for i in a.size():
		var t := float(i) / TAXA
		a[i] = randf_range(-1.0, 1.0) * exp(-t / 0.012) * 0.6 + sin(TAU * 2100.0 * t) * exp(-t / 0.01) * 0.4
	return _passa_alta(a, 800.0)


# Uma sílaba curta: um zumbido filtrado em duas faixas, como uma vogal.
func _voz(f0: float, fa: float, fb: float) -> PackedFloat32Array:
	var a := _vazio(0.11)
	var r1 := Faixa.new()
	var r2 := Faixa.new()
	r1.ajustar(fa, 5.0, TAXA)
	r2.ajustar(fb, 7.0, TAXA)
	var fase := 0.0
	for i in a.size():
		var t := float(i) / TAXA
		fase += f0 * (1.0 + 0.08 * (1.0 - t / 0.11)) / TAXA
		var pulso := (fmod(fase, 1.0) * 2.0 - 1.0)
		var env := sin(PI * clampf(t / 0.11, 0.0, 1.0))
		a[i] = (r1.passo(pulso) + r2.passo(pulso) * 0.6) * env
	return a


func _sino() -> PackedFloat32Array:
	var a := _vazio(2.5)
	var parciais := [[1.0, 1.0, 1.6], [2.0, 0.6, 1.1], [2.76, 0.45, 0.8], [5.4, 0.25, 0.4], [8.9, 0.12, 0.2]]
	for i in a.size():
		var t := float(i) / TAXA
		var s := 0.0
		for p in parciais:
			s += sin(TAU * 392.0 * p[0] * t) * p[1] * exp(-t / p[2])
		a[i] = s * clampf(t / 0.002, 0.0, 1.0)
	return a


func _miau() -> PackedFloat32Array:
	var a := _vazio(0.55)
	var r1 := Faixa.new()
	var r2 := Faixa.new()
	var fase := 0.0
	for i in a.size():
		var t := float(i) / TAXA
		var p := t / 0.55
		var f0 := 520.0 + 260.0 * sin(PI * p) - 120.0 * p
		if i % 32 == 0:
			r1.ajustar(700.0 + 900.0 * sin(PI * minf(p * 1.4, 1.0)), 4.0, TAXA)
			r2.ajustar(2200.0, 6.0, TAXA)
		fase += f0 / TAXA
		var pulso := fmod(fase, 1.0) * 2.0 - 1.0
		var env := sin(PI * p) * (1.0 - p * 0.3)
		a[i] = (r1.passo(pulso) + r2.passo(pulso) * 0.3) * env
	return a


func _tremor() -> PackedFloat32Array:
	var a := _vazio(0.9)
	var t0 := 0.0
	while t0 < 0.8:
		var ini := int(t0 * TAXA)
		var forca := 0.4 + t0
		for j in int(0.05 * TAXA):
			var t := float(j) / TAXA
			if ini + j < a.size():
				a[ini + j] += (randf_range(-1.0, 1.0) * 0.6 + sin(TAU * randf_range(150.0, 260.0) * t)) * exp(-t / 0.012) * forca
		t0 += randf_range(0.05, 0.11) * (1.2 - t0 * 0.6)
	return _passa_baixa(a, 2500.0)


func _fechadura() -> PackedFloat32Array:
	var a := _vazio(0.5)
	for clique in [0.0, 0.12]:
		var ini := int(clique * TAXA)
		for j in int(0.3 * TAXA):
			var t := float(j) / TAXA
			if ini + j < a.size():
				a[ini + j] += randf_range(-1.0, 1.0) * exp(-t / 0.004) + (sin(TAU * 2650.0 * t) * 0.4 + sin(TAU * 4120.0 * t) * 0.25) * exp(-t / 0.08)
	return a


# Rangido: pulsos de atrito que aceleram e desaceleram, numa caixa de madeira.
func _rangido(dur: float) -> PackedFloat32Array:
	var a := _vazio(dur)
	var r1 := Faixa.new()
	var r2 := Faixa.new()
	r1.ajustar(620.0, 8.0, TAXA)
	r2.ajustar(1450.0, 10.0, TAXA)
	var fase := 0.0
	for i in a.size():
		var t := float(i) / TAXA
		var p := t / dur
		var taxa_atrito := 38.0 + 70.0 * sin(PI * p) + 15.0 * sin(TAU * 3.0 * p)
		fase += taxa_atrito / TAXA
		var pulso := 0.0
		if fmod(fase, 1.0) < 0.08:
			pulso = randf_range(0.6, 1.0)
		var env := sin(PI * p)
		a[i] = (r1.passo(pulso) + r2.passo(pulso) * 0.5) * env
	return a


func _porta() -> PackedFloat32Array:
	var r := _rangido(0.8)
	var a := _vazio(1.2)
	_somar(a, r, 0)
	var ini := int(0.85 * TAXA)
	for j in int(0.3 * TAXA):
		var t := float(j) / TAXA
		a[ini + j] += (sin(TAU * 70.0 * t) + randf_range(-1.0, 1.0) * 0.5) * exp(-t / 0.05) * 1.5
	return a


func _acerto() -> PackedFloat32Array:
	var a := _vazio(2.2)
	var notas := [74, 78, 81, 86, 90]
	for k in notas.size():
		var nota := _nota_caixinha(_midi(notas[k]))
		_somar(a, nota, int(k * 0.09 * TAXA), 0.8)
	# brilho que sobe
	for i in a.size():
		var t := float(i) / TAXA
		a[i] += sin(TAU * (900.0 + 700.0 * t) * t) * 0.05 * sin(PI * clampf(t / 1.6, 0.0, 1.0)) * randf_range(0.6, 1.0)
	return a


func _erro() -> PackedFloat32Array:
	var a := _vazio(1.6)
	for i in a.size():
		var t := float(i) / TAXA
		var env := exp(-t / 0.5)
		a[i] = (sin(TAU * 98.0 * t) + sin(TAU * 103.8 * t) + 0.6 * sin(TAU * 146.8 * t) + 0.5 * sin(TAU * 138.6 * t)) * env * 0.5
		a[i] += randf_range(-1.0, 1.0) * exp(-t / 0.03) * 0.8
	return _passa_baixa(a, 1800.0)


func _trovao() -> PackedFloat32Array:
	var a := _vazio(4.0)
	var marrom := 0.0
	for i in a.size():
		var t := float(i) / TAXA
		var w := randf_range(-1.0, 1.0)
		marrom = marrom * 0.998 + w * 0.05
		var estalo := w * exp(-t / 0.08) * 0.9
		var ronco := marrom * (0.6 + 0.4 * sin(TAU * 1.7 * t) * sin(TAU * 0.6 * t)) * exp(-t / 1.4) * 3.0
		a[i] = estalo + ronco
	return _passa_baixa(a, 1200.0)


func _luz() -> PackedFloat32Array:
	var a := _vazio(3.2)
	var acorde := [62, 69, 74, 78, 81]
	for nota in acorde:
		var f := _midi(nota)
		for i in a.size():
			var t := float(i) / TAXA
			var env := clampf(t / 1.2, 0.0, 1.0) * exp(-maxf(t - 1.6, 0.0) / 0.6)
			a[i] += (sin(TAU * f * t) + 0.25 * sin(TAU * 2.0 * f * t)) * env * 0.2
	var r := Faixa.new()
	for i in a.size():
		var t := float(i) / TAXA
		if i % 32 == 0:
			r.ajustar(400.0 + 2600.0 * clampf(t / 1.4, 0.0, 1.0), 1.5, TAXA)
		a[i] += r.passo(randf_range(-1.0, 1.0)) * 0.35 * sin(PI * clampf(t / 2.2, 0.0, 1.0))
	return a


func _papel() -> PackedFloat32Array:
	var a := _vazio(0.35)
	for i in a.size():
		var t := float(i) / TAXA
		a[i] = randf_range(-1.0, 1.0) * (0.4 + 0.6 * absf(sin(TAU * 9.0 * t))) * sin(PI * t / 0.35)
	return _passa_alta(a, 1500.0)


func _vidro() -> PackedFloat32Array:
	var a := _vazio(1.4)
	for i in a.size():
		var t := float(i) / TAXA
		a[i] = (sin(TAU * 2349.0 * t) * exp(-t / 0.5) + sin(TAU * 3523.0 * t) * exp(-t / 0.3) * 0.5 + sin(TAU * 5870.0 * t) * exp(-t / 0.15) * 0.3)
	return a


func _oleo() -> PackedFloat32Array:
	var a := _vazio(0.9)
	for gota in 5:
		var ini := int((gota * 0.15 + randf() * 0.03) * TAXA)
		var f := randf_range(500.0, 900.0)
		for j in int(0.12 * TAXA):
			var t := float(j) / TAXA
			if ini + j < a.size():
				a[ini + j] += sin(TAU * (f + 1800.0 * t) * t) * exp(-t / 0.03)
	return a


func _poeira() -> PackedFloat32Array:
	var a := _vazio(1.2)
	for i in a.size():
		var t := float(i) / TAXA
		a[i] = randf_range(-1.0, 1.0) * exp(-t / 0.35) * clampf(t / 0.05, 0.0, 1.0)
	return _passa_baixa(a, 1200.0)
