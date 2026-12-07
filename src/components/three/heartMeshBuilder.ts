import * as THREE from 'three';

export interface HeartStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface HeartSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DHeart {
  group: THREE.Group;
  parts: HeartSubPart[];
  structures: HeartStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number) => void;
}

export const HEART_STRUCTURES: HeartStructureInfo[] = [
  {
    id: 'aorta',
    name: 'Aorta & Aortic Arch',
    latin: 'Arcus aortae',
    role: 'Main Systemic Artery',
    description:
      'Receives high-pressure oxygenated blood from the left ventricle and distributes it through three arch branches to the head, arms, and descending body.',
    anchorLocal: new THREE.Vector3(0.12, 0.98, 0.05),
    color: '#ef4444',
  },
  {
    id: 'pulmonary-artery',
    name: 'Pulmonary Artery',
    latin: 'Truncus pulmonalis',
    role: 'Deoxygenated Outflow to Lungs',
    description:
      'Carries oxygen-poor blood from the right ventricle upward and bifurcates into the left and right pulmonary arteries toward the lungs.',
    anchorLocal: new THREE.Vector3(0.32, 0.54, 0.34),
    color: '#60a5fa',
  },
  {
    id: 'vena-cava',
    name: 'Superior & Inferior Vena Cava',
    latin: 'Vena cava superior / inferior',
    role: 'Systemic Venous Return',
    description:
      'Large low-pressure veins returning deoxygenated blood from the upper and lower body directly into the right atrium.',
    anchorLocal: new THREE.Vector3(-0.34, 0.92, -0.04),
    color: '#3b82f6',
  },
  {
    id: 'pulmonary-veins',
    name: 'Pulmonary Veins',
    latin: 'Venae pulmonales',
    role: 'Oxygenated Return from Lungs',
    description:
      'Four vessels (two left, two right) delivering freshly oxygenated blood from pulmonary capillary beds into the posterior left atrium.',
    anchorLocal: new THREE.Vector3(0.58, 0.42, -0.34),
    color: '#fb7185',
  },
  {
    id: 'right-atrium',
    name: 'Right Atrium & Auricle',
    latin: 'Atrium dextrum',
    role: 'Venous Receiving Chamber & SA Pacemaker',
    description:
      'Houses the sinoatrial (SA) pacemaker node and collects systemic venous blood before passing it through the tricuspid valve.',
    anchorLocal: new THREE.Vector3(-0.56, 0.3, 0.12),
    color: '#f43f5e',
  },
  {
    id: 'left-atrium',
    name: 'Left Atrium & Auricle',
    latin: 'Atrium sinistrum',
    role: 'Oxygenated Receiving Chamber',
    description:
      'Collects oxygenated blood from the four pulmonary veins and contracts gently to top off left ventricular filling via the mitral valve.',
    anchorLocal: new THREE.Vector3(0.42, 0.36, -0.18),
    color: '#fb7185',
  },
  {
    id: 'right-ventricle',
    name: 'Right Ventricle',
    latin: 'Ventriculus dexter',
    role: 'Pulmonary Pump',
    description:
      'Crescent-shaped anterior muscular chamber pumping venous blood across the pulmonary valve to the lungs at ~25 mmHg systolic pressure.',
    anchorLocal: new THREE.Vector3(-0.22, -0.22, 0.48),
    color: '#e11d48',
  },
  {
    id: 'left-ventricle',
    name: 'Left Ventricle & Apex',
    latin: 'Ventriculus sinister',
    role: 'High-Pressure Systemic Pump',
    description:
      'Thickest myocardial chamber (~10–15 mm wall), forming the cardiac apex and generating ~120 mmHg pressure to perfuse the entire body.',
    anchorLocal: new THREE.Vector3(0.38, -0.45, 0.36),
    color: '#be123c',
  },
  {
    id: 'coronary-vessels',
    name: 'Coronary Arteries & Cardiac Veins',
    latin: 'Arteriae coronariae & Vena cordis magna',
    role: 'Myocardial Blood Supply',
    description:
      'Branch from the aortic root along the interventricular and AV grooves (LAD, RCA, Circumflex) to nourish beating heart muscle.',
    anchorLocal: new THREE.Vector3(0.14, -0.1, 0.56),
    color: '#f87171',
  },
];

