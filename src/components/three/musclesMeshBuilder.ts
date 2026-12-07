import * as THREE from 'three';

export type MusclesViewMode = 'system' | 'micro-fiber';

export interface MuscleStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface MuscleSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DMuscles {
  group: THREE.Group;
  systemGroup: THREE.Group;
  microFiberGroup: THREE.Group;
  parts: MuscleSubPart[];
  structures: MuscleStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: MusclesViewMode, internalView?: boolean) => void;
}

export const MUSCLE_STRUCTURES: MuscleStructureInfo[] = [
  {
    id: 'deltoid-trapezius',
    name: 'Deltoid & Trapezius',
    latin: 'Musculus deltoideus & Trapezius',
    role: 'Shoulder Abduction & Scapular Stabilization',
    description:
      'Multipennate deltoid elevates the arm across all planes while the diamond-shaped trapezius elevates, retracts, and rotates the scapula.',
    anchorLocal: new THREE.Vector3(-0.46, 0.72, 0.14),
    color: '#ef4444',
  },
  {
    id: 'pectoralis-abs',
    name: 'Pectoralis Major, Rectus Abdominis & External Oblique',
    latin: 'Pectoralis major, Rectus abdominis & Obliquus externus',
    role: 'Anterior Chest Drive & Core Flexion',
    description:
      'Fan-shaped pectoralis adducts the humerus; segmented rectus abdominis flexes the spine while external obliques rotate and stabilize the trunk.',
    anchorLocal: new THREE.Vector3(0.18, 0.36, 0.24),
    color: '#f87171',
  },
  {
    id: 'arms-muscles',
    name: 'Biceps Brachii, Triceps Brachii & Forearm Muscles',
    latin: 'Biceps/Triceps brachii & Antebrachii',
    role: 'Elbow Flexion, Extension & Grip Dexterity',
    description:
      'Anterior biceps flexes and supinates the elbow against posterior triceps extension while layered forearm flexors and extensors power wrist and finger motion.',
    anchorLocal: new THREE.Vector3(0.56, 0.36, 0.14),
    color: '#dc2626',
  },
  {
    id: 'back-glutes',
    name: 'Latissimus Dorsi & Gluteal Muscles',
    latin: 'Latissimus dorsi & Gluteus maximus/medius',
    role: 'Posterior Pull & Upright Hip Power',
    description:
      'Broad latissimus dorsi extends and adducts the shoulder while powerful gluteal muscles extend the hip and stabilize the pelvis during gait.',
    anchorLocal: new THREE.Vector3(0.0, 0.1, -0.22),
    color: '#b91c1c',
  },
  {
    id: 'thigh-muscles',
    name: 'Quadriceps & Hamstrings',
    latin: 'Quadriceps femoris & Ischiocrurales',
    role: 'Knee Extension & Posterior Hip Drive',
    description:
      'Four anterior quadriceps heads straighten the knee and stabilize the patella, opposing the three posterior hamstring muscles.',
    anchorLocal: new THREE.Vector3(-0.22, -0.36, 0.2),
    color: '#fb7185',
  },
  {
    id: 'lower-leg-tendons',
    name: 'Gastrocnemius, Soleus, Tibialis Anterior & Tendons',
    latin: 'Triceps surae, Tibialis anterior & Tendo calcaneus',
    role: 'Ankle Propulsion & Collagen Tendon Attachments',
    description:
      'Calf gastrocnemius and deep soleus converge into the thick Achilles tendon to plantarflex the foot, counterbalanced anteriorly by tibialis anterior.',
    anchorLocal: new THREE.Vector3(0.2, -0.84, 0.14),
    color: '#fda4af',
  },
  {
    id: 'cardiac-smooth',
    name: 'Cardiac Muscle & Smooth Muscle',
    latin: 'Myocardium & Textus muscularis nonstriatus',
    role: 'Involuntary Visceral & Myocardial Contraction',
    description:
      'Visible in Internal View: branched striated cardiac myocardium drives blood circulation while non-striated smooth muscle powers intestinal peristalsis.',
    anchorLocal: new THREE.Vector3(0.06, 0.56, 0.08),
    color: '#f43f5e',
  },
  {
    id: 'fiber-sarcomere',
    name: 'Fascicles, Muscle Fibers, Myofibrils & Sarcomeres',
    latin: 'Fasciculi, Myofibrillae & Sarcomera',
    role: 'Microscopic Actin-Myosin Contractile Engine',
    description:
      'Inspect in Fiber/Sarcomere mode: bundled muscle fascicles unfold into individual multinucleated muscle fibers, myofibrils, and Z-disc-bounded actin/myosin sarcomeres.',
    anchorLocal: new THREE.Vector3(0.0, 0.0, 0.42),
    color: '#fef08a',
  },
];

