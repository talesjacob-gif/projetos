extends Node2D

const OURO := Color("ffba66")
const LUZ := Color("fff1bd")
const GELO := Color("88e5dd")
const FERRO := Color("456467")
const FUNDO := Color("081315")
const SOMBRA := Color("04090d")
const COBRE := Color("996946")
const VIDRO := Color("17272c")
const TINTA := Color("c3d6c9")
const CENTRO := Vector2(180, 300)
var aura := GradientTexture2D.new()

func preparar() -> void:
	aura.width = 192
	aura.height = 192
	aura.fill = GradientTexture2D.FILL_RADIAL
	aura.fill_from = Vector2(0.5, 0.5)
	aura.fill_to = Vector2(1, 0.5)
	aura.gradient = Gradient.new()
	aura.gradient.offsets = PackedFloat32Array([0.0, 0.22, 0.50, 0.76, 1.0])
	aura.gradient.colors = PackedColorArray([Color.WHITE, Color(1,1,1,0.77),
		Color(1,1,1,0.32), Color(1,1,1,0.09), Color(1,1,1,0.0)])

func halo(p: Vector2, rx: float, ry: float, cor: Color, alfa: float) -> void:
	draw_texture_rect(aura, Rect2(p - Vector2(rx,ry), Vector2(rx,ry)*2), false, Color(cor,alfa))

func caixa(x: float, y: float, w: float, h: float, cor: Color) -> void:
	draw_rect(Rect2(x,y,w,h), cor)

func chapa(x: float, y: float, w: float, h: float, cor: Color, borda: Color) -> void:
	caixa(x-2,y,w+4,h+4,SOMBRA)
	caixa(x,y-2,w,h+6,SOMBRA)
	caixa(x,y,w,h,cor)
	caixa(x+1,y,w-2,1.5,borda)
	caixa(x,y+1,1,h-3,borda.darkened(0.22))
	caixa(x+1,y+h-3,w-2,3,cor.darkened(0.46))
	caixa(x+w-2,y+2,2,h-4,cor.darkened(0.31))

func rebite(x: float, y: float) -> void:
	caixa(x-2,y-2,5,6,SOMBRA)
	caixa(x-1,y-2,3,4,Color("736757"))
	caixa(x-1,y-2,3,1,Color("c3a97b"))
	caixa(x-1,y,3,1,FUNDO)

func fio(a: Vector2, b: Vector2, cor: Color, largura := 2.0) -> void:
	draw_line(a,b,cor,largura,true)

func simbolo(p: Vector2, i: int, r: float, cor: Color, esp := 2.5) -> void:
	match i:
		0: draw_circle(p,r,cor,false,esp,true)
		1: draw_polyline(PackedVector2Array([p+Vector2(0,-r-1),p+Vector2(-r,r-1),
			p+Vector2(r,r-1),p+Vector2(0,-r-1)]),cor,esp,true)
		2: draw_polyline(PackedVector2Array([p+Vector2.UP*(r+1),p+Vector2.RIGHT*(r+1),
			p+Vector2.DOWN*(r+1),p+Vector2.LEFT*(r+1),p+Vector2.UP*(r+1)]),cor,esp,true)
		3: draw_rect(Rect2(p-Vector2.ONE*r*0.87,Vector2.ONE*r*1.74),cor,false,esp,true)

func lampada(p: Vector2, acesa: bool, ativa: bool, intensidade: float, cor := OURO) -> void:
	draw_circle(p+Vector2.DOWN*3,21,SOMBRA)
	draw_circle(p,20,Color("8a7054") if ativa or acesa else Color("455151"))
	draw_circle(p+Vector2.DOWN,18,Color("302b26"))
	draw_circle(p,16,Color("0c1011"))
	draw_circle(p,13,Color("223136"))
	draw_circle(p+Vector2.DOWN*2,10,Color("131d20"))
	if ativa:
		draw_arc(p,20.5,PI*1.12,PI*1.88,24,cor,2,true)
		draw_arc(p,20.5,PI*0.12,PI*0.88,24,cor,2,true)
	if acesa or intensidade>0:
		var f := 1.0 if acesa else intensidade
		halo(p,54,68,cor,0.36*f)
		draw_circle(p,13,Color(cor,f))
		draw_circle(p,10,Color(LUZ if cor==OURO else Color.WHITE,f))
		halo(p,29,24,cor,0.4*f)
	draw_arc(p,10,3.56,4.60,10,Color(1,1,1,0.56 if acesa else 0.28),2,true)
	caixa(p.x-5,p.y-9,3,2,Color(1,1,1,0.51))

func texto(msg: String, y: float, tamanho: int, cor: Color, x := 180.0) -> void:
	draw_string(ThemeDB.fallback_font,Vector2(x-169,y),msg,HORIZONTAL_ALIGNMENT_CENTER,338,tamanho,cor)
