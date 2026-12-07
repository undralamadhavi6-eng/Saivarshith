import * as THREE from 'three';

export type KidneyViewMode = 'system' | 'cutaway' | 'nephron';

export interface KidneyStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface KidneySubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DKidneys {
  group: THREE.Group;
  motionGroup: THREE.Group;
  systemGroup: THREE.Group;
  cutawayGroup: THREE.Group;
  nephronGroup: THREE.Group;
  parts: KidneySubPart[];
  structures: KidneyStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: KidneyViewMode, internalView?: boolean) => void;
}

export const KIDNEY_STRUCTURES: KidneyStructureInfo[] = [
  {
    id: 'kidneys-capsule',
    name: 'Right & Left Kidneys (Renal Capsule & Hilum)',
    latin: 'Ren dexter/sinister, Capsula fibrosa & Hilum renale',
    role: 'Paired Retroperitoneal Filtration Organs',
    description:
      'Bean-shaped organs wrapped in a tough fibrous renal capsule; the right sits slightly lower beneath the liver while vessels and ureters enter at the medial hilum.',
    anchorLocal: new THREE.Vector3(-0.62, 0.24, 0.26),
    color: '#b45348',
  },
  {
    id: 'cortex-medulla',
    name: 'Renal Cortex, Medulla, Pyramids & Columns',
    latin: 'Cortex renalis, Pyramides & Columnae renales',
    role: 'Filtration & Osmotic Concentration Zones',
    description:
      'Outer granular renal cortex houses glomeruli and convoluted tubules; inner medulla contains cone-shaped renal pyramids separated by renal columns, ending in renal papillae.',
    anchorLocal: new THREE.Vector3(0.62, 0.22, 0.24),
    color: '#ef4444',
  },
  {
    id: 'calyces-pelvis',
    name: 'Minor & Major Calyces & Renal Pelvis',
    latin: 'Calices renales minores/majores & Pelvis renalis',
    role: 'Urine Collection Funnel',
    description:
      'Cup-shaped minor calyces catch urine dripping from each renal papilla, merge into major calyces, and empty into the funnel-like renal pelvis.',
    anchorLocal: new THREE.Vector3(0.42, 0.04, 0.16),
    color: '#fde68a',
  },
  {
    id: 'renal-vessels',
    name: 'Abdominal Aorta, IVC, Renal Arteries & Veins',
    latin: 'Aorta abdominalis, VCI, Arteria & Vena renalis',
    role: 'High-Volume Renal Perfusion (~20–25% CO)',
    description:
      'Renal arteries branch directly from the abdominal aorta into segmental/interlobar beds; renal veins return filtered blood to the inferior vena cava.',
    anchorLocal: new THREE.Vector3(0.0, 0.34, 0.16),
    color: '#3b82f6',
  },
  {
    id: 'ureters',
    name: 'Ureters & Suprarenal Glands',
    latin: 'Ureteres & Glandulae suprarenales',
    role: 'Peristaltic Urinary Conduits',
    description:
      'Muscular ureters propel urine downward from the renal pelvis to the bladder via rhythmic peristalsis; golden adrenal glands cap both superior poles.',
    anchorLocal: new THREE.Vector3(-0.34, -0.52, 0.12),
    color: '#fbbf24',
  },
  {
    id: 'nephron-unit',
    name: 'Nephron (Glomerulus, Bowman Capsule, PCT, Henle, DCT & Collecting Duct)',
    latin: 'Nephronum (Corpusculum renale & Tubuli)',
    role: 'Microscopic Functional Filtration Unit (~1M/Kidney)',
    description:
      'Glomerulus capillaries filter plasma into Bowman’s capsule; filtrate flows through the Proximal Convoluted Tubule, Loop of Henle, Distal Convoluted Tubule, and Collecting Duct.',
    anchorLocal: new THREE.Vector3(0.04, -0.1, 0.44),
    color: '#10b981',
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

function createRenalTextures(highDetail: boolean, maxAnisotropy: number) {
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
    grad.addColorStop(0.0, '#9a413b');
    grad.addColorStop(0.5, '#86332f');
    grad.addColorStop(1.0, '#722826');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(7731);
    for (let i = 0; i < (highDetail ? 420 : 140); i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 4 + rand() * 14;
      const g = cCtx.createRadialGradient(x, y, 1, x, y, rad);
      g.addColorStop(0, rand() > 0.5 ? 'rgba(176, 84, 72, 0.24)' : 'rgba(72, 20, 22, 0.24)');
      g.addColorStop(1, 'rgba(134, 51, 47, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(x, y, rad, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = rand() > 0.5 ? 'rgba(160,160,160,0.22)' : 'rgba(60,60,60,0.22)';
      bCtx.beginPath();
      bCtx.arc(x, y, rad * 0.7, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine stellate capsular veins
    for (let v = 0; v < (highDetail ? 40 : 14); v++) {
      let vx = rand() * size;
      let vy = rand() * size;
      let ang = rand() * Math.PI * 2;
      cCtx.strokeStyle = 'rgba(128, 28, 36, 0.34)';
      cCtx.lineWidth = 1.0;
      cCtx.beginPath();
      cCtx.moveTo(vx, vy);
      for (let s = 0; s < 5; s++) {
        ang += (rand() - 0.5) * 0.75;
        vx += Math.cos(ang) * 14;
        vy += Math.sin(ang) * 14;
        cCtx.lineTo(vx, vy);
      }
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

function buildBeanKidneyGeometry(
  side: 'left' | 'right',
  highDetail: boolean,
  cutAnteriorHalf = false,
): THREE.BufferGeometry {
  const segW = highDetail ? 44 : 18;
  const segH = highDetail ? 36 : 16;
  const phiStart = cutAnteriorHalf ? Math.PI * 0.5 : 0;
  const phiLen = cutAnteriorHalf ? Math.PI : Math.PI * 2;
  const geo = new THREE.SphereGeometry(0.42, segW, segH, phiStart, phiLen);
  const pos = geo.attributes.position;
  const dirSign = side === 'right' ? 1 : -1; // right kidney hilum faces +X (toward midline)
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Bean elongation & mild anterior-posterior flattening
    v.x *= 0.88;
    v.y *= 1.48;
    v.z *= 0.68;

    // Curve kidney around medial hilum concavity
    const bend = (1 - Math.min(1, (v.y * v.y) / 0.42)) * 0.14;
    v.x -= dirSign * bend;

    // Medial hilum indentation
    if (v.x * dirSign > 0.04 && Math.abs(v.y) < 0.28) {
      const recess = (1 - Math.abs(v.y) / 0.28) * 0.16;
      v.x -= dirSign * recess;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedKidneys(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DKidneys {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const systemGroup = new THREE.Group();
  const cutawayGroup = new THREE.Group();
  const nephronGroup = new THREE.Group();
  group.add(motionGroup);
  motionGroup.add(systemGroup, cutawayGroup, nephronGroup);

  const parts: KidneySubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createRenalTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const capsuleMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.018,
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    sheen: 0.3,
    sheenColor: new THREE.Color(0xe6a8a0),
    emissive: new THREE.Color(0x3a120f),
    emissiveIntensity: 0.16,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const cortexCutMat = new THREE.MeshPhysicalMaterial({
    color: 0xc96a5d,
    bumpMap: bumpTex,
    bumpScale: 0.014,
    roughness: 0.36,
    clearcoat: 0.65,
    side: THREE.DoubleSide,
  });

  const pyramidMat = new THREE.MeshPhysicalMaterial({
    color: 0x7f1d24,
    bumpMap: bumpTex,
    bumpScale: 0.024,
    roughness: 0.32,
    clearcoat: 0.72,
  });

  const pelvisCalyxMat = new THREE.MeshPhysicalMaterial({
    color: 0xeed9b7,
    roughness: 0.34,
    clearcoat: 0.6,
    side: THREE.DoubleSide,
  });

  const adrenalMat = new THREE.MeshPhysicalMaterial({
    color: 0xdfb15b,
    bumpMap: bumpTex,
    bumpScale: 0.022,
    roughness: 0.42,
    clearcoat: 0.45,
  });

  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xd02230,
    roughness: 0.24,
    clearcoat: 0.84,
  });

  const veinMat = new THREE.MeshPhysicalMaterial({
    color: 0x2d64b8,
    roughness: 0.26,
    clearcoat: 0.8,
  });

  const ureterMat = new THREE.MeshPhysicalMaterial({
    color: 0xe4b8a6,
    roughness: 0.34,
    clearcoat: 0.68,
  });

  const tubuleProxMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    roughness: 0.3,
    clearcoat: 0.75,
  });

  const tubuleDistMat = new THREE.MeshPhysicalMaterial({
    color: 0x10b981,
    roughness: 0.3,
    clearcoat: 0.75,
  });

  const collectingMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef08a,
    roughness: 0.32,
    clearcoat: 0.72,
  });

  materials.push(
    capsuleMat,
    cortexCutMat,
    pyramidMat,
    pelvisCalyxMat,
    adrenalMat,
    arteryMat,
    veinMat,
    ureterMat,
    tubuleProxMat,
    tubuleDistMat,
    collectingMat,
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

  // ================= 1. WHOLE KIDNEYS & CAPSULE =================
  const kidneysPairGroup = new THREE.Group();
  const rBeanGeo = buildBeanKidneyGeometry('right', highDetail, false);
  const rBeanMesh = new THREE.Mesh(rBeanGeo, capsuleMat);
  rBeanMesh.position.set(-0.62, 0.16, 0); // Right kidney slightly lower under liver
  rBeanMesh.rotation.z = -0.12;
  rBeanMesh.renderOrder = 2;

  // Left kidney outer shell (made translucent in internalView)
  const lBeanGeo = buildBeanKidneyGeometry('left', highDetail, false);
  const lBeanMesh = new THREE.Mesh(lBeanGeo, capsuleMat);
  lBeanMesh.position.set(0.62, 0.24, 0);
  lBeanMesh.rotation.z = 0.12;
  lBeanMesh.renderOrder = 2;

  geometries.push(rBeanGeo, lBeanGeo);
  kidneysPairGroup.add(rBeanMesh, lBeanMesh);
  registerPart(systemGroup, kidneysPairGroup, 'kidneys-capsule', 'Right & Left Kidneys (Renal Capsule)', new THREE.Vector3(-0.35, 0.1, 0.2));

  // ================= 2. INTERNAL CORONAL CUTAWAY (PYRAMIDS, CORTEX, CALYCES, PELVIS) =================
  // Placed inside Left Kidney AND mirrored cleanly in Cutaway standalone mode
  const buildInternalAnatomy = (centerX: number, centerY: number, dirSign: number, targetParent: THREE.Group) => {
    const pyrGroup = new THREE.Group();
    pyrGroup.position.set(centerX, centerY, 0);
    pyrGroup.rotation.z = dirSign * -0.12;

    // 7 Fanning Renal Pyramids with Papillae pointing inward toward Hilum
    const angles = [-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05];
    angles.forEach((ang) => {
      const pGeo = new THREE.ConeGeometry(0.09, 0.2, highDetail ? 14 : 8);
      geometries.push(pGeo);
      const pMesh = new THREE.Mesh(pGeo, pyramidMat);
      const rDist = 0.24;
      const px = -dirSign * Math.cos(ang) * rDist * 0.72;
      const py = Math.sin(ang) * rDist * 1.65;
      pMesh.position.set(px, py, 0);
      // Orient apex (papilla) toward medial hilum
      pMesh.lookAt(dirSign * 0.12, 0, 0);
      pMesh.rotateX(Math.PI / 2);
      pyrGroup.add(pMesh);

      // Minor Calyx funnel embracing each Renal Papilla
      const calGeo = new THREE.ConeGeometry(0.048, 0.11, 10, 1, true);
      geometries.push(calGeo);
      const calMesh = new THREE.Mesh(calGeo, pelvisCalyxMat);
      calMesh.position.set(px * 0.56, py * 0.56, 0);
      calMesh.lookAt(px, py, 0);
      calMesh.rotateX(Math.PI / 2);
      calMesh.userData.structureId = 'calyces-pelvis';
      pyrGroup.add(calMesh);
    });
    registerPart(targetParent, pyrGroup, 'cortex-medulla', 'Renal Cortex, Medulla & Pyramids', new THREE.Vector3(0.42, 0.1, 0.15));

    // Renal Pelvis funnel & Major Calyces at Hilum
    const pelvisGroup = new THREE.Group();
    pelvisGroup.position.set(centerX, centerY, 0);
    const pelvGeo = new THREE.SphereGeometry(0.14, 16, 14);
    pelvGeo.scale(0.95, 1.25, 0.55);
    geometries.push(pelvGeo);
    const pelvMesh = new THREE.Mesh(pelvGeo, pelvisCalyxMat);
    pelvMesh.position.set(dirSign * 0.08, -0.02, 0);
    pelvisGroup.add(pelvMesh);

    // Major calyces branches (superior, middle, inferior)
    [
      [dirSign * 0.05, 0.16],
      [dirSign * 0.02, 0.0],
      [dirSign * 0.05, -0.16],
    ].forEach(([mx, my]) => {
      const mCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dirSign * 0.08, -0.02, 0),
        new THREE.Vector3(mx, my, 0),
        new THREE.Vector3(mx - dirSign * 0.11, my * 1.4, 0),
      ]);
      const mGeo = new THREE.TubeGeometry(mCurve, 10, 0.028, 8, false);
      geometries.push(mGeo);
      pelvisGroup.add(new THREE.Mesh(mGeo, pelvisCalyxMat));
    });
    registerPart(targetParent, pelvisGroup, 'calyces-pelvis', 'Major/Minor Calyces & Renal Pelvis', new THREE.Vector3(0.25, -0.1, 0.3));
  };

  buildInternalAnatomy(0.62, 0.24, -1, systemGroup);
  buildInternalAnatomy(-0.62, 0.16, 1, systemGroup);

  // Dedicated Half-Kidney Cutaway Dish (shown crisply when Cutaway viewMode is active)
  const cutShellGeo = buildBeanKidneyGeometry('left', highDetail, true);
  const cutPlaneGeo = new THREE.CircleGeometry(0.4, highDetail ? 32 : 16);
  cutPlaneGeo.scale(0.84, 1.44, 1);
  geometries.push(cutShellGeo, cutPlaneGeo);
  const cutShell = new THREE.Mesh(cutShellGeo, capsuleMat);
  cutShell.scale.setScalar(1.45);
  const cutFace = new THREE.Mesh(cutPlaneGeo, cortexCutMat);
  cutFace.scale.setScalar(1.4);
  cutFace.position.z = 0.005;
  cutawayGroup.add(cutShell, cutFace);

  const cutInnerHolder = new THREE.Group();
  cutInnerHolder.scale.setScalar(1.45);
  buildInternalAnatomy(0, 0, -1, cutInnerHolder);
  cutawayGroup.add(cutInnerHolder);

  // ================= 3. GREAT & RENAL BLOOD VESSELS =================
  const vesselsGroup = new THREE.Group();
  // Abdominal Aorta (Crimson left-midline trunk) & Inferior Vena Cava (Cobalt right-midline trunk)
  const aortaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.09, 0.95, -0.06),
    new THREE.Vector3(0.08, 0.25, -0.05),
    new THREE.Vector3(0.07, -0.68, -0.06),
  ]);
  const ivcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 0.95, -0.04),
    new THREE.Vector3(-0.1, 0.25, -0.03),
    new THREE.Vector3(-0.09, -0.68, -0.04),
  ]);
  const aortaGeo = new THREE.TubeGeometry(aortaCurve, 24, 0.082, 14, false);
  const ivcGeo = new THREE.TubeGeometry(ivcCurve, 24, 0.096, 14, false);
  geometries.push(aortaGeo, ivcGeo);
  vesselsGroup.add(new THREE.Mesh(aortaGeo, arteryMat), new THREE.Mesh(ivcGeo, veinMat));

  // Right & Left Renal Arteries + Intrarenal Segmental/Interlobar Arteries
  const renalVesselPaths: [THREE.Vector3[], THREE.Material, number][] = [
    [[new THREE.Vector3(0.06, 0.24, -0.04), new THREE.Vector3(-0.24, 0.2, -0.01), new THREE.Vector3(-0.48, 0.16, 0.01)], arteryMat, 0.032],
    [[new THREE.Vector3(-0.48, 0.16, 0.01), new THREE.Vector3(-0.62, 0.34, 0.02)], arteryMat, 0.016],
    [[new THREE.Vector3(-0.48, 0.16, 0.01), new THREE.Vector3(-0.66, 0.02, 0.02)], arteryMat, 0.016],
    [[new THREE.Vector3(0.08, 0.28, -0.04), new THREE.Vector3(0.32, 0.26, -0.01), new THREE.Vector3(0.48, 0.24, 0.01)], arteryMat, 0.032],
    [[new THREE.Vector3(0.48, 0.24, 0.01), new THREE.Vector3(0.64, 0.42, 0.02)], arteryMat, 0.016],
    [[new THREE.Vector3(0.48, 0.24, 0.01), new THREE.Vector3(0.66, 0.08, 0.02)], arteryMat, 0.016],
    // Renal Veins (Left vein passes anterior to aorta)
    [[new THREE.Vector3(-0.1, 0.18, -0.01), new THREE.Vector3(-0.3, 0.15, 0.03), new THREE.Vector3(-0.48, 0.12, 0.04)], veinMat, 0.036],
    [[new THREE.Vector3(-0.1, 0.22, 0.04), new THREE.Vector3(0.22, 0.21, 0.06), new THREE.Vector3(0.48, 0.2, 0.04)], veinMat, 0.036],
  ];
  renalVesselPaths.forEach(([pts, mat, rad]) => {
    const vg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, rad, 8, false);
    geometries.push(vg);
    vesselsGroup.add(new THREE.Mesh(vg, mat));
  });
  registerPart(systemGroup, vesselsGroup, 'renal-vessels', 'Abdominal Aorta, IVC, Renal Arteries & Veins', new THREE.Vector3(0, 0.2, -0.25));

  // ================= 4. URETERS & SUPRARENAL GLANDS =================
  const ureterGroup = new THREE.Group();
  const rUreterCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.45, 0.08, -0.02),
    new THREE.Vector3(-0.36, -0.26, -0.02),
    new THREE.Vector3(-0.28, -0.78, -0.02),
  ]);
  const lUreterCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 0.16, -0.02),
    new THREE.Vector3(0.36, -0.22, -0.02),
    new THREE.Vector3(0.28, -0.78, -0.02),
  ]);
  [rUreterCurve, lUreterCurve].forEach((uc) => {
    const ug = new THREE.TubeGeometry(uc, 20, 0.028, 10, false);
    geometries.push(ug);
    ureterGroup.add(new THREE.Mesh(ug, ureterMat));
  });

  // Golden Suprarenal (Adrenal) Caps atop both superior renal poles
  const rAdrGeo = new THREE.ConeGeometry(0.18, 0.2, 16);
  rAdrGeo.scale(1.0, 0.85, 0.65);
  const rAdr = new THREE.Mesh(rAdrGeo, adrenalMat);
  rAdr.position.set(-0.52, 0.72, 0);
  rAdr.rotation.z = 0.28;

  const lAdrGeo = new THREE.ConeGeometry(0.18, 0.2, 16);
  lAdrGeo.scale(1.05, 0.82, 0.65);
  const lAdr = new THREE.Mesh(lAdrGeo, adrenalMat);
  lAdr.position.set(0.52, 0.8, 0);
  lAdr.rotation.z = -0.28;
  geometries.push(rAdrGeo, lAdrGeo);
  ureterGroup.add(rAdr, lAdr);

  registerPart(systemGroup, ureterGroup, 'ureters', 'Ureters & Adrenal Glands', new THREE.Vector3(0, -0.35, 0.2));

  // ================= 5. MICROSCOPIC NEPHRON UNIT =================
  // Bowman's Capsule + Capillary Glomerulus + PCT + Loop of Henle + DCT + Collecting Duct
  const bowmanGeo = new THREE.SphereGeometry(0.24, 24, 18, 0, Math.PI * 1.45);
  bowmanGeo.rotateY(0.5);
  geometries.push(bowmanGeo);
  const bowmanMesh = new THREE.Mesh(bowmanGeo, pelvisCalyxMat);
  bowmanMesh.position.set(-0.62, 0.45, 0);
  nephronGroup.add(bowmanMesh);

  // Coiled Glomerulus capillary tuft inside Bowman's capsule
  const glomPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const a = t * Math.PI * 5;
    glomPts.push(new THREE.Vector3(-0.62 + Math.cos(a) * 0.11, 0.45 + Math.sin(a * 1.3) * 0.11, Math.sin(a) * 0.1));
  }
  const glomGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(glomPts), 36, 0.025, 8, false);
  geometries.push(glomGeo);
  nephronGroup.add(new THREE.Mesh(glomGeo, arteryMat));

  // Afferent & Efferent Arterioles
  const affCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.98, 0.65, 0),
    new THREE.Vector3(-0.72, 0.52, 0),
  ]);
  const effCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.72, 0.38, 0),
    new THREE.Vector3(-0.96, 0.24, 0),
  ]);
  [affCurve, effCurve].forEach((c, idx) => {
    const g = new THREE.TubeGeometry(c, 12, idx === 0 ? 0.032 : 0.022, 8, false);
    geometries.push(g);
    nephronGroup.add(new THREE.Mesh(g, arteryMat));
  });

  // Proximal Convoluted Tubule (PCT) -> Diving Loop of Henle
  const pctHenleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, 0.45, 0),
    new THREE.Vector3(-0.24, 0.62, 0.08),
    new THREE.Vector3(-0.14, 0.36, -0.06),
    new THREE.Vector3(-0.04, 0.58, 0.04),
    new THREE.Vector3(0.0, 0.12, 0),
    new THREE.Vector3(-0.04, -0.78, 0), // Descending limb
    new THREE.Vector3(0.06, -0.88, 0), // Hairpin loop
    new THREE.Vector3(0.16, -0.76, 0), // Thin ascending limb
    new THREE.Vector3(0.18, 0.18, 0), // Thick ascending limb
  ]);
  const pctGeo = new THREE.TubeGeometry(pctHenleCurve, highDetail ? 68 : 28, 0.032, 10, false);
  geometries.push(pctGeo);
  nephronGroup.add(new THREE.Mesh(pctGeo, tubuleProxMat));

  // Distal Convoluted Tubule (DCT) draining into vertical Collecting Duct
  const dctCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 0.18, 0),
    new THREE.Vector3(0.28, 0.56, 0.06),
    new THREE.Vector3(0.42, 0.38, -0.05),
    new THREE.Vector3(0.56, 0.54, 0.02),
    new THREE.Vector3(0.68, 0.42, 0),
  ]);
  const dctGeo = new THREE.TubeGeometry(dctCurve, 28, 0.028, 10, false);
  const collCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.68, 0.68, 0),
    new THREE.Vector3(0.68, -0.1, 0),
    new THREE.Vector3(0.68, -0.86, 0),
  ]);
  const collGeo = new THREE.TubeGeometry(collCurve, 24, 0.046, 12, false);
  geometries.push(dctGeo, collGeo);
  nephronGroup.add(new THREE.Mesh(dctGeo, tubuleDistMat), new THREE.Mesh(collGeo, collectingMat));

  nephronGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.userData.structureId = 'nephron-unit';
    }
  });
  parts.push({
    structureId: 'nephron-unit',
    mesh: nephronGroup,
    label: 'Microscopic Nephron Unit',
    offsetDir: new THREE.Vector3(0, 0, 0.45),
  });

  let smoothSysScale = 1.0;
  let smoothCutScale = 0.0;
  let smoothNephScale = 0.0;
  let smoothCapsuleOp = 1.0;
  let lastElapsed = 0;

  const animate = (elapsed: number, viewMode: KidneyViewMode = 'system', internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    smoothSysScale = THREE.MathUtils.damp(smoothSysScale, viewMode === 'system' ? 1.0 : 0.001, 8, dt);
    smoothCutScale = THREE.MathUtils.damp(smoothCutScale, viewMode === 'cutaway' ? 1.0 : 0.001, 8, dt);
    smoothNephScale = THREE.MathUtils.damp(smoothNephScale, viewMode === 'nephron' ? 1.0 : 0.001, 8, dt);

    systemGroup.visible = smoothSysScale > 0.03;
    systemGroup.scale.setScalar(smoothSysScale);

    cutawayGroup.visible = smoothCutScale > 0.03;
    cutawayGroup.scale.setScalar(smoothCutScale);

    nephronGroup.visible = smoothNephScale > 0.03;
    nephronGroup.scale.setScalar(smoothNephScale);

    // Internal cutaway transparency in system mode
    const targetOp = viewMode === 'cutaway' ? 1.0 : internalView ? 0.24 : 1.0;
    smoothCapsuleOp = THREE.MathUtils.damp(smoothCapsuleOp, targetOp, 7, dt);
    capsuleMat.opacity = smoothCapsuleOp;
    capsuleMat.depthWrite = smoothCapsuleOp > 0.92;

    // Gentle physiological arterial/filtration pulse inside motionGroup (never alters root group.scale)
    const pulse = 1 + Math.sin(elapsed * 2.4) * 0.01;
    motionGroup.scale.set(pulse, 1, pulse);
  };

  return {
    group,
    motionGroup,
    systemGroup,
    cutawayGroup,
    nephronGroup,
    parts,
    structures: KIDNEY_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
