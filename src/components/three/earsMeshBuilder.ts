import * as THREE from 'three';

export interface EarStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface EarSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DEar {
  group: THREE.Group;
  parts: EarSubPart[];
  structures: EarStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, internalView?: boolean) => void;
}

export const EAR_STRUCTURES: EarStructureInfo[] = [
  {
    id: 'auricle',
    name: 'Auricle (Pinna: Helix & Antihelix)',
    latin: 'Auricula (Helix & Anthelix)',
    role: 'External Acoustic Funnel',
    description:
      'Elastic cartilage framework covered in vascularized skin; the curved outer helix and inner Y-shaped antihelix capture and localize sound waves.',
    anchorLocal: new THREE.Vector3(-0.78, 0.42, 0.22),
    color: '#fb923c',
  },
  {
    id: 'tragus-lobe',
    name: 'Tragus, Antitragus & Earlobe',
    latin: 'Tragus, Antitragus & Lobulus auriculae',
    role: 'Meatal Guard & Fibrofatty Lobule',
    description:
      'Anterior tragus shields the canal opening while the soft inferior earlobe lacks cartilage and carries rich cutaneous innervation.',
    anchorLocal: new THREE.Vector3(-0.78, -0.46, 0.24),
    color: '#f472b6',
  },
  {
    id: 'auditory-canal',
    name: 'External Auditory Canal',
    latin: 'Meatus acusticus externus',
    role: 'Resonant Acoustic Tube (~2.5 cm)',
    description:
      'S-curved fibrocartilaginous and bony passage lined with ceruminous glands that funnels and amplifies ~3 kHz speech frequencies onto the eardrum.',
    anchorLocal: new THREE.Vector3(-0.4, 0.0, 0.14),
    color: '#a855f7',
  },
  {
    id: 'tympanic-membrane',
    name: 'Tympanic Membrane (Eardrum)',
    latin: 'Membrana tympanica',
    role: 'Acoustic-to-Mechanical Transducer',
    description:
      'Pearly-grey semitransparent conical membrane vibrating in response to airborne pressure waves and driving the malleus handle.',
    anchorLocal: new THREE.Vector3(-0.08, 0.0, 0.18),
    color: '#e2e8f0',
  },
  {
    id: 'ossicles',
    name: 'Ossicles (Malleus, Incus & Stapes)',
    latin: 'Ossicula auditus',
    role: 'Impedance-Matching Lever Chain',
    description:
      'Smallest bones in the human body: Malleus, Incus, and stirrup-shaped Stapes amplify sound pressure ~20× onto the oval window.',
    anchorLocal: new THREE.Vector3(0.14, 0.14, 0.14),
    color: '#fef3c7',
  },
  {
    id: 'eustachian-tube',
    name: 'Eustachian Tube & Tympanic Cavity',
    latin: 'Tuba auditiva & Cavitas tympani',
    role: 'Middle Ear Pressure Equalizer',
    description:
      'Connects the air-filled middle ear cavity to the nasopharynx, equalizing barometric pressure across both sides of the eardrum.',
    anchorLocal: new THREE.Vector3(0.08, -0.42, 0.12),
    color: '#818cf8',
  },
  {
    id: 'cochlea',
    name: 'Cochlea',
    latin: 'Cochlea',
    role: 'Tonotopic Auditory Spiral (~2.5 Turns)',
    description:
      'Snail-shaped fluid-filled bony spiral housing the Organ of Corti, where hair cells convert fluid waves into frequency-mapped nerve impulses.',
    anchorLocal: new THREE.Vector3(0.56, -0.1, 0.18),
    color: '#06b6d4',
  },
  {
    id: 'vestibule-canals',
    name: 'Vestibule & Semicircular Canals',
    latin: 'Vestibulum & Canales semicirculares',
    role: '3-Axis Equilibrium & Balance Gyroscope',
    description:
      'Anterior, posterior, and lateral orthogonal canals detect head angular acceleration while the vestibule senses linear gravity & tilt.',
    anchorLocal: new THREE.Vector3(0.46, 0.42, 0.08),
    color: '#22d3ee',
  },
  {
    id: 'vestibulocochlear-nerve',
    name: 'Vestibular & Cochlear Nerves (CN VIII)',
    latin: 'Nervus vestibulocochlearis',
    role: 'Auditory & Balance Neural Trunk',
    description:
      'Carries dual sensory streams—cochlear auditory signals and vestibular equilibrium feedback—directly into the brainstem.',
    anchorLocal: new THREE.Vector3(0.92, 0.08, -0.06),
    color: '#fde047',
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

function createSkinCartilageTextures(highDetail: boolean, maxAnisotropy: number) {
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
    grad.addColorStop(0.0, '#ecc0a9');
    grad.addColorStop(0.5, '#e2ac94');
    grad.addColorStop(1.0, '#d89882');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(2019);
    // Fine skin pores & subtle warm rosy dermal capillary blush
    for (let i = 0; i < (highDetail ? 450 : 140); i++) {
      const px = rand() * size;
      const py = rand() * size;
      const r = 1.2 + rand() * 2.4;
      cCtx.fillStyle = rand() > 0.4 ? 'rgba(202, 118, 98, 0.16)' : 'rgba(250, 224, 206, 0.18)';
      cCtx.beginPath();
      cCtx.arc(px, py, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = 'rgba(42, 42, 42, 0.4)';
      bCtx.beginPath();
      bCtx.arc(px, py, r * 0.7, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine auricular subdermal capillary threads
    for (let v = 0; v < (highDetail ? 28 : 10); v++) {
      let x = rand() * size;
      let y = rand() * size;
      let a = rand() * Math.PI * 2;
      cCtx.strokeStyle = 'rgba(195, 76, 76, 0.18)';
      cCtx.lineWidth = 0.8;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        a += (rand() - 0.5) * 0.8;
        x += Math.cos(a) * 14;
        y += Math.sin(a) * 14;
        cCtx.lineTo(x, y);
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

export function buildSculptedEar(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DEar {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const parts: EarSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createSkinCartilageTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const skinMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.014,
    roughness: 0.44,
    metalness: 0.01,
    clearcoat: 0.25,
    clearcoatRoughness: 0.36,
    sheen: 0.42,
    sheenColor: new THREE.Color(0xffd6c2),
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const canalMat = new THREE.MeshPhysicalMaterial({
    color: 0xd99282,
    bumpMap: bumpTex,
    bumpScale: 0.012,
    roughness: 0.36,
    clearcoat: 0.45,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const eardrumMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.76,
    side: THREE.DoubleSide,
  });

  const ossicleMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5ebd6,
    roughness: 0.32,
    clearcoat: 0.5,
    emissive: new THREE.Color(0x4a3b24),
    emissiveIntensity: 0.14,
  });

  const cavityMat = new THREE.MeshPhysicalMaterial({
    color: 0xa86464,
    roughness: 0.4,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const labyrinthMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.88,
    emissive: new THREE.Color(0x0369a1),
    emissiveIntensity: 0.28,
  });

  const nerveMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    roughness: 0.38,
    clearcoat: 0.35,
    emissive: new THREE.Color(0x713f12),
    emissiveIntensity: 0.2,
  });

  materials.push(skinMat, canalMat, eardrumMat, ossicleMat, cavityMat, labyrinthMat, nerveMat);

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

  // ================= 1. EXTERNAL EAR =================
  const auricleGroup = new THREE.Group();
  auricleGroup.position.set(-0.74, 0.04, 0);

  // Concha cartilaginous dish backing
  const conchaGeo = new THREE.SphereGeometry(0.46, highDetail ? 28 : 14, highDetail ? 24 : 12);
  conchaGeo.scale(0.24, 1.38, 0.86);
  geometries.push(conchaGeo);
  const conchaMesh = new THREE.Mesh(conchaGeo, skinMat);
  conchaMesh.position.set(-0.04, 0.04, -0.02);
  conchaMesh.rotation.z = -0.14;
  auricleGroup.add(conchaMesh);

  // Sculpted C-shaped Outer Helix Rim curling cleanly down into the Earlobe
  const helixCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.14, 0.16), // Crus of helix inside concha
    new THREE.Vector3(0.0, 0.42, 0.2),
    new THREE.Vector3(-0.06, 0.62, 0.02),
    new THREE.Vector3(-0.12, 0.46, -0.26),
    new THREE.Vector3(-0.13, 0.08, -0.34),
    new THREE.Vector3(-0.1, -0.28, -0.24),
    new THREE.Vector3(-0.06, -0.5, -0.06),
  ]);
  const helixGeo = new THREE.TubeGeometry(helixCurve, highDetail ? 48 : 20, 0.072, highDetail ? 14 : 8, false);
  geometries.push(helixGeo);
  auricleGroup.add(new THREE.Mesh(helixGeo, skinMat));

  // Inner Antihelix Ridge + Superior & Inferior Crura
  const antihelixCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.44, -0.06),
    new THREE.Vector3(-0.05, 0.22, -0.18),
    new THREE.Vector3(-0.05, -0.06, -0.19),
    new THREE.Vector3(-0.02, -0.28, -0.08),
  ]);
  const antiGeo = new THREE.TubeGeometry(antihelixCurve, highDetail ? 26 : 12, 0.056, highDetail ? 12 : 8, false);
  geometries.push(antiGeo);
  auricleGroup.add(new THREE.Mesh(antiGeo, skinMat));

  const cruraCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0.28, -0.15),
    new THREE.Vector3(-0.01, 0.36, 0.04),
  ]);
  const cruraGeo = new THREE.TubeGeometry(cruraCurve, 12, 0.042, 8, false);
  geometries.push(cruraGeo);
  auricleGroup.add(new THREE.Mesh(cruraGeo, skinMat));

  registerPart(group, auricleGroup, 'auricle', 'Auricle (Pinna: Helix & Antihelix)', new THREE.Vector3(-0.55, 0.1, 0));

  // Tragus, Antitragus & Soft Fleshy Earlobe
  const tragusGroup = new THREE.Group();
  tragusGroup.position.set(-0.74, 0.04, 0);

  const tragusGeo = new THREE.SphereGeometry(0.085, highDetail ? 16 : 8, highDetail ? 14 : 8);
  tragusGeo.scale(0.6, 1.35, 0.85);
  geometries.push(tragusGeo);
  const tragus = new THREE.Mesh(tragusGeo, skinMat);
  tragus.position.set(0.02, -0.08, 0.22);
  tragusGroup.add(tragus);

  const antitragusGeo = new THREE.SphereGeometry(0.068, highDetail ? 14 : 8, highDetail ? 12 : 8);
  geometries.push(antitragusGeo);
  const antitragus = new THREE.Mesh(antitragusGeo, skinMat);
  antitragus.position.set(-0.01, -0.25, 0.04);
  tragusGroup.add(antitragus);

  const lobeGeo = new THREE.SphereGeometry(0.145, highDetail ? 22 : 10, highDetail ? 18 : 8);
  lobeGeo.scale(0.65, 1.28, 0.95);
  geometries.push(lobeGeo);
  const lobeMesh = new THREE.Mesh(lobeGeo, skinMat);
  lobeMesh.position.set(-0.04, -0.48, 0.02);
  tragusGroup.add(lobeMesh);

  registerPart(group, tragusGroup, 'tragus-lobe', 'Tragus, Antitragus & Earlobe', new THREE.Vector3(-0.55, -0.35, 0.15));

  // External Auditory Canal
  const canalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.72, -0.02, 0.06),
    new THREE.Vector3(-0.48, 0.02, 0.04),
    new THREE.Vector3(-0.26, 0.0, 0.02),
    new THREE.Vector3(-0.08, -0.02, 0.0),
  ]);
  const canalGeo = new THREE.TubeGeometry(canalCurve, highDetail ? 26 : 12, 0.105, highDetail ? 18 : 10, false);
  geometries.push(canalGeo);
  const canalMesh = new THREE.Mesh(canalGeo, canalMat);
  canalMesh.renderOrder = 2;
  registerPart(group, canalMesh, 'auditory-canal', 'External Auditory Canal', new THREE.Vector3(-0.25, 0, 0.2));

  // ================= 2. MIDDLE EAR =================
  // Tympanic Membrane (Eardrum)
  const tympGroup = new THREE.Group();
  const tympGeo = new THREE.ConeGeometry(0.115, 0.045, highDetail ? 28 : 14);
  tympGeo.rotateZ(-Math.PI / 2);
  geometries.push(tympGeo);
  const tympMesh = new THREE.Mesh(tympGeo, eardrumMat);
  tympMesh.position.set(-0.07, -0.02, 0);
  tympMesh.rotation.y = 0.25;
  tympGroup.add(tympMesh);
  registerPart(group, tympGroup, 'tympanic-membrane', 'Tympanic Membrane (Eardrum)', new THREE.Vector3(-0.08, -0.25, 0.25));

  // Middle Ear Ossicles Chain (Malleus, Incus, Stapes)
  const ossicleGroup = new THREE.Group();
  // Malleus (handle pressing eardrum + head)
  const malleusHandleGeo = new THREE.CylinderGeometry(0.012, 0.008, 0.14, 10);
  const malleusHeadGeo = new THREE.SphereGeometry(0.032, 12, 12);
  geometries.push(malleusHandleGeo, malleusHeadGeo);
  const malleusHandle = new THREE.Mesh(malleusHandleGeo, ossicleMat);
  malleusHandle.position.set(-0.04, 0.03, 0);
  malleusHandle.rotation.z = -0.35;
  const malleusHead = new THREE.Mesh(malleusHeadGeo, ossicleMat);
  malleusHead.position.set(-0.01, 0.1, 0);
  ossicleGroup.add(malleusHandle, malleusHead);

  // Incus (body + long process descending medially)
  const incusBodyGeo = new THREE.SphereGeometry(0.034, 12, 12);
  incusBodyGeo.scale(1.2, 0.9, 0.8);
  const incusCrusGeo = new THREE.CylinderGeometry(0.011, 0.008, 0.12, 10);
  geometries.push(incusBodyGeo, incusCrusGeo);
  const incusBody = new THREE.Mesh(incusBodyGeo, ossicleMat);
  incusBody.position.set(0.05, 0.1, 0);
  const incusCrus = new THREE.Mesh(incusCrusGeo, ossicleMat);
  incusCrus.position.set(0.09, 0.04, 0);
  incusCrus.rotation.z = 0.4;
  ossicleGroup.add(incusBody, incusCrus);

  // Stapes (distinct stirrup loop + footplate onto oval window)
  const stapesArchGeo = new THREE.TorusGeometry(0.026, 0.007, 8, 16, Math.PI);
  stapesArchGeo.rotateZ(-Math.PI / 2);
  const stapesPlateGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.01, 12);
  stapesPlateGeo.rotateZ(Math.PI / 2);
  geometries.push(stapesArchGeo, stapesPlateGeo);
  const stapesArch = new THREE.Mesh(stapesArchGeo, ossicleMat);
  stapesArch.position.set(0.14, 0.0, 0);
  const stapesPlate = new THREE.Mesh(stapesPlateGeo, ossicleMat);
  stapesPlate.position.set(0.175, 0.0, 0);
  ossicleGroup.add(stapesArch, stapesPlate);

  registerPart(group, ossicleGroup, 'ossicles', 'Ossicles (Malleus, Incus & Stapes)', new THREE.Vector3(0.05, 0.32, 0.25));

  // Middle Ear Tympanic Cavity + Eustachian Tube
  const eustachianGroup = new THREE.Group();
  const cavGeo = new THREE.SphereGeometry(0.19, 16, 14);
  cavGeo.scale(0.85, 1.15, 0.9);
  geometries.push(cavGeo);
  const cavMesh = new THREE.Mesh(cavGeo, cavityMat);
  cavMesh.position.set(0.04, 0.02, 0);
  eustachianGroup.add(cavMesh);

  const eustCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, -0.1, 0.02),
    new THREE.Vector3(0.08, -0.34, 0.12),
    new THREE.Vector3(0.16, -0.62, 0.22),
  ]);
  const eustGeo = new THREE.TubeGeometry(eustCurve, 18, 0.042, 10, false);
  geometries.push(eustGeo);
  eustachianGroup.add(new THREE.Mesh(eustGeo, canalMat));

  registerPart(group, eustachianGroup, 'eustachian-tube', 'Eustachian Tube & Tympanic Cavity', new THREE.Vector3(0.05, -0.45, 0.15));

  // ================= 3. INNER EAR LABYRINTH =================
  // Cochlea (true 2.5-turn Archimedes logarithmic spiral)
  const cochleaPts: THREE.Vector3[] = [];
  const spiralSteps = highDetail ? 90 : 40;
  for (let i = 0; i <= spiralSteps; i++) {
    const t = i / spiralSteps;
    const angle = t * Math.PI * 5.0; // 2.5 full turns
    const rad = 0.22 * (1 - t * 0.78);
    const axial = t * 0.14;
    cochleaPts.push(
      new THREE.Vector3(
        0.48 + Math.cos(angle) * rad * 0.55 + axial * 0.85,
        -0.06 + Math.sin(angle) * rad,
        Math.cos(angle) * rad * 0.82,
      ),
    );
  }
  const cochleaCurve = new THREE.CatmullRomCurve3(cochleaPts);
  const cochleaGeo = new THREE.TubeGeometry(cochleaCurve, highDetail ? 90 : 36, 0.044, highDetail ? 12 : 8, false);
  // Gently taper cochlear tube toward apex
  const cPos = cochleaGeo.attributes.position;
  const cUv = cochleaGeo.attributes.uv;
  const cCenter = new THREE.Vector3();
  const cDiff = new THREE.Vector3();
  for (let i = 0; i < cPos.count; i++) {
    const u = THREE.MathUtils.clamp(cUv.getX(i), 0, 1);
    cochleaCurve.getPointAt(u, cCenter);
    cDiff.set(cPos.getX(i), cPos.getY(i), cPos.getZ(i)).sub(cCenter);
    cDiff.multiplyScalar(1 - u * 0.62);
    cPos.setXYZ(i, cCenter.x + cDiff.x, cCenter.y + cDiff.y, cCenter.z + cDiff.z);
  }
  cochleaGeo.computeVertexNormals();
  geometries.push(cochleaGeo);
  const cochleaMesh = new THREE.Mesh(cochleaGeo, labyrinthMat);
  registerPart(group, cochleaMesh, 'cochlea', 'Cochlea (2.5-Turn Spiral)', new THREE.Vector3(0.45, -0.25, 0.25));

  // Vestibule & Three Orthogonal Semicircular Canals
  const vestGroup = new THREE.Group();
  const vestGeo = new THREE.SphereGeometry(0.14, highDetail ? 20 : 10, highDetail ? 16 : 8);
  vestGeo.scale(1.15, 1.0, 0.9);
  geometries.push(vestGeo);
  const vestMesh = new THREE.Mesh(vestGeo, labyrinthMat);
  vestMesh.position.set(0.32, 0.1, 0);
  vestGroup.add(vestMesh);

  // Anterior (Superior), Posterior, and Lateral (Horizontal) Semicircular Canals
  const canalConfigs: { pos: [number, number, number]; rot: [number, number, number]; r: number }[] = [
    { pos: [0.34, 0.28, 0.04], rot: [0.15, 0.35, 0], r: 0.165 }, // Superior canal
    { pos: [0.28, 0.24, -0.1], rot: [0.25, -1.15, 0.2], r: 0.155 }, // Posterior canal
    { pos: [0.3, 0.12, 0.12], rot: [Math.PI / 2 - 0.2, 0.1, 0], r: 0.145 }, // Lateral canal
  ];
  canalConfigs.forEach(({ pos, rot, r }) => {
    const scGeo = new THREE.TorusGeometry(r, 0.024, highDetail ? 12 : 8, highDetail ? 32 : 16, Math.PI * 1.45);
    geometries.push(scGeo);
    const scMesh = new THREE.Mesh(scGeo, labyrinthMat);
    scMesh.position.set(...pos);
    scMesh.rotation.set(...rot);
    vestGroup.add(scMesh);
  });

  registerPart(group, vestGroup, 'vestibule-canals', 'Vestibule & Semicircular Canals', new THREE.Vector3(0.35, 0.45, 0));

  // Vestibulocochlear Nerve (CN VIII): Cochlear + Vestibular Branches
  const nerveGroup = new THREE.Group();
  const nVestCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, 0.16, -0.02),
    new THREE.Vector3(0.72, 0.14, -0.04),
    new THREE.Vector3(1.06, 0.12, -0.06),
  ]);
  const nCochCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.58, -0.06, 0.02),
    new THREE.Vector3(0.82, 0.02, -0.02),
    new THREE.Vector3(1.06, 0.08, -0.05),
  ]);
  [nVestCurve, nCochCurve].forEach((nc) => {
    const nGeo = new THREE.TubeGeometry(nc, 16, 0.036, 10, false);
    geometries.push(nGeo);
    nerveGroup.add(new THREE.Mesh(nGeo, nerveMat));
  });
  registerPart(group, nerveGroup, 'vestibulocochlear-nerve', 'Vestibular & Cochlear Nerves (CN VIII)', new THREE.Vector3(0.6, 0.05, 0));

  let smoothSkinOp = 1.0;
  let lastElapsed = 0;

  const animate = (elapsed: number, internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    // Smooth cutaway transition between external pinna skin & internal ossicle/cochlear inspection
    const targetOp = internalView ? 0.22 : 1.0;
    smoothSkinOp = THREE.MathUtils.damp(smoothSkinOp, targetOp, 7, dt);
    skinMat.opacity = smoothSkinOp;
    skinMat.depthWrite = smoothSkinOp > 0.92;
    canalMat.opacity = internalView ? 0.22 : 0.72;

    // Subtle physiological acoustic resonance vibration on tympanic membrane & ossicles
    const vib = Math.sin(elapsed * 14) * 0.018;
    tympGroup.position.x = vib;
    ossicleGroup.rotation.z = Math.sin(elapsed * 14) * 0.035;
  };

  return {
    group,
    parts,
    structures: EAR_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
