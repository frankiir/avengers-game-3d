"""
Blender Python Script: Generate Mark 50 Nanotech Iron Man, Mechanical Drone (No Blood),
and Futuristic City Background for Avengers Game 3D.

Cách chạy trên máy của bạn (Windows / Mac / Linux):
  blender --background --python blender/generate_mark50_assets.py
Hoặc mở Blender -> tab Scripting -> Open script này -> Run Script.
Các file .glb sẽ được xuất ra thư mục: public/models/
"""

import os
import math
import bpy

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "models"))
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_mat(name, base_color, metallic=0.9, roughness=0.18, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.85
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def build_iron_man_mark50():
    clear_scene()
    red_mat = make_pbr_mat("MK50_Red", (0.55, 0.04, 0.04), metallic=0.92, roughness=0.14)
    gold_mat = make_pbr_mat("MK50_Gold", (0.83, 0.68, 0.21), metallic=0.95, roughness=0.12)
    arc_mat = make_pbr_mat("MK50_Arc", (0.22, 0.78, 0.98), metallic=0.1, roughness=0.1, emission=(0.22, 0.78, 0.98), emission_strength=6.0)

    # Torso (V-Taper)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.26, location=(0, 0, 1.25))
    chest = bpy.context.active_object
    chest.scale = (1.08, 0.72, 1.0)
    chest.data.materials.append(red_mat)

    bpy.ops.mesh.primitive_cylinder_add(radius=0.18, depth=0.36, location=(0, 0, 0.98))
    waist = bpy.context.active_object
    waist.scale = (0.95, 0.72, 1.0)
    waist.data.materials.append(gold_mat)

    # Arc Reactor
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.06, depth=0.04, location=(0, 0.19, 1.26), rotation=(math.pi / 2, 0, 0))
    arc = bpy.context.active_object
    arc.data.materials.append(arc_mat)

    # Head & Faceplate
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.155, location=(0, 0, 1.62))
    head = bpy.context.active_object
    head.scale = (0.92, 0.98, 1.12)
    head.data.materials.append(red_mat)

    # Arms & Nano-Cannons
    for side in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.075, depth=0.48, location=(side * 0.32, 0, 1.12))
        arm = bpy.context.active_object
        arm.data.materials.append(gold_mat if side == 1 else red_mat)

        bpy.ops.mesh.primitive_cylinder_add(radius=0.09, depth=0.48, location=(side * 0.12, 0, 0.45))
        leg = bpy.context.active_object
        leg.data.materials.append(red_mat)

    out_path = os.path.join(OUT_DIR, "iron_man_mk50.glb")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB")
    print("Exported:", out_path)


def build_mechanical_drone():
    clear_scene()
    hull = make_pbr_mat("Drone_Hull", (0.25, 0.29, 0.35), metallic=0.88, roughness=0.25)
    core = make_pbr_mat("Drone_Core", (0.95, 0.25, 0.35), metallic=0.2, roughness=0.1, emission=(0.95, 0.25, 0.35), emission_strength=5.0)

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.55, location=(0, 0, 1.2))
    body = bpy.context.active_object
    body.data.materials.append(hull)

    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.18, location=(0, 0.48, 1.25))
    eye = bpy.context.active_object
    eye.data.materials.append(core)

    out_path = os.path.join(OUT_DIR, "aim_mech_drone.glb")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB")
    print("Exported:", out_path)


def build_futuristic_city_bg():
    clear_scene()
    ground_mat = make_pbr_mat("City_Ground", (0.06, 0.09, 0.14), metallic=0.35, roughness=0.65)
    tower_mat = make_pbr_mat("City_Tower", (0.12, 0.17, 0.26), metallic=0.82, roughness=0.22)
    neon_mat = make_pbr_mat("City_Neon", (0.22, 0.78, 0.98), metallic=0.1, roughness=0.1, emission=(0.22, 0.78, 0.98), emission_strength=4.0)

    bpy.ops.mesh.primitive_plane_add(size=180, location=(0, 0, 0))
    ground = bpy.context.active_object
    ground.data.materials.append(ground_mat)

    for i in range(28):
        ang = (i / 28.0) * math.pi * 2.0
        dist = 32.0 + (i % 3) * 16.0
        h = 14.0 + (i % 5) * 8.0
        w = 6.0 + (i % 3) * 2.0
        x, y = math.cos(ang) * dist, math.sin(ang) * dist
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, h / 2.0))
        b = bpy.context.active_object
        b.scale = (w, w, h)
        b.data.materials.append(tower_mat)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, h - 0.6))
        strip = bpy.context.active_object
        strip.scale = (w + 0.15, w + 0.15, 0.4)
        strip.data.materials.append(neon_mat)

    out_path = os.path.join(OUT_DIR, "futuristic_city_bg.glb")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB")
    print("Exported:", out_path)


if __name__ == "__main__":
    build_iron_man_mark50()
    build_mechanical_drone()
    build_futuristic_city_bg()
