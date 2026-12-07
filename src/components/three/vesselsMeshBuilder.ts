import * as THREE from 'three';

export type VesselsViewMode = 'system' | 'vessel-wall' | 'capillary';

export interface VesselStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface VesselSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DVessels {
  group: THREE.Group;
  systemGroup: THREE.Group;
  wallGroup: THREE.Group;
  capillaryGroup: THREE.Group;
  parts: VesselSubPart[];
  structures: VesselStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: VesselsViewMode, internalView?: boolean) => void;
}

export const VESSEL_STRUCTURES: VesselStructureInfo[] = [
  {
    id: 'aorta-vena-cava',
    name: 'Aorta (Ascending, Arch, Descending) & Superior/Inferior Vena Cava',
    latin: 'Aorta & Vena cava superior/inferior',
    role: 'Central Systemic Trunk Conduits',
    description:
      'Ascending aorta and aortic arch eject oxygenated blood into systemic circulation while superior and inferior venae cavae return systemic venous blood to the right atrium.',
    anchorLocal: new THREE.Vector3(0.02, 0.56, 0.16),
    color: '#ef4444',
  },
  {
    id: 'pulmonary-vessels',
    name: 'Pulmonary Arteries & Pulmonary Veins',
    latin: 'Arteriae & Venae pulmonales',
    role: 'Cardiopulmonary Gas-Exchange Loop',
    description:
      'Pulmonary arteries carry deoxygenated blood from the right ventricle to the lungs; four pulmonary veins return freshly oxygenated blood to the left atrium.',
    anchorLocal: new THREE.Vector3(0.18, 0.72, 0.14),
    color: '#818cf8',
  },
  {
    id: 'head-upper-vessels',
    name: 'Carotid, Subclavian, Brachial, Radial, Ulnar & Jugular Vessels',
    latin: 'Arteriae carotides/brachiales & Venae jugulares',
    role: 'Cerebral & Upper-Limb Perfusion',
    description:
      'Common carotid and internal jugular vessels supply and drain the head/brain while subclavian, brachial, radial, and ulnar trunks perfuse arms and hands.',
    anchorLocal: new THREE.Vector3(-0.34, 0.64, 0.12),
    color: '#fb7185',
  },
  {
    id: 'abdominal-renal-portal',
    name: 'Renal Arteries/Veins & Hepatic Portal Vein',
    latin: 'Vasa renalia & Vena portae hepatis',
    role: 'Visceral Filtration & Nutrient Processing',
    description:
      'Paired renal vessels deliver ~20–25% of cardiac output to the kidneys while the hepatic portal vein routes nutrient-rich GI blood through liver sinusoids.',
    anchorLocal: new THREE.Vector3(-0.18, 0.16, 0.14),
    color: '#6366f1',
  },
  {
    id: 'lower-limb-vessels',
    name: 'Iliac, Femoral, Popliteal & Tibial Vessels',
    latin: 'Arteriae iliacae, femorales, popliteae & tibiales',
    role: 'Pelvic & Lower-Extremity Circuit',
    description:
      'Common iliac branches descend past the inguinal ligament as femoral arteries/veins, behind the knee as popliteal vessels, and down the tibial trunks.',
    anchorLocal: new THREE.Vector3(0.18, -0.52, 0.14),
    color: '#3b82f6',
  },
  {
    id: 'vessel-tunics',
    name: 'Vessel Wall Layers (Tunica Intima, Media, Adventitia, Endothelium & RBCs)',
    latin: 'Tunica intima, media & adventitia',
    role: 'Microscopic Wall Architecture & Blood Flow',
    description:
      'Inspect in Vessel Lumen view: concentric smooth-muscle tunica media, elastic fibers, endothelial tunica intima, outer tunica adventitia, and circulating biconcave red blood cells.',
    anchorLocal: new THREE.Vector3(0.0, 0.0, 0.44),
    color: '#f87171',
  },
  {
    id: 'capillary-bed',
    name: 'Arterioles, Capillary Exchange Bed & Venules',
    latin: 'Arteriolae, Rete capillare & Venulae',
    role: 'Single-Cell O₂ & Nutrient Diffusion Web',
    description:
      'Inspect in Capillary Bed view: muscular arterioles taper into single-endothelial-cell capillary walls where O₂, glucose, and CO₂ exchange before draining into venules.',
    anchorLocal: new THREE.Vector3(0.0, -0.2, 0.42),
    color: '#c084fc',
  },
];

