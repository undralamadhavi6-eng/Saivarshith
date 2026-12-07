import * as THREE from 'three';

export type IntestinesViewMode = 'all' | 'small' | 'large' | 'cross-section';

export interface IntestinesStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface IntestinesSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DIntestines {
  group: THREE.Group;
  smallGroup: THREE.Group;
  largeGroup: THREE.Group;
  crossSectionGroup: THREE.Group;
  parts: IntestinesSubPart[];
  structures: IntestinesStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: IntestinesViewMode, internalView?: boolean) => void;
}

export const INTESTINES_STRUCTURES: IntestinesStructureInfo[] = [
  {
    id: 'duodenum',
    name: 'Duodenum',
    latin: 'Duodenum',
    role: 'Initial Chemical Neutralization Loop',
    description:
      'C-shaped proximal small intestine receiving acidic gastric chyme, bile, and pancreatic enzymes via the major duodenal papilla.',
    anchorLocal: new THREE.Vector3(-0.34, 0.42, 0.12),
    color: '#fb7185',
  },
  {
    id: 'jejunum',
    name: 'Jejunum',
    latin: 'Jejunum',
    role: 'Primary Nutrient Absorption Coils',
    description:
      'Middle small intestine featuring tall circular folds (plicae circulares), dense capillary networks, and long villi absorbing amino acids, sugars, and lipids.',
    anchorLocal: new THREE.Vector3(0.24, 0.12, 0.34),
    color: '#f472b6',
  },
  {
    id: 'ileum',
    name: 'Ileum',
    latin: 'Ileum',
    role: 'Vitamin B12 & Bile Salt Reclamation',
    description:
      'Distal small intestinal coils containing Peyer’s patches for mucosal immunity before joining the cecum at the ileocecal valve.',
    anchorLocal: new THREE.Vector3(-0.22, -0.24, 0.32),
    color: '#f43f5e',
  },
  {
    id: 'villi-cutaway',
    name: 'Circular Folds, Villi & Wall Layers',
    latin: 'Plicae circulares & Villi intestinales',
    role: 'Microscopic Absorptive Architecture',
    description:
      'Concentric mucosa, submucosa, muscularis, and serosa layers lined by spiral circular folds carpeted with villi and brush-border microvilli (~200 m² surface area).',
    anchorLocal: new THREE.Vector3(0.02, -0.02, 0.48),
    color: '#fde047',
  },
  {
    id: 'cecum-appendix',
    name: 'Cecum & Vermiform Appendix',
    latin: 'Caecum & Appendix vermiformis',
    role: 'Colonic Pouch & Immune Reservoir',
    description:
      'Blind pouch in the right iliac fossa receiving chyme from the ileum; the appendix harbors beneficial gut flora biofilm.',
    anchorLocal: new THREE.Vector3(-0.66, -0.42, 0.22),
    color: '#fb923c',
  },
  {
    id: 'ascending-colon',
    name: 'Ascending Colon',
    latin: 'Colon ascendens',
    role: 'Initial Water & Electrolyte Recovery',
    description:
      'Ascends retroperitoneally along the right flank to the hepatic flexure while absorbing residual water and mineral ions.',
    anchorLocal: new THREE.Vector3(-0.74, 0.16, 0.22),
    color: '#f97316',
  },
  {
    id: 'transverse-colon',
    name: 'Transverse Colon & Teniae Coli',
    latin: 'Colon transversum & Taeniae coli',
    role: 'Haustrated Horizontal Arch',
    description:
      'Suspended across the upper abdomen; longitudinal teniae coli muscle ribbons gather the colon wall into sacculated haustra.',
    anchorLocal: new THREE.Vector3(0.02, 0.68, 0.34),
    color: '#ea580c',
  },
  {
    id: 'descending-colon',
    name: 'Descending Colon',
    latin: 'Colon descendens',
    role: 'Left-Flank Compaction Segment',
    description:
      'Descends from the splenic flexure along the left abdominal wall, gradually compacting solid waste toward the pelvis.',
    anchorLocal: new THREE.Vector3(0.76, 0.14, 0.2),
    color: '#e11d48',
  },
  {
    id: 'sigmoid-rectum',
    name: 'Sigmoid Colon & Rectum',
    latin: 'Colon sigmoideum & Rectum',
    role: 'S-Shaped Storage & Evacuation Conduit',
    description:
      'S-shaped pelvic loop transitioning into the straight muscular rectum for temporary storage and controlled elimination.',
    anchorLocal: new THREE.Vector3(0.16, -0.78, 0.18),
    color: '#be123c',
  },
];

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createIntestinalTextures(highDetail: boolean, maxAnisotropy: number) {
  const size = highDetail ? 1024 : 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Warm rosy-coral intestinal serosa
    const grad = cCtx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0.0, '#d87e7a');
    grad.addColorStop(0.5, '#e2928b');
    grad.addColorStop(1.0, '#cf6f6e');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(6421);

    // Subtle circular mucosal plicae folds hinting through the thin wall
    const foldBands = highDetail ? 34 : 18;
    for (let f = 0; f < foldBands; f++) {
      const y = (f / foldBands) * size;
      cCtx.strokeStyle = 'rgba(155, 58, 62, 0.18)';
      cCtx.lineWidth = size / foldBands * 0.45;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(size, y);
      cCtx.stroke();

      bCtx.strokeStyle = 'rgba(130, 130, 130, 0.35)';
      bCtx.lineWidth = size / foldBands * 0.4;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(size, y);
      bCtx.stroke();
    }

    // Fine branching vasa recta mesenteric capillaries wrapping around tube circumference
    for (let k = 0; k < (highDetail ? 90 : 35); k++) {
      let x = rand() * size;
      let y = rand() * size;
      let ang = (rand() - 0.5) * 0.6;
      cCtx.strokeStyle = k % 3 === 0 ? 'rgba(65, 86, 148, 0.32)' : 'rgba(176, 26, 36, 0.36)';
      cCtx.lineWidth = 1.0 + rand() * 1.3;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      bCtx.strokeStyle = 'rgba(205, 205, 205, 0.35)';
      bCtx.lineWidth = 1.2;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        ang += (rand() - 0.5) * 0.65;
        x += Math.cos(ang) * (size * 0.045);
        y += Math.sin(ang) * (size * 0.045);
        cCtx.lineTo(x, y);
        bCtx.lineTo(x, y);
      }
      cCtx.stroke();
      bCtx.stroke();
    }
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.anisotropy = maxAnisotropy;

  return { colorTex, bumpTex };
}

