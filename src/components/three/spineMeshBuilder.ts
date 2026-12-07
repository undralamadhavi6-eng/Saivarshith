import * as THREE from 'three';

export type SpineViewMode = 'full' | 'cross-section';

export interface SpineStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface SpineSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DSpine {
  group: THREE.Group;
  fullGroup: THREE.Group;
  crossGroup: THREE.Group;
  parts: SpineSubPart[];
  structures: SpineStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: SpineViewMode, internalView?: boolean) => void;
}

export const SPINE_STRUCTURES: SpineStructureInfo[] = [
  {
    id: 'cervical-thoracic',
    name: 'Cervical & Thoracic Cord (Cervical Enlargement)',
    latin: 'Intumescentia cervicalis & Pars thoracica',
    role: 'Upper-Limb Plexus & Autonomic Sympathetic Trunk',
    description:
      'Cervical enlargement (C4–T1) houses expanded motor pools for the arms and hands; slender thoracic cord carries lateral horn sympathetic outflow.',
    anchorLocal: new THREE.Vector3(0.0, 0.72, 0.14),
    color: '#fef08a',
  },
  {
    id: 'lumbar-conus',
    name: 'Lumbar Enlargement, Conus Medullaris, Sacral & Coccygeal Cord',
    latin: 'Intumescentia lumbalis & Conus medullaris',
    role: 'Lower-Limb Motor Center & Terminal Taper',
    description:
      'Lumbar enlargement (L1–S2) supplies the legs before tapering cleanly at the conus medullaris (~L1–L2 vertebra) into sacral and coccygeal segments.',
    anchorLocal: new THREE.Vector3(0.0, -0.02, 0.16),
    color: '#fde047',
  },
  {
    id: 'cauda-filum',
    name: 'Cauda Equina & Filum Terminale',
    latin: 'Cauda equina & Filum terminale',
    role: 'Lumbosacral Nerve Root Bundle & Pia Anchor',
    description:
      'Long lumbar and sacral nerve roots cascade downward like a horse’s tail around the central fibrous filum terminale anchoring the cord to the coccyx.',
    anchorLocal: new THREE.Vector3(0.02, -0.66, 0.14),
    color: '#facc15',
  },
  {
    id: 'spinal-nerves-roots',
    name: 'Spinal Nerves, Dorsal/Ventral Roots & Dorsal Root Ganglia',
    latin: 'Nervi spinales, Radices & Ganglia spinalia',
    role: 'Mixed Sensory Inflow & Motor Outflow',
    description:
      'Sensory axons enter posteriorly via dorsal roots and swollen dorsal root ganglia while motor axons exit anteriorly via ventral roots to form 31 mixed spinal nerve pairs.',
    anchorLocal: new THREE.Vector3(-0.36, 0.14, 0.12),
    color: '#fbbf24',
  },
  {
    id: 'meninges-vertebrae',
    name: 'Meninges (Dura, Arachnoid, Pia Mater) & Vertebral Canal',
    latin: 'Meninges spinales & Columna vertebralis',
    role: 'CSF Cushioning & Bony Protection',
    description:
      'Tough outer dura mater, delicate arachnoid web holding cerebrospinal fluid, and vascular pia mater cushion the cord inside the protective vertebral column.',
    anchorLocal: new THREE.Vector3(0.28, 0.36, -0.08),
    color: '#cbd5e1',
  },
  {
    id: 'gray-white-cross',
    name: 'Cross-Section: Gray/White Matter, Horns, Central Canal, Tracts & Neurons',
    latin: 'Substantia grisea/alba, Canalis centralis & Tractus nervosi',
    role: 'Segmental Reflex Core & Long Tract Pathways',
    description:
      'Inspect in Cross-Section view: butterfly gray matter (anterior/posterior/lateral horns) and central canal bordered by anterior median fissure, posterior median sulcus, and ascending/descending white tracts.',
    anchorLocal: new THREE.Vector3(0.0, -0.06, 0.32),
    color: '#a855f7',
  },
];

