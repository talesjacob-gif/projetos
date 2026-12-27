extends Node2D
const G = preload("res://geometria.gd")
const MESA = preload("res://mesa.jpg")
const PORTA = preload("res://porta.jpg")
const JARDIM = preload("res://jardim.jpg")
const OURO := Color("efbe77")
const CREME := Color("ffe7ac")
const VINHO := Color("461b0e")
var jogo
var tam: Vector2

func foto(tex: Texture2D, area: Rect2, cor:=Color.WHITE) -> void:
	var fator := maxf(area.size.x/tex.get_width(),area.size.y/tex.get_height())
	var regiao := area.size/fator
	draw_texture_rect_region(tex,area,Rect2((tex.get_size()-regiao)*.5,regiao),cor)

func disco(p: Vector2,r: float,c: Color) -> void:
	draw_circle(p,r,c,true,-1,true)

func linha(a: Vector2,b: Vector2,c: Color,l: float) -> void:
	draw_line(a,b,c,l,true)

func brilho(p: Vector2,r: float,intensidade: float) -> void:
	for i in range(6,0,-1):
		disco(p,r*i/6,Color(1,.73,.23,intensidade*(7-i)*.029))

func alvo(p: Vector2,perto: float,destaque: bool) -> void:
	if not destaque:
		disco(p,2,Color(CREME,.55))
		return
	var pulso := .5+.5*sin(jogo.tempo*5.)
	var raio := 13.+pulso*4.+perto*3.
	brilho(p,raio*2.,1.+perto)
	# Reflexo de quatro pontas, para distinguir o alvo de um rebite no metal.
	var estrela := PackedVector2Array()
	for i in 8:
		estrela.append(Vector2.from_angle(PI*i/4.)*(raio if i%2==0 else 4.8))
	draw_set_transform(p)
	draw_colored_polygon(estrela,Color(VINHO,.86))
	draw_set_transform(p,0.,Vector2(.76,.76))
	draw_colored_polygon(estrela,Color(1.,.99,.86))
	draw_set_transform(Vector2.ZERO)

func acerto() -> void:
	var t := clampf(jogo.espera/.30,0.,1.)
	for p in jogo.reflexos:
		brilho(p,36.-16.*t,1.5*(1.-t))
		for i in 6:
			var v := Vector2.from_angle(TAU*i/6.+.25)
			var ponta: Vector2 = p+v*lerpf(12.,43.,1.-(1.-t)*(1.-t))
			linha(ponta-v*10.*(1.-t),ponta,Color(CREME,1.-t),2.5)

func _draw() -> void:
	tam = get_viewport_rect().size
	if self==jogo.fundo:
		cenario()
		return
	painel()
	if jogo.etapa=="voo" and jogo.espera<.30:
		acerto()
	if jogo.etapa!="jogo":
		return
	var guiando: bool = jogo.mostrar_mao() or jogo.parado>jogo.DICA or jogo.batida>0.
	for id in jogo.vivos:
		var par: String = jogo.par(id)
		var movendo: bool = jogo.ativo!="" and jogo.ativo in [id,par]
		var destaque: bool = jogo.vivos.length()==1 or (id!=jogo.vivos[0] and (movendo or (guiando and id==jogo.alvo)))
		for a in G.alvos(id,jogo.vivos):
			# Só a última peça pode liberar a chave. Não apontar para o olhal antes disso.
			if id==jogo.vivos[0] and jogo.vivos.length()>1 and a==G.ALVO_CHAVE:
				continue
			var p: Vector2 = jogo.projetar(G.ponto(G.casa(id),a))
			var dist := absf(angle_difference(jogo.angulos[id],a))
			var perto := 1.-smoothstep(G.largura(jogo.fase,id)-.2,G.largura(jogo.fase,id)+.42,dist)
			alvo(p,perto,destaque)
		if par!="":
			var centro: Vector2 = jogo.projetar(jogo.aneis[id].position)
			var cor: Color = CREME if movendo else Color(1,.85,.53,.68)
			var dir := 1 if id<par else -1
			var raio := 17. if movendo else 12.
			draw_arc(centro,raio,.2,5.,28,cor,3 if movendo else 2,true)
			var v := Vector2.from_angle(5. if dir==1 else .2)
			var ponta := centro+v*raio
			for lado in [-1,1]:
				linha(ponta,ponta+v*4*lado+v.orthogonal()*6*dir,cor,3)
	if jogo.mostrar_mao() and jogo.alvo!="":
		var id: String = jogo.alvo
		var a: float = jogo.angulos[id]
		var t := fmod(jogo.tempo,3.)/3.
		var passo := angle_difference(a,G.solucao(0,id,jogo.vivos))
		var p: Vector2 = jogo.projetar(G.ponto(G.casa(id),a+PI+passo*smoothstep(.16,.76,t)))
		draw_set_transform(p,.38)
		var op := smoothstep(0,.12,t)*(1-smoothstep(.76,.95,t))
		for borda in [true,false]:
			var cor := Color(.16,.08,.04,op) if borda else Color(1,.88,.66,op)
			var d := 2 if borda else 0
			for i in 4:
				var q := Vector2(i*9,0 if i==0 else 19+i*3)
				linha(q,Vector2(q.x,48),cor,10+d*2)
				disco(q,5+d,cor)
			disco(Vector2(12,47),21+d,cor)
			linha(Vector2(-15,34),Vector2(3,57),cor,11+d*2)
			disco(Vector2(-15,34),5+d,cor)
		draw_set_transform(Vector2.ZERO)
		
