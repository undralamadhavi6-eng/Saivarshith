import * as THREE from 'three';

export interface OrganStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface LungsSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DLungs {
  group: THREE.Group;
  parts: LungsSubPart[];
  structures: OrganStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number) => void;
}

export const LUNG_STRUCTURES: OrganStructureInfo[] = [
  {
    id: 'trachea',
    name: 'Trachea & Cartilage Rings',
    latin: 'Trachea (Cartilagines tracheales)',
    role: 'Primary Conducting Airway',
    description:
      'Flexible windpipe reinforced by 16–20 C-shaped hyaline cartilage rings that keep the airway open during negative-pressure inhalation.',
    anchorLocal: new THREE.Vector3(0, 0.92, 0.14),
    color: '#f5d0a9',
  },
  {
    id: 'right-lung',
    name: 'Right Lung (3 Lobes)',
    latin: 'Pulmo dexter',
    role: 'Superior, Middle & Inferior Lobes',
    description:
      'Divided by horizontal and oblique fissures into three lobes. Slightly wider and shorter than the left lung to accommodate the liver dome beneath.',
    anchorLocal: new THREE.Vector3(-0.62, 0.08, 0.36),
    color: '#fb7185',
  },
  {
    id: 'left-lung',
    name: 'Left Lung (2 Lobes)',
    latin: 'Pulmo sinister',
    role: 'Superior & Inferior Lobes',
    description:
      'Divided by an oblique fissure into two lobes and sculpted medially with the cardiac notch to cradle the left-tilted heart.',
    anchorLocal: new THREE.Vector3(0.62, 0.08, 0.34),
    color: '#f43f5e',
  },
  {
    id: 'right-bronchus',
    name: 'Right Main Bronchus',
    latin: 'Bronchus principalis dexter',
    role: 'Right Lung Airway Conduit',
    description:
      'Wider, shorter, and more vertically angled branch splitting from the carina to supply the three right pulmonary lobes.',
    anchorLocal: new THREE.Vector3(-0.24, 0.34, 0.08),
    color: '#e2e8f0',
  },
  {
    id: 'left-bronchus',
    name: 'Left Main Bronchus',
    latin: 'Bronchus principalis sinister',
    role: 'Left Lung Airway Conduit',
    description:
      'Longer and more horizontal primary airway passing beneath the aortic arch to enter the left pulmonary hilum.',
    anchorLocal: new THREE.Vector3(0.26, 0.3, 0.08),
    color: '#cbd5e1',
  },
  {
    id: 'bronchial-branches',
    name: 'Bronchial Tree & Alveolar Ducts',
    latin: 'Arbor bronchialis',
    role: 'Intrapulmonary Air Distribution',
    description:
      'Lobar and segmental bronchi subdivide repeatedly into bronchioles and ~300–500 million alveoli where O₂ and CO₂ diffuse across capillary membranes.',
    anchorLocal: new THREE.Vector3(-0.46, -0.22, 0.28),
    color: '#38bdf8',
  },
  {
    id: 'cardiac-notch',
    name: 'Cardiac Notch & Lingula',
    latin: 'Incisura cardiaca pulmonis sinistri',
    role: 'Pericardial Recess',
    description:
      'Smooth medial-anterior indentation along the left lung border providing anatomical space for the apex of the beating heart.',
    anchorLocal: new THREE.Vector3(0.32, -0.26, 0.3),
    color: '#fda4af',
  },
  {
    id: 'diaphragm',
    name: 'Diaphragm',
    latin: 'Diaphragma',
    role: 'Primary Muscle of Respiration',
    description:
      'Dome-shaped musculotendinous partition that contracts downward during inspiration to expand thoracic volume and draw fresh air into the lungs.',
    anchorLocal: new THREE.Vector3(0, -0.78, 0.25),
    color: '#06b6d4',
  },
];