function createStriatedMuscleTextures(highDetail: boolean, maxAnisotropy: number) {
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
    const grad = cCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#c86064'); // Tendon-muscle junction warmth
    grad.addColorStop(0.18, '#a3232c');
    grad.addColorStop(0.5, '#8f1b24');
    grad.addColorStop(0.82, '#a3232c');
    grad.addColorStop(1.0, '#cfa098');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Dense longitudinal muscle fiber striae
    const fibers = highDetail ? 140 : 60;
    for (let i = 0; i < fibers; i++) {
      const x = (i / fibers) * size;
      cCtx.strokeStyle = i % 2 === 0 ? 'rgba(220, 96, 98, 0.34)' : 'rgba(72, 12, 18, 0.38)';
      cCtx.lineWidth = (size / fibers) * 0.58;
      cCtx.beginPath();
      cCtx.moveTo(x, 0);
      cCtx.lineTo(x, size);
      cCtx.stroke();

      bCtx.strokeStyle = i % 2 === 0 ? 'rgba(215,215,215,0.45)' : 'rgba(50,50,50,0.45)';
      bCtx.lineWidth = (size / fibers) * 0.55;
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x, size);
      bCtx.stroke();
    }

    // Subtle transverse sarcomere micro-banding
    const bands = highDetail ? 96 : 40;
    for (let y = 0; y < bands; y++) {
      const py = (y / bands) * size;
      cCtx.strokeStyle = 'rgba(255, 224, 220, 0.08)';
      cCtx.lineWidth = 1;
      cCtx.beginPath();
      cCtx.moveTo(0, py);
      cCtx.lineTo(size, py);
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

export function buildSculptedMuscles(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DMuscles {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const systemGroup = new THREE.Group();
  const microFiberGroup = new THREE.Group();
  group.add(systemGroup, microFiberGroup);

  const parts: MuscleSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createStriatedMuscleTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const superficialMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.022,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.62,
    clearcoatRoughness: 0.24,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xfca5a5),
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const deepMuscleMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.018,
    color: 0xd94854,
    roughness: 0.32,
    clearcoat: 0.68,
  });

  const tendonMat = new THREE.MeshPhysicalMaterial({
    color: 0xeae5dc,
    roughness: 0.36,
    clearcoat: 0.58,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xffffff),
  });

  const smoothMuscleMat = new THREE.MeshPhysicalMaterial({
    color: 0xe68882,
    roughness: 0.36,
    clearcoat: 0.7,
  });

  const myosinMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    roughness: 0.28,
    clearcoat: 0.72,
  });

  const actinMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.28,
    clearcoat: 0.72,
  });

  materials.push(superficialMat, deepMuscleMat, tendonMat, smoothMuscleMat, myosinMat, actinMat);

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

  const makeBelly = (
    rx: number,
    ry: number,
    rz: number,
    px: number,
    py: number,
    pz: number,
    rzAng = 0,
    mat: THREE.Material = superficialMat,
    target: THREE.Group,
  ) => {
    const g = new THREE.SphereGeometry(1, highDetail ? 20 : 10, highDetail ? 16 : 8);
    g.scale(rx, ry, rz);
    geometries.push(g);
    const m = new THREE.Mesh(g, mat);
    m.position.set(px, py, pz);
    m.rotation.z = rzAng;
    target.add(m);
    return m;
  };

  // ================= 1. HEAD/NECK/SHOULDER (DELTOID & TRAPEZIUS) =================
  const shoulderGroup = new THREE.Group();
  // Cranial/facial muscular mask base + Sternocleidomastoid
  makeBelly(0.16, 0.21, 0.17, 0, 1.12, 0.02, 0, deepMuscleMat, shoulderGroup);
  makeBelly(0.032, 0.16, 0.03, -0.07, 0.9, 0.07, 0.26, deepMuscleMat, shoulderGroup);
  makeBelly(0.032, 0.16, 0.03, 0.07, 0.9, 0.07, -0.26, deepMuscleMat, shoulderGroup);
  // Trapezius upper hood
  makeBelly(0.24, 0.18, 0.13, 0, 0.82, -0.09, 0, superficialMat, shoulderGroup);
  // Bilateral Deltoids
  makeBelly(0.125, 0.14, 0.125, -0.37, 0.72, 0.01, -0.35, superficialMat, shoulderGroup);
  makeBelly(0.125, 0.14, 0.125, 0.37, 0.72, 0.01, 0.35, superficialMat, shoulderGroup);
  registerPart(systemGroup, shoulderGroup, 'deltoid-trapezius', 'Deltoid & Trapezius', new THREE.Vector3(0, 0.32, 0));

  // ================= 2. ANTERIOR TORSO (PECTORALIS, RECTUS ABDOMINIS, OBLIQUES) =================
  const torsoFrontGroup = new THREE.Group();
  // Pectoralis Major pair + sternal tendon attachment
  makeBelly(0.185, 0.14, 0.095, -0.15, 0.65, 0.14, -0.18, superficialMat, torsoFrontGroup);
  makeBelly(0.185, 0.14, 0.095, 0.15, 0.65, 0.14, 0.18, superficialMat, torsoFrontGroup);
  makeBelly(0.035, 0.24, 0.03, 0, 0.6, 0.16, 0, tendonMat, torsoFrontGroup); // Linea alba / sternum tendon
  // Segmented Rectus Abdominis (4 pairs of bellies + tendinous intersections)
  for (let row = 0; row < 4; row++) {
    const ry = 0.44 - row * 0.11;
    makeBelly(0.068, 0.048, 0.048, -0.075, ry, 0.155, 0, superficialMat, torsoFrontGroup);
    makeBelly(0.068, 0.048, 0.048, 0.075, ry, 0.155, 0, superficialMat, torsoFrontGroup);
  }
  // External Obliques flanking torso
  makeBelly(0.08, 0.22, 0.11, -0.22, 0.28, 0.07, -0.12, superficialMat, torsoFrontGroup);
  makeBelly(0.08, 0.22, 0.11, 0.22, 0.28, 0.07, 0.12, superficialMat, torsoFrontGroup);
  registerPart(systemGroup, torsoFrontGroup, 'pectoralis-abs', 'Pectoralis Major, Rectus Abdominis & Obliques', new THREE.Vector3(0, 0.1, 0.38));

  // ================= 3. ARMS (BICEPS, TRICEPS, FOREARM MUSCLES & TENDONS) =================
  const armsGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    const sx = side * 0.43;
    // Biceps Brachii (anterior) & Triceps Brachii (posterior)
    makeBelly(0.072, 0.18, 0.072, sx, 0.44, 0.045, side * -0.1, superficialMat, armsGroup);
    makeBelly(0.078, 0.19, 0.072, sx, 0.44, -0.045, side * -0.1, deepMuscleMat, armsGroup);
    // Forearm flexors/extensors + distal wrist tendons
    makeBelly(0.062, 0.19, 0.062, sx + side * 0.06, 0.12, 0.01, side * -0.16, superficialMat, armsGroup);
    makeBelly(0.032, 0.12, 0.025, sx + side * 0.09, -0.06, 0.01, side * -0.16, tendonMat, armsGroup);
  });
  registerPart(systemGroup, armsGroup, 'arms-muscles', 'Biceps, Triceps & Forearm Muscles', new THREE.Vector3(0.35, 0.05, 0));

  // ================= 4. POSTERIOR BACK & GLUTEALS (LATISSIMUS DORSI & GLUTEUS) =================
  const backGroup = new THREE.Group();
  makeBelly(0.2, 0.24, 0.085, -0.14, 0.46, -0.11, 0.22, superficialMat, backGroup);
  makeBelly(0.2, 0.24, 0.085, 0.14, 0.46, -0.11, -0.22, superficialMat, backGroup);
  // Thoracolumbar fascia tendon diamond
  makeBelly(0.11, 0.18, 0.04, 0, 0.24, -0.14, 0, tendonMat, backGroup);
  // Gluteal Muscles
  makeBelly(0.14, 0.16, 0.125, -0.14, -0.02, -0.11, 0, superficialMat, backGroup);
  makeBelly(0.14, 0.16, 0.125, 0.14, -0.02, -0.11, 0, superficialMat, backGroup);
  registerPart(systemGroup, backGroup, 'back-glutes', 'Latissimus Dorsi & Gluteal Muscles', new THREE.Vector3(0, 0, -0.38));

  // ================= 5. THIGHS (QUADRICEPS & HAMSTRINGS) =================
  const thighsGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    const lx = side * 0.17;
    // Quadriceps (Rectus femoris, Vastus lateralis & medialis)
    makeBelly(0.075, 0.27, 0.075, lx, -0.34, 0.07, 0, superficialMat, thighsGroup);
    makeBelly(0.068, 0.24, 0.07, lx + side * 0.065, -0.32, 0.02, side * 0.08, superficialMat, thighsGroup);
    makeBelly(0.058, 0.22, 0.065, lx - side * 0.055, -0.38, 0.04, 0, deepMuscleMat, thighsGroup);
    // Hamstrings posterior
    makeBelly(0.088, 0.27, 0.082, lx, -0.35, -0.055, 0, deepMuscleMat, thighsGroup);
    // Patellar tendon
    makeBelly(0.036, 0.09, 0.025, lx, -0.62, 0.07, 0, tendonMat, thighsGroup);
  });
  registerPart(systemGroup, thighsGroup, 'thigh-muscles', 'Quadriceps & Hamstrings', new THREE.Vector3(0, -0.2, 0.22));

  // ================= 6. LOWER LEGS (GASTROCNEMIUS, SOLEUS, TIBIALIS ANTERIOR & ACHILLES TENDON) =================
  const calvesGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    const lx = side * 0.17;
    // Tibialis Anterior (anterior shin)
    makeBelly(0.052, 0.22, 0.055, lx - side * 0.02, -0.84, 0.045, 0, superficialMat, calvesGroup);
    // Gastrocnemius medial/lateral heads + deep Soleus
    makeBelly(0.078, 0.18, 0.075, lx, -0.82, -0.055, 0, superficialMat, calvesGroup);
    makeBelly(0.068, 0.2, 0.06, lx, -0.9, -0.04, 0, deepMuscleMat, calvesGroup);
    // Thick white Achilles Tendon
    makeBelly(0.024, 0.16, 0.022, lx, -1.06, -0.05, 0, tendonMat, calvesGroup);
  });
  registerPart(systemGroup, calvesGroup, 'lower-leg-tendons', 'Gastrocnemius, Soleus, Tibialis Anterior & Achilles Tendon', new THREE.Vector3(0, -0.4, 0.1));

  // ================= 7. CARDIAC & SMOOTH MUSCLE (INTERNAL ORGANS) =================
  const internalMuscleGroup = new THREE.Group();
  const cardGeo = new THREE.SphereGeometry(0.11, 16, 14);
  cardGeo.scale(0.88, 1.15, 0.82);
  const cardMesh = new THREE.Mesh(cardGeo, deepMuscleMat);
  cardMesh.position.set(0.05, 0.62, 0.04);
  cardMesh.rotation.z = 0.24;

  // Coiled Visceral Smooth Muscle Loop (GI tract wall)
  const smoothCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.34, 0.02),
    new THREE.Vector3(0.08, 0.28, 0.04),
    new THREE.Vector3(-0.07, 0.2, 0.04),
    new THREE.Vector3(0.09, 0.12, 0.03),
  ]);
  const smoothGeo = new THREE.TubeGeometry(smoothCurve, 22, 0.042, 10, false);
  geometries.push(cardGeo, smoothGeo);
  internalMuscleGroup.add(cardMesh, new THREE.Mesh(smoothGeo, smoothMuscleMat));
  registerPart(systemGroup, internalMuscleGroup, 'cardiac-smooth', 'Cardiac & Visceral Smooth Muscle', new THREE.Vector3(0, 0.15, -0.1));

  // ================= 8. MICROSCOPIC FASCICLES, MYOFIBRILS & SARCOMERES =================
  // Telescoping Muscle Belly -> Epimysium -> Fascicle Bundles -> Muscle Fiber -> Myofibril -> Actin/Myosin Sarcomere!
  const bellyCutGeo = new THREE.CylinderGeometry(0.46, 0.42, 0.75, highDetail ? 28 : 14);
  bellyCutGeo.rotateZ(Math.PI / 2);
  const epimysiumGeo = new THREE.CylinderGeometry(0.48, 0.44, 0.72, highDetail ? 28 : 14, 1, true);
  epimysiumGeo.rotateZ(Math.PI / 2);
  geometries.push(bellyCutGeo, epimysiumGeo);

  const bellyCut = new THREE.Mesh(bellyCutGeo, deepMuscleMat);
  bellyCut.position.set(-0.62, 0, 0);
  const epiSheath = new THREE.Mesh(epimysiumGeo, tendonMat);
  epiSheath.position.set(-0.62, 0, 0);
  microFiberGroup.add(bellyCut, epiSheath);

  // Emerging Muscle Fascicles
  const fascOffsets: [number, number][] = [
    [0, 0],
    [0, 0.22],
    [0, -0.22],
    [0.2, 0.1],
    [-0.2, -0.1],
  ];
  fascOffsets.forEach(([fy, fz], idx) => {
    const len = idx === 0 ? 0.85 : 0.48;
    const fg = new THREE.CylinderGeometry(0.088, 0.088, len, 14);
    fg.rotateZ(Math.PI / 2);
    geometries.push(fg);
    const fm = new THREE.Mesh(fg, superficialMat);
    fm.position.set(-0.2 + len * 0.35, fy, fz);
    microFiberGroup.add(fm);
  });

  // Telescoped Muscle Fiber -> Myofibril -> Sarcomere (Z-discs + thick myosin + thin actin filaments)
  const fiberGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.62, 14);
  fiberGeo.rotateZ(Math.PI / 2);
  geometries.push(fiberGeo);
  const fiberMesh = new THREE.Mesh(fiberGeo, deepMuscleMat);
  fiberMesh.position.set(0.32, 0, 0);
  microFiberGroup.add(fiberMesh);

  // Sarcomere repeating Z-discs + thick Myosin & thin Actin filaments extending rightward
  [-0.1, 0.25, 0.6].forEach((zx) => {
    const zDiscGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.016, 16);
    zDiscGeo.rotateZ(Math.PI / 2);
    geometries.push(zDiscGeo);
    const zDisc = new THREE.Mesh(zDiscGeo, tendonMat);
    zDisc.position.set(0.62 + zx, 0, 0);
    microFiberGroup.add(zDisc);
  });
  for (let row = -2; row <= 2; row++) {
    const yOff = row * 0.022;
    const aGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.28, 6);
    aGeo.rotateZ(Math.PI / 2);
    const mGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.22, 6);
    mGeo.rotateZ(Math.PI / 2);
    geometries.push(aGeo, mGeo);
    const aMesh = new THREE.Mesh(aGeo, actinMat);
    aMesh.position.set(0.66, yOff, (row % 2) * 0.016);
    const mMesh = new THREE.Mesh(mGeo, myosinMat);
    mMesh.position.set(0.7, yOff + 0.011, ((row + 1) % 2) * 0.016);
    microFiberGroup.add(aMesh, mMesh);
  }

  microFiberGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.userData.structureId = 'fiber-sarcomere';
    }
  });
  parts.push({
    structureId: 'fiber-sarcomere',
    mesh: microFiberGroup,
    label: 'Muscle Fascicles, Myofibrils & Sarcomeres',
    offsetDir: new THREE.Vector3(0, 0, 0.45),
  });

  let smoothSysScale = 1.0;
  let smoothMicroScale = 0.0;
  let smoothSupOp = 1.0;
  let lastElapsed = 0;

  const animate = (elapsed: number, viewMode: MusclesViewMode = 'system', internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    smoothSysScale = THREE.MathUtils.damp(smoothSysScale, viewMode === 'system' ? 1.0 : 0.001, 8, dt);
    smoothMicroScale = THREE.MathUtils.damp(smoothMicroScale, viewMode === 'micro-fiber' ? 1.0 : 0.001, 8, dt);

    systemGroup.visible = smoothSysScale > 0.03;
    systemGroup.scale.setScalar(smoothSysScale);

    microFiberGroup.visible = smoothMicroScale > 0.03;
    microFiberGroup.scale.setScalar(smoothMicroScale);

    // Internal View fades superficial skeletal muscles to expose deep muscles, cardiac myocardium & visceral smooth muscle
    smoothSupOp = THREE.MathUtils.damp(smoothSupOp, internalView ? 0.24 : 1.0, 7, dt);
    superficialMat.opacity = smoothSupOp;
    superficialMat.depthWrite = smoothSupOp > 0.92;

    // Gentle physiological myocardial / sarcomere contraction pulse
    cardMesh.scale.setScalar(1 + Math.sin(elapsed * 4.5) * 0.04);
    if (microFiberGroup.visible) {
      fiberMesh.scale.x = 1 - Math.sin(elapsed * 2.2) * 0.04;
    }
  };

  return {
    group,
    systemGroup,
    microFiberGroup,
    parts,
    structures: MUSCLE_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