function createCordAndBoneTextures(highDetail: boolean, maxAnisotropy: number) {
  const size = highDetail ? 512 : 256;
  const cordCanvas = document.createElement('canvas');
  cordCanvas.width = size;
  cordCanvas.height = size;
  const cCtx = cordCanvas.getContext('2d');

  const boneCanvas = document.createElement('canvas');
  boneCanvas.width = size;
  boneCanvas.height = size;
  const bCtx = boneCanvas.getContext('2d');

  if (cCtx) {
    const grad = cCtx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0.0, '#eadec4');
    grad.addColorStop(0.5, '#f5ecd9');
    grad.addColorStop(1.0, '#e3d3b4');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    // Subtle longitudinal myelinated fiber sheen & fine pial vascular threads
    for (let i = 0; i < (highDetail ? 90 : 35); i++) {
      const x = (i / (highDetail ? 90 : 35)) * size;
      cCtx.strokeStyle = 'rgba(218, 200, 170, 0.25)';
      cCtx.lineWidth = 1;
      cCtx.beginPath();
      cCtx.moveTo(x, 0);
      cCtx.lineTo(x, size);
      cCtx.stroke();
    }
    // Central Anterior Spinal Artery & Radicular vessels
    cCtx.strokeStyle = 'rgba(205, 38, 48, 0.55)';
    cCtx.lineWidth = 2.4;
    cCtx.beginPath();
    cCtx.moveTo(size * 0.5, 0);
    cCtx.lineTo(size * 0.52, size * 0.4);
    cCtx.lineTo(size * 0.49, size);
    cCtx.stroke();
  }

  if (bCtx) {
    bCtx.fillStyle = '#ddd0b8';
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 240; i++) {
      const x = ((i * 73) % 997) / 997 * size;
      const y = ((i * 193) % 997) / 997 * size;
      bCtx.fillStyle = 'rgba(130, 114, 88, 0.24)';
      bCtx.beginPath();
      bCtx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const cordTex = new THREE.CanvasTexture(cordCanvas);
  cordTex.colorSpace = THREE.SRGBColorSpace;
  cordTex.wrapS = THREE.RepeatWrapping;
  cordTex.wrapT = THREE.RepeatWrapping;
  cordTex.anisotropy = maxAnisotropy;

  const boneTex = new THREE.CanvasTexture(boneCanvas);
  boneTex.colorSpace = THREE.SRGBColorSpace;
  boneTex.wrapS = THREE.RepeatWrapping;
  boneTex.wrapT = THREE.RepeatWrapping;
  boneTex.anisotropy = maxAnisotropy;

  return { cordTex, boneTex };
}

