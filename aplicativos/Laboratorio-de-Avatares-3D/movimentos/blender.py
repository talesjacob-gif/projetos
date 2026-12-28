"""Gerar a cópia editável da V10 com os mesmos clipes, em Blender 5.3.1."""
from pathlib import Path
import bpy

pasta = Path(__file__).resolve().parent.parent/'pasqualin/v10'
assert bpy.app.version == (5,3,1)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.ops.import_scene.gltf(filepath=str(pasta/'Pasqualin.glb'))
assert len(bpy.data.actions)==6
bpy.context.scene.frame_start = 0
bpy.context.scene.frame_end = 168
bpy.context.scene.frame_set(0)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(pasta/'Pasqualin.blend'), compress=True)
