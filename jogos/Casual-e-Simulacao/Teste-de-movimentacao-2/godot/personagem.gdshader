shader_type canvas_item;

// Pintura do personagem: iris que se mexem, palpebra que desce,
// troca de cor (matiz) e vermelho de raiva. Tudo em cima da propria arte.
uniform sampler2D mascara_olhos : filter_linear, repeat_disable;
uniform sampler2D iris_esq : filter_linear, repeat_disable;
uniform sampler2D iris_dir : filter_linear, repeat_disable;
uniform vec2 tam_tex = vec2(1.0);
uniform vec2 esq_centro;
uniform float esq_raio = 48.0;
uniform vec2 dir_centro;
uniform float dir_raio = 34.0;
uniform vec2 esq_desloc;
uniform vec2 dir_desloc;
uniform float esq_piscar = 0.0;
uniform float dir_piscar = 0.0;
uniform float usar_olhos = 1.0;
uniform float matiz = 0.0;
uniform float raiva = 0.0;

// no fragment o COLOR ja vem multiplicado pela textura; guardamos a cor do vertice (transparencia)
varying vec4 cor_vertice;

void vertex() {
	cor_vertice = COLOR;
}

vec3 girar_matiz(vec3 c, float a) {
	vec3 k = vec3(0.57735);
	float co = cos(a);
	return c * co + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - co);
}

void fragment() {
	vec4 base = texture(TEXTURE, UV);
	vec3 cor = base.rgb;
	float pele = 1.0;
	if (usar_olhos > 0.5) {
		vec4 m = texture(mascara_olhos, UV);
		vec2 px = UV * tam_tex;
		float em_olho = max(m.r, m.g);
		pele = 1.0 - smoothstep(0.2, 0.8, em_olho);
		float sombra = clamp(dot(cor, vec3(0.3333)) / 0.80, 0.35, 1.05);
		vec4 i1 = texture(iris_esq, (px - (esq_centro + esq_desloc)) / (2.0 * esq_raio) + 0.5);
		vec4 i2 = texture(iris_dir, (px - (dir_centro + dir_desloc)) / (2.0 * dir_raio) + 0.5);
		cor = mix(cor, i1.rgb * sombra, i1.a * m.r);
		cor = mix(cor, i2.rgb * sombra, i2.a * m.g);
		float pisc = m.r > m.g ? esq_piscar : dir_piscar;
		float h = m.a * 128.0;
		if (em_olho > 0.5 && m.b < pisc) {
			// a pele de cima desliza para baixo, como uma palpebra
			vec2 uv2 = UV - vec2(0.0, pisc * h / tam_tex.y);
			vec3 tampa = texture(TEXTURE, uv2).rgb;
			float borda = smoothstep(pisc - 0.18, pisc, m.b);
			tampa *= 1.0 - 0.38 * borda;
			cor = tampa;
			pele = 1.0;
		}
	}
	cor = mix(cor, girar_matiz(cor, matiz * 6.28318), pele);
	float l = dot(cor, vec3(0.3, 0.59, 0.11));
	vec3 verm = vec3(0.98, 0.32, 0.17) * (0.30 + 1.05 * l);
	cor = mix(cor, verm, raiva * pele);
	COLOR = vec4(cor, base.a) * cor_vertice;
}