/**
 * Generates a realistic haustrated colon BufferGeometry with periodic sacculated haustra
 * and indented grooves along a 3D anatomical path.
 */
function buildHaustratedColonGeometry(
  curve: THREE.CatmullRomCurve3,
  highDetail: boolean,
): THREE.BufferGeometry {
  const tSegs = highDetail ? 160 : 64;
  const rSegs = highDetail ? 24 : 12;
  const geo = new THREE.TubeGeometry(curve, tSegs, 0.17, rSegs, false);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const center = new THREE.Vector3();
  const radial = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    const t = uv.getX(i); // 0..1 along tube length
    const theta = uv.getY(i) * Math.PI * 2;
    curve.getPointAt(THREE.MathUtils.clamp(t, 0, 1), center);
    radial.set(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(center);

    // Cecum bulb slightly wider at t < 0.12; smooth taper at rectum t > 0.9
    const cecumFlare = t < 0.14 ? 1 + (1 - t / 0.14) * 0.32 : 1;
    const rectumShape = t > 0.88 ? 0.85 : 1;

    // 32 sacculated haustral pouches along colon (reduced near rectum)
    const haustraStrength = t > 0.88 ? 0.04 : 0.22;
    const haustraWave = Math.abs(Math.sin(t * Math.PI * 30));
    const triLobed = 1 + 0.06 * Math.cos(theta * 3);
    const scale = (0.84 + haustraWave * haustraStrength) * cecumFlare * rectumShape * triLobed;

    radial.multiplyScalar(scale);
    pos.setXYZ(i, center.x + radial.x, center.y + radial.y, center.z + radial.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedIntestines(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DIntestines {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const smallGroup = new THREE.Group();
  const largeGroup = new THREE.Group();
  const crossSectionGroup = new THREE.Group();
  group.add(smallGroup, largeGroup, crossSectionGroup);

  const parts: IntestinesSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createIntestinalTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const smallMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.016,
    color: 0xf4a89e,
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffd6d2),
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const largeMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.024,
    color: 0xd9807a,
    roughness: 0.32,
    metalness: 0.02,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const teniaMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0d6bb,
    roughness: 0.38,
    clearcoat: 0.65,
    transparent: true,
    opacity: 0.95,
  });

  const mesenteryFatMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6c38c,
    bumpMap: bumpTex,
    bumpScale: 0.02,
    roughness: 0.42,
    clearcoat: 0.45,
    transparent: true,
    opacity: 0.92,
  });

  const mucosaMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9525e,
    bumpMap: bumpTex,
    bumpScale: 0.025,
    roughness: 0.36,
    clearcoat: 0.72,
    side: THREE.DoubleSide,
  });

  const villiMat = new THREE.MeshPhysicalMaterial({
    color: 0xfb927c,
    roughness: 0.35,
    clearcoat: 0.6,
  });

  const microvilliMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    roughness: 0.4,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.35,
  });

  const vesselMat = new THREE.MeshPhysicalMaterial({
    color: 0xc62030,
    roughness: 0.25,
    clearcoat: 0.8,
  });

  materials.push(smallMat, largeMat, teniaMat, mesenteryFatMat, mucosaMat, villiMat, microvilliMat, vesselMat);

  const registerPart = (
    parent: THREE.Group,
    mesh: THREE.Object3D,
    structureId: string,
    label: string,
    offsetDir: THREE.Vector3,
  ) => {
    mesh.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.userData.structureId = structureId;
      }
    });
    parts.push({ structureId, mesh, label, offsetDir });
    parent.add(mesh);
  };

  // ================= SMALL INTESTINE =================
  // 1. Duodenum C-Loop (superior posterior)
  const duoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.56, -0.06),
    new THREE.Vector3(-0.42, 0.48, -0.06),
    new THREE.Vector3(-0.44, 0.24, -0.08),
    new THREE.Vector3(-0.22, 0.18, -0.04),
    new THREE.Vector3(-0.04, 0.26, 0.04),
  ]);
  const duoGeo = new THREE.TubeGeometry(duoCurve, highDetail ? 28 : 12, 0.092, highDetail ? 14 : 8, false);
  geometries.push(duoGeo);
  registerPart(smallGroup, new THREE.Mesh(duoGeo, smallMat), 'duodenum', 'Duodenum (C-Loop)', new THREE.Vector3(-0.2, 0.25, -0.25));

  // 2. Jejunum Coils (upper-left & central serpentine loops)
  const jejunumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0.26, 0.04),
    new THREE.Vector3(0.26, 0.36, 0.14),
    new THREE.Vector3(0.42, 0.22, 0.22),
    new THREE.Vector3(0.14, 0.16, 0.26),
    new THREE.Vector3(-0.22, 0.24, 0.2),
    new THREE.Vector3(-0.36, 0.06, 0.22),
    new THREE.Vector3(-0.04, 0.02, 0.28),
    new THREE.Vector3(0.36, 0.04, 0.24),
    new THREE.Vector3(0.42, -0.14, 0.18),
    new THREE.Vector3(0.08, -0.12, 0.24),
  ]);
  const jejGeo = new THREE.TubeGeometry(jejunumCurve, highDetail ? 96 : 36, 0.086, highDetail ? 16 : 8, false);
  geometries.push(jejGeo);
  registerPart(smallGroup, new THREE.Mesh(jejGeo, smallMat), 'jejunum', 'Jejunum Coils', new THREE.Vector3(0.18, 0.08, 0.45));

  // 3. Ileum Coils (lower-central & right loops terminating at ileocecal junction)
  const ileumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, -0.12, 0.24),
    new THREE.Vector3(-0.28, -0.1, 0.24),
    new THREE.Vector3(-0.42, -0.26, 0.2),
    new THREE.Vector3(-0.1, -0.32, 0.26),
    new THREE.Vector3(0.32, -0.28, 0.22),
    new THREE.Vector3(0.28, -0.46, 0.16),
    new THREE.Vector3(-0.06, -0.48, 0.18),
    new THREE.Vector3(-0.36, -0.44, 0.14),
    new THREE.Vector3(-0.56, -0.4, 0.08),
  ]);
  const ileGeo = new THREE.TubeGeometry(ileumCurve, highDetail ? 88 : 32, 0.078, highDetail ? 14 : 8, false);
  geometries.push(ileGeo);
  registerPart(smallGroup, new THREE.Mesh(ileGeo, smallMat), 'ileum', 'Ileum & Ileocecal Junction', new THREE.Vector3(-0.18, -0.18, 0.45));

  // Mesenteric vascular fan & adipose cushion behind small bowel coils
  if (highDetail) {
    const mesGeo = new THREE.SphereGeometry(0.46, 20, 16);
    mesGeo.scale(0.95, 0.85, 0.3);
    geometries.push(mesGeo);
    const mesMesh = new THREE.Mesh(mesGeo, mesenteryFatMat);
    mesMesh.position.set(0.0, -0.06, 0.02);
    smallGroup.add(mesMesh);

    const vBranches: THREE.Vector3[][] = [
      [new THREE.Vector3(0, 0.12, 0.12), new THREE.Vector3(0.28, 0.22, 0.22)],
      [new THREE.Vector3(0, 0.0, 0.14), new THREE.Vector3(-0.28, 0.08, 0.24)],
      [new THREE.Vector3(0, -0.14, 0.14), new THREE.Vector3(0.26, -0.24, 0.22)],
      [new THREE.Vector3(0, -0.26, 0.12), new THREE.Vector3(-0.34, -0.34, 0.2)],
    ];
    vBranches.forEach((pts) => {
      const vg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.012, 6, false);
      geometries.push(vg);
      smallGroup.add(new THREE.Mesh(vg, vesselMat));
    });
  }

  // 4. Detailed Cross-Sectional Cutaway Window (Wall Layers, Circular Folds, Villi & Microvilli)
  crossSectionGroup.position.set(0.02, -0.02, 0.42);
  // Outer Serosa + Muscularis + Submucosa Concentric Cylinder Cutaway
  const wallOuterGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.22, highDetail ? 28 : 14, 1, true, 0.4, Math.PI * 1.45);
  wallOuterGeo.rotateZ(Math.PI / 2);
  geometries.push(wallOuterGeo);
  crossSectionGroup.add(new THREE.Mesh(wallOuterGeo, smallMat));

  const mucosaInnerGeo = new THREE.CylinderGeometry(0.155, 0.155, 0.215, highDetail ? 28 : 14, 1, true, 0.4, Math.PI * 1.45);
  mucosaInnerGeo.rotateZ(Math.PI / 2);
  geometries.push(mucosaInnerGeo);
  crossSectionGroup.add(new THREE.Mesh(mucosaInnerGeo, mucosaMat));

  // Raised Circular Folds (Plicae Circulares) inside the open lumen
  for (let f = -2; f <= 2; f++) {
    const foldGeo = new THREE.TorusGeometry(0.145, 0.016, highDetail ? 10 : 6, highDetail ? 24 : 12, Math.PI * 1.42);
    foldGeo.rotateY(Math.PI / 2);
    foldGeo.rotateX(0.4);
    geometries.push(foldGeo);
    const fold = new THREE.Mesh(foldGeo, mucosaMat);
    fold.position.x = f * 0.042;
    crossSectionGroup.add(fold);
  }

  // Instanced Microscopic Villi & Microvilli Brush Border lining the exposed inner floor
  const villiCount = highDetail ? 48 : 20;
  const villusGeo = new THREE.CapsuleGeometry(0.008, 0.032, 4, 8);
  const microTipGeo = new THREE.SphereGeometry(0.009, 6, 6);
  geometries.push(villusGeo, microTipGeo);

  const villiInst = new THREE.InstancedMesh(villusGeo, villiMat, villiCount);
  const microInst = new THREE.InstancedMesh(microTipGeo, microvilliMat, villiCount);
  const dummy = new THREE.Object3D();
  for (let v = 0; v < villiCount; v++) {
    const row = (v % 6) - 2.5;
    const ang = 2.1 + Math.floor(v / 6) * 0.28;
    const rad = 0.132;
    const vy = Math.cos(ang) * rad;
    const vz = Math.sin(ang) * rad;
    dummy.position.set(row * 0.034, vy, vz);
    dummy.lookAt(row * 0.034, 0, 0);
    dummy.rotateX(Math.PI / 2);
    dummy.updateMatrix();
    villiInst.setMatrixAt(v, dummy.matrix);

    dummy.position.set(row * 0.034, vy * 0.85, vz * 0.85);
    dummy.updateMatrix();
    microInst.setMatrixAt(v, dummy.matrix);
  }
  villiInst.instanceMatrix.needsUpdate = true;
  microInst.instanceMatrix.needsUpdate = true;
  villiInst.computeBoundingSphere();
  microInst.computeBoundingSphere();
  crossSectionGroup.add(villiInst, microInst);

  crossSectionGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.userData.structureId = 'villi-cutaway';
    }
  });
  parts.push({
    structureId: 'villi-cutaway',
    mesh: crossSectionGroup,
    label: 'Circular Folds, Villi & Wall Layers',
    offsetDir: new THREE.Vector3(0, 0, 0.55),
  });

  // ================= LARGE INTESTINE =================
  const colonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.64, -0.48, 0.06), // Cecum
    new THREE.Vector3(-0.72, -0.15, 0.06), // Lower Ascending
    new THREE.Vector3(-0.74, 0.35, 0.04), // Hepatic flexure
    new THREE.Vector3(-0.48, 0.64, 0.14), // Right Transverse
    new THREE.Vector3(0.02, 0.62, 0.24), // Mid Transverse sag
    new THREE.Vector3(0.56, 0.72, 0.14), // Splenic flexure
    new THREE.Vector3(0.76, 0.42, 0.04), // Upper Descending
    new THREE.Vector3(0.76, -0.22, 0.05), // Lower Descending
    new THREE.Vector3(0.54, -0.58, 0.12), // Sigmoid loop
    new THREE.Vector3(0.16, -0.52, 0.12), // Sigmoid crest
    new THREE.Vector3(0.02, -0.76, -0.02), // Rectosigmoid junction
    new THREE.Vector3(0.02, -1.06, -0.06), // Rectum
  ]);

  const colonGeo = buildHaustratedColonGeometry(colonCurve, highDetail);
  geometries.push(colonGeo);
  const colonMesh = new THREE.Mesh(colonGeo, largeMat);
  colonMesh.renderOrder = 2;
  largeGroup.add(colonMesh);

  // Inner colonic mucosal lining cylinder (visible when internalView makes outer wall translucent)
  const colonInnerGeo = new THREE.TubeGeometry(colonCurve, highDetail ? 96 : 36, 0.11, highDetail ? 14 : 8, false);
  geometries.push(colonInnerGeo);
  const colonInnerMesh = new THREE.Mesh(colonInnerGeo, mucosaMat);
  largeGroup.add(colonInnerMesh);

  // Raised Anterior Tenia Coli longitudinal muscle ribbon along the colon
  const teniaPts = colonCurve.getPoints(highDetail ? 70 : 28).map((pt) => new THREE.Vector3(pt.x, pt.y, pt.z + 0.148));
  const teniaGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(teniaPts), highDetail ? 70 : 28, 0.028, 8, false);
  teniaGeo.scale(1, 1, 1);
  geometries.push(teniaGeo);
  largeGroup.add(new THREE.Mesh(teniaGeo, teniaMat));

  // Vermiform Appendix curling inferiorly from the Cecum
  const appCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.66, -0.58, 0.04),
    new THREE.Vector3(-0.56, -0.72, 0.08),
    new THREE.Vector3(-0.42, -0.82, 0.04),
  ]);
  const appGeo = new THREE.TubeGeometry(appCurve, 14, 0.032, 8, false);
  geometries.push(appGeo);
  largeGroup.add(new THREE.Mesh(appGeo, largeMat));

  // Invisible hit zones on Large Intestine regions so clicking any segment opens its info popup
  const colonZones: [string, string, [number, number, number], number, THREE.Vector3][] = [
    ['cecum-appendix', 'Cecum & Vermiform Appendix', [-0.66, -0.5, 0.08], 0.24, new THREE.Vector3(-0.45, -0.35, 0)],
    ['ascending-colon', 'Ascending Colon', [-0.74, 0.14, 0.08], 0.24, new THREE.Vector3(-0.55, 0.1, 0)],
    ['transverse-colon', 'Transverse Colon & Teniae Coli', [0.02, 0.64, 0.2], 0.28, new THREE.Vector3(0, 0.55, 0.1)],
    ['descending-colon', 'Descending Colon', [0.76, 0.12, 0.06], 0.24, new THREE.Vector3(0.55, 0.1, 0)],
    ['sigmoid-rectum', 'Sigmoid Colon & Rectum', [0.16, -0.74, 0.06], 0.26, new THREE.Vector3(0.2, -0.55, 0)],
  ];
  const zoneMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  materials.push(zoneMat);
  colonZones.forEach(([id, lbl, pos, rad, dir]) => {
    const zGeo = new THREE.SphereGeometry(rad, 10, 8);
    geometries.push(zGeo);
    const zm = new THREE.Mesh(zGeo, zoneMat);
    zm.position.set(...pos);
    registerPart(largeGroup, zm, id, lbl, dir);
  });

  // Register outer smallGroup & largeGroup in parts for Explode separation
  parts.push({ structureId: 'jejunum', mesh: smallGroup, label: 'Small Intestine Coils', offsetDir: new THREE.Vector3(0, 0, 0.42) });
  parts.push({ structureId: 'transverse-colon', mesh: largeGroup, label: 'Large Intestine Frame', offsetDir: new THREE.Vector3(0, 0, -0.38) });

  let smoothSmallScale = 1.0;
  let smoothLargeScale = 1.0;
  let smoothCrossScale = 0.0;
  let smoothOpSmall = 1.0;
  let smoothOpLarge = 1.0;
  let lastElapsed = 0;

  const animate = (
    elapsed: number,
    viewMode: IntestinesViewMode = 'all',
    internalView = false,
  ) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    const showSmall = viewMode === 'all' || viewMode === 'small';
    const showLarge = viewMode === 'all' || viewMode === 'large';
    const showCross = viewMode === 'cross-section' || internalView;

    smoothSmallScale = THREE.MathUtils.damp(smoothSmallScale, showSmall ? 1.0 : 0.001, 8, dt);
    smoothLargeScale = THREE.MathUtils.damp(smoothLargeScale, showLarge ? 1.0 : 0.001, 8, dt);
    smoothCrossScale = THREE.MathUtils.damp(
      smoothCrossScale,
      viewMode === 'cross-section' ? 2.15 : showCross ? 1.0 : 0.001,
      8,
      dt,
    );

    smallGroup.visible = smoothSmallScale > 0.03;
    smallGroup.scale.setScalar(smoothSmallScale);

    largeGroup.visible = smoothLargeScale > 0.03;
    largeGroup.scale.setScalar(smoothLargeScale);

    crossSectionGroup.visible = smoothCrossScale > 0.03;
    crossSectionGroup.scale.setScalar(smoothCrossScale);
    if (viewMode === 'cross-section') {
      crossSectionGroup.position.lerp(new THREE.Vector3(0, 0, 0.1), 1 - Math.exp(-8 * dt));
    } else {
      crossSectionGroup.position.lerp(new THREE.Vector3(0.02, -0.02, 0.42), 1 - Math.exp(-8 * dt));
    }

    // Internal lumen transparency transition
    smoothOpSmall = THREE.MathUtils.damp(smoothOpSmall, internalView ? 0.34 : 1.0, 7, dt);
    smoothOpLarge = THREE.MathUtils.damp(smoothOpLarge, internalView ? 0.3 : 1.0, 7, dt);
    smallMat.opacity = smoothOpSmall;
    smallMat.depthWrite = smoothOpSmall > 0.92;
    largeMat.opacity = smoothOpLarge;
    largeMat.depthWrite = smoothOpLarge > 0.92;
    colonInnerMesh.visible = internalView || viewMode === 'large';

    // Gentle physiological segmental peristalsis
    const peristalsis = 1 + Math.sin(elapsed * 2.1) * 0.012;
    if (smallGroup.visible) {
      smallGroup.scale.y = smoothSmallScale * peristalsis;
    }
  };

  return {
    group,
    smallGroup,
    largeGroup,
    crossSectionGroup,
    parts,
    structures: INTESTINES_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
