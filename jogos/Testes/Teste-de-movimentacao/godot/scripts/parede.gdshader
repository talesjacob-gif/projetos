shader_type spatial;
// Parede lisa da casinha: luz macia e controlada, sem estourar, recebendo a sombra do bicho.
render_mode specular_disabled;

uniform vec3 cor : source_color = vec3(0.82, 0.91, 0.74);
uniform float sol = 0.4;

void fragment() {
	ALBEDO = cor * COLOR.rgb;
	ROUGHNESS = 1.0;
}

void light() {
	float nl = clamp(dot(NORMAL, LIGHT) * 0.75 + 0.25, 0.0, 1.0);
	DIFFUSE_LIGHT += ATTENUATION * LIGHT_COLOR / PI * nl * sol;
}
