"""
Blender Headless Asset Generator for Avengers Game 3D:
1. stark_interior_hq.glb — Realistic Interior of Stark Tower / Avengers HQ (Polished Marble, Glass Columns, Hall of Armor Alcoves, Hologram Table)
2. exterior_world_city.glb — Realistic Exterior Skyline & Plaza
3. cosmic_deep_space.glb — Cosmic Asteroid Ring & Jump Gate
"""

import os
import math
import bpy

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "models"))
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def pbr_mat(name, color, metallic=0.5, roughness=0.3, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0 and "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def build_interior_hq():
    clear_scene()
    floor_mat = pbr_mat("HQ_MarbleFloor", (0.09, 0.11, 0.15), metallic=0.25, roughness=0.12)
    steel_mat = pbr_mat("HQ_BrushedSteel", (0.45, 0.50, 0.56), metallic=0.92, roughness=0.22)
    holo_mat = pbr_mat("HQ_HoloCyan", (0.18, 0.75, 0.98), metallic=0.1, roughness=0.1, emission=(0.18, 0.75, 0.98), emission_strength=4.5)
    glass_mat = pbr_mat("HQ_Glass", (0.55, 0.78, 0.95), metallic=0.1, roughness=0.05, alpha=0.28)

    # Interior Penthouse Floor Platform (placed at x=0, y=-28 in Blender -> z=-28 in Three.js)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -28, 0.15))
    fl = bpy.context.active_object
    fl.scale = (26.0, 20.0, 0.3)
    fl.data.materials.append(floor_mat)

    # Roof Slab with Skylight Frame
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -28, 8.2))
    rf = bpy.context.active_object
    rf.scale = (26.4, 20.4, 0.35)
    rf.data.materials.append(steel_mat)

    # Structural Steel Pillars
    for sx in (-12.2, 12.2):
        for sy in (-37.2, -18.8):
            bpy.ops.mesh.primitive_cylinder_add(radius=0.45, depth=8.0, location=(sx, sy, 4.1))
            col = bpy.context.active_object
            col.data.materials.append(steel_mat)

    # Panoramic Glass Curtain Walls
    for sx in (-12.8, 12.8):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, -28, 4.1))
        gw = bpy.context.active_object
        gw.scale = (0.12, 19.2, 7.6)
        gw.data.materials.append(glass_mat)

    # 7 Hall of Armor Pods along Back Wall
    for i in range(7):
        px = -9.0 + i * 3.0
        bpy.ops.mesh.primitive_cylinder_add(radius=0.95, depth=3.2, location=(px, -36.2, 1.8))
        pod = bpy.context.active_object
        pod.data.materials.append(steel_mat)

        bpy.ops.mesh.primitive_torus_add(major_radius=0.92, minor_radius=0.06, location=(px, -36.2, 0.35))
        ring = bpy.context.active_object
        ring.data.materials.append(holo_mat)

    # Central Holographic Command Table
    bpy.ops.mesh.primitive_cylinder_add(radius=2.1, depth=0.85, location=(0, -27.5, 0.6))
    tbl = bpy.context.active_object
    tbl.data.materials.append(steel_mat)

    bpy.ops.mesh.primitive_torus_add(major_radius=1.7, minor_radius=0.08, location=(0, -27.5, 1.15))
    hring = bpy.context.active_object
    hring.data.materials.append(holo_mat)

    out = os.path.join(OUT_DIR, "stark_interior_hq.glb")
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB")
    print("Exported:", out)


def build_exterior_skyline():
    clear_scene()
    tower_mat = pbr_mat("Sky_Tower", (0.11, 0.16, 0.24), metallic=0.84, roughness=0.2)
    gold_trim = pbr_mat("Sky_Gold", (0.82, 0.66, 0.22), metallic=0.94, roughness=0.15)
    beacon_mat = pbr_mat("Sky_Beacon", (0.22, 0.78, 0.98), metallic=0.1, roughness=0.1, emission=(0.22, 0.78, 0.98), emission_strength=3.8)

    for i in range(24):
        ang = (i / 24.0) * math.pi * 2.0
        dist = 52.0 + (i % 3) * 18.0
        x, y = math.cos(ang) * dist, math.sin(ang) * dist
        h = 18.0 + (i % 6) * 9.0
        w = 7.0 + (i % 3) * 2.5
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, h / 2.0))
        b = bpy.context.active_object
        b.scale = (w, w, h)
        b.data.materials.append(tower_mat)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, h + 0.25))
        crown = bpy.context.active_object
        crown.scale = (w * 0.75, w * 0.75, 0.5)
        crown.data.materials.append(gold_trim if i % 2 == 0 else beacon_mat)

    out = os.path.join(OUT_DIR, "exterior_world_city.glb")
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB")
    print("Exported:", out)


def build_cosmic_space():
    clear_scene()
    rock_mat = pbr_mat("Cosmic_Asteroid", (0.24, 0.20, 0.28), metallic=0.25, roughness=0.88)
    gate_mat = pbr_mat("Cosmic_JumpGate", (0.45, 0.55, 0.68), metallic=0.92, roughness=0.18)
    energy_mat = pbr_mat("Cosmic_Energy", (0.58, 0.28, 0.98), metallic=0.1, roughness=0.1, emission=(0.58, 0.28, 0.98), emission_strength=5.0)

    # Hexagonal Universal Jump Gate Ring
    bpy.ops.mesh.primitive_torus_add(major_radius=14.0, minor_radius=0.85, location=(0, -42, 16), rotation=(math.pi / 2, 0, 0))
    gate = bpy.context.active_object
    gate.data.materials.append(gate_mat)

    bpy.ops.mesh.primitive_torus_add(major_radius=12.8, minor_radius=0.25, location=(0, -42, 16), rotation=(math.pi / 2, 0, 0))
    inner = bpy.context.active_object
    inner.data.materials.append(energy_mat)

    # Floating Asteroid Belt
    for i in range(22):
        ang = (i / 22.0) * math.pi * 2.0
        dist = 28.0 + (i % 4) * 11.0
        z = 4.0 + (i % 5) * 4.5
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.2 + (i % 3) * 0.8, location=(math.cos(ang) * dist, math.sin(ang) * dist, z))
        rock = bpy.context.active_object
        rock.data.materials.append(rock_mat)

    out = os.path.join(OUT_DIR, "cosmic_deep_space.glb")
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB")
    print("Exported:", out)


if __name__ == "__main__":
    build_interior_hq()
    build_exterior_skyline()
    build_cosmic_space()
