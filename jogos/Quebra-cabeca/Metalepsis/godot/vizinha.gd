extends "res://sala.gd"

# Uma maquete reutilizada em todo o afastamento, sem simulação nem entrada.
func _draw() -> void:
	super._draw()
	for i in 4:
		lampada(Vector2(87+62*i,85),false,false,0.0)
		simbolo(Vector2(87+62*i,291),i,10,TINTA)
		simbolo(Vector2(111+46*i,132),i,9,FERRO)
	draw_circle(Vector2(180,215),11,SOMBRA)
	caixa(168,225,24,26,SOMBRA)
	caixa(171,247,7,10,SOMBRA)
	caixa(182,247,7,10,SOMBRA)
	caixa(173,227,14,3,COBRE)
	for i in 12:
		var p := Vector2(87+62*(i%4),347+62*floori(i/4.0))
		chapa(p.x-28,p.y-28,56,55,Color("344c50"),Color("698180"))
		var v := Vector2.UP if i%3 else Vector2.RIGHT
		fio(p-v*29,p+v*29,FERRO,10)
		draw_circle(p,6,TINTA)
	draw_circle(Vector2(87,533),21,OURO)
	draw_circle(Vector2(273,533),21,FERRO)
	caixa(126,514,110,40,FUNDO)
