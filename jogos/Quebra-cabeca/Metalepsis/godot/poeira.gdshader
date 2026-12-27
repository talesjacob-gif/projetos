shader_type canvas_item;
render_mode blend_add, unshaded;
// As salas longe demais para serem desenhadas: cada uma é um ponto de luz na mesma grade das salas.
// Algumas brilham mais e continuam visíveis quando as outras já se juntaram, em qualquer distância.

uniform vec2 tela = vec2(540.0, 1200.0);
uniform vec2 centro = vec2(270.0, 600.0);
uniform vec2 vao = vec2(24.0, 38.0);  // distância entre salas, na medida da tela
uniform float forca = 0.0;
uniform float tempo = 0.0;

float sorte(vec2 p) {
	vec3 q = fract(vec3(p.xyx) * 0.1031);
	q += dot(q, q.yzx + 33.33);
	return fract((q.x + q.y) * q.z);
}

void fragment() {
	vec2 p = UV * tela - centro;
	float nivel = max(0.0, floor(log2(5.0 / vao.x)));
	float soma = 0.0;
	vec3 cor = vec3(0.0);
	for (int k = 0; k < 5; k++) {
		float n = nivel + float(k);
		vec2 c = vao * exp2(n);
		// Cada nível nasce quando seus pontos ficam mais perto e some quando viram um véu
		float entra = 1.0 - smoothstep(26.0, 70.0, c.x);
		float sai = smoothstep(4.0, 9.0, c.x);
		vec2 cel = floor(p / c + 0.5);
		float s = sorte(cel + n * 17.0);
		float s2 = sorte(cel.yx + n * 31.0 + 5.0);
		// No primeiro nível os pontos são as próprias salas, na grade; nos outros, uma sala qualquer do grupo
		vec2 desvio = n < 0.5 ? vec2(0.0) : (vec2(s, s2) - 0.5) * 0.8;
		float d = length(p - (cel + desvio) * c);
		float raio = n < 0.5 ? clamp(c.x * 0.09, 0.8, 1.6) : 0.7 + s2 * s2 * 0.9;
		float ponto = 1.0 - smoothstep(raio * 0.4, raio + 0.6, d);
		float pisca = 0.65 + 0.35 * sin(tempo * 3.0 + length((cel + desvio) * c) * 0.06 + s2 * 1.5);  // ondas que correm para o centro
		float peso = ponto * pisca * sai * (n < 0.5 ? 1.0 : entra) * (0.25 + 0.75 * s * s);
		cor += mix(vec3(1.0, 0.76, 0.42), vec3(0.62, 0.90, 0.88), step(0.8, s2)) * peso;
	}
	// O véu do que já não se separa
	float veu = 1.0 - smoothstep(3.0, 14.0, vao.x);
	cor += vec3(0.10, 0.085, 0.07) * veu * (0.8 + 0.2 * sorte(floor(p / 2.0)));
	// O depósito continua sendo o ponto mais claro, até ele também sumir
	cor += vec3(1.0, 0.78, 0.46) * exp(-length(p) / clamp(vao.x * 1.6, 2.5, 60.0)) * 0.9;
	COLOR = vec4(cor * forca * 1.35, 1.0);
}
