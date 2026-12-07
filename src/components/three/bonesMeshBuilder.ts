import * as THREE from 'three';

export type BonesViewMode = 'skeleton' | 'long-bone' | 'osteon';

export interface BoneStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface BoneSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DBones {
  group: THREE.Group;
  skeletonGroup: THREE.Group;
  longBoneGroup: THREE.Group;
  osteonGroup: THREE.Group;
  parts: BoneSubPart[];
  structures: BoneStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: BonesViewMode, internalView?: boolean) => void;
}

export const BONE_STRUCTURES: BoneStructureInfo[] = [
  {
    id: 'skull-mandible',
    name: 'Skull (Cranium & Mandible)',
    latin: 'Cranium & Mandibula',
    role: 'Neural Shield & Craniofacial Frame',
    description:
      'Eight cranial plates fuse at immovable sutures to protect the brain while the hinged mandible articulates at the temporomandibular joint for chewing and speech.',
    anchorLocal: new THREE.Vector3(0, 1.14, 0.2),
    color: '#f1f5f9',
  },
  {
    id: 'thorax-spine',
    name: 'Vertebrae, Sacrum, Coccyx, Sternum & Ribs',
    latin: 'Columna vertebralis, Sternum & Costae',
    role: 'Axial Core & Cardiopulmonary Cage',
    description:
      'Cervical, thoracic, and lumbar vertebrae plus sacrum and coccyx protect the spinal cord; 12 pairs of curved ribs anchor via costal cartilage to the sternum.',
    anchorLocal: new THREE.Vector3(0, 0.62, 0.2),
    color: '#cbd5e1',
  },
  {
    id: 'upper-limb',
    name: 'Clavicle, Scapula, Humerus, Radius, Ulna & Hand',
    latin: 'Clavicula, Scapula, Humerus, Radius, Ulna, Carpi & Phalanges',
    role: 'Pectoral Girdle & Dexterous Prehension',
    description:
      'Clavicle and scapula suspend the upper limb; radius and ulna pivot around each other for pronation-supination before meeting carpals, metacarpals, and phalanges.',
    anchorLocal: new THREE.Vector3(0.46, 0.44, 0.12),
    color: '#94a3b8',
  },
  {
    id: 'pelvis-femur',
    name: 'Pelvis, Femur, Patella, Tibia, Fibula & Foot',
    latin: 'Pelvis, Femur, Patella, Tibia, Fibula, Tarsi & Metatarsi',
    role: 'Weight-Bearing Locomotor Arches',
    description:
      'Pelvic girdle transfers axial load into the femur—the longest, strongest bone—spanning across patella, tibia, fibula, and shock-absorbing tarsals and metatarsals.',
    anchorLocal: new THREE.Vector3(-0.2, -0.34, 0.16),
    color: '#e2e8f0',
  },
  {
    id: 'internal-bone',
    name: 'Compact Bone, Spongy Trabeculae, Bone Marrow, Periosteum & Endosteum',
    latin: 'Substantia compacta, Spongiosa & Medulla ossium',
    role: 'Long Bone Structural & Hematopoietic Cross-Section',
    description:
      'Dense cortical bone sheathed by vascular periosteum wraps endosteum-lined medullary marrow and honeycomb trabecular bone inside the epiphyses.',
    anchorLocal: new THREE.Vector3(0.0, 0.18, 0.28),
    color: '#f87171',
  },
  {
    id: 'osteon-micro',
    name: 'Osteons, Haversian & Volkmann Canals, Osteocytes, Osteoblasts & Osteoclasts',
    latin: 'Osteonum, Canales Haversi & Volkmanni',
    role: 'Microscopic Remodeling Architecture',
    description:
      'Concentric bone lamellae encircle vascular Haversian canals bridged transversely by Volkmann’s canals; osteocytes sense load while osteoblasts build and osteoclasts resorb matrix.',
    anchorLocal: new THREE.Vector3(0.18, -0.08, 0.36),
    color: '#38bdf8',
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

function createIvoryBoneTextures(highDetail: boolean, maxAnisotropy: number) {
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
    const grad = cCtx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0.0, '#ebe0c9');
    grad.addColorStop(0.5, '#dfd0b3');
    grad.addColorStop(1.0, '#d2bf9f');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#888888';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(8319);
    // Cortical nutrient foramina pores & subtle weathered trabecular mottling
    for (let i = 0; i < (highDetail ? 620 : 200); i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3.5;
      cCtx.fillStyle = rand() > 0.3 ? 'rgba(138, 118, 86, 0.24)' : 'rgba(246, 239, 222, 0.26)';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = 'rgba(34, 34, 34, 0.48)';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine longitudinal periosteal hairline striations
    for (let k = 0; k < (highDetail ? 70 : 24); k++) {
      const x = rand() * size;
      cCtx.strokeStyle = 'rgba(154, 134, 98, 0.16)';
      cCtx.lineWidth = 0.8;
      cCtx.beginPath();
      cCtx.moveTo(x, 0);
      cCtx.lineTo(x + (rand() - 0.5) * 16, size);
      cCtx.stroke();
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

export function buildSculptedBones(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DBones {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const skeletonGroup = new THREE.Group();
  const longBoneGroup = new THREE.Group();
  const osteonGroup = new THREE.Group();
  group.add(skeletonGroup, longBoneGroup, osteonGroup);

  const parts: BoneSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createIvoryBoneTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const ivoryMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.022,
    roughness: 0.56,
    metalness: 0.02,
    clearcoat: 0.18,
    clearcoatRoughness: 0.45,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const cartilageMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.25,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.72,
  });

  const spongyMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9a78b,
    bumpMap: bumpTex,
    bumpScale: 0.045,
    roughness: 0.65,
  });

  const marrowMat = new THREE.MeshPhysicalMaterial({
    color: 0xa3262e,
    roughness: 0.38,
    clearcoat: 0.6,
  });

  const periosteumMat = new THREE.MeshPhysicalMaterial({
    color: 0xedd8b8,
    roughness: 0.45,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });

  const vesselRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.28,
    clearcoat: 0.75,
  });

  const vesselBlueMat = new THREE.MeshPhysicalMaterial({
    color: 0x2563eb,
    roughness: 0.28,
    clearcoat: 0.75,
  });

  const cellOcyteMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 });
  const cellOblastMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 });
  const cellOclastMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 });

  materials.push(
    ivoryMat,
    cartilageMat,
    spongyMat,
    marrowMat,
    periosteumMat,
    vesselRedMat,
    vesselBlueMat,
    cellOcyteMat,
    cellOblastMat,
    cellOclastMat,
  );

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

  // ================= 1. FULL HUMAN SKELETON =================
  // A. Skull (Cranium + Orbits + Zygomatic + Mandible)
  const skullGroup = new THREE.Group();
  const cranGeo = new THREE.SphereGeometry(0.145, 22, 18);
  cranGeo.scale(0.88, 1.05, 1.02);
  const faceGeo = new THREE.BoxGeometry(0.16, 0.14, 0.12);
  const mandGeo = new THREE.TorusGeometry(0.082, 0.025, 8, 16, Math.PI);
  mandGeo.rotateX(Math.PI / 2);
  geometries.push(cranGeo, faceGeo, mandGeo);

  const cranium = new THREE.Mesh(cranGeo, ivoryMat);
  cranium.position.set(0, 1.15, 0);
  const maxilla = new THREE.Mesh(faceGeo, ivoryMat);
  maxilla.position.set(0, 1.07, 0.055);
  const mandible = new THREE.Mesh(mandGeo, ivoryMat);
  mandible.position.set(0, 1.0, 0.04);
  skullGroup.add(cranium, maxilla, mandible);
  registerPart(skeletonGroup, skullGroup, 'skull-mandible', 'Skull (Cranium & Mandible)', new THREE.Vector3(0, 0.35, 0));

  // B. Vertebral Column (Cervical, Thoracic, Lumbar, Sacrum, Coccyx), Sternum & 12 Rib Pairs
  const axialGroup = new THREE.Group();
  // 22 articulated vertebrae + intervertebral cartilage discs
  for (let i = 0; i < 18; i++) {
    const vy = 0.92 - i * 0.052;
    const vz = -0.06 + Math.sin((i / 18) * Math.PI * 1.8) * 0.025;
    const vRad = 0.036 + i * 0.0014;
    const vGeo = new THREE.CylinderGeometry(vRad, vRad * 1.04, 0.036, 10);
    const dGeo = new THREE.CylinderGeometry(vRad * 0.96, vRad * 0.96, 0.012, 10);
    geometries.push(vGeo, dGeo);
    const vMesh = new THREE.Mesh(vGeo, ivoryMat);
    vMesh.position.set(0, vy, vz);
    const dMesh = new THREE.Mesh(dGeo, cartilageMat);
    dMesh.position.set(0, vy - 0.024, vz);
    axialGroup.add(vMesh, dMesh);
  }
  // Sacrum & Coccyx wedge
  const sacGeo = new THREE.ConeGeometry(0.085, 0.16, 10);
  sacGeo.scale(1.15, 1, 0.45);
  sacGeo.rotateX(Math.PI);
  geometries.push(sacGeo);
  const sacrum = new THREE.Mesh(sacGeo, ivoryMat);
  sacrum.position.set(0, -0.05, -0.06);
  axialGroup.add(sacrum);

  // Sternum (Manubrium + Body + Xiphoid)
  const sternGeo = new THREE.BoxGeometry(0.055, 0.3, 0.026);
  geometries.push(sternGeo);
  const sternum = new THREE.Mesh(sternGeo, ivoryMat);
  sternum.position.set(0, 0.63, 0.145);
  axialGroup.add(sternum);

  // 10 pairs of true/false Rib hoops + costal cartilage bridges
  for (let r = 0; r < 10; r++) {
    const ry = 0.78 - r * 0.044;
    const rw = 0.14 + Math.sin((r / 9) * Math.PI * 0.85) * 0.1;
    const rd = 0.1 + Math.sin((r / 9) * Math.PI * 0.85) * 0.055;
    [-1, 1].forEach((side) => {
      const ribPts = [
        new THREE.Vector3(side * 0.03, ry, -0.06),
        new THREE.Vector3(side * rw, ry - 0.02, 0.02),
        new THREE.Vector3(side * (r < 7 ? 0.05 : rw * 0.65), ry - 0.045, rd),
      ];
      const rGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 12, 0.012, 6, false);
      geometries.push(rGeo);
      axialGroup.add(new THREE.Mesh(rGeo, r >= 7 ? cartilageMat : ivoryMat));
    });
  }
  registerPart(skeletonGroup, axialGroup, 'thorax-spine', 'Vertebrae, Sacrum, Sternum & Ribs', new THREE.Vector3(0, 0.1, -0.25));

  // C. Pectoral Girdle (Clavicles, Scapulae) & Upper Limbs (Humerus, Radius, Ulna, Hand)
  const upperGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    // S-curved Clavicle
    const clavPts = [
      new THREE.Vector3(side * 0.03, 0.79, 0.13),
      new THREE.Vector3(side * 0.16, 0.82, 0.1),
      new THREE.Vector3(side * 0.3, 0.8, 0.02),
    ];
    const clavGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(clavPts), 12, 0.016, 8, false);
    // Triangular Scapula plate
    const scapGeo = new THREE.ConeGeometry(0.11, 0.2, 4);
    scapGeo.scale(1.0, 1.1, 0.22);
    scapGeo.rotateX(Math.PI);
    const scap = new THREE.Mesh(scapGeo, ivoryMat);
    scap.position.set(side * 0.2, 0.67, -0.09);

    // Humerus with proximal head & distal condyles
    const humGeo = new THREE.CylinderGeometry(0.024, 0.022, 0.36, 10);
    const hum = new THREE.Mesh(humGeo, ivoryMat);
    hum.position.set(side * 0.35, 0.58, 0.0);
    hum.rotation.z = side * -0.14;

    // Parallel Radius & Ulna in forearm
    const radGeo = new THREE.CylinderGeometry(0.014, 0.018, 0.32, 8);
    const ulnaGeo = new THREE.CylinderGeometry(0.018, 0.013, 0.32, 8);
    const rad = new THREE.Mesh(radGeo, ivoryMat);
    rad.position.set(side * 0.42, 0.24, 0.018);
    rad.rotation.z = side * -0.16;
    const ulna = new THREE.Mesh(ulnaGeo, ivoryMat);
    ulna.position.set(side * 0.39, 0.24, -0.016);
    ulna.rotation.z = side * -0.16;

    // Carpals, Metacarpals & Phalanges hand fan
    const handGeo = new THREE.BoxGeometry(0.07, 0.14, 0.024);
    const hand = new THREE.Mesh(handGeo, ivoryMat);
    hand.position.set(side * 0.45, 0.01, 0.01);
    hand.rotation.z = side * -0.15;

    geometries.push(clavGeo, scapGeo, humGeo, radGeo, ulnaGeo, handGeo);
    upperGroup.add(new THREE.Mesh(clavGeo, ivoryMat), scap, hum, rad, ulna, hand);
  });
  registerPart(skeletonGroup, upperGroup, 'upper-limb', 'Clavicle, Scapula, Humerus, Radius, Ulna & Hand', new THREE.Vector3(0.35, 0.05, 0));

  // D. Pelvic Girdle & Lower Limbs (Femur, Patella, Tibia, Fibula, Tarsals/Metatarsals)
  const lowerGroup = new THREE.Group();
  // Iliac wings & pubis ring
  [-1, 1].forEach((side) => {
    const iliumGeo = new THREE.SphereGeometry(0.15, 14, 12);
    iliumGeo.scale(0.85, 0.95, 0.42);
    const ilium = new THREE.Mesh(iliumGeo, ivoryMat);
    ilium.position.set(side * 0.15, -0.02, 0.01);
    ilium.rotation.z = side * -0.35;

    // Femur shaft + femoral neck/head
    const femGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.48, 12);
    const fem = new THREE.Mesh(femGeo, ivoryMat);
    fem.position.set(side * 0.17, -0.32, 0.02);
    fem.rotation.z = side * 0.07;

    // Patella kneecap + hyaline joint disc
    const patGeo = new THREE.SphereGeometry(0.032, 10, 10);
    patGeo.scale(1, 1.1, 0.55);
    const pat = new THREE.Mesh(patGeo, ivoryMat);
    pat.position.set(side * 0.15, -0.58, 0.06);

    // Tibia & slender lateral Fibula
    const tibGeo = new THREE.CylinderGeometry(0.032, 0.024, 0.44, 12);
    const fibGeo = new THREE.CylinderGeometry(0.012, 0.011, 0.42, 8);
    const tib = new THREE.Mesh(tibGeo, ivoryMat);
    tib.position.set(side * 0.15, -0.82, 0.01);
    const fib = new THREE.Mesh(fibGeo, ivoryMat);
    fib.position.set(side * 0.195, -0.83, -0.01);

    // Tarsals, Metatarsals & Foot Phalanges wedge
    const footGeo = new THREE.BoxGeometry(0.08, 0.045, 0.19);
    const foot = new THREE.Mesh(footGeo, ivoryMat);
    foot.position.set(side * 0.155, -1.07, 0.055);

    geometries.push(iliumGeo, femGeo, patGeo, tibGeo, fibGeo, footGeo);
    lowerGroup.add(ilium, fem, pat, tib, fib, foot);
  });
  registerPart(skeletonGroup, lowerGroup, 'pelvis-femur', 'Pelvis, Femur, Patella, Tibia, Fibula & Foot', new THREE.Vector3(0, -0.25, 0.2));

  // ================= 2. LONG BONE CROSS-SECTION (FEMUR CUTAWAY) =================
  // Photorealistic diagonal femur (matching Image 2 proportions) with cutaway internal marrow & spongy epiphyses
  const shaftOuterGeo = new THREE.CylinderGeometry(0.16, 0.17, 1.25, highDetail ? 32 : 14, 1, false, 0.35, Math.PI * 1.45);
  shaftOuterGeo.rotateZ(Math.PI / 2);
  const condyleLGeo = new THREE.SphereGeometry(0.24, 20, 16);
  condyleLGeo.scale(1.15, 0.9, 1.0);
  const condyleRGeo = new THREE.SphereGeometry(0.26, 20, 16);
  condyleRGeo.scale(1.1, 0.95, 1.05);
  const marrowGeo = new THREE.CylinderGeometry(0.095, 0.1, 1.16, 20);
  marrowGeo.rotateZ(Math.PI / 2);
  const perioGeo = new THREE.CylinderGeometry(0.175, 0.185, 0.65, 24, 1, true, -0.4, Math.PI * 1.2);
  perioGeo.rotateZ(Math.PI / 2);
  geometries.push(shaftOuterGeo, condyleLGeo, condyleRGeo, marrowGeo, perioGeo);

  const shaftOuter = new THREE.Mesh(shaftOuterGeo, ivoryMat);
  const epiLeft = new THREE.Mesh(condyleLGeo, spongyMat);
  epiLeft.position.set(-0.7, 0.06, 0);
  const epiRight = new THREE.Mesh(condyleRGeo, spongyMat);
  epiRight.position.set(0.7, -0.02, 0);
  const marrowCore = new THREE.Mesh(marrowGeo, marrowMat);
  const perioWrap = new THREE.Mesh(perioGeo, periosteumMat);
  longBoneGroup.add(shaftOuter, epiLeft, epiRight, marrowCore, perioWrap);
  longBoneGroup.rotation.z = 0.28;

  longBoneGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) c.userData.structureId = 'internal-bone';
  });
  parts.push({
    structureId: 'internal-bone',
    mesh: longBoneGroup,
    label: 'Long Bone Cross-Section (Compact, Spongy, Marrow & Periosteum)',
    offsetDir: new THREE.Vector3(0, 0, 0.35),
  });

  // ================= 3. MICROSCOPIC OSTEON, HAVERSIAN & VOLKMANN CANALS =================
  // Multi-tiered Concentric Cortical Osteon Pillars + Central Vessels + Trabeculae + Bone Cells
  const lamellaRadii = [0.28, 0.21, 0.14, 0.08];
  lamellaRadii.forEach((rad, idx) => {
    const h = 0.55 + idx * 0.22;
    const oGeo = new THREE.CylinderGeometry(rad, rad, h, 24, 1, false, 0, Math.PI * 1.6);
    geometries.push(oGeo);
    const oMesh = new THREE.Mesh(oGeo, idx === 0 ? periosteumMat : ivoryMat);
    oMesh.position.y = (idx - 1.5) * 0.1;
    osteonGroup.add(oMesh);
  });

  // Central Haversian Artery & Vein + Horizontal Volkmann's Canal Bridge
  const havArtGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.38, 10);
  const havVeinGeo = new THREE.CylinderGeometry(0.024, 0.024, 1.38, 10);
  const volkArtGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.65, 10);
  volkArtGeo.rotateZ(Math.PI / 2);
  geometries.push(havArtGeo, havVeinGeo, volkArtGeo);

  const havArt = new THREE.Mesh(havArtGeo, vesselRedMat);
  havArt.position.x = -0.024;
  const havVein = new THREE.Mesh(havVeinGeo, vesselBlueMat);
  havVein.position.x = 0.024;
  const volkArt = new THREE.Mesh(volkArtGeo, vesselRedMat);
  volkArt.position.set(0.28, -0.18, 0);
  osteonGroup.add(havArt, havVein, volkArt);

  // Secondary adjacent Osteon + Trabecular Spongy Struts
  const secOsteonGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.9, 20);
  geometries.push(secOsteonGeo);
  const secOsteon = new THREE.Mesh(secOsteonGeo, ivoryMat);
  secOsteon.position.set(0.56, -0.12, 0);
  osteonGroup.add(secOsteon);

  // Osteocytes (blue), Osteoblasts (green), Osteoclast (crimson multinucleated dome)
  const cellGeo = new THREE.SphereGeometry(0.032, 10, 10);
  geometries.push(cellGeo);
  [
    [-0.22, 0.14, 0.14, cellOcyteMat],
    [0.2, -0.06, 0.18, cellOcyteMat],
    [-0.14, 0.44, 0.14, cellOblastMat],
    [0.16, 0.44, 0.14, cellOblastMat],
    [0.24, 0.36, -0.12, cellOclastMat],
  ].forEach(([cx, cy, cz, cMat]) => {
    const cm = new THREE.Mesh(cellGeo, cMat as THREE.Material);
    cm.position.set(cx as number, cy as number, cz as number);
    osteonGroup.add(cm);
  });

  osteonGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) c.userData.structureId = 'osteon-micro';
  });
  parts.push({
    structureId: 'osteon-micro',
    mesh: osteonGroup,
    label: 'Osteon, Haversian/Volkmann Canals & Bone Cells',
    offsetDir: new THREE.Vector3(0, 0, 0.35),
  });

  let smoothSkelScale = 1.0;
  let smoothLongScale = 0.0;
  let smoothOsteonScale = 0.0;
  let smoothIvoryOp = 1.0;
  let lastElapsed = 0;

  const animate = (elapsed: number, viewMode: BonesViewMode = 'skeleton', internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    smoothSkelScale = THREE.MathUtils.damp(smoothSkelScale, viewMode === 'skeleton' ? 1.0 : 0.001, 8, dt);
    smoothLongScale = THREE.MathUtils.damp(smoothLongScale, viewMode === 'long-bone' ? 1.0 : 0.001, 8, dt);
    smoothOsteonScale = THREE.MathUtils.damp(smoothOsteonScale, viewMode === 'osteon' ? 1.0 : 0.001, 8, dt);

    skeletonGroup.visible = smoothSkelScale > 0.03;
    skeletonGroup.scale.setScalar(smoothSkelScale);

    longBoneGroup.visible = smoothLongScale > 0.03;
    longBoneGroup.scale.setScalar(smoothLongScale);

    osteonGroup.visible = smoothOsteonScale > 0.03;
    osteonGroup.scale.setScalar(smoothOsteonScale);

    // Internal View fades cortical ivory bone so trabecular marrow, osteons & vessels appear clearly
    const targetOp = internalView ? 0.32 : 1.0;
    smoothIvoryOp = THREE.MathUtils.damp(smoothIvoryOp, targetOp, 7, dt);
    ivoryMat.opacity = smoothIvoryOp;
    ivoryMat.depthWrite = smoothIvoryOp > 0.92;
  };

  return {
    group,
    skeletonGroup,
    longBoneGroup,
    osteonGroup,
    parts,
    structures: BONE_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