function createMyocardiumTextures(maxAnisotropy: number) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Rich crimson myocardial base
    const baseGrad = cCtx.createLinearGradient(0, 0, 512, 512);
    baseGrad.addColorStop(0, '#881326');
    baseGrad.addColorStop(0.5, '#a8182e');
    baseGrad.addColorStop(1, '#6f0f1f');
    cCtx.fillStyle = baseGrad;
    cCtx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 512, 512);

    // Helical striated myocardial muscle fibers
    for (let i = 0; i < 180; i++) {
      const y = (i / 180) * 512;
      cCtx.strokeStyle = i % 2 === 0 ? 'rgba(225, 65, 85, 0.22)' : 'rgba(55, 5, 15, 0.26)';
      cCtx.lineWidth = 1.6 + (i % 3) * 0.6;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.bezierCurveTo(170, y + 26, 340, y - 22, 512, y + 10);
      cCtx.stroke();

      bCtx.strokeStyle = i % 2 === 0 ? 'rgba(215, 215, 215, 0.28)' : 'rgba(50, 50, 50, 0.28)';
      bCtx.lineWidth = 1.8;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.bezierCurveTo(170, y + 26, 340, y - 22, 512, y + 10);
      bCtx.stroke();
    }

    // Subtle capillary mottling
    for (let k = 0; k < 48; k++) {
      const x = (k * 97) % 512;
      const y = (k * 151) % 512;
      const r = 12 + (k % 24);
      const rad = cCtx.createRadialGradient(x, y, 1, x, y, r);
      rad.addColorStop(0, 'rgba(204, 152, 92, 0.16)');
      rad.addColorStop(1, 'rgba(204, 152, 92, 0)');
      cCtx.fillStyle = rad;
      cCtx.fillRect(x - r, y - r, r * 2, r * 2);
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

function createVentricleMeshGeometry(
  side: 'left' | 'right',
  highDetail: boolean,
): THREE.BufferGeometry {
  const segW = highDetail ? 48 : 22;
  const segH = highDetail ? 38 : 18;
  const geo = new THREE.SphereGeometry(0.58, segW, segH);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const c = new THREE.Color();

  const cCrimson = new THREE.Color(0x9e1429);
  const cDeepRed = new THREE.Color(0x700c1c);
  const cPinkRed = new THREE.Color(0xc7344b);
  const cAdipose = new THREE.Color(0xd2a464);

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Flatten septal inner face where RV and LV meet
    if (side === 'left') {
      if (v.x < 0) v.x *= 0.42;
      else v.x *= 0.94;
      v.y *= 1.32;
      v.z *= 0.88;
      // Taper lower pole toward the tilted left cardiac apex
      if (v.y < 0) {
        const taper = THREE.MathUtils.clamp(-v.y / 0.76, 0, 1);
        const s = 1 - Math.pow(taper, 1.35) * 0.62;
        v.x *= s;
        v.z *= s;
        v.x += taper * 0.22; // Apex tilts toward anatomical left (+x viewer)
      }
      // Slight posterior-inferior flattening
      if (v.z < -0.15) v.z = -0.15 + (v.z + 0.15) * 0.72;
    } else {
      if (v.x > 0) v.x *= 0.44;
      else v.x *= 0.95;
      v.y *= 1.18;
      v.z *= 0.86;
      if (v.y < 0) {
        const taper = THREE.MathUtils.clamp(-v.y / 0.68, 0, 1);
        const s = 1 - Math.pow(taper, 1.3) * 0.56;
        v.x *= s;
        v.z *= s;
        v.x += taper * 0.24;
      }
      // Subtle superior-anterior conus arteriosus bulge leading to pulmonary trunk
      if (v.y > 0.2 && v.z > 0) {
        v.z += 0.08 * ((v.y - 0.2) / 0.48);
      }
    }

    // Organic muscle fiber micro-undulation
    const ripple = Math.sin(v.y * 16 + v.x * 11) * 0.008 + Math.cos(v.z * 14 - v.y * 9) * 0.006;
    v.x += ripple;
    v.z += ripple;

    pos.setXYZ(i, v.x, v.y, v.z);

    // Vertex color: natural crimson myocardium + realistic epicardial adipose fat along AV groove & interventricular sulcus
    const isSeptalSeam =
      (side === 'left' && v.x < 0.14 && v.z > 0.02) ||
      (side === 'right' && v.x > -0.12 && v.z > 0.02);
    const isAtrioventricularGroove = v.y > 0.38;

    c.copy(cCrimson).lerp(cPinkRed, THREE.MathUtils.clamp((v.z + 0.3) * 0.6, 0, 0.45));
    if (v.y < -0.35) {
      c.lerp(cDeepRed, 0.35);
    }

    let fatMix = 0;
    if (isAtrioventricularGroove) {
      fatMix = Math.max(fatMix, THREE.MathUtils.clamp((v.y - 0.38) * 3.1, 0, 0.82));
    }
    if (isSeptalSeam) {
      const seamProximity =
        side === 'left'
          ? 1 - THREE.MathUtils.clamp(Math.abs(v.x - 0.02) / 0.16, 0, 1)
          : 1 - THREE.MathUtils.clamp(Math.abs(v.x + 0.02) / 0.16, 0, 1);
      fatMix = Math.max(fatMix, seamProximity * 0.72);
    }
    c.lerp(cAdipose, fatMix);

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedHeart(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DHeart {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const parts: HeartSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createMyocardiumTextures(maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const myocardiumMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.018,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.78,
    clearcoatRoughness: 0.22,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffccd5),
    emissive: new THREE.Color(0x3a0510),
    emissiveIntensity: 0.25,
  });

  const aortaMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c2e,
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.01,
    roughness: 0.3,
    metalness: 0.05,
    clearcoat: 0.82,
    clearcoatRoughness: 0.2,
    emissive: new THREE.Color(0x450a14),
    emissiveIntensity: 0.22,
  });

  const pulmonaryMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b6796,
    bumpMap: bumpTex,
    bumpScale: 0.01,
    roughness: 0.32,
    metalness: 0.06,
    clearcoat: 0.76,
    clearcoatRoughness: 0.22,
    emissive: new THREE.Color(0x0f2544),
    emissiveIntensity: 0.25,
  });

  const venaCavaMat = new THREE.MeshPhysicalMaterial({
    color: 0x2c4e7a,
    bumpMap: bumpTex,
    bumpScale: 0.01,
    roughness: 0.35,
    metalness: 0.05,
    clearcoat: 0.7,
    emissive: new THREE.Color(0x0c1b33),
    emissiveIntensity: 0.25,
  });

  const atriumMat = new THREE.MeshPhysicalMaterial({
    color: 0x991b32,
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.014,
    roughness: 0.36,
    clearcoat: 0.72,
    clearcoatRoughness: 0.24,
    emissive: new THREE.Color(0x3b0712),
    emissiveIntensity: 0.22,
  });

  const coronaryArteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.24,
    clearcoat: 0.85,
    emissive: new THREE.Color(0x7f1d1d),
    emissiveIntensity: 0.3,
  });

  const cardiacVeinMat = new THREE.MeshPhysicalMaterial({
    color: 0x2563eb,
    roughness: 0.26,
    clearcoat: 0.85,
    emissive: new THREE.Color(0x1e3a8a),
    emissiveIntensity: 0.28,
  });

  materials.push(
    myocardiumMat,
    aortaMat,
    pulmonaryMat,
    venaCavaMat,
    atriumMat,
    coronaryArteryMat,
    cardiacVeinMat,
  );

  // Groups for realistic two-phase physiological heartbeat (atria vs ventricles vs vessels)
  const ventriclesGroup = new THREE.Group();
  const atriaGroup = new THREE.Group();
  const greatVesselsGroup = new THREE.Group();
  group.add(ventriclesGroup, atriaGroup, greatVesselsGroup);

  const registerPart = (
    parent: THREE.Group,
    mesh: THREE.Object3D,
    structureId: string,
    label: string,
    offsetDir: THREE.Vector3,
  ) => {
    mesh.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.structureId = structureId;
      }
    });
    parts.push({ structureId, mesh, label, offsetDir });
    parent.add(mesh);
  };

  // 1. Left Ventricle + Cardiac Apex
  const lvGeo = createVentricleMeshGeometry('left', highDetail);
  geometries.push(lvGeo);
  const lvMesh = new THREE.Mesh(lvGeo, myocardiumMat);
  lvMesh.position.set(0.16, -0.22, -0.02);
  lvMesh.rotation.z = 0.24;
  registerPart(
    ventriclesGroup,
    lvMesh,
    'left-ventricle',
    'Left Ventricle & Cardiac Apex',
    new THREE.Vector3(0.45, -0.22, 0.15),
  );

  // 2. Right Ventricle (anterior-right crescent)
  const rvGeo = createVentricleMeshGeometry('right', highDetail);
  geometries.push(rvGeo);
  const rvMesh = new THREE.Mesh(rvGeo, myocardiumMat);
  rvMesh.position.set(-0.18, -0.16, 0.1);
  rvMesh.rotation.z = 0.24;
  registerPart(
    ventriclesGroup,
    rvMesh,
    'right-ventricle',
    'Right Ventricle (Pulmonary Pump)',
    new THREE.Vector3(-0.45, -0.18, 0.24),
  );

  // 3. Right Atrium + Right Auricle
  const raGroup = new THREE.Group();
  const raBodyGeo = new THREE.SphereGeometry(0.32, highDetail ? 26 : 14, highDetail ? 22 : 12);
  raBodyGeo.scale(0.95, 1.15, 0.92);
  const raBody = new THREE.Mesh(raBodyGeo, atriumMat);
  raBody.position.set(-0.44, 0.26, 0.04);

  const raAuricleGeo = new THREE.ConeGeometry(0.18, 0.34, highDetail ? 18 : 10);
  const raAuricle = new THREE.Mesh(raAuricleGeo, atriumMat);
  raAuricle.position.set(-0.26, 0.38, 0.24);
  raAuricle.rotation.set(0.4, 0, -0.95);
  geometries.push(raBodyGeo, raAuricleGeo);
  raGroup.add(raBody, raAuricle);
  registerPart(
    atriaGroup,
    raGroup,
    'right-atrium',
    'Right Atrium & Right Auricle',
    new THREE.Vector3(-0.55, 0.32, 0.15),
  );

  // 4. Left Atrium + Left Auricle
  const laGroup = new THREE.Group();
  const laBodyGeo = new THREE.SphereGeometry(0.3, highDetail ? 24 : 14, highDetail ? 20 : 12);
  laBodyGeo.scale(1.12, 0.92, 0.88);
  const laBody = new THREE.Mesh(laBodyGeo, atriumMat);
  laBody.position.set(0.28, 0.32, -0.22);

  const laAuricleGeo = new THREE.CapsuleGeometry(0.11, 0.18, 6, 12);
  const laAuricle = new THREE.Mesh(laAuricleGeo, atriumMat);
  laAuricle.position.set(0.42, 0.32, 0.12);
  laAuricle.rotation.set(0.3, 0, 0.75);
  geometries.push(laBodyGeo, laAuricleGeo);
  laGroup.add(laBody, laAuricle);
  registerPart(
    atriaGroup,
    laGroup,
    'left-atrium',
    'Left Atrium & Left Auricle',
    new THREE.Vector3(0.45, 0.35, -0.35),
  );

  // 5. Ascending Aorta, Aortic Arch, 3 Supra-aortic Branches & Descending Thoracic Aorta
  const aortaGroup = new THREE.Group();
  const aortaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.22, 0.04),
    new THREE.Vector3(-0.08, 0.62, 0.08),
    new THREE.Vector3(0.05, 0.92, -0.02),
    new THREE.Vector3(0.28, 0.76, -0.22),
    new THREE.Vector3(0.22, 0.15, -0.44),
    new THREE.Vector3(0.16, -0.62, -0.42),
  ]);
  const aortaTubeGeo = new THREE.TubeGeometry(aortaCurve, highDetail ? 48 : 24, 0.145, highDetail ? 18 : 10, false);
  geometries.push(aortaTubeGeo);
  aortaGroup.add(new THREE.Mesh(aortaTubeGeo, aortaMat));

  // Three classic Aortic Arch Branches (Brachiocephalic, Left Common Carotid, Left Subclavian)
  const branchConfigs = [
    { x: -0.04, y: 0.96, z: 0.04, h: 0.3, r: 0.058, rz: 0.12 },
    { x: 0.09, y: 0.97, z: -0.03, h: 0.32, r: 0.046, rz: -0.04 },
    { x: 0.2, y: 0.9, z: -0.11, h: 0.28, r: 0.046, rz: -0.2 },
  ];
  branchConfigs.forEach((b) => {
    const bGeo = new THREE.CylinderGeometry(b.r * 0.92, b.r, b.h, highDetail ? 14 : 8, 1, false);
    const bMesh = new THREE.Mesh(bGeo, aortaMat);
    bMesh.position.set(b.x, b.y + b.h * 0.42, b.z);
    bMesh.rotation.z = b.rz;
    geometries.push(bGeo);
    aortaGroup.add(bMesh);
  });

  registerPart(
    greatVesselsGroup,
    aortaGroup,
    'aorta',
    'Aorta, Aortic Arch & Branches',
    new THREE.Vector3(0.1, 0.75, 0),
  );

  // 6. Pulmonary Trunk & Left/Right Pulmonary Arteries
  const pulmGroup = new THREE.Group();
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.18, 0.24),
    new THREE.Vector3(0.08, 0.48, 0.22),
    new THREE.Vector3(0.24, 0.56, 0.08),
  ]);
  const trunkGeo = new THREE.TubeGeometry(trunkCurve, highDetail ? 26 : 14, 0.125, highDetail ? 16 : 10, false);
  const leftPA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 0.56, 0.08),
    new THREE.Vector3(0.46, 0.56, -0.02),
    new THREE.Vector3(0.68, 0.52, -0.14),
  ]);
  const leftPAGeo = new THREE.TubeGeometry(leftPA, 18, 0.085, 12, false);
  const rightPA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 0.54, 0.06),
    new THREE.Vector3(-0.18, 0.54, -0.14),
    new THREE.Vector3(-0.58, 0.5, -0.2),
  ]);
  const rightPAGeo = new THREE.TubeGeometry(rightPA, 18, 0.082, 12, false);
  geometries.push(trunkGeo, leftPAGeo, rightPAGeo);
  pulmGroup.add(new THREE.Mesh(trunkGeo, pulmonaryMat), new THREE.Mesh(leftPAGeo, pulmonaryMat), new THREE.Mesh(rightPAGeo, pulmonaryMat));

  registerPart(
    greatVesselsGroup,
    pulmGroup,
    'pulmonary-artery',
    'Pulmonary Trunk & Arteries',
    new THREE.Vector3(0.25, 0.55, 0.4),
  );

  // 7. Superior & Inferior Vena Cava
  const vcGroup = new THREE.Group();
  const svcGeo = new THREE.CylinderGeometry(0.115, 0.125, 0.72, highDetail ? 18 : 10);
  const svc = new THREE.Mesh(svcGeo, venaCavaMat);
  svc.position.set(-0.36, 0.74, -0.02);
  svc.rotation.z = -0.05;

  // Brachiocephalic venous fork at top of SVC
  const lbcGeo = new THREE.CylinderGeometry(0.072, 0.08, 0.28, 12);
  const lbc = new THREE.Mesh(lbcGeo, venaCavaMat);
  lbc.position.set(-0.28, 1.12, -0.02);
  lbc.rotation.z = -0.42;

  const rbcGeo = new THREE.CylinderGeometry(0.072, 0.08, 0.26, 12);
  const rbc = new THREE.Mesh(rbcGeo, venaCavaMat);
  rbc.position.set(-0.44, 1.12, -0.02);
  rbc.rotation.z = 0.34;

  const ivcGeo = new THREE.CylinderGeometry(0.13, 0.135, 0.36, 16);
  const ivc = new THREE.Mesh(ivcGeo, venaCavaMat);
  ivc.position.set(-0.38, -0.22, -0.22);

  geometries.push(svcGeo, lbcGeo, rbcGeo, ivcGeo);
  vcGroup.add(svc, lbc, rbc, ivc);
  registerPart(
    greatVesselsGroup,
    vcGroup,
    'vena-cava',
    'Superior & Inferior Vena Cava',
    new THREE.Vector3(-0.55, 0.65, -0.15),
  );

  // 8. Four Pulmonary Veins entering Left Atrium
  const pvGroup = new THREE.Group();
  const pvOffsets: [number, number, number, number][] = [
    [0.54, 0.42, -0.26, 0.18],
    [0.54, 0.25, -0.3, -0.14],
    [-0.12, 0.42, -0.32, -0.18],
    [-0.12, 0.25, -0.34, 0.14],
  ];
  pvOffsets.forEach(([x, y, z, rz]) => {
    const pvGeo = new THREE.CylinderGeometry(0.055, 0.062, 0.34, 12);
    const pv = new THREE.Mesh(pvGeo, aortaMat);
    pv.position.set(x, y, z);
    pv.rotation.z = Math.PI / 2 + rz;
    geometries.push(pvGeo);
    pvGroup.add(pv);
  });
  registerPart(
    atriaGroup,
    pvGroup,
    'pulmonary-veins',
    'Four Pulmonary Veins',
    new THREE.Vector3(0.55, 0.38, -0.55),
  );

  // 9. Intricate Epicardial Coronary Arteries & Cardiac Veins
  const coronaryGroup = new THREE.Group();
  const addVessel = (pts: THREE.Vector3[], rStart: number, mat: THREE.Material) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tGeo = new THREE.TubeGeometry(curve, highDetail ? 28 : 12, rStart, highDetail ? 8 : 5, false);
    geometries.push(tGeo);
    coronaryGroup.add(new THREE.Mesh(tGeo, mat));
  };

  // Left Anterior Descending (LAD) artery down anterior interventricular sulcus
  addVessel(
    [
      new THREE.Vector3(0.12, 0.28, 0.35),
      new THREE.Vector3(0.1, 0.08, 0.48),
      new THREE.Vector3(0.16, -0.2, 0.48),
      new THREE.Vector3(0.28, -0.52, 0.35),
      new THREE.Vector3(0.4, -0.78, 0.16),
    ],
    0.024,
    coronaryArteryMat,
  );
  // Great Cardiac Vein running parallel alongside LAD
  addVessel(
    [
      new THREE.Vector3(0.18, 0.28, 0.38),
      new THREE.Vector3(0.17, 0.06, 0.49),
      new THREE.Vector3(0.23, -0.22, 0.47),
      new THREE.Vector3(0.34, -0.54, 0.33),
    ],
    0.02,
    cardiacVeinMat,
  );

  if (highDetail) {
    // Diagonal branches of LAD over Left Ventricle
    addVessel(
      [
        new THREE.Vector3(0.11, 0.04, 0.49),
        new THREE.Vector3(0.38, -0.08, 0.45),
        new THREE.Vector3(0.55, -0.28, 0.28),
      ],
      0.014,
      coronaryArteryMat,
    );
    addVessel(
      [
        new THREE.Vector3(0.18, -0.24, 0.47),
        new THREE.Vector3(0.42, -0.36, 0.38),
        new THREE.Vector3(0.52, -0.56, 0.2),
      ],
      0.012,
      coronaryArteryMat,
    );
    // Venous marginal branch over Left Ventricle
    addVessel(
      [
        new THREE.Vector3(0.22, -0.02, 0.49),
        new THREE.Vector3(0.44, -0.18, 0.4),
        new THREE.Vector3(0.56, -0.4, 0.2),
      ],
      0.012,
      cardiacVeinMat,
    );
    // Left Circumflex wrapping left margin
    addVessel(
      [
        new THREE.Vector3(0.2, 0.28, 0.34),
        new THREE.Vector3(0.5, 0.22, 0.2),
        new THREE.Vector3(0.62, 0.1, -0.1),
        new THREE.Vector3(0.46, 0.02, -0.38),
      ],
      0.016,
      coronaryArteryMat,
    );
    // Right Coronary Artery (RCA) in right AV groove + marginal branches
    addVessel(
      [
        new THREE.Vector3(-0.14, 0.26, 0.34),
        new THREE.Vector3(-0.42, 0.14, 0.36),
        new THREE.Vector3(-0.56, -0.08, 0.24),
        new THREE.Vector3(-0.48, -0.34, 0.04),
        new THREE.Vector3(-0.24, -0.48, -0.26),
      ],
      0.02,
      coronaryArteryMat,
    );
    addVessel(
      [
        new THREE.Vector3(-0.42, 0.12, 0.37),
        new THREE.Vector3(-0.28, -0.14, 0.46),
        new THREE.Vector3(-0.1, -0.4, 0.42),
      ],
      0.012,
      coronaryArteryMat,
    );
    // Small cardiac vein over right margin
    addVessel(
      [
        new THREE.Vector3(-0.38, 0.12, 0.37),
        new THREE.Vector3(-0.5, -0.14, 0.28),
        new THREE.Vector3(-0.36, -0.38, 0.16),
      ],
      0.013,
      cardiacVeinMat,
    );
  }

  registerPart(
    ventriclesGroup,
    coronaryGroup,
    'coronary-vessels',
    'Coronary Arteries & Cardiac Veins',
    new THREE.Vector3(0.05, -0.05, 0.65),
  );

  // Smooth, realistic continuous physiological heartbeat (~72 bpm)
  const animate = (elapsed: number) => {
    const cycle = (elapsed * 1.2) % 1; // 72 bpm

    // Subtle atrial kick (0.0 -> 0.16)
    const atrialPhase =
      cycle < 0.16 ? Math.sin((cycle / 0.16) * Math.PI) : 0;
    const atrialScale = 1 - atrialPhase * 0.028;
    atriaGroup.scale.set(atrialScale, 1 + atrialPhase * 0.014, atrialScale);

    // Smooth ventricular systole ("Lub" 0.14 -> 0.42) then elastic diastolic refill
    let ventContract = 0;
    if (cycle >= 0.14 && cycle < 0.44) {
      ventContract = Math.sin(((cycle - 0.14) / 0.3) * Math.PI);
    } else if (cycle >= 0.44 && cycle < 0.58) {
      // Subtle early diastolic recoil ripple ("Dub")
      ventContract = -0.18 * Math.sin(((cycle - 0.44) / 0.14) * Math.PI);
    }

    const vXZ = 1 - ventContract * 0.042;
    const vY = 1 + ventContract * 0.018;
    ventriclesGroup.scale.set(vXZ, vY, vXZ);
    ventriclesGroup.rotation.y = ventContract * 0.032; // Gentle physiological apex wringing motion

    // Mild arterial pulse expansion in Aorta & Pulmonary Trunk during ejection
    let vesselPulse = 0;
    if (cycle >= 0.2 && cycle < 0.52) {
      vesselPulse = Math.sin(((cycle - 0.2) / 0.32) * Math.PI);
    }
    const gScale = 1 + vesselPulse * 0.024;
    greatVesselsGroup.scale.set(gScale, 1 + vesselPulse * 0.008, gScale);
  };

  return {
    group,
    parts,
    structures: HEART_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