export function buildSculptedSpine(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DSpine {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const fullGroup = new THREE.Group();
  const crossGroup = new THREE.Group();
  group.add(fullGroup, crossGroup);

  const parts: SpineSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { cordTex, boneTex } = createCordAndBoneTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [cordTex, boneTex];

  const cordMat = new THREE.MeshPhysicalMaterial({
    map: cordTex,
    roughness: 0.34,
    clearcoat: 0.65,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xfef9c3),
  });

  const nerveMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4df9c,
    roughness: 0.36,
    clearcoat: 0.5,
    emissive: new THREE.Color(0x523b08),
    emissiveIntensity: 0.14,
  });

  const duraMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.28,
    clearcoat: 0.72,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const arachnoidMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.22,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const vertBoneMat = new THREE.MeshPhysicalMaterial({
    map: boneTex,
    roughness: 0.58,
    clearcoat: 0.16,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });

  const discMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbe0f0,
    roughness: 0.3,
    clearcoat: 0.75,
    transparent: true,
    opacity: 0.85,
  });

  const grayMatterMat = new THREE.MeshPhysicalMaterial({
    color: 0xb8867e,
    roughness: 0.42,
    clearcoat: 0.45,
  });

  const whiteMatterMat = new THREE.MeshPhysicalMaterial({
    color: 0xf6eedf,
    roughness: 0.32,
    clearcoat: 0.65,
  });

  const ascTractMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.28,
    emissive: new THREE.Color(0x0369a1),
    emissiveIntensity: 0.35,
  });

  const descTractMat = new THREE.MeshPhysicalMaterial({
    color: 0xf43f5e,
    roughness: 0.28,
    emissive: new THREE.Color(0x9f1239),
    emissiveIntensity: 0.35,
  });

  const piaVesselRedMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.25 });
  const piaVesselBlueMat = new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.25 });

  materials.push(
    cordMat,
    nerveMat,
    duraMat,
    arachnoidMat,
    vertBoneMat,
    discMat,
    grayMatterMat,
    whiteMatterMat,
    ascTractMat,
    descTractMat,
    piaVesselRedMat,
    piaVesselBlueMat,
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

  // ================= 1. SPINAL CORD WITH CERVICAL/LUMBAR ENLARGEMENTS & CONUS MEDULLARIS =================
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.05, -0.02), // Upper Cervical
    new THREE.Vector3(0, 0.72, 0.02), // Cervical Enlargement
    new THREE.Vector3(0, 0.32, -0.03), // Thoracic
    new THREE.Vector3(0, -0.02, 0.02), // Lumbar Enlargement
    new THREE.Vector3(0, -0.26, 0.0), // Conus Medullaris apex
  ]);
  const cTSegs = highDetail ? 72 : 30;
  const cRSegs = highDetail ? 20 : 10;
  const cordGeo = new THREE.TubeGeometry(cordCurve, cTSegs, 0.072, cRSegs, false);
  const cPos = cordGeo.attributes.position;
  const cUv = cordGeo.attributes.uv;
  const cc = new THREE.Vector3();
  const cr = new THREE.Vector3();
  for (let i = 0; i < cPos.count; i++) {
    const u = THREE.MathUtils.clamp(cUv.getX(i), 0, 1);
    cordCurve.getPointAt(u, cc);
    cr.set(cPos.getX(i), cPos.getY(i), cPos.getZ(i)).sub(cc);
    // Swell smoothly at Cervical Enlargement (u~0.25) & Lumbar Enlargement (u~0.8), taper at Conus (u>0.88)
    const cerv = 1 + 0.34 * Math.exp(-Math.pow((u - 0.24) / 0.11, 2));
    const lumb = 1 + 0.3 * Math.exp(-Math.pow((u - 0.78) / 0.1, 2));
    const conus = u > 0.86 ? Math.max(0.12, 1 - ((u - 0.86) / 0.14) * 0.88) : 1;
    cr.x *= cerv * lumb * conus * 1.15;
    cr.z *= cerv * lumb * conus * 0.88;
    cPos.setXYZ(i, cc.x + cr.x, cc.y + cr.y, cc.z + cr.z);
  }
  cordGeo.computeVertexNormals();
  geometries.push(cordGeo);

  const cordMesh = new THREE.Mesh(cordGeo, cordMat);
  registerPart(fullGroup, cordMesh, 'cervical-thoracic', 'Spinal Cord (Cervical, Thoracic & Enlargements)', new THREE.Vector3(0, 0.1, 0.25));

  // Invisible hit zone over Lumbar Enlargement & Conus Medullaris
  const lumbZoneGeo = new THREE.SphereGeometry(0.16, 10, 10);
  geometries.push(lumbZoneGeo);
  const lumbZoneMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  materials.push(lumbZoneMat);
  const lumbZone = new THREE.Mesh(lumbZoneGeo, lumbZoneMat);
  lumbZone.position.set(0, -0.08, 0.02);
  registerPart(fullGroup, lumbZone, 'lumbar-conus', 'Lumbar Enlargement & Conus Medullaris', new THREE.Vector3(0, -0.1, 0.25));

  // Anterior Spinal Artery & Vein clinging down pial surface
  const pialArtCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.005, 1.04, 0.068),
    new THREE.Vector3(0.01, 0.72, 0.105),
    new THREE.Vector3(0.0, 0.32, 0.048),
    new THREE.Vector3(-0.006, -0.02, 0.098),
    new THREE.Vector3(0.0, -0.25, 0.03),
  ]);
  const pialArtGeo = new THREE.TubeGeometry(pialArtCurve, 32, 0.007, 6, false);
  geometries.push(pialArtGeo);
  fullGroup.add(new THREE.Mesh(pialArtGeo, piaVesselRedMat));

  // ================= 2. CAUDA EQUINA & FILUM TERMINALE =================
  const caudaGroup = new THREE.Group();
  const filumGeo = new THREE.CylinderGeometry(0.01, 0.005, 0.85, 8);
  geometries.push(filumGeo);
  const filum = new THREE.Mesh(filumGeo, nerveMat);
  filum.position.set(0, -0.66, 0.0);
  caudaGroup.add(filum);

  const strandCount = highDetail ? 14 : 8;
  for (let s = 0; s < strandCount; s++) {
    const ang = ((s / strandCount) - 0.5) * Math.PI * 1.4;
    const rad = 0.035 + (s % 3) * 0.022;
    const exitY = -0.35 - (s % 5) * 0.13;
    const sCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.sin(ang) * 0.025, -0.18 - (s % 3) * 0.04, Math.cos(ang) * 0.02),
      new THREE.Vector3(Math.sin(ang) * rad, exitY + 0.12, Math.cos(ang) * rad * 0.6),
      new THREE.Vector3(Math.sin(ang) * (rad + 0.18), exitY, Math.cos(ang) * 0.02),
    ]);
    const sGeo = new THREE.TubeGeometry(sCurve, 14, 0.007, 6, false);
    geometries.push(sGeo);
    caudaGroup.add(new THREE.Mesh(sGeo, nerveMat));
  }
  registerPart(fullGroup, caudaGroup, 'cauda-filum', 'Cauda Equina & Filum Terminale', new THREE.Vector3(0, -0.35, 0.25));

  // ================= 3. SPINAL NERVES, DORSAL/VENTRAL ROOTS & DORSAL ROOT GANGLIA =================
  const rootsGroup = new THREE.Group();
  const levels = 11;
  for (let l = 0; l < levels; l++) {
    const ly = 0.94 - l * 0.11;
    [-1, 1].forEach((side) => {
      // Ventral (anterior) root + Dorsal (posterior) root with swollen Dorsal Root Ganglion
      const vCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.045, ly + 0.02, 0.04),
        new THREE.Vector3(side * 0.16, ly - 0.02, 0.03),
        new THREE.Vector3(side * 0.34, ly - 0.08, 0.0),
      ]);
      const dCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.045, ly + 0.02, -0.04),
        new THREE.Vector3(side * 0.16, ly - 0.02, -0.02),
        new THREE.Vector3(side * 0.34, ly - 0.08, 0.0),
      ]);
      const vGeo = new THREE.TubeGeometry(vCurve, 10, 0.009, 6, false);
      const dGeo = new THREE.TubeGeometry(dCurve, 10, 0.009, 6, false);
      const drgGeo = new THREE.SphereGeometry(0.022, 8, 8);
      drgGeo.scale(1.6, 0.78, 0.78);
      geometries.push(vGeo, dGeo, drgGeo);

      rootsGroup.add(new THREE.Mesh(vGeo, nerveMat), new THREE.Mesh(dGeo, nerveMat));
      const drg = new THREE.Mesh(drgGeo, nerveMat);
      drg.position.set(side * 0.18, ly - 0.02, -0.02);
      drg.rotation.z = side * -0.25;
      rootsGroup.add(drg);
    });
  }
  registerPart(fullGroup, rootsGroup, 'spinal-nerves-roots', 'Spinal Nerves, Roots & Dorsal Root Ganglia', new THREE.Vector3(0, 0, 0.42));

  // ================= 4. MENINGES & VERTEBRAL COLUMN CUTAWAY (IMAGE 4 INSPIRED) =================
  const meningesVertGroup = new THREE.Group();
  // Dura Mater & Arachnoid Mater open posterior cutaway sheaths wrapping cord
  const duraGeo = new THREE.TubeGeometry(cordCurve, 34, 0.115, 16, false);
  const arachGeo = new THREE.TubeGeometry(cordCurve, 34, 0.095, 16, false);
  geometries.push(duraGeo, arachGeo);
  meningesVertGroup.add(new THREE.Mesh(duraGeo, duraMat), new THREE.Mesh(arachGeo, arachnoidMat));

  // Anterior Vertebral Bodies, Fibrous Discs & Lateral Transverse Processes flanking canal (like Image 4)
  for (let v = 0; v < 12; v++) {
    const vy = 0.94 - v * 0.16;
    const rad = 0.11 + v * 0.006;
    const vbGeo = new THREE.CylinderGeometry(rad, rad * 1.04, 0.115, 14);
    const idGeo = new THREE.CylinderGeometry(rad * 0.98, rad * 0.98, 0.036, 14);
    geometries.push(vbGeo, idGeo);

    // Offset vertebral bodies gently anteriorly (-Z or +Z cutaway view: posterior cutaway leaves bodies at -Z behind visible cord!)
    const vb = new THREE.Mesh(vbGeo, vertBoneMat);
    vb.position.set(0, vy, -0.17);
    const id = new THREE.Mesh(idGeo, discMat);
    id.position.set(0, vy - 0.078, -0.17);
    meningesVertGroup.add(vb, id);

    // Bilateral transverse processes framing nerve exit foramina
    [-1, 1].forEach((side) => {
      const tpGeo = new THREE.CapsuleGeometry(0.024, 0.12, 4, 8);
      tpGeo.rotateZ(Math.PI / 2);
      geometries.push(tpGeo);
      const tp = new THREE.Mesh(tpGeo, vertBoneMat);
      tp.position.set(side * (rad + 0.06), vy + 0.01, -0.12);
      meningesVertGroup.add(tp);
    });
  }
  registerPart(fullGroup, meningesVertGroup, 'meninges-vertebrae', 'Meninges & Vertebral Canal', new THREE.Vector3(0, 0, -0.35));

  // ================= 5. TRANSVERSE CROSS-SECTION: GRAY/WHITE MATTER, HORNS, TRACTS & NEURONS =================
  // Sculpted White Matter Cylinder with Anterior Median Fissure & Posterior Median Sulcus grooves
  const wmGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.36, highDetail ? 56 : 24, 1);
  wmGeo.rotateX(Math.PI / 2);
  const wPos = wmGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    let px = wPos.getX(i);
    let py = wPos.getY(i);
    px *= 1.18;
    py *= 0.84;
    // Deep Anterior Median Fissure (bottom -Y) & narrow Posterior Median Sulcus (top +Y)
    if (Math.abs(px) < 0.09 && py < -0.18) {
      py += (1 - Math.abs(px) / 0.09) * 0.18;
    }
    if (Math.abs(px) < 0.06 && py > 0.22) {
      py -= (1 - Math.abs(px) / 0.06) * 0.12;
    }
    wPos.setXYZ(i, px, py, wPos.getZ(i));
  }
  wmGeo.computeVertexNormals();
  geometries.push(wmGeo);
  crossGroup.add(new THREE.Mesh(wmGeo, whiteMatterMat));

  // Butterfly-shaped Gray Matter Core (Anterior Horns, Posterior Horns, Lateral Horns, Central Canal)
  const grayShape = new THREE.Shape();
  grayShape.moveTo(-0.08, 0.06); // Commissure top
  grayShape.bezierCurveTo(-0.22, 0.12, -0.34, 0.36, -0.4, 0.42); // Left Posterior Horn
  grayShape.bezierCurveTo(-0.46, 0.4, -0.38, 0.16, -0.32, 0.04);
  grayShape.lineTo(-0.42, 0.0); // Left Lateral Horn bump
  grayShape.bezierCurveTo(-0.48, -0.14, -0.48, -0.34, -0.34, -0.36); // Left Anterior Motor Horn
  grayShape.bezierCurveTo(-0.18, -0.36, -0.14, -0.14, -0.08, -0.05);
  grayShape.lineTo(0.08, -0.05); // Commissure bottom
  grayShape.bezierCurveTo(0.14, -0.14, 0.18, -0.36, 0.34, -0.36); // Right Anterior Horn
  grayShape.bezierCurveTo(0.48, -0.34, 0.48, -0.14, 0.42, 0.0); // Right Lateral Horn
  grayShape.lineTo(0.32, 0.04);
  grayShape.bezierCurveTo(0.38, 0.16, 0.46, 0.4, 0.4, 0.42); // Right Posterior Horn
  grayShape.bezierCurveTo(0.34, 0.36, 0.22, 0.12, 0.08, 0.06);
  grayShape.closePath();

  const gmGeo = new THREE.ExtrudeGeometry(grayShape, { depth: 0.39, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01 });
  gmGeo.translate(0, 0, -0.195);
  geometries.push(gmGeo);
  crossGroup.add(new THREE.Mesh(gmGeo, grayMatterMat));

  // Central Canal aperture
  const ccGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.42, 12);
  ccGeo.rotateX(Math.PI / 2);
  geometries.push(ccGeo);
  const ccMesh = new THREE.Mesh(ccGeo, new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  materials.push(ccMesh.material);
  crossGroup.add(ccMesh);

  // Highlighted Ascending Sensory Tracts (Blue dorsal/lateral) & Descending Motor Tracts (Red corticospinal)
  const tractGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.41, 10);
  tractGeo.rotateX(Math.PI / 2);
  geometries.push(tractGeo);
  const ascTracts: [number, number][] = [
    [-0.14, 0.34],
    [0.14, 0.34],
    [-0.52, -0.12],
    [0.52, -0.12],
  ];
  const descTracts: [number, number][] = [
    [-0.5, 0.1],
    [0.5, 0.1],
    [-0.12, -0.34],
    [0.12, -0.34],
  ];
  ascTracts.forEach(([tx, ty]) => {
    const m = new THREE.Mesh(tractGeo, ascTractMat);
    m.position.set(tx, ty, 0);
    crossGroup.add(m);
  });
  descTracts.forEach(([tx, ty]) => {
    const m = new THREE.Mesh(tractGeo, descTractMat);
    m.position.set(tx, ty, 0);
    crossGroup.add(m);
  });

  // Exiting Ventral & Dorsal Roots + Microscopic Motor Neuron Cell Bodies on Cross-Section
  [-1, 1].forEach((side) => {
    const vr = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([new THREE.Vector3(side * 0.38, -0.28, 0), new THREE.Vector3(side * 0.85, -0.22, 0.06)]),
      10,
      0.032,
      8,
      false,
    );
    const dr = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([new THREE.Vector3(side * 0.4, 0.36, 0), new THREE.Vector3(side * 0.85, 0.16, -0.04)]),
      10,
      0.032,
      8,
      false,
    );
    geometries.push(vr, dr);
    crossGroup.add(new THREE.Mesh(vr, nerveMat), new THREE.Mesh(dr, nerveMat));
  });

  crossGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) c.userData.structureId = 'gray-white-cross';
  });
  parts.push({
    structureId: 'gray-white-cross',
    mesh: crossGroup,
    label: 'Cross-Section: Gray/White Matter, Horns, Tracts & Central Canal',
    offsetDir: new THREE.Vector3(0, 0, 0.4),
  });

  let smoothFullScale = 1.0;
  let smoothCrossScale = 0.0;
  let smoothVertOp = 0.94;
  let lastElapsed = 0;

  const animate = (elapsed: number, viewMode: SpineViewMode = 'full', internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    smoothFullScale = THREE.MathUtils.damp(smoothFullScale, viewMode === 'full' ? 1.0 : 0.001, 8, dt);
    smoothCrossScale = THREE.MathUtils.damp(smoothCrossScale, viewMode === 'cross-section' ? 1.0 : 0.001, 8, dt);

    fullGroup.visible = smoothFullScale > 0.03;
    fullGroup.scale.setScalar(smoothFullScale);

    crossGroup.visible = smoothCrossScale > 0.03;
    crossGroup.scale.setScalar(smoothCrossScale);

    // Internal View makes vertebral column & dura sheath semi-transparent so cord, ganglia & enlargements stand out
    smoothVertOp = THREE.MathUtils.damp(smoothVertOp, internalView ? 0.2 : 0.94, 7, dt);
    vertBoneMat.opacity = smoothVertOp;
    vertBoneMat.depthWrite = smoothVertOp > 0.88;
    duraMat.opacity = internalView ? 0.14 : 0.36;

    // Gentle ascending/descending action potential glow pulse
    const pulse = 0.35 + Math.sin(elapsed * 3.5) * 0.25;
    ascTractMat.emissiveIntensity = pulse;
    descTractMat.emissiveIntensity = 0.35 + Math.cos(elapsed * 3.5) * 0.25;
  };

  return {
    group,
    fullGroup,
    crossGroup,
    parts,
    structures: SPINE_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