function createEndothelialTextures(highDetail: boolean, maxAnisotropy: number) {
  const size = highDetail ? 512 : 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#9e262e';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Subtle circumferential smooth muscle & longitudinal endothelial wave texture
    const bands = highDetail ? 64 : 28;
    for (let i = 0; i < bands; i++) {
      const y = (i / bands) * size;
      cCtx.strokeStyle = i % 2 === 0 ? 'rgba(220, 90, 96, 0.22)' : 'rgba(72, 14, 22, 0.25)';
      cCtx.lineWidth = (size / bands) * 0.5;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(size, y);
      cCtx.stroke();

      bCtx.strokeStyle = i % 2 === 0 ? 'rgba(205,205,205,0.4)' : 'rgba(60,60,60,0.4)';
      bCtx.lineWidth = (size / bands) * 0.45;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(size, y);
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

export function buildSculptedVessels(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DVessels {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const systemGroup = new THREE.Group();
  const wallGroup = new THREE.Group();
  const capillaryGroup = new THREE.Group();
  group.add(systemGroup, wallGroup, capillaryGroup);

  const parts: VesselSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createEndothelialTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    bumpMap: bumpTex,
    bumpScale: 0.012,
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.85,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const veinMat = new THREE.MeshPhysicalMaterial({
    color: 0x2563eb,
    bumpMap: bumpTex,
    bumpScale: 0.01,
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.8,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const portalMat = new THREE.MeshPhysicalMaterial({
    color: 0x6366f1,
    roughness: 0.3,
    clearcoat: 0.78,
  });

  const adventitiaMat = new THREE.MeshPhysicalMaterial({
    color: 0xebbcb2,
    roughness: 0.42,
    clearcoat: 0.55,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92,
  });

  const mediaMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.028,
    color: 0xc22836,
    roughness: 0.32,
    clearcoat: 0.75,
    side: THREE.DoubleSide,
  });

  const intimaMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4a8a4,
    bumpMap: bumpTex,
    bumpScale: 0.02,
    roughness: 0.22,
    clearcoat: 0.92,
    side: THREE.DoubleSide,
  });

  const rbcMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    roughness: 0.22,
    clearcoat: 0.88,
  });

  const wbcMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    bumpMap: bumpTex,
    bumpScale: 0.04,
    roughness: 0.48,
  });

  const capBlendMat = new THREE.MeshPhysicalMaterial({
    color: 0xa855f7,
    roughness: 0.26,
    clearcoat: 0.8,
  });

  materials.push(arteryMat, veinMat, portalMat, adventitiaMat, mediaMat, intimaMat, rbcMat, wbcMat, capBlendMat);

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

  const addTube = (
    pts: THREE.Vector3[],
    rad: number,
    mat: THREE.Material,
    target: THREE.Group,
    segs = 20,
  ) => {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs, rad, 10, false);
    geometries.push(g);
    const m = new THREE.Mesh(g, mat);
    target.add(m);
    return m;
  };

  // ================= 1. COMPLETE HUMAN VASCULAR TREE =================
  // A. Ascending Aorta, Aortic Arch, Descending Aorta, SVC & IVC
  const coreGroup = new THREE.Group();
  addTube(
    [
      new THREE.Vector3(0.02, 0.56, 0.05),
      new THREE.Vector3(0.0, 0.72, 0.04),
      new THREE.Vector3(0.04, 0.77, -0.02),
      new THREE.Vector3(0.04, 0.56, -0.06),
      new THREE.Vector3(0.03, 0.2, -0.05),
      new THREE.Vector3(0.02, -0.04, -0.03),
    ],
    0.042,
    arteryMat,
    coreGroup,
    36,
  );
  addTube([new THREE.Vector3(-0.07, 0.86, 0.04), new THREE.Vector3(-0.06, 0.58, 0.04)], 0.036, veinMat, coreGroup, 14);
  addTube([new THREE.Vector3(-0.05, 0.52, -0.02), new THREE.Vector3(-0.05, 0.2, -0.02), new THREE.Vector3(-0.04, -0.05, -0.02)], 0.04, veinMat, coreGroup, 18);
  registerPart(systemGroup, coreGroup, 'aorta-vena-cava', 'Aorta & Superior/Inferior Vena Cava', new THREE.Vector3(0, 0.1, 0.25));

  // B. Pulmonary Arteries & Pulmonary Veins
  const pulmGroup = new THREE.Group();
  addTube([new THREE.Vector3(0.02, 0.62, 0.06), new THREE.Vector3(-0.18, 0.68, 0.02)], 0.025, veinMat, pulmGroup, 12);
  addTube([new THREE.Vector3(0.02, 0.62, 0.06), new THREE.Vector3(0.2, 0.68, 0.02)], 0.025, veinMat, pulmGroup, 12);
  addTube([new THREE.Vector3(-0.2, 0.6, 0.02), new THREE.Vector3(0.02, 0.58, 0.02), new THREE.Vector3(0.2, 0.6, 0.02)], 0.02, arteryMat, pulmGroup, 14);
  registerPart(systemGroup, pulmGroup, 'pulmonary-vessels', 'Pulmonary Arteries & Veins', new THREE.Vector3(0, 0.25, 0.1));

  // C. Carotids, Jugulars, Subclavian, Brachial, Radial & Ulnar Vessels
  const upperGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    // Carotid & Internal Jugular ascending neck into cranium
    addTube([new THREE.Vector3(side * 0.03, 0.76, 0.01), new THREE.Vector3(side * 0.045, 1.06, 0.02)], 0.016, arteryMat, upperGroup, 12);
    addTube([new THREE.Vector3(side * 0.07, 0.84, 0.03), new THREE.Vector3(side * 0.075, 1.06, 0.03)], 0.016, veinMat, upperGroup, 12);
    // Subclavian -> Brachial -> splitting Radial & Ulnar arteries down arms
    addTube(
      [
        new THREE.Vector3(side * 0.04, 0.75, 0.01),
        new THREE.Vector3(side * 0.26, 0.76, 0.01),
        new THREE.Vector3(side * 0.36, 0.5, 0.02),
        new THREE.Vector3(side * 0.4, 0.28, 0.02),
      ],
      0.017,
      arteryMat,
      upperGroup,
      20,
    );
    addTube([new THREE.Vector3(side * 0.4, 0.28, 0.02), new THREE.Vector3(side * 0.45, 0.02, 0.02)], 0.01, arteryMat, upperGroup, 10);
    addTube([new THREE.Vector3(side * 0.4, 0.28, 0.02), new THREE.Vector3(side * 0.41, 0.02, -0.01)], 0.01, arteryMat, upperGroup, 10);
    addTube([new THREE.Vector3(side * 0.07, 0.8, 0.03), new THREE.Vector3(side * 0.28, 0.78, 0.02), new THREE.Vector3(side * 0.42, 0.14, 0.01)], 0.015, veinMat, upperGroup, 16);
  });
  registerPart(systemGroup, upperGroup, 'head-upper-vessels', 'Carotid, Jugular, Subclavian, Brachial, Radial & Ulnar Vessels', new THREE.Vector3(0.35, 0.15, 0));

  // D. Renal Arteries/Veins & Hepatic Portal Vein
  const viscGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    addTube([new THREE.Vector3(0.02, 0.2, -0.04), new THREE.Vector3(side * 0.22, 0.18, -0.02)], 0.016, arteryMat, viscGroup, 10);
    addTube([new THREE.Vector3(-0.04, 0.18, -0.02), new THREE.Vector3(side * 0.22, 0.16, 0.0)], 0.018, veinMat, viscGroup, 10);
  });
  // Hepatic Portal Vein draining into liver
  addTube([new THREE.Vector3(0.04, 0.08, 0.02), new THREE.Vector3(-0.04, 0.24, 0.04), new THREE.Vector3(-0.14, 0.36, 0.03)], 0.022, portalMat, viscGroup, 14);
  registerPart(systemGroup, viscGroup, 'abdominal-renal-portal', 'Renal Vessels & Hepatic Portal Vein', new THREE.Vector3(-0.25, 0, 0.2));

  // E. Iliac, Femoral, Popliteal & Tibial Vessels
  const lowerGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    addTube(
      [
        new THREE.Vector3(0.02, -0.04, -0.03),
        new THREE.Vector3(side * 0.14, -0.14, 0.01),
        new THREE.Vector3(side * 0.17, -0.48, 0.03),
        new THREE.Vector3(side * 0.16, -0.62, -0.02),
        new THREE.Vector3(side * 0.16, -1.04, 0.02),
      ],
      0.02,
      arteryMat,
      lowerGroup,
      26,
    );
    addTube(
      [
        new THREE.Vector3(-0.04, -0.05, -0.02),
        new THREE.Vector3(side * 0.16, -0.16, 0.03),
        new THREE.Vector3(side * 0.19, -0.52, 0.04),
        new THREE.Vector3(side * 0.18, -1.02, 0.01),
      ],
      0.02,
      veinMat,
      lowerGroup,
      22,
    );
  });
  registerPart(systemGroup, lowerGroup, 'lower-limb-vessels', 'Iliac, Femoral, Popliteal & Tibial Vessels', new THREE.Vector3(0, -0.25, 0.2));

  // ================= 2. MICROSCOPIC VESSEL WALLS & LUMEN CUTAWAY (IMAGE 3 INSPIRED) =================
  // Concentric Tunica Adventitia, Tunica Media (smooth muscle + elastic fibers), Tunica Intima (Endothelium)
  const advGeo = new THREE.CylinderGeometry(0.46, 0.46, 1.35, 32, 1, true, 0.35, Math.PI * 1.45);
  advGeo.rotateZ(Math.PI / 2);
  const medGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.38, 32, 1, true, 0.35, Math.PI * 1.45);
  medGeo.rotateZ(Math.PI / 2);
  const intGeo = new THREE.CylinderGeometry(0.33, 0.33, 1.42, 32, 1, true, 0.35, Math.PI * 1.45);
  intGeo.rotateZ(Math.PI / 2);
  geometries.push(advGeo, medGeo, intGeo);

  wallGroup.add(
    new THREE.Mesh(advGeo, adventitiaMat),
    new THREE.Mesh(medGeo, mediaMat),
    new THREE.Mesh(intGeo, intimaMat),
  );

  // Flowing Red Blood Cells (biconcave discs) & White Blood Cells inside open lumen
  const rbcGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.024, 16);
  const wbcGeo = new THREE.SphereGeometry(0.082, 14, 12);
  geometries.push(rbcGeo, wbcGeo);
  const bloodCorpuscles: { mesh: THREE.Mesh; speed: number; baseOffset: number; y: number; z: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const isWbc = i === 3 || i === 11;
    const cm = new THREE.Mesh(isWbc ? wbcGeo : rbcGeo, isWbc ? wbcMat : rbcMat);
    const y = Math.sin(i * 2.3) * 0.16;
    const z = Math.cos(i * 1.7) * 0.16;
    cm.rotation.set(i * 0.6, i * 0.9, i * 0.4);
    wallGroup.add(cm);
    bloodCorpuscles.push({ mesh: cm, speed: 0.36 + (i % 4) * 0.06, baseOffset: i / 16, y, z });
  }

  wallGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) c.userData.structureId = 'vessel-tunics';
  });
  parts.push({
    structureId: 'vessel-tunics',
    mesh: wallGroup,
    label: 'Vessel Tunics (Intima, Media, Adventitia) & Lumen Blood Cells',
    offsetDir: new THREE.Vector3(0, 0, 0.35),
  });

  // ================= 3. ARTERIOLE -> CAPILLARY NETWORK -> VENULE =================
  addTube([new THREE.Vector3(-0.95, 0.0, 0), new THREE.Vector3(-0.48, 0.0, 0)], 0.075, arteryMat, capillaryGroup, 14);
  addTube([new THREE.Vector3(0.48, 0.0, 0), new THREE.Vector3(0.95, 0.0, 0)], 0.085, veinMat, capillaryGroup, 14);
  const capLanes = [-0.42, -0.22, 0.0, 0.22, 0.42];
  capLanes.forEach((cy, idx) => {
    const cz = (idx % 2 === 0 ? 1 : -1) * 0.12;
    addTube(
      [
        new THREE.Vector3(-0.48, 0.0, 0),
        new THREE.Vector3(-0.2, cy * 0.85, cz),
        new THREE.Vector3(0.0, cy, -cz * 0.5),
        new THREE.Vector3(0.22, cy * 0.85, cz),
        new THREE.Vector3(0.48, 0.0, 0),
      ],
      0.022,
      capBlendMat,
      capillaryGroup,
      20,
    );
  });
  // Anastomosing cross-capillary bridges
  addTube([new THREE.Vector3(-0.1, -0.35, 0.06), new THREE.Vector3(0.12, 0.35, -0.06)], 0.016, capBlendMat, capillaryGroup, 12);
  addTube([new THREE.Vector3(-0.14, 0.28, -0.08), new THREE.Vector3(0.14, -0.28, 0.08)], 0.016, capBlendMat, capillaryGroup, 12);

  capillaryGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) c.userData.structureId = 'capillary-bed';
  });
  parts.push({
    structureId: 'capillary-bed',
    mesh: capillaryGroup,
    label: 'Arterioles, Capillary Exchange Bed & Venules',
    offsetDir: new THREE.Vector3(0, 0, 0.35),
  });

  let smoothSysScale = 1.0;
  let smoothWallScale = 0.0;
  let smoothCapScale = 0.0;
  let smoothAdvOp = 0.92;
  let lastElapsed = 0;

  const animate = (elapsed: number, viewMode: VesselsViewMode = 'system', internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    smoothSysScale = THREE.MathUtils.damp(smoothSysScale, viewMode === 'system' ? 1.0 : 0.001, 8, dt);
    smoothWallScale = THREE.MathUtils.damp(smoothWallScale, viewMode === 'vessel-wall' ? 1.0 : 0.001, 8, dt);
    smoothCapScale = THREE.MathUtils.damp(smoothCapScale, viewMode === 'capillary' ? 1.0 : 0.001, 8, dt);

    systemGroup.visible = smoothSysScale > 0.03;
    systemGroup.scale.setScalar(smoothSysScale);

    wallGroup.visible = smoothWallScale > 0.03;
    wallGroup.scale.setScalar(smoothWallScale);

    capillaryGroup.visible = smoothCapScale > 0.03;
    capillaryGroup.scale.setScalar(smoothCapScale);

    // Internal Cutaway fades outer tunica adventitia / system arteries slightly to expose lumen & deeper vessels
    smoothAdvOp = THREE.MathUtils.damp(smoothAdvOp, internalView ? 0.25 : 0.92, 7, dt);
    adventitiaMat.opacity = smoothAdvOp;
    arteryMat.opacity = internalView ? 0.65 : 1.0;

    // Animate RBCs & WBCs streaming smoothly through open arterial lumen
    if (wallGroup.visible) {
      bloodCorpuscles.forEach((b) => {
        const u = (b.baseOffset + elapsed * b.speed) % 1;
        b.mesh.position.set(THREE.MathUtils.lerp(-0.62, 0.62, u), b.y, b.z);
        b.mesh.rotation.x += dt * 1.4;
        b.mesh.rotation.y += dt * 0.9;
      });
    }
  };

  return {
    group,
    systemGroup,
    wallGroup,
    capillaryGroup,
    parts,
    structures: VESSEL_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
