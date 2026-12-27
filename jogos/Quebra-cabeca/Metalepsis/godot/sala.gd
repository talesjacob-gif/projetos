extends "res://desenho.gd"

# O cenário é desenhado uma única vez. Luz móvel e mecanismo ficam em outra camada.
func _ready() -> void:
	preparar()

func _draw() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 127
	caixa(10,16,340,574,Color("060b0e"))
	chapa(14,12,332,568,Color("1a272b"),Color("485254"))
	caixa(23,23,314,546,FUNDO)
	# Placas e rejuntes da parede.
	for j in 5:
		for i in 7:
			var x := 26.0 + i*44
			var y := 24.0 + j*30
			caixa(x,y,43,29,Color("203438").lightened(rng.randf()*0.038))
			caixa(x+1,y+1,41,1,Color(1,1,1,0.045))
			caixa(x+1,y+1,1,27,Color(1,1,1,0.025))
	for j in 11:
		for i in 8:
			var x := 24.0 + i*39
			var y := 176.0 + j*36
			caixa(x,y,38,35,Color("192d31").lightened(rng.randf()*0.048))
			caixa(x,y,38,1,Color("364442"))
			caixa(x,y+1,1,33,Color("324241"))
	for i in 1400:
		caixa(rng.randf_range(25,330),rng.randf_range(25,565),rng.randf_range(1,5),rng.randf_range(1,3),
			Color(0.75,0.84,0.82,0.042) if i%2 else Color(0,0,0,0.13))
	for x: int in [16,332]:
		for j in 9:
			var y := 25+j*60
			caixa(x,y,12,59,Color("293436"))
			caixa(x+2,y,3,57,Color("394648"))
			caixa(x+9,y,3,58,Color("121b20"))
			if j%2==0:
				rebite(x+5,y+8)
	for i in 14:
		caixa(28+i*3,24,3,545,Color(0,0.03,0.035,(14-i)*0.036))
		caixa(329-i*3,24,3,545,Color(0,0.03,0.035,(14-i)*0.036))
	chapa(30,165,300,8,Color("141e20"),Color("5a5547"))
	for x: int in [37,315]:
		for t in 2:
			caixa(x+t*6-2,32,7,414,SOMBRA)
			caixa(x+t*6,32,4,414,Color("493c31"))
			caixa(x+t*6,32,1,414,Color("886346"))
		for y: int in [51,119,205,322,437]:
			chapa(x-3,y,16,7,Color("495352"),Color("86806b"))
	# Luz de serviço e moldura do painel.
	halo(Vector2(180,40),151,157,Color("ffaa52"),0.42)
	halo(Vector2(180,58),100,119,Color("ffa141"),0.34)
	chapa(141,22,78,19,Color("624936"),Color("c09260"))
	caixa(146,29,68,11,Color("fdad49"))
	caixa(149,30,62,8,LUZ)
	for x: int in [151,206]:
		caixa(x,27,2,14,COBRE)
	halo(Vector2(180,36),84,34,OURO,0.52)
	chapa(52,56,256,101,Color("413f37"),Color("a58e66"))
	caixa(55,59,250,93,Color("333a36"))
	caixa(55,60,250,51,Color("46473d"))
	for i in 270:
		caixa(rng.randf_range(56,302),rng.randf_range(60,150),3,2,Color(0,0,0,0.08))
	chapa(61,115,238,34,Color("0b1618"),Color("746044"))
	for x: int in [58,301]:
		for y: int in [63,149]:
			rebite(x,y)
	halo(Vector2(180,224),131,111,Color("ffab56"),0.37)
	halo(Vector2(180,242),86,76,Color("ffd98f"),0.22)
	# Dois cabos curvos onde a mesa encontra a parede.
	for lado: int in [-1,1]:
		var pontos := PackedVector2Array()
		for i in 41:
			var t := i / 40.0
			pontos.append(Vector2(180+lado*(106+sin(t*PI)*21-t*12),173+102*t))
		draw_polyline(pontos,Color("0a1315"),6,true)
		draw_polyline(pontos,Color("52605a"),1,true)
		chapa(180+106*lado-6,167,12,12,Color("706048"),Color("c09762"))
	caixa(36,289,288,289,Color(0,0,0,0.52))
	chapa(42,272,276,301,Color("352b28"),Color("7c5c3b"))
	chapa(42,267,276,297,Color("4f4436"),Color("d4ad73"))
	chapa(47,272,266,286,Color("263638"),Color("7e8070"))
	for x: int in [51,308]:
		for y: int in [278,549]:
			rebite(x,y)
	caixa(54,313,252,191,Color("101b1d"))
	chapa(29,569,302,10,Color("253538"),Color("655b4a"))
	for x: int in [36,83,276,322]:
		rebite(x,573)
