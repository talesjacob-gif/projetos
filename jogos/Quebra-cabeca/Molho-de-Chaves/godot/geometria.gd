extends RefCounted

const PASSO := 1.65
const TUBO := 0.103
const MEIA := 0.43
const FOLGA := .32
const ALVO_CHAVE := -PI/2
const EIXO := Vector3(0.70710678,0.70710678,0)
const INCLINACAO := 0.39

static func base(p: Vector2i) -> Basis:
	return Basis(EIXO, INCLINACAO if (p.x+p.y)%2 == 0 else -INCLINACAO)

static func centro(p: Vector2i) -> Vector3:
	var v := base(p)*Vector3(p.x,p.y,0)*PASSO
	return Vector3(v.x,v.y,0)

static func ponto(p: Vector2i, a: float) -> Vector3:
	return centro(p)+base(p)*Vector3(cos(a),sin(a),0)

# Para subir em direção à câmera, o corte precisa passar pelo cruzamento inferior.
static func no(p: Vector2i, q: Vector2i) -> float:
	var d := Vector2(q-p).angle()
	var h := acos(PASSO/2)
	return d+h if ponto(p,d+h).z < ponto(p,d-h).z else d-h

# Casas em fileiras de três, de baixo para cima. Primeira casa segura a chave.
# Desenho, cortes largos e pares de rotação oposta.
const FASES := [
	["14","",""], ["147","",""], ["145","", ""], ["1435","",""],
	["0143","3",""], ["14578","7",""], ["034567","7",""],
	["143578","83",""], ["143576","67","34"], ["145780","8","47"],
	["1034578","083","0347"], ["10345782","082","034758"]
]
static func casa(id: String) -> Vector2i:
	return Vector2i(int(id)%3-1,floori(float(id)/3))

static func alvos(id: String, vivos: String) -> Array[float]:
	var lista: Array[float] = []
	for outro in vivos:
		if (casa(id)-casa(outro)).length_squared()==1:
			lista.append(no(casa(id),casa(outro)))
	if id==vivos[0]:
		lista.append(ALVO_CHAVE)
	return lista

static func largura(f: int,id: String) -> float:
	return 1.15 if id in FASES[f][1] else MEIA

static func cabe(f: int,id: String,vivos: String,a: float) -> bool:
	if id==vivos[0] and vivos.length()>1:
		return false
	for alvo in alvos(id,vivos):
		if absf(angle_difference(a,alvo))>largura(f,id)-FOLGA:
			return false
	return true

# A última borda a entrar no corte define a distância até um encaixe completo.
# Testar o conjunto evita atrair uma peça que ainda tem outro nó fora do vão.
static func falta(f: int,id: String,vivos: String,a: float,sentido: float) -> float:
	if id==vivos[0]:
		return INF
	var margem := largura(f,id)-FOLGA
	var restante := 0.
	for alvo in alvos(id,vivos):
		restante = maxf(restante,sentido*angle_difference(a,alvo)-margem)
	restante += .001
	return restante if cabe(f,id,vivos,a+sentido*restante) else INF

static func solucao(f: int,id: String,vivos: String) -> float:
	var lista := alvos(id,vivos)
	if lista.is_empty():
		return 0
	for a in lista:
		for b in lista:
			var meio := a+angle_difference(a,b)/2
			if cabe(f,id,vivos,meio):
				return meio
	return INF

static func inicio(f: int,id: String,vivos: String) -> float:
	var obstaculos := alvos(id,vivos)
	for vizinho in vivos:
		var d := casa(vizinho)-casa(id)
		if d.length_squared()==1:
			obstaculos.append(2*Vector2(d).angle()-no(casa(id),casa(vizinho)))
	var melhor := -INF
	var angulo := 0.
	for j in 180:
		var a := TAU*j/180
		var dist := PI
		for alvo in obstaculos:
			dist = minf(dist,absf(angle_difference(a,alvo)))
		var nota := minf(dist,largura(f,id)+.66)+.12*cos(a-int(id)*2.-f)
		if nota>melhor:
			melhor = nota
			angulo = a
	return angulo
