shader_type canvas_item;
render_mode blend_mul;

// A sombra multiplica o chao. forca 0 = sem sombra.
uniform float forca = 1.0;

void fragment() {
	vec4 t = texture(TEXTURE, UV);
	COLOR = vec4(mix(vec3(1.0), t.rgb, forca), 1.0);
}
