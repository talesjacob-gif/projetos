"""Reproduz os dois controles da comparação lateral, sem gravar o .blend da V8.
Rodar com bpy 5.3.1 no checkout do Laboratório, após baixar a pasta v8.
"""
from pathlib import Path
from math import radians
import bpy
from mathutils import Vector, Matrix

pasta=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(pasta.parent/'v8'/'Pasqualin.blend'))
cena=bpy.context.scene
camera=next(o for o in cena.objects if o.type=='CAMERA' and 'Perfil' in o.name)
cena.camera=camera
cena.render.resolution_x=1200
cena.render.resolution_y=800
cena.cycles.samples=10
tronco=cena.objects['Tronco'].rotation_euler.z
cabeca=cena.objects['Cabeça  |  inclinar']
cabeca.rotation_euler.y=0
cabeca.rotation_euler.z=tronco
for lado,angulo in (('E',-51),('D',51)):
    cena.objects['Olhar.'+lado].rotation_euler.z=radians(angulo)
for i,angulo in enumerate((90,-90)):
    centro=Vector((0,-.105,1.34))
    camera.location=centro+Matrix.Rotation(tronco+radians(angulo),3,'Z')@Vector((0,-16,1.3))
    camera.rotation_euler=(centro-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.ortho_scale=5.24
    cena.objects['Fundo'].rotation_euler.z=camera.rotation_euler.z
    cena.render.filepath=str(pasta/f'v8-perfil{i}.png')
    bpy.ops.render.render(write_still=True)
