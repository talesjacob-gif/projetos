shader_type canvas_item;
render_mode unshaded;
// O espaço e a Terra, em pixels grandes. Continentes, nuvens e cidades saem de ruído: nenhuma imagem é usada.

uniform vec2 tela = vec2(270.0, 480.0);
uniform vec2 centro = vec2(135.0, 240.0);
uniform float raio = 90.0;
uniform float giro = 0.0;
uniform float sol = 0.0;  // ângulo da luz em volta do planeta
uniform float tempo = 0.0;

float sorte(vec3 p) {
	p = fract(p * vec3(0.1031, 0.1030, 0.0973));
	p += dot(p, p.yxz + 33.33);
	return fract((p.x + p.y) * p.z);
}

float ruido(vec3 p) {
	vec3 i = floor(p);
	vec3 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(mix(sorte(i), sorte(i + vec3(1, 0, 0)), f.x), mix(sorte(i + vec3(0, 1, 0)), sorte(i + vec3(1, 1, 0)), f.x), f.y),
		mix(mix(sorte(i + vec3(0, 0, 1)), sorte(i + vec3(1, 0, 1)), f.x), mix(sorte(i + vec3(0, 1, 1)), sorte(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}

float camadas(vec3 p) {
	return ruido(p) * 0.52 + ruido(p * 2.1 + 7.0) * 0.26 + ruido(p * 4.3 + 3.0) * 0.14 + ruido(p * 8.7) * 0.08;
}

void fragment() {
	vec2 p = floor(UV * tela) + 0.5;
	vec2 q = (p - centro) / raio;
	float d = length(q);
	vec3 luz = normalize(vec3(cos(sol), 0.25, sin(sol)));
	vec3 cor = vec3(0.004, 0.008, 0.022);
	float e = sorte(vec3(p, 1.0));
	if (e > 0.9965) {
		cor += vec3(0.8, 0.9, 1.0) * (0.35 + 0.65 * sorte(vec3(p, 5.0))) * (0.75 + 0.25 * sin(tempo * 2.0 + e * 9000.0));
	}
	if (d < 1.0) {
		vec3 n = vec3(q.x, -q.y, sqrt(1.0 - d * d));
		vec3 m = vec3(n.x, n.y * 0.92 + n.z * 0.39, n.z * 0.92 - n.y * 0.39);
		m = vec3(m.x * cos(giro) + m.z * sin(giro), m.y, m.z * cos(giro) - m.x * sin(giro));
		float terra = camadas(m * 1.9 + 11.0);
		float solo = smoothstep(0.505, 0.525, terra);
		vec3 mar = mix(vec3(0.02, 0.10, 0.27), vec3(0.05, 0.27, 0.42), smoothstep(0.40, 0.51, terra));
		float seco = smoothstep(0.35, 0.65, ruido(m * 3.0 + 30.0)) * (1.0 - smoothstep(0.25, 0.6, abs(m.y)));
		vec3 chao = mix(vec3(0.12, 0.33, 0.16), vec3(0.62, 0.50, 0.29), seco);
		vec3 dia = mix(mar, chao, solo);
		dia = mix(dia, vec3(0.88, 0.94, 0.98), smoothstep(0.80, 0.90, abs(m.y) + (terra - 0.5) * 0.4));
		float nuvem = smoothstep(0.54, 0.68, camadas(m * 2.6 + vec3(tempo * 0.03, 40.0, 0.0)));
		dia = mix(dia, vec3(0.95), nuvem * 0.85);
		float clara = dot(n, luz);
		float acesa = smoothstep(-0.12, 0.30, clara);
		float cidade = solo * step(0.80, sorte(floor(m * 34.0))) * step(0.42, ruido(m * 6.0 + 60.0));
		vec3 noite = vec3(0.006, 0.012, 0.03) + vec3(1.0, 0.72, 0.34) * cidade * (1.0 - nuvem * 0.7);
		cor = mix(noite, dia * (0.12 + 0.95 * clamp(clara, 0.0, 1.0)), acesa);
		cor += vec3(1.0, 0.45, 0.16) * 0.13 * exp(-pow((clara - 0.05) / 0.07, 2.0));
		cor += vec3(0.25, 0.55, 1.0) * pow(1.0 - n.z, 3.0) * (0.08 + 0.75 * acesa);
	} else {
		float borda = exp(-(d - 1.0) * 13.0);
		vec2 lado = q / d;
		float acesa = smoothstep(-0.45, 0.7, dot(normalize(vec3(lado.x, -lado.y, 0.12)), luz));
		cor += vec3(0.22, 0.52, 1.0) * borda * (0.04 + 0.75 * acesa);
	}
	COLOR = vec4(cor, 1.0);
}
