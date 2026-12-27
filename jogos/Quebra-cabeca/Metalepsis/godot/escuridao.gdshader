shader_type canvas_item;
render_mode blend_mul, unshaded;
// Escuridão da sala em degraus, com pontilhado, para combinar com os pixels grandes.

uniform float ambiente = 0.0;
uniform float teto = 0.0;
uniform vec3 lampiao = vec3(60.0, 290.0, 0.0);
uniform vec2 luz_pos[4];
uniform float luz_forca[4];
const float DEGRAUS = 11.0;

float pontilhado(vec2 p) {
	ivec2 i = ivec2(mod(p, 4.0));
	int m[16] = {0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5};
	return (float(m[i.y * 4 + i.x]) + 0.5) / 16.0;
}

float queda(float d, float alcance) {
	float f = clamp(1.0 - d / alcance, 0.0, 1.0);
	return f * f * (3.0 - 2.0 * f);
}

void fragment() {
	vec2 p = floor(UV * vec2(270.0, 480.0));
	vec3 luz = vec3(0.36, 0.50, 0.53) * ambiente;
	// A estante e a mesa recebem um pouco mais de luz: as peças precisam ser vistas com a luminária longe
	luz += vec3(0.62, 0.56, 0.46) * smoothstep(200.0, 245.0, p.y) * (1.0 - smoothstep(335.0, 420.0, p.y)) * smoothstep(0.3, 0.6, ambiente) * 0.62;
	luz += vec3(1.05, 0.83, 0.55) * queda(distance(p, lampiao.xy), 122.0) * lampiao.z * 1.1;
	luz += vec3(1.0, 0.82, 0.58) * queda(length((p - vec2(135.0, 120.0)) * vec2(1.0, 0.55)), 165.0) * teto;
	for (int i = 0; i < 4; i++) {
		luz += vec3(1.0, 0.80, 0.52) * queda(distance(p, luz_pos[i]), 74.0) * luz_forca[i];
	}
	luz = floor(luz * DEGRAUS + pontilhado(p)) / DEGRAUS;
	COLOR = vec4(min(luz, vec3(1.0)), 1.0);
}