func cenario() -> void:
	var fim: bool = jogo.etapa=="jardim" or (jogo.etapa=="porta" and jogo.fase==11)
	foto(JARDIM if fim else MESA,Rect2(Vector2.ZERO,tam))
	if jogo.etapa=="jardim":
		for i in 22:
			brilho(Vector2(.5+.44*sin(27*i+jogo.tempo*.14),fposmod(i*.73-jogo.tempo*.027,1))*tam,9,.7)
		return
	if jogo.etapa=="porta":
		var s := Vector2(minf(tam.x*.78,tam.y*.42),tam.y*.67)
		var p := (tam-s)*.5
		var t := smoothstep(1.85,3.45,jogo.espera)
		var cor: Color = [Color("e7ae88"),Color("ffe3ac"),Color.WHITE][jogo.fase/4]
		if not fim:
			draw_rect(Rect2(p,s),Color("ffe5a0"))
			brilho(tam*.5,s.x,.95)
		if t<1:
			draw_set_transform(p,0,Vector2(1-t,1))
			foto(PORTA,Rect2(Vector2.ZERO,s),cor)
			draw_rect(Rect2(Vector2.ZERO,s),OURO,false,3)
			draw_set_transform(Vector2.ZERO)
		return
	# Sombras projetadas no feltro, deslocadas em direção oposta à luminária.
	for id in jogo.aneis:
		var obj: Node3D = jogo.aneis[id]
		if not obj.visible:
			continue
		var pts := PackedVector2Array()
		var corte := G.largura(jogo.fase,id)
		for i in 65:
			var a := lerpf(corte,TAU-corte,i/64.)
			var v := obj.transform*Vector3(cos(a),sin(a),0)
			pts.append(jogo.projetar(v)+Vector2(6,10)*(v.z+.9))
		for l in [12,6,0]:
			draw_polyline(pts,Color(0,0,0,.18),jogo.unidade*.207+l,true)
	var base: Vector2 = jogo.projetar(jogo.chave.position)+Vector2(5,8)
	linha(base,base+Vector2.DOWN*jogo.unidade*1.82,Color(0,0,0,.34),jogo.unidade*.17)
	disco(base+Vector2.DOWN*jogo.unidade*.59,jogo.unidade*.32,Color(0,0,0,.25))

func painel() -> void:
	for p in [Vector2(53,84),Vector2(tam.x-53,84)]:
		disco(p+Vector2(1,4),35,Color(0,0,0,.46))
		disco(p,34,OURO)
		disco(p,32,VINHO)
		draw_arc(p,28,0,TAU,56,Color("af6736"),1.6,true)
		if p.x==53:
			draw_arc(p,13,-1.65,3.75,44,CREME,3.5,true)
			linha(p+Vector2(4,-13),p+Vector2(-4,-19),CREME,3)
			linha(p+Vector2(4,-13),p+Vector2(-4,-7),CREME,3)
		else:
			draw_colored_polygon(PackedVector2Array([p+Vector2(-17,-5),p+Vector2(-11,-5),p+Vector2(-3,-13),p+Vector2(-3,13),p+Vector2(-11,5),p+Vector2(-17,5)]),CREME)
			if jogo.som:
				for raio in [9,16]:
					draw_arc(p,raio,-.91,.91,20,CREME,3,true)
			else:
				for d in [-6,6]:
					linha(p+Vector2(4,d),p+Vector2(16,-d),CREME,3)
	var c := Vector2(tam.x/2,84)
	var placa := PackedVector2Array()
	for v in [Vector2(-151,0),Vector2(-132,-21),Vector2(132,-21),Vector2(151,0),Vector2(132,21),Vector2(-132,21),Vector2(-151,0)]:
		placa.append(c+v)
	draw_colored_polygon(placa,Color("33170c"))
	draw_polyline(placa,OURO,2,true)
	for i in 12:
		var p := c+Vector2((i-5.5)*21,0)
		disco(p,7,Color("bc8753"))
		disco(p,5.7,CREME if i<=jogo.fase else Color("22130d"))
		if i<=jogo.fase:
			brilho(p,16,1.1 if i==jogo.fase else .65)
