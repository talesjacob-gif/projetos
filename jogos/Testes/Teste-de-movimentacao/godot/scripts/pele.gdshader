shader_type spatial;
// Pele do camaleão: verde vivo em cima, barriguinha clara embaixo,
// pintinhas suaves, brilho de pele lisa e luz "atravessando" nas bordas.

uniform vec3 cor_base : source_color = vec3(0.45, 0.86, 0.14);
uniform vec3 cor_barriga : source_color = vec3(0.88, 0.93, 0.6);
uniform float usa_barriga = 1.0;
// altura (no próprio objeto) onde a barriga começa e quão suave é a passagem
uniform float barriga_y = -0.15;
uniform float barriga_suave = 0.25;
uniform float barriga_frente = -0.4;
uniform float escurecer = 0.0;
// linha da boca (só na cabeça)
uniform float boca = 0.0;
uniform float boca_y = -0.2;
uniform float sorriso = 0.0;

varying vec3 pos_obj;

float hash(vec3 p) {
	p = fract(p * 0.3183099 + 0.1);
	p *= 17.0;
	return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float ruido(vec3 x) {
	vec3 i = floor(x);
	vec3 f = fract(x);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
				mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
			mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
				mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}

void vertex() {
	pos_obj = VERTEX;
}

void fragment() {
	float b = smoothstep(barriga_y + barriga_suave, barriga_y - barriga_suave, pos_obj.y);
	b *= smoothstep(barriga_frente - 0.35, barriga_frente + 0.35, pos_obj.z);
	vec3 c = mix(cor_base, cor_barriga, b * usa_barriga);
	// variação leve e grãozinhos da pele
	float n = ruido(pos_obj * 7.0);
	float g = ruido(pos_obj * 38.0);
	c *= 0.93 + 0.1 * n;
	c = mix(c, c * 0.82, smoothstep(0.78, 0.92, g) * 0.6);
	c = mix(c, c * 0.45, escurecer);
	// linha fina da boca, com os cantinhos subindo num meio-sorriso
	if (boca > 0.5) {
		float x = pos_obj.x;
		float y_linha = boca_y + sorriso * x * x * 0.6 - 0.04 * sorriso;
		float d = abs(pos_obj.y - y_linha);
		float frente = smoothstep(0.35, 0.6, pos_obj.z);
		float linha = (1.0 - smoothstep(0.012, 0.03, d)) * frente * (1.0 - smoothstep(0.62, 0.8, abs(x)));
		c = mix(c, c * vec3(0.38, 0.45, 0.25), linha * 0.9);
	}
	ALBEDO = c;
	ROUGHNESS = 0.42;
	SPECULAR = 0.45;
	// luz que atravessa a pele nas bordas, como bicho de cinema
	float borda = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.5);
	EMISSION = c * borda * 0.28 + c * 0.05;
}
