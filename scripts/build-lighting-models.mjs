import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { NodeIO } from '@gltf-transform/core';
import { KHRMaterialsEmissiveStrength } from '@gltf-transform/extensions';
import sharp from 'sharp';

const CACHE_TEX_DIR = path.join(process.cwd(), '.cache', 'polyhaven', 'textures');
const OUT_RAW_DIR = path.join(process.cwd(), '.cache', 'custom-lighting');

function findTextureFiles(slug) {
  const dir = path.join(CACHE_TEX_DIR, slug, 'textures');
  if (!fs.existsSync(dir)) {
    throw new Error(`Missing Poly Haven texture directory for ${slug}`);
  }
  const files = fs.readdirSync(dir);
  const pick = (re) => files.find((f) => re.test(f));
  const diff = pick(/(_diff_|_col_|albedo)/i);
  const nor = pick(/(_nor_gl|_nor_)/i);
  const arm = pick(/(_arm_|_rough)/i);
  return {
    diff: diff ? path.join(dir, diff) : null,
    nor: nor ? path.join(dir, nor) : null,
    arm: arm ? path.join(dir, arm) : null,
  };
}

async function buildGltfDocument(name, parts) {
  const { Document } = await import('@gltf-transform/core');
  const doc = new Document();
  const buffer = doc.createBuffer(name);
  const scene = doc.createScene(name);
  const rootNode = doc.createNode(name);
  scene.addChild(rootNode);

  const textureCache = new Map();
  async function loadTex(filePath, mimeType = 'image/jpeg') {
    if (!filePath) return null;
    if (textureCache.has(filePath)) return textureCache.get(filePath);
    const data = await sharp(filePath)
      .resize(512, 512, { fit: 'cover' })
      .jpeg({ quality: 84 })
      .toBuffer();
    const tex = doc.createTexture(path.basename(filePath)).setImage(data).setMimeType(mimeType);
    textureCache.set(filePath, tex);
    return tex;
  }

  for (const part of parts) {
    const geom = part.geometry;
    geom.computeVertexNormals();
    if (!geom.attributes.uv) {
      const count = geom.attributes.position.count;
      geom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }

    const posAttr = geom.attributes.position;
    const normAttr = geom.attributes.normal;
    const uvAttr = geom.attributes.uv;
    const idxAttr = geom.index;

    const posAcc = doc
      .createAccessor(`${part.id}_pos`)
      .setType('VEC3')
      .setArray(new Float32Array(posAttr.array))
      .setBuffer(buffer);
    const normAcc = doc
      .createAccessor(`${part.id}_norm`)
      .setType('VEC3')
      .setArray(new Float32Array(normAttr.array))
      .setBuffer(buffer);
    const uvAcc = doc
      .createAccessor(`${part.id}_uv`)
      .setType('VEC2')
      .setArray(new Float32Array(uvAttr.array))
      .setBuffer(buffer);

    const prim = doc
      .createPrimitive()
      .setAttribute('POSITION', posAcc)
      .setAttribute('NORMAL', normAcc)
      .setAttribute('TEXCOORD_0', uvAcc);

    if (idxAttr) {
      const idxArray =
        posAttr.count > 65535 ? new Uint32Array(idxAttr.array) : new Uint16Array(idxAttr.array);
      const idxAcc = doc
        .createAccessor(`${part.id}_idx`)
        .setType('SCALAR')
        .setArray(idxArray)
        .setBuffer(buffer);
      prim.setIndices(idxAcc);
    }

    const mat = doc
      .createMaterial(part.materialName)
      .setBaseColorFactor(part.baseColor)
      .setMetallicFactor(part.metallic ?? 0)
      .setRoughnessFactor(part.roughness ?? 0.5)
      .setDoubleSided(Boolean(part.doubleSided));

    if (part.emissive) {
      mat.setEmissiveFactor(part.emissive);
      const emissiveStrengthExt = doc.createExtension(KHRMaterialsEmissiveStrength);
      mat.setExtension(
        'KHR_materials_emissive_strength',
        emissiveStrengthExt
          .createEmissiveStrength()
          .setEmissiveStrength(part.emissiveStrength ?? 1.4),
      );
    }
    if (part.textures?.diff && !part.skipAlbedoTexture) {
      mat.setBaseColorTexture(await loadTex(part.textures.diff));
    }
    if (part.textures?.nor) {
      mat.setNormalTexture(await loadTex(part.textures.nor));
    }
    if (part.textures?.arm) {
      mat.setMetallicRoughnessTexture(await loadTex(part.textures.arm));
    }

    prim.setMaterial(mat);
    const mesh = doc.createMesh(part.id).addPrimitive(prim);
    const node = doc.createNode(part.id).setMesh(mesh);
    if (part.translation) node.setTranslation(part.translation);
    if (part.rotationEuler) {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...part.rotationEuler));
      node.setRotation([q.x, q.y, q.z, q.w]);
    }
    rootNode.addChild(node);
  }

  return doc;
}

