import * as THREE from 'three';

export interface SkinStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface SkinSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DSkin {
  group: THREE.Group;
  parts: SkinSubPart[];
  structures: SkinStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, internalView?: boolean) => void;
}

export const SKIN_STRUCTURES: SkinStructureInfo[] = [
  {
    id: 'epidermis',
    name: 'Epidermis (5 Stratified Layers)',
    latin: 'Epidermis (Strata corneum–basale)',
    role: 'Waterproof Keratin Barrier',
    description:
      'Stratified squamous epithelium progressing upward from dividing Stratum Basale and Spinosum through Granulosum, Lucidum, and protective Stratum Corneum.',
    anchorLocal: new THREE.Vector3(-0.36, 0.56, 0.62),
    color: '#fca5a5',
  },
  {
    id: 'dermis',
    name: 'Dermis (Papillary & Reticular)',
    latin: 'Dermis (Collagen & Elastin Matrix)',
    role: 'Tensile Strength & Vascular Bed',
    description:
      'Interlocking dermal papillae anchor the epidermis above a dense reticular collagen and elastic fiber meshwork carrying capillaries and nerve plexuses.',
    anchorLocal: new THREE.Vector3(0.32, 0.08, 0.62),
    color: '#fb7185',
  },
  {
    id: 'hypodermis',
    name: 'Hypodermis (Adipose Fat Cells)',
    latin: 'Tela subcutanea (Adipocytes)',
    role: 'Thermal Insulation & Cushioning',
    description:
      'Subcutaneous connective tissue packed with lobulated adipose fat cells storing energy, cushioning trauma, and carrying deep vascular trunks.',
    anchorLocal: new THREE.Vector3(0.0, -0.52, 0.64),
    color: '#facc15',
  },
  {
    id: 'hair-follicle',
    name: 'Hair Shaft, Follicle, Root & Bulb',
    latin: 'Folliculus pili & Bulbus pili',
    role: 'Keratinized Filament & Germinal Matrix',
    description:
      'Deep epithelial invagination descending into the dermis/hypodermis where the vascularized hair bulb generates the ascending hair root and shaft.',
    anchorLocal: new THREE.Vector3(-0.3, 0.02, 0.66),
    color: '#a16207',
  },
  {
    id: 'sebaceous-gland',
    name: 'Sebaceous Gland',
    latin: 'Glandula sebacea',
    role: 'Holocrine Lipid & Sebum Secretion',
    description:
      'Acinar oil gland budding off the hair follicle to coat the hair shaft and stratum corneum in waterproofing antimicrobial sebum.',
    anchorLocal: new THREE.Vector3(-0.14, 0.24, 0.66),
    color: '#fde68a',
  },
  {
    id: 'arrector-pili',
    name: 'Arrector Pili Muscle',
    latin: 'Musculus arrector pili',
    role: 'Sympathetic Piloerection Strip',
    description:
      'Smooth muscle bundle connecting the papillary dermis to the hair follicle bulge; contracts during cold or fear to stand hairs upright.',
    anchorLocal: new THREE.Vector3(-0.08, 0.08, 0.65),
    color: '#e11d48',
  },
  {
    id: 'sweat-gland',
    name: 'Eccrine Sweat Gland, Duct & Pore',
    latin: 'Glandula sudorifera eccrina',
    role: 'Evaporative Thermoregulation',
    description:
      'Tightly coiled secretory tubule deep in the dermis ascending via a spiral sweat duct to release cooling sweat through a surface pore.',
    anchorLocal: new THREE.Vector3(0.38, -0.08, 0.66),
    color: '#f9a8d4',
  },
  {
    id: 'vessels-nerves',
    name: 'Dermal Capillaries & Sensory Receptors',
    latin: 'Retia arteriosa, venosa & Corpuscula nervorum',
    role: 'Thermoregulation & Tactile Transduction',
    description:
      'Arterial and venous capillary loops regulate heat exchange while nerve endings and Pacinian/Meissner corpuscles detect touch, pressure, and pain.',
    anchorLocal: new THREE.Vector3(0.14, -0.24, 0.66),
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

function createSkinBlockTextures(highDetail: boolean, maxAnisotropy: number) {
  const size = highDetail ? 512 : 256;

  // 1. Epidermal Top Surface (pores & fine polygonal dermatoglyphic furrows)
  const topCanvas = document.createElement('canvas');
  topCanvas.width = size;
  topCanvas.height = size;
  const tCtx = topCanvas.getContext('2d');

  const topBumpCanvas = document.createElement('canvas');
  topBumpCanvas.width = size;
  topBumpCanvas.height = size;
  const tbCtx = topBumpCanvas.getContext('2d');

  // 2. Fibrous Dermal Cross-Section Side Texture (collagen & elastic fibers)
  const dermisCanvas = document.createElement('canvas');
  dermisCanvas.width = size;
  dermisCanvas.height = size;
  const dCtx = dermisCanvas.getContext('2d');

  const dermisBumpCanvas = document.createElement('canvas');
  dermisBumpCanvas.width = size;
  dermisBumpCanvas.height = size;
  const dbCtx = dermisBumpCanvas.getContext('2d');

  const rand = seededRandom(9053);

  if (tCtx && tbCtx) {
    tCtx.fillStyle = '#e8bca4';
    tCtx.fillRect(0, 0, size, size);
    tbCtx.fillStyle = '#909090';
    tbCtx.fillRect(0, 0, size, size);

    // Fine criss-crossing micro-skin creases (Langer lines)
    tCtx.strokeStyle = 'rgba(182, 122, 98, 0.28)';
    tCtx.lineWidth = 1;
    tbCtx.strokeStyle = 'rgba(40, 40, 40, 0.45)';
    tbCtx.lineWidth = 1.4;
    for (let i = 0; i < (highDetail ? 75 : 30); i++) {
      const y = (i / (highDetail ? 75 : 30)) * size;
      tCtx.beginPath();
      tCtx.moveTo(0, y);
      tCtx.lineTo(size, y + (rand() - 0.5) * 30);
      tCtx.stroke();

      tbCtx.beginPath();
      tbCtx.moveTo(0, y);
      tbCtx.lineTo(size, y + (rand() - 0.5) * 30);
      tbCtx.stroke();
    }

    // Diagonal creases & pores
    for (let i = 0; i < (highDetail ? 75 : 30); i++) {
      const x = (i / (highDetail ? 75 : 30)) * size;
      tCtx.beginPath();
      tCtx.moveTo(x, 0);
      tCtx.lineTo(x + (rand() - 0.5) * 40, size);
      tCtx.stroke();
    }
    for (let p = 0; p < (highDetail ? 240 : 80); p++) {
      const px = rand() * size;
      const py = rand() * size;
      tCtx.fillStyle = 'rgba(155, 92, 74, 0.32)';
      tCtx.beginPath();
      tCtx.arc(px, py, 1.4 + rand() * 1.5, 0, Math.PI * 2);
      tCtx.fill();

      tbCtx.fillStyle = '#181818';
      tbCtx.beginPath();
      tbCtx.arc(px, py, 1.6, 0, Math.PI * 2);
      tbCtx.fill();
    }
  }

  if (dCtx && dbCtx) {
    const grad = dCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#e39e96'); // Papillary dermis
    grad.addColorStop(0.35, '#d98884');
    grad.addColorStop(1.0, '#cc7578'); // Reticular dermis
    dCtx.fillStyle = grad;
    dCtx.fillRect(0, 0, size, size);

    dbCtx.fillStyle = '#787878';
    dbCtx.fillRect(0, 0, size, size);

    // Dense interwoven collagen & elastic fiber bundles
    for (let f = 0; f < (highDetail ? 360 : 140); f++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 18 + rand() * 45;
      const ang = (rand() - 0.5) * 0.85;
      dCtx.strokeStyle = rand() > 0.3 ? 'rgba(248, 206, 198, 0.34)' : 'rgba(164, 78, 86, 0.3)';
      dCtx.lineWidth = 1.2 + rand() * 1.8;
      dCtx.beginPath();
      dCtx.moveTo(x, y);
      dCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      dCtx.stroke();

      dbCtx.strokeStyle = rand() > 0.5 ? 'rgba(215, 215, 215, 0.35)' : 'rgba(55, 55, 55, 0.35)';
      dbCtx.lineWidth = 1.5;
      dbCtx.beginPath();
      dbCtx.moveTo(x, y);
      dbCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      dbCtx.stroke();
    }
  }

  // 3. Epidermal 5-Strata Cross-Section Side Band Texture
  const strataCanvas = document.createElement('canvas');
  strataCanvas.width = 64;
  strataCanvas.height = 256;
  const sCtx = strataCanvas.getContext('2d');
  if (sCtx) {
    const strataGrad = sCtx.createLinearGradient(0, 0, 0, 256);
    strataGrad.addColorStop(0.0, '#f4d9c4'); // Stratum corneum
    strataGrad.addColorStop(0.2, '#efccb4'); // Stratum lucidum
    strataGrad.addColorStop(0.4, '#d89ca4'); // Stratum granulosum
    strataGrad.addColorStop(0.75, '#ce7c88'); // Stratum spinosum
    strataGrad.addColorStop(1.0, '#aa5262'); // Stratum basale
    sCtx.fillStyle = strataGrad;
    sCtx.fillRect(0, 0, 64, 256);
  }

  const topTex = new THREE.CanvasTexture(topCanvas);
  topTex.colorSpace = THREE.SRGBColorSpace;
  topTex.anisotropy = maxAnisotropy;

  const topBumpTex = new THREE.CanvasTexture(topBumpCanvas);
  topBumpTex.anisotropy = maxAnisotropy;

  const dermisTex = new THREE.CanvasTexture(dermisCanvas);
  dermisTex.colorSpace = THREE.SRGBColorSpace;
  dermisTex.anisotropy = maxAnisotropy;

  const dermisBumpTex = new THREE.CanvasTexture(dermisBumpCanvas);
  dermisBumpTex.anisotropy = maxAnisotropy;

  const strataTex = new THREE.CanvasTexture(strataCanvas);
  strataTex.colorSpace = THREE.SRGBColorSpace;
  strataTex.anisotropy = maxAnisotropy;

  return { topTex, topBumpTex, dermisTex, dermisBumpTex, strataTex };
}

export function buildSculptedSkin(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DSkin {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const parts: SkinSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { topTex, topBumpTex, dermisTex, dermisBumpTex, strataTex } = createSkinBlockTextures(
    highDetail,
    maxAniso,
  );
  const textures: THREE.Texture[] = [topTex, topBumpTex, dermisTex, dermisBumpTex, strataTex];

  const epidermisTopMat = new THREE.MeshPhysicalMaterial({
    map: topTex,
    bumpMap: topBumpTex,
    bumpScale: 0.015,
    roughness: 0.48,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffe4d6),
  });

  const epidermisSideMat = new THREE.MeshPhysicalMaterial({
    map: strataTex,
    roughness: 0.42,
    clearcoat: 0.25,
  });

  const dermisMat = new THREE.MeshPhysicalMaterial({
    map: dermisTex,
    bumpMap: dermisBumpTex,
    bumpScale: 0.025,
    roughness: 0.4,
    clearcoat: 0.45,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const hypodermisBedMat = new THREE.MeshPhysicalMaterial({
    color: 0xd99b66,
    roughness: 0.45,
    clearcoat: 0.3,
  });

  const fatCellMat = new THREE.MeshPhysicalMaterial({
    color: 0xecc24b,
    roughness: 0.24,
    clearcoat: 0.82,
    clearcoatRoughness: 0.16,
    emissive: new THREE.Color(0x523a08),
    emissiveIntensity: 0.15,
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b2416,
    roughness: 0.34,
    clearcoat: 0.65,
  });

  const follicleSheathMat = new THREE.MeshPhysicalMaterial({
    color: 0x9b6656,
    roughness: 0.42,
    clearcoat: 0.35,
  });

  const sebaceousMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1d18a,
    roughness: 0.3,
    clearcoat: 0.68,
  });

  const muscleMat = new THREE.MeshPhysicalMaterial({
    color: 0xc94252,
    roughness: 0.38,
    clearcoat: 0.5,
  });

  const sweatMat = new THREE.MeshPhysicalMaterial({
    color: 0xf3c6c0,
    roughness: 0.32,
    clearcoat: 0.72,
  });

  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xd12030,
    roughness: 0.22,
    clearcoat: 0.85,
  });

  const veinMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b5da8,
    roughness: 0.24,
    clearcoat: 0.82,
  });

  const nerveMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    roughness: 0.32,
    clearcoat: 0.55,
    emissive: new THREE.Color(0x713f12),
    emissiveIntensity: 0.2,
  });

  materials.push(
    epidermisTopMat,
    epidermisSideMat,
    dermisMat,
    hypodermisBedMat,
    fatCellMat,
    hairMat,
    follicleSheathMat,
    sebaceousMat,
    muscleMat,
    sweatMat,
    arteryMat,
    veinMat,
    nerveMat,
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

  const blockW = 1.45;
  const blockD = 1.2;

  // 1. EPIDERMIS LAYER (top slab with wavy dermal-epidermal papillae underside + 5-strata sides)
  const epiGeo = new THREE.BoxGeometry(blockW, 0.2, blockD, highDetail ? 24 : 10, 4, highDetail ? 20 : 10);
  const ePos = epiGeo.attributes.position;
  for (let i = 0; i < ePos.count; i++) {
    const px = ePos.getX(i);
    const py = ePos.getY(i);
    const pz = ePos.getZ(i);
    // Undulating papillary ridges on the bottom border of epidermis
    if (py < 0) {
      ePos.setY(i, py + Math.sin(px * 16) * Math.cos(pz * 16) * 0.032);
    } else {
      ePos.setY(i, py + Math.sin(px * 9 + pz * 7) * 0.008);
    }
  }
  epiGeo.computeVertexNormals();
  geometries.push(epiGeo);
  const epiMesh = new THREE.Mesh(epiGeo, [
    epidermisSideMat,
    epidermisSideMat,
    epidermisTopMat,
    epidermisSideMat,
    epidermisSideMat,
    epidermisSideMat,
  ]);
  epiMesh.position.set(0, 0.56, 0);
  registerPart(group, epiMesh, 'epidermis', 'Epidermis (5 Stratified Layers)', new THREE.Vector3(0, 0.52, 0));

  // 2. DERMIS LAYER (Papillary & Reticular Dermis with wavy top ridges)
  const dermisGroup = new THREE.Group();
  const dermGeo = new THREE.BoxGeometry(blockW, 0.68, blockD, highDetail ? 24 : 10, 6, highDetail ? 20 : 10);
  const dPos = dermGeo.attributes.position;
  for (let i = 0; i < dPos.count; i++) {
    const px = dPos.getX(i);
    const py = dPos.getY(i);
    const pz = dPos.getZ(i);
    if (py > 0.28) {
      dPos.setY(i, py + Math.sin(px * 16) * Math.cos(pz * 16) * 0.032);
    }
  }
  dermGeo.computeVertexNormals();
  geometries.push(dermGeo);
  const dermMesh = new THREE.Mesh(dermGeo, dermisMat);
  dermMesh.position.set(0, 0.12, 0);
  dermMesh.renderOrder = 2;
  dermisGroup.add(dermMesh);

  registerPart(group, dermisGroup, 'dermis', 'Dermis (Papillary & Reticular Fibers)', new THREE.Vector3(0, 0, 0));

  // 3. HYPODERMIS LAYER (Subcutaneous Bed + Instanced Adipose Fat Cells)
  const hypoGroup = new THREE.Group();
  const hypoGeo = new THREE.BoxGeometry(blockW * 0.96, 0.42, blockD * 0.96);
  geometries.push(hypoGeo);
  const hypoBed = new THREE.Mesh(hypoGeo, hypodermisBedMat);
  hypoBed.position.set(0, -0.48, 0);
  hypoGroup.add(hypoBed);

  // Lobulated spherical adipocytes densely framing all four cross-section walls & base
  const fatPositions: [number, number, number, number][] = [];
  const rand = seededRandom(4421);
  const count = highDetail ? 160 : 60;
  for (let i = 0; i < count; i++) {
    // Concentrate visible globules along the exterior cross-section faces so silhouette looks lush like image 5
    const face = i % 4;
    let fx = (rand() - 0.5) * (blockW * 0.96);
    let fz = (rand() - 0.5) * (blockD * 0.96);
    const fy = -0.28 - rand() * 0.4;
    if (face === 0) fz = blockD * 0.48 + (rand() - 0.3) * 0.04;
    else if (face === 1) fz = -blockD * 0.48 - (rand() - 0.3) * 0.04;
    else if (face === 2) fx = blockW * 0.48 + (rand() - 0.3) * 0.04;
    else fx = -blockW * 0.48 - (rand() - 0.3) * 0.04;
    fatPositions.push([fx, fy, fz, 0.055 + rand() * 0.042]);
  }
  const fatGeo = new THREE.SphereGeometry(1, highDetail ? 12 : 8, highDetail ? 10 : 6);
  geometries.push(fatGeo);
  const fatInst = new THREE.InstancedMesh(fatGeo, fatCellMat, fatPositions.length);
  const dummy = new THREE.Object3D();
  fatPositions.forEach(([fx, fy, fz, sc], idx) => {
    dummy.position.set(fx, fy, fz);
    dummy.scale.set(sc * 1.15, sc * 0.92, sc);
    dummy.updateMatrix();
    fatInst.setMatrixAt(idx, dummy.matrix);
  });
  fatInst.instanceMatrix.needsUpdate = true;
  fatInst.computeBoundingSphere();
  hypoGroup.add(fatInst);

  registerPart(group, hypoGroup, 'hypodermis', 'Hypodermis (Adipose Fat Lobules)', new THREE.Vector3(0, -0.52, 0));

  // ================= 4. HAIR FOLLICLES, ROOTS, BULBS & SHAFTS =================
  const hairGroup = new THREE.Group();
  const follicleCoords: [number, number, number][] = [
    [-0.36, 0.58, 0.61],
    [0.08, 0.58, 0.12],
    [-0.72, 0.58, 0.14], // Visible on left cutaway face too
  ];
  follicleCoords.forEach(([hx, hy, hz], idx) => {
    const rotZ = idx === 2 ? 0.16 : -0.14;
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hx + rotZ * 0.4, hy + 0.44, hz),
      new THREE.Vector3(hx, hy, hz),
      new THREE.Vector3(hx - rotZ * 0.35, -0.22, hz),
    ]);
    const shaftGeo = new THREE.TubeGeometry(hCurve, 18, 0.02, 10, false);
    geometries.push(shaftGeo);
    hairGroup.add(new THREE.Mesh(shaftGeo, hairMat));

    // Follicle outer sheath + deep swollen Hair Bulb
    const sheathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hx - rotZ * 0.04, 0.48, hz),
      new THREE.Vector3(hx - rotZ * 0.35, -0.22, hz),
    ]);
    const sheathGeo = new THREE.TubeGeometry(sheathCurve, 14, 0.042, 12, false);
    geometries.push(sheathGeo);
    hairGroup.add(new THREE.Mesh(sheathGeo, follicleSheathMat));

    const bulbGeo = new THREE.SphereGeometry(0.068, 14, 12);
    bulbGeo.scale(0.88, 1.35, 0.88);
    geometries.push(bulbGeo);
    const bulb = new THREE.Mesh(bulbGeo, follicleSheathMat);
    bulb.position.set(hx - rotZ * 0.38, -0.24, hz);
    hairGroup.add(bulb);
  });
  registerPart(group, hairGroup, 'hair-follicle', 'Hair Shaft, Follicle, Root & Bulb', new THREE.Vector3(-0.25, 0.2, 0.35));

  // ================= 5. SEBACEOUS GLANDS & ARRECTOR PILI MUSCLES =================
  const sebGroup = new THREE.Group();
  [
    [-0.22, 0.24, 0.61],
    [-0.71, 0.24, 0.04],
  ].forEach(([sx, sy, sz]) => {
    for (let l = 0; l < 5; l++) {
      const lobeGeo = new THREE.SphereGeometry(0.036, 10, 10);
      geometries.push(lobeGeo);
      const lobe = new THREE.Mesh(lobeGeo, sebaceousMat);
      lobe.position.set(sx + (l % 2) * 0.045, sy + Math.floor(l / 2) * 0.045, sz + (l % 3) * 0.01);
      sebGroup.add(lobe);
    }
  });
  registerPart(group, sebGroup, 'sebaceous-gland', 'Sebaceous Oil Glands', new THREE.Vector3(-0.1, 0.2, 0.4));

  const muscleGroup = new THREE.Group();
  const arpCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.31, -0.08, 0.61),
    new THREE.Vector3(-0.18, 0.12, 0.615),
    new THREE.Vector3(-0.04, 0.38, 0.61),
  ]);
  const arpGeo = new THREE.TubeGeometry(arpCurve, 12, 0.026, 8, false);
  geometries.push(arpGeo);
  muscleGroup.add(new THREE.Mesh(arpGeo, muscleMat));
  registerPart(group, muscleGroup, 'arrector-pili', 'Arrector Pili Muscle', new THREE.Vector3(0.05, 0.15, 0.45));

  // ================= 6. ECCRINE SWEAT GLANDS, DUCTS & PORES =================
  const sweatGroup = new THREE.Group();
  [
    [0.36, -0.06, 0.61],
    [0.72, -0.08, -0.1],
  ].forEach(([wx, wy, wz]) => {
    // Coiled secretory knot
    const knotPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const a = t * Math.PI * 6;
      knotPts.push(
        new THREE.Vector3(
          wx + Math.cos(a) * 0.055 * (1 - t * 0.3),
          wy - 0.08 + Math.sin(a * 0.7) * 0.055,
          wz + Math.sin(a) * 0.03,
        ),
      );
    }
    const knotGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(knotPts), 36, 0.017, 8, false);
    geometries.push(knotGeo);
    sweatGroup.add(new THREE.Mesh(knotGeo, sweatMat));

    // Spiral Sweat Duct rising to Epidermal Sweat Pore
    const ductPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      ductPts.push(
        new THREE.Vector3(
          wx + Math.sin(t * Math.PI * 5) * 0.02,
          THREE.MathUtils.lerp(wy, 0.66, t),
          wz + Math.cos(t * Math.PI * 5) * 0.01,
        ),
      );
    }
    const ductGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ductPts), 20, 0.013, 8, false);
    geometries.push(ductGeo);
    sweatGroup.add(new THREE.Mesh(ductGeo, sweatMat));

    // Sweat Pore dimple ring on surface
    const poreGeo = new THREE.TorusGeometry(0.018, 0.006, 8, 14);
    poreGeo.rotateX(Math.PI / 2);
    geometries.push(poreGeo);
    const pore = new THREE.Mesh(poreGeo, sweatMat);
    pore.position.set(wx, 0.665, wz);
    sweatGroup.add(pore);
  });
  registerPart(group, sweatGroup, 'sweat-gland', 'Eccrine Sweat Gland, Duct & Pore', new THREE.Vector3(0.35, 0, 0.45));

  // ================= 7. DERMAL CAPILLARY PLEXUS & SENSORY NERVES =================
  const vascularNerveGroup = new THREE.Group();
  const vesselCurves: [THREE.Vector3[], THREE.Material, number][] = [
    // Deep subcutaneous artery & vein along hypodermis border
    [[new THREE.Vector3(-0.72, -0.32, 0.61), new THREE.Vector3(0, -0.28, 0.62), new THREE.Vector3(0.72, -0.34, 0.61)], arteryMat, 0.022],
    [[new THREE.Vector3(-0.72, -0.37, 0.605), new THREE.Vector3(0, -0.33, 0.615), new THREE.Vector3(0.72, -0.39, 0.605)], veinMat, 0.022],
    // Ascending arterial & venous dermal capillary loops
    [[new THREE.Vector3(0.08, -0.28, 0.62), new THREE.Vector3(0.1, 0.14, 0.615), new THREE.Vector3(0.06, 0.42, 0.61)], arteryMat, 0.012],
    [[new THREE.Vector3(-0.48, -0.3, 0.61), new THREE.Vector3(-0.52, 0.16, 0.61), new THREE.Vector3(-0.46, 0.44, 0.61)], arteryMat, 0.012],
    [[new THREE.Vector3(0.14, -0.33, 0.615), new THREE.Vector3(0.16, 0.16, 0.61), new THREE.Vector3(0.22, 0.4, 0.61)], veinMat, 0.012],
    [[new THREE.Vector3(-0.54, -0.35, 0.605), new THREE.Vector3(-0.58, 0.12, 0.61), new THREE.Vector3(-0.62, 0.38, 0.61)], veinMat, 0.012],
    // Cutaneous Sensory Nerve branching to Meissner & Pacinian Corpuscles
    [[new THREE.Vector3(0.22, -0.52, 0.615), new THREE.Vector3(0.24, -0.1, 0.615), new THREE.Vector3(0.26, 0.38, 0.615)], nerveMat, 0.011],
    [[new THREE.Vector3(0.24, -0.1, 0.615), new THREE.Vector3(0.02, 0.24, 0.615)], nerveMat, 0.008],
  ];
  vesselCurves.forEach(([pts, mat, rad]) => {
    const vGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, rad, 8, false);
    geometries.push(vGeo);
    vascularNerveGroup.add(new THREE.Mesh(vGeo, mat));
  });

  // Pacinian & Meissner sensory corpuscle bulbs
  [
    [0.24, -0.16, 0.62, 0.036],
    [0.02, 0.36, 0.618, 0.024],
    [0.26, 0.4, 0.618, 0.024],
  ].forEach(([cx, cy, cz, rad]) => {
    const corpGeo = new THREE.SphereGeometry(rad, 12, 10);
    corpGeo.scale(0.75, 1.35, 0.75);
    geometries.push(corpGeo);
    const corp = new THREE.Mesh(corpGeo, nerveMat);
    corp.position.set(cx, cy, cz);
    vascularNerveGroup.add(corp);
  });

  registerPart(group, vascularNerveGroup, 'vessels-nerves', 'Dermal Capillaries & Sensory Nerves', new THREE.Vector3(0.15, -0.15, 0.52));

  let smoothDermOp = 1.0;
  let lastElapsed = 0;

  const animate = (elapsed: number, internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    // Translucent dermis option to inspect internal follicles, sweat coils, capillaries & nerves
    const targetOp = internalView ? 0.34 : 1.0;
    smoothDermOp = THREE.MathUtils.damp(smoothDermOp, targetOp, 7, dt);
    dermisMat.opacity = smoothDermOp;
    dermisMat.depthWrite = smoothDermOp > 0.92;
  };

  return {
    group,
    parts,
    structures: SKIN_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