function createLungParenchymaTextures(maxAnisotropy: number) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Healthy pinkish-red visceral pleural gradient
    const grad = cCtx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#dc7b84');
    grad.addColorStop(0.45, '#c95f6b');
    grad.addColorStop(1, '#b44858');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 512, 512);

    // Subtle organic lobular mottling (secondary pulmonary lobules)
    for (let i = 0; i < 220; i++) {
      const cx = (i * 73) % 512;
      const cy = (i * 139) % 512;
      const rad = 14 + (i % 18);

      const g = cCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(242, 168, 174, 0.28)' : 'rgba(150, 52, 68, 0.25)');
      g.addColorStop(1, 'rgba(200, 95, 108, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      cCtx.fill();

      // Interlobular septa polygon-like hairline markings
      cCtx.strokeStyle = 'rgba(110, 35, 48, 0.22)';
      cCtx.lineWidth = 1;
      cCtx.beginPath();
      cCtx.arc(cx, cy, rad * 0.85, 0, Math.PI * 1.4);
      cCtx.stroke();

      bCtx.strokeStyle = 'rgba(45, 45, 45, 0.35)';
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      bCtx.arc(cx, cy, rad * 0.85, 0, Math.PI * 1.4);
      bCtx.stroke();
    }

    // Fine subpleural capillary filigree
    for (let k = 0; k < 40; k++) {
      const sx = (k * 91) % 512;
      const sy = (k * 57) % 512;
      cCtx.strokeStyle = k % 3 === 0 ? 'rgba(92, 118, 178, 0.28)' : 'rgba(165, 34, 52, 0.28)';
      cCtx.lineWidth = 1.2;
      cCtx.beginPath();
      cCtx.moveTo(sx, sy);
      cCtx.quadraticCurveTo((sx + 28) % 512, (sy + 19) % 512, (sx + 54) % 512, (sy + 48) % 512);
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

function buildSculptedLungGeometry(
  side: 'right' | 'left',
  highDetail: boolean,
): THREE.BufferGeometry {
  // Anatomical convention: Right lung sits at -x in anterior viewer space; Left lung sits at +x
  const isRight = side === 'right';
  const dir = isRight ? -1 : 1;

  const segW = highDetail ? 56 : 24;
  const segH = highDetail ? 48 : 20;
  const geo = new THREE.SphereGeometry(0.56, segW, segH);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const c = new THREE.Color();

  const cRosyTop = new THREE.Color(0xe58e96);
  const cMidPink = new THREE.Color(0xc95e6b);
  const cDeepRed = new THREE.Color(0x9a3748);
  const cFissure = new THREE.Color(0x581622);

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Conical dome tapering smoothly toward apex (+y), flaring out toward diaphragmatic base (-y)
    const normY = THREE.MathUtils.clamp((v.y + 0.56) / 1.12, 0, 1); // 0 = base, 1 = apex
    const apexTaper = 1 - Math.pow(normY, 1.45) * 0.62;
    v.x *= (isRight ? 0.98 : 0.88) * apexTaper;
    v.z *= 0.88 * (0.65 + 0.45 * (1 - normY * 0.6));
    v.y *= isRight ? 1.38 : 1.44;

    // Flatten medial mediastinal surface facing the midline trachea/heart
    const isMedial = (isRight && v.x > 0) || (!isRight && v.x < 0);
    if (isMedial) {
      v.x *= 0.34;
    }

    // Concave diaphragmatic base (arched upward underneath)
    if (v.y < -0.45) {
      const distFromEdge = Math.max(0, 0.42 - Math.hypot(v.x, v.z));
      v.y = -0.52 + (v.y + 0.45) * 0.32 + distFromEdge * 0.32;
    }

    // Left Lung Cardiac Notch (anterior-medial indentation at lower half)
    if (!isRight && v.x < 0.08 && v.z > -0.1 && v.y < 0.08 && v.y > -0.62) {
      const notchFactor =
        Math.exp(-Math.pow((v.y + 0.25) / 0.26, 2)) *
        THREE.MathUtils.clamp((0.12 - v.x) * 3.5, 0, 1);
      v.x += notchFactor * 0.19;
    }

    // Anatomical Fissures (deep carved grooves separating pulmonary lobes)
    let fissureGroove = 0;
    // Oblique fissure present in both lungs (slopes downward from posterior-superior to anterior-inferior)
    const obliquePlane = v.y + 0.12 - v.z * 0.72;
    const obliqueDist = Math.abs(obliquePlane);
    if (obliqueDist < 0.055) {
      fissureGroove = Math.max(fissureGroove, 1 - obliqueDist / 0.055);
    }

    // Horizontal fissure in Right Lung only (anterior/lateral from mid-level)
    if (isRight && v.z > -0.15) {
      const horizDist = Math.abs(v.y - 0.06);
      if (horizDist < 0.048) {
        const frontFade = THREE.MathUtils.clamp((v.z + 0.15) * 3.0, 0, 1);
        fissureGroove = Math.max(fissureGroove, (1 - horizDist / 0.048) * frontFade);
      }
    }

    // Carve fissure inward along surface vector
    if (fissureGroove > 0) {
      const indent = fissureGroove * 0.055;
      const len = Math.hypot(v.x, v.z) || 1;
      v.x -= (v.x / len) * indent;
      v.z -= (v.z / len) * indent;
    }

    // Subtle organic surface undulation
    const ripple = Math.sin(v.y * 12 + v.z * 9) * 0.006;
    v.x += dir * ripple;

    pos.setXYZ(i, v.x, v.y, v.z);

    // Natural pinkish-red gradient + darker crimson along hilar/basal crevices and fissures
    c.copy(cMidPink).lerp(cRosyTop, normY * 0.75);
    if (v.y < -0.35 || isMedial) {
      c.lerp(cDeepRed, 0.35);
    }
    if (fissureGroove > 0.1) {
      c.lerp(cFissure, Math.min(0.85, fissureGroove * 0.9));
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedLungs(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DLungs {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const parts: LungsSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createLungParenchymaTextures(maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const lungMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.016,
    roughness: 0.36,
    metalness: 0.03,
    clearcoat: 0.72,
    clearcoatRoughness: 0.24,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xffd6dc),
    emissive: new THREE.Color(0x3a0f18),
    emissiveIntensity: 0.22,
  });

  const cartilageMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8dcc8,
    roughness: 0.32,
    metalness: 0.04,
    clearcoat: 0.65,
    emissive: new THREE.Color(0x3b2d22),
    emissiveIntensity: 0.18,
  });

  const airwayMucosaMat = new THREE.MeshPhysicalMaterial({
    color: 0xb95866,
    roughness: 0.44,
    clearcoat: 0.45,
    emissive: new THREE.Color(0x3a1019),
    emissiveIntensity: 0.2,
  });

  const pulmonaryVeinMat = new THREE.MeshPhysicalMaterial({
    color: 0xd1364b,
    roughness: 0.28,
    clearcoat: 0.75,
  });

  const pulmonaryArteryMat = new THREE.MeshPhysicalMaterial({
    color: 0x4b74a8,
    roughness: 0.3,
    clearcoat: 0.75,
  });

  const diaphragmMat = new THREE.MeshPhysicalMaterial({
    color: 0x8f2938,
    roughness: 0.48,
    clearcoat: 0.4,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
  });

  materials.push(
    lungMat,
    cartilageMat,
    airwayMucosaMat,
    pulmonaryVeinMat,
    pulmonaryArteryMat,
    diaphragmMat,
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

  // Animated breathing containers
  const rightLungRig = new THREE.Group();
  const leftLungRig = new THREE.Group();
  const tracheaGroup = new THREE.Group();
  const bronchiGroup = new THREE.Group();
  group.add(rightLungRig, leftLungRig, tracheaGroup, bronchiGroup);

  // 1. Trachea with C-shaped Hyaline Cartilage Rings
  const tracheaTubeGeo = new THREE.CylinderGeometry(0.115, 0.112, 0.92, highDetail ? 20 : 12);
  const tracheaTube = new THREE.Mesh(tracheaTubeGeo, airwayMucosaMat);
  tracheaTube.position.set(0, 0.86, 0);
  geometries.push(tracheaTubeGeo);
  tracheaGroup.add(tracheaTube);

  const ringCount = highDetail ? 14 : 7;
  const ringGeo = new THREE.TorusGeometry(0.116, 0.02, highDetail ? 10 : 6, highDetail ? 22 : 12);
  geometries.push(ringGeo);
  for (let i = 0; i < ringCount; i++) {
    const ring = new THREE.Mesh(ringGeo, cartilageMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.46 + i * (0.8 / ringCount), 0.005);
    tracheaGroup.add(ring);
  }

  registerPart(
    group,
    tracheaGroup,
    'trachea',
    'Trachea & Hyaline Cartilage Rings',
    new THREE.Vector3(0, 0.65, 0),
  );

  // 2. Right & Left Main Bronchi + Intrapulmonary Bronchial Tree
  const buildBronchusTube = (
    pts: THREE.Vector3[],
    rStart: number,
    rEnd: number,
    targetGroup: THREE.Group,
    withRings: boolean,
  ) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tGeo = new THREE.TubeGeometry(curve, highDetail ? 18 : 10, (rStart + rEnd) * 0.5, highDetail ? 12 : 8, false);
    geometries.push(tGeo);
    targetGroup.add(new THREE.Mesh(tGeo, airwayMucosaMat));

    if (withRings && highDetail) {
      for (let k = 1; k <= 4; k++) {
        const pt = curve.getPointAt(k / 5);
        const tan = curve.getTangentAt(k / 5);
        const cRing = new THREE.Mesh(
          new THREE.TorusGeometry(rStart * 0.95, 0.014, 8, 16),
          cartilageMat,
        );
        cRing.position.copy(pt);
        cRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
        geometries.push(cRing.geometry);
        targetGroup.add(cRing);
      }
    }
  };

  // Right Main Bronchus + Right Lobar/Segmental Branches
  const rightBronchusGroup = new THREE.Group();
  buildBronchusTube(
    [
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(-0.16, 0.3, 0),
      new THREE.Vector3(-0.34, 0.16, 0),
    ],
    0.085,
    0.068,
    rightBronchusGroup,
    true,
  );
  registerPart(
    bronchiGroup,
    rightBronchusGroup,
    'right-bronchus',
    'Right Main Bronchus',
    new THREE.Vector3(-0.22, 0.35, 0.15),
  );

  // Left Main Bronchus
  const leftBronchusGroup = new THREE.Group();
  buildBronchusTube(
    [
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(0.18, 0.28, 0),
      new THREE.Vector3(0.4, 0.14, 0),
    ],
    0.08,
    0.065,
    leftBronchusGroup,
    true,
  );
  registerPart(
    bronchiGroup,
    leftBronchusGroup,
    'left-bronchus',
    'Left Main Bronchus',
    new THREE.Vector3(0.22, 0.35, 0.15),
  );

  // Intrapulmonary Bronchial Tree (visible when exploding layers or switching wireframe)
  const treeGroup = new THREE.Group();
  const branchPaths: [THREE.Vector3[], number][] = [
    // Right superior, middle, inferior bronchioles
    [[new THREE.Vector3(-0.34, 0.16, 0), new THREE.Vector3(-0.48, 0.34, 0.04), new THREE.Vector3(-0.56, 0.5, 0.02)], 0.042],
    [[new THREE.Vector3(-0.34, 0.16, 0), new THREE.Vector3(-0.56, 0.04, 0.12), new THREE.Vector3(-0.68, -0.04, 0.16)], 0.038],
    [[new THREE.Vector3(-0.34, 0.16, 0), new THREE.Vector3(-0.46, -0.16, -0.04), new THREE.Vector3(-0.58, -0.44, -0.06)], 0.04],
    // Left superior & inferior bronchioles
    [[new THREE.Vector3(0.4, 0.14, 0), new THREE.Vector3(0.52, 0.34, 0.04), new THREE.Vector3(0.58, 0.48, 0.02)], 0.04],
    [[new THREE.Vector3(0.4, 0.14, 0), new THREE.Vector3(0.54, -0.14, -0.04), new THREE.Vector3(0.64, -0.42, -0.04)], 0.04],
    [[new THREE.Vector3(0.4, 0.14, 0), new THREE.Vector3(0.56, -0.02, 0.16), new THREE.Vector3(0.62, -0.16, 0.22)], 0.034],
  ];
  branchPaths.forEach(([pts, rad]) => buildBronchusTube(pts, rad, rad * 0.65, treeGroup, false));
  registerPart(
    bronchiGroup,
    treeGroup,
    'bronchial-branches',
    'Intrapulmonary Bronchial Branches',
    new THREE.Vector3(0, 0.1, 0.45),
  );

  // 3. Right Lung (3 Lobes) + Superficial Subpleural Vessels
  const rightLungGeo = buildSculptedLungGeometry('right', highDetail);
  geometries.push(rightLungGeo);
  const rightLungMesh = new THREE.Mesh(rightLungGeo, lungMat);
  rightLungMesh.position.set(-0.44, -0.06, 0);

  if (highDetail) {
    // Subpleural vascular filigree hugging Right Lung anterior surface
    const rVessels: [THREE.Vector3[], THREE.Material][] = [
      [
        [
          new THREE.Vector3(0.06, 0.12, 0.18),
          new THREE.Vector3(-0.08, 0.2, 0.32),
          new THREE.Vector3(-0.22, 0.32, 0.28),
        ],
        pulmonaryArteryMat,
      ],
      [
        [
          new THREE.Vector3(0.04, 0.06, 0.2),
          new THREE.Vector3(-0.14, -0.08, 0.38),
          new THREE.Vector3(-0.26, -0.32, 0.3),
        ],
        pulmonaryVeinMat,
      ],
    ];
    rVessels.forEach(([pts, mat]) => {
      const cGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.011, 6, false);
      geometries.push(cGeo);
      rightLungMesh.add(new THREE.Mesh(cGeo, mat));
    });
  }

  registerPart(
    rightLungRig,
    rightLungMesh,
    'right-lung',
    'Right Lung (Superior, Middle & Inferior Lobes)',
    new THREE.Vector3(-0.58, 0, 0),
  );

  // 4. Left Lung (2 Lobes + Cardiac Notch) + Subpleural Vessels
  const leftLungGeo = buildSculptedLungGeometry('left', highDetail);
  geometries.push(leftLungGeo);
  const leftLungMesh = new THREE.Mesh(leftLungGeo, lungMat);
  leftLungMesh.position.set(0.44, -0.06, 0);

  if (highDetail) {
    const lVessels: [THREE.Vector3[], THREE.Material][] = [
      [
        [
          new THREE.Vector3(-0.06, 0.14, 0.16),
          new THREE.Vector3(0.1, 0.22, 0.3),
          new THREE.Vector3(0.24, 0.32, 0.25),
        ],
        pulmonaryArteryMat,
      ],
      [
        [
          new THREE.Vector3(-0.04, 0.04, 0.18),
          new THREE.Vector3(0.16, -0.1, 0.34),
          new THREE.Vector3(0.26, -0.32, 0.26),
        ],
        pulmonaryVeinMat,
      ],
    ];
    lVessels.forEach(([pts, mat]) => {
      const cGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.011, 6, false);
      geometries.push(cGeo);
      leftLungMesh.add(new THREE.Mesh(cGeo, mat));
    });
  }

  registerPart(
    leftLungRig,
    leftLungMesh,
    'left-lung',
    'Left Lung (2 Lobes & Cardiac Notch)',
    new THREE.Vector3(0.58, 0, 0),
  );

  // 5. Diaphragm Muscle Dome beneath lungs
  const diagGeo = new THREE.SphereGeometry(
    1.05,
    highDetail ? 36 : 16,
    highDetail ? 18 : 10,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.42,
  );
  diagGeo.scale(1.02, 0.32, 0.62);
  geometries.push(diagGeo);
  const diaphragmMesh = new THREE.Mesh(diagGeo, diaphragmMat);
  diaphragmMesh.position.set(0, -0.82, 0);
  registerPart(
    group,
    diaphragmMesh,
    'diaphragm',
    'Diaphragm (Ventilatory Bellows)',
    new THREE.Vector3(0, -0.55, 0),
  );

  // Smooth, realistic continuous physiological breathing (~15 breaths/min)
  const animate = (elapsed: number) => {
    // 0 -> 1 inspiration, 1 -> 0 smooth passive expiration
    const breathPhase = 0.5 - 0.5 * Math.cos(elapsed * 1.55);
    const expandXZ = 1 + breathPhase * 0.068;
    const expandY = 1 + breathPhase * 0.036;

    rightLungRig.scale.set(expandXZ, expandY, expandXZ);
    leftLungRig.scale.set(expandXZ, expandY, expandXZ);
    bronchiGroup.scale.set(1 + breathPhase * 0.025, 1 + breathPhase * 0.015, 1 + breathPhase * 0.025);

    // Diaphragm gently flattens/descends on inhalation
    diaphragmMesh.position.y = -0.82 - breathPhase * 0.065;
    diaphragmMesh.scale.y = 1 - breathPhase * 0.12;
  };

  return {
    group,
    parts,
    structures: LUNG_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