function buildSmoothLatheProfile(outerPoints, thickness = 0.008) {
  const curve = new THREE.SplineCurve(outerPoints);
  const sampledOuter = curve.getPoints(28);
  const inner = sampledOuter
    .slice()
    .reverse()
    .map(
      (p) =>
        new THREE.Vector2(Math.max(0.001, p.x - thickness * 0.5), Math.max(0, p.y - thickness)),
    );
  return [...sampledOuter, ...inner];
}

async function buildQabasArcFloorLamp(textures) {
  const parts = [];
  const bronzeColor = [0.76, 0.58, 0.34, 1];

  // 1. Honed marble cylindrical plinth base
  parts.push({
    id: 'stone_plinth',
    geometry: new THREE.CylinderGeometry(0.185, 0.195, 0.135, 48),
    translation: [0, 0.0675, 0],
    materialName: 'primary_stone',
    baseColor: [0.94, 0.92, 0.89, 1],
    metallic: 0.02,
    roughness: 0.34,
    textures: textures.marble,
  });

  // 2. Stepped brass collar at base
  parts.push({
    id: 'base_collar',
    geometry: new THREE.CylinderGeometry(0.032, 0.048, 0.045, 32),
    translation: [-0.08, 0.155, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.88,
    roughness: 0.28,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  // 3. Sweeping parabolic arch stem
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.17, 0),
    new THREE.Vector3(-0.1, 0.95, 0),
    new THREE.Vector3(-0.02, 1.65, 0),
    new THREE.Vector3(0.28, 1.98, 0),
    new THREE.Vector3(0.56, 1.92, 0),
    new THREE.Vector3(0.64, 1.72, 0),
  ]);
  parts.push({
    id: 'arch_stem',
    geometry: new THREE.TubeGeometry(curve, 72, 0.014, 18, false),
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.88,
    roughness: 0.28,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  // 4. Articulated shade neck & smooth spun-bronze dome hood
  parts.push({
    id: 'shade_neck',
    geometry: new THREE.CylinderGeometry(0.022, 0.022, 0.055, 28),
    translation: [0.64, 1.69, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.25,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  const domeProfile = buildSmoothLatheProfile(
    [
      new THREE.Vector2(0.024, 0.18),
      new THREE.Vector2(0.09, 0.172),
      new THREE.Vector2(0.165, 0.125),
      new THREE.Vector2(0.21, 0.045),
      new THREE.Vector2(0.22, 0.005),
    ],
    0.007,
  );
  parts.push({
    id: 'spun_dome_hood',
    geometry: new THREE.LatheGeometry(domeProfile, 64),
    translation: [0.64, 1.48, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.25,
    doubleSided: true,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  // 5. Warm frosted opal glass inner diffuser sphere
  parts.push({
    id: 'opal_diffuser',
    geometry: new THREE.SphereGeometry(0.105, 36, 28),
    translation: [0.64, 1.52, 0],
    materialName: 'opal_diffuser',
    baseColor: [0.99, 0.96, 0.9, 1],
    metallic: 0.0,
    roughness: 0.25,
    emissive: [1.0, 0.88, 0.68],
    emissiveStrength: 1.5,
  });

  return buildGltfDocument('qabas_arc_floor_lamp', parts);
}

async function buildAjlounStoneTableLamp(textures) {
  const parts = [];
  const bronzeColor = [0.76, 0.58, 0.34, 1];

  parts.push({
    id: 'brass_foot_ring',
    geometry: new THREE.CylinderGeometry(0.095, 0.105, 0.03, 48),
    translation: [0, 0.015, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.26,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  parts.push({
    id: 'stone_column',
    geometry: new THREE.CylinderGeometry(0.072, 0.092, 0.23, 56),
    translation: [0, 0.145, 0],
    materialName: 'primary_stone',
    baseColor: [0.91, 0.87, 0.8, 1],
    metallic: 0.0,
    roughness: 0.72,
    textures: textures.stone,
  });

  parts.push({
    id: 'brass_stem',
    geometry: new THREE.CylinderGeometry(0.014, 0.017, 0.13, 28),
    translation: [0, 0.315, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.26,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  const shadeProfile = buildSmoothLatheProfile(
    [
      new THREE.Vector2(0.002, 0.105),
      new THREE.Vector2(0.06, 0.101),
      new THREE.Vector2(0.145, 0.072),
      new THREE.Vector2(0.195, 0.024),
      new THREE.Vector2(0.205, 0.004),
    ],
    0.006,
  );
  parts.push({
    id: 'saucer_shade',
    geometry: new THREE.LatheGeometry(shadeProfile, 64),
    translation: [0, 0.355, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.25,
    doubleSided: true,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  parts.push({
    id: 'opal_diffuser',
    geometry: new THREE.SphereGeometry(0.09, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.6),
    translation: [0, 0.32, 0],
    rotationEuler: [Math.PI, 0, 0],
    materialName: 'opal_diffuser',
    baseColor: [0.99, 0.96, 0.89, 1],
    metallic: 0.0,
    roughness: 0.22,
    emissive: [1.0, 0.87, 0.64],
    emissiveStrength: 1.6,
  });

  parts.push({
    id: 'top_finial',
    geometry: new THREE.CylinderGeometry(0.015, 0.018, 0.022, 28),
    translation: [0, 0.465, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.92,
    roughness: 0.22,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  return buildGltfDocument('ajloun_stone_table_lamp', parts);
}

async function buildNoorLinearPendant(textures) {
  const parts = [];
  const bronzeColor = [0.74, 0.56, 0.32, 1];

  // 1. Wide architectural ceiling canopy spanning both suspension rods cleanly
  parts.push({
    id: 'ceiling_canopy',
    geometry: new THREE.BoxGeometry(0.98, 0.032, 0.075),
    translation: [0, 0.66, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.27,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  // 2. Twin vertical suspension rods anchored into canopy and beam
  parts.push({
    id: 'rod_left',
    geometry: new THREE.CylinderGeometry(0.007, 0.007, 0.54, 16),
    translation: [-0.42, 0.39, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.27,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });
  parts.push({
    id: 'rod_right',
    geometry: new THREE.CylinderGeometry(0.007, 0.007, 0.54, 16),
    translation: [0.42, 0.39, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.27,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  // 3. Sculpted smoked-bronze beam housing (1.36m wide)
  parts.push({
    id: 'bronze_beam',
    geometry: new THREE.BoxGeometry(1.34, 0.056, 0.088),
    translation: [0, 0.115, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.9,
    roughness: 0.26,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  // 4. Turned walnut accent inlay top spine
  parts.push({
    id: 'walnut_spine',
    geometry: new THREE.BoxGeometry(1.26, 0.02, 0.054),
    translation: [0, 0.15, 0],
    materialName: 'walnut_trim',
    baseColor: [0.56, 0.38, 0.24, 1],
    metallic: 0.0,
    roughness: 0.52,
    textures: textures.wood,
  });

  // 5. Rounded brass end-caps
  parts.push({
    id: 'cap_left',
    geometry: new THREE.CylinderGeometry(0.044, 0.044, 0.06, 28),
    translation: [-0.67, 0.115, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.92,
    roughness: 0.24,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });
  parts.push({
    id: 'cap_right',
    geometry: new THREE.CylinderGeometry(0.044, 0.044, 0.06, 28),
    translation: [0.67, 0.115, 0],
    materialName: 'primary_metal',
    baseColor: bronzeColor,
    metallic: 0.92,
    roughness: 0.24,
    skipAlbedoTexture: true,
    textures: textures.metal,
  });

  // 6. Linear glowing frosted opal diffuser bar underneath
  parts.push({
    id: 'opal_linear_bar',
    geometry: new THREE.CylinderGeometry(0.026, 0.026, 1.24, 24),
    translation: [0, 0.078, 0],
    rotationEuler: [0, 0, Math.PI / 2],
    materialName: 'opal_diffuser',
    baseColor: [0.99, 0.96, 0.9, 1],
    metallic: 0.0,
    roughness: 0.22,
    emissive: [1.0, 0.89, 0.7],
    emissiveStrength: 1.5,
  });

  return buildGltfDocument('noor_linear_pendant', parts);
}

async function main() {
  fs.mkdirSync(OUT_RAW_DIR, { recursive: true });
  const io = new NodeIO().registerExtensions([KHRMaterialsEmissiveStrength]);

  const textures = {
    marble: findTextureFiles('marble_01'),
    stone: findTextureFiles('beige_wall_001'),
    metal: findTextureFiles('metal_plate_02'),
    wood: findTextureFiles('american_walnut_veneer'),
  };

  const builders = [
    ['qabas_arc_floor_lamp', () => buildQabasArcFloorLamp(textures)],
    ['ajloun_stone_table_lamp', () => buildAjlounStoneTableLamp(textures)],
    ['noor_linear_pendant', () => buildNoorLinearPendant(textures)],
  ];

  for (const [slug, buildFn] of builders) {
    const doc = await buildFn();
    const outPath = path.join(OUT_RAW_DIR, `${slug}.glb`);
    await io.write(outPath, doc);
    console.warn(
      `Built lighting GLB: ${outPath} (${Math.round(fs.statSync(outPath).size / 1024)} KB)`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
