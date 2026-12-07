import * as THREE from 'three';

export type NoseViewMode = 'anatomy' | 'sinuses';

export interface NoseStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface NoseSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DNose {
  group: THREE.Group;
  motionGroup: THREE.Group;
  parts: NoseSubPart[];
  structures: NoseStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: NoseViewMode, internalView?: boolean) => void;
}

export const NOSE_STRUCTURES: NoseStructureInfo[] = [
  {
    id: 'external-nose',
    name: 'External Nasal Pyramid (Bone, Cartilage & Nostrils)',
    latin: 'Nasus externus, Ossa nasalia & Cartilagines alares',
    role: 'Aerodynamic Air Intake Pyramid',
    description:
      'Superior bony bridge formed by paired nasal bones transitioning into flexible lateral and alar hyaline cartilages shaping the nasal tip, wings (alae), and anterior nostrils (nares).',
    anchorLocal: new THREE.Vector3(0.0, 0.25, 0.92),
    color: '#fca5a5',
  },
  {
    id: 'nasal-septum',
    name: 'Nasal Cavity & Nasal Septum',
    latin: 'Cavitas nasi & Septum nasi',
    role: 'Bilateral Airway Partition',
    description:
      'Central osteocartilaginous partition (septal cartilage anteriorly, ethmoid perpendicular plate and vomer posteriorly) dividing the nasal cavity into right and left conditioned chambers.',
    anchorLocal: new THREE.Vector3(-0.78, -0.05, 0.45),
    color: '#f43f5e',
  },
  {
    id: 'nasal-conchae',
    name: 'Superior, Middle & Inferior Nasal Conchae (Turbinates)',
    latin: 'Conchae nasales superior, media et inferior',
    role: 'Air Warming, Humidification & Filtration',
    description:
      'Three curved mucosal-covered scroll shelves projecting from the lateral wall that create turbulent airflow across rich venous plexuses to warm, humidify, and trap dust on ciliated mucus.',
    anchorLocal: new THREE.Vector3(0.86, 0.08, 0.15),
    color: '#fb7185',
  },
  {
    id: 'olfactory-region',
    name: 'Olfactory Region, Bulb & Neural Filaments',
    latin: 'Regio olfactoria & Bulbus olfactorius',
    role: 'Chemosensory Smell Transduction',
    description:
      'Specialized golden-amber neuroepithelium beneath the cribriform plate where bipolar olfactory receptor axons bundle upward through skull pores into the olfactory bulb (CN I).',
    anchorLocal: new THREE.Vector3(0.78, 0.68, 0.12),
    color: '#fbbf24',
  },
  {
    id: 'paranasal-sinuses',
    name: 'Paranasal Sinuses (Frontal, Maxillary, Ethmoid & Sphenoid)',
    latin: 'Sinus paranasales',
    role: 'Resonance, Skull Lightening & Mucus Drainage',
    description:
      'Four paired air-filled skull cavities (frontal above brow, ethmoid air cells medially, deep sphenoid posteriorly, and large maxillary cheek cavities) draining through nasal meatus ostia.',
    anchorLocal: new THREE.Vector3(-0.88, 0.56, -0.18),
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

function createNasalTextures(highDetail: boolean, maxAnisotropy: number) {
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
    grad.addColorStop(0.0, '#e07a84');
    grad.addColorStop(0.5, '#c95c68');
    grad.addColorStop(1.0, '#ad4553');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(5213);
    for (let i = 0; i < (highDetail ? 260 : 100); i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 4 + rand() * 12;
      cCtx.fillStyle = rand() > 0.5 ? 'rgba(251, 182, 193, 0.16)' : 'rgba(145, 38, 55, 0.16)';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = rand() > 0.5 ? 'rgba(175,175,175,0.22)' : 'rgba(85,85,85,0.22)';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.8, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine mucosal vascularity
    for (let v = 0; v < (highDetail ? 38 : 14); v++) {
      let vx = rand() * size;
      let vy = rand() * size;
      let ang = rand() * Math.PI * 2;
      cCtx.strokeStyle = 'rgba(180, 25, 48, 0.34)';
      cCtx.lineWidth = 1.0;
      cCtx.beginPath();
      cCtx.moveTo(vx, vy);
      for (let s = 0; s < 5; s++) {
        ang += (rand() - 0.5) * 0.7;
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

export function buildSculptedNose(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DNose {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;
  const seg = highDetail ? 32 : 16;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  group.add(motionGroup);

  const parts: NoseSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createNasalTextures(highDetail, maxAnisotropy);
  textures.push(colorTex, bumpTex);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const registerPart = (
    mesh: THREE.Object3D,
    structureId: string,
    label: string,
    offsetDir: THREE.Vector3,
  ) => {
    mesh.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.structureId = structureId;
        child.userData.regionLabel = label;
      }
    });
    motionGroup.add(mesh);
    parts.push({ structureId, mesh, label, offsetDir });
  };

  // Materials
  const skinShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6b59c,
      roughness: 0.45,
      metalness: 0.02,
      clearcoat: 0.25,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    }),
  );

  const nasalBoneMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe8dec8,
      roughness: 0.52,
      metalness: 0.03,
      clearcoat: 0.22,
    }),
  );

  const cartilageMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc2e4f8,
      roughness: 0.3,
      clearcoat: 0.6,
    }),
  );

  const mucosaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd96674,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.015,
      roughness: 0.3,
      clearcoat: 0.78,
      clearcoatRoughness: 0.16,
      sheen: 0.3,
      sheenColor: new THREE.Color(0xfbcfe8),
    }),
  );

  const septumMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcd5866,
      map: colorTex,
      roughness: 0.36,
      clearcoat: 0.62,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    }),
  );

  const olfactoryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      emissive: 0x78350f,
      emissiveIntensity: 0.32,
      roughness: 0.32,
      clearcoat: 0.55,
    }),
  );

  const sinusMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
      emissiveIntensity: 0.28,
      roughness: 0.22,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    }),
  );

  // 1. External Nose Pyramid (Bridge, Lateral & Alar Cartilages, Wings, Nostrils + Cutaway Skin Shell)
  const extGroup = new THREE.Group();

  // Translucent half-external nasal shell on the anterior aspect
  const pyramidPts = [
    new THREE.Vector2(0.01, 0.52),
    new THREE.Vector2(0.14, 0.36),
    new THREE.Vector2(0.21, 0.12),
    new THREE.Vector2(0.28, -0.14),
    new THREE.Vector2(0.19, -0.22),
  ];
  const shellGeo = trackGeo(new THREE.LatheGeometry(pyramidPts, seg, -Math.PI * 0.48, Math.PI * 0.96));
  const externalShell = new THREE.Mesh(shellGeo, skinShellMat);
  externalShell.scale.set(0.88, 1.0, 1.35);
  externalShell.position.set(0, -0.02, 0.38);
  externalShell.rotation.x = 0.28;
  extGroup.add(externalShell);

  // Paired Nasal Bones at bridge
  for (const side of [-1, 1]) {
    const nasalBone = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.13, 0.28, 0.036)),
      nasalBoneMat,
    );
    nasalBone.position.set(side * 0.055, 0.32, 0.48);
    nasalBone.rotation.y = side * -0.45;
    nasalBone.rotation.x = -0.38;
    extGroup.add(nasalBone);

    // Upper lateral cartilage
    const latCart = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.22, 0.03)),
      cartilageMat,
    );
    latCart.position.set(side * 0.075, 0.08, 0.57);
    latCart.rotation.y = side * -0.52;
    latCart.rotation.x = -0.3;
    extGroup.add(latCart);

    // Greater Alar Cartilage framing nostril
    const alar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.11, 0.028, 10, 20, Math.PI * 1.15)),
      cartilageMat,
    );
    alar.position.set(side * 0.11, -0.13, 0.62);
    alar.rotation.x = Math.PI * 0.55;
    alar.rotation.z = side * 0.35;
    extGroup.add(alar);

    // Nostril opening dark cavity
    const nostril = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.068, 16)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x1a090d, side: THREE.DoubleSide })),
    );
    nostril.position.set(side * 0.1, -0.19, 0.59);
    nostril.rotation.x = Math.PI * 0.48;
    extGroup.add(nostril);
  }

  registerPart(
    extGroup,
    'external-nose',
    'External Nasal Pyramid (Bone, Cartilage & Nostrils)',
    new THREE.Vector3(0, 0.06, 0.35),
  );

  // 2. Nasal Septum & Hard Palate Floor
  const septumGroup = new THREE.Group();
  const septumShape = new THREE.Shape();
  septumShape.moveTo(-0.46, -0.22);
  septumShape.lineTo(0.54, -0.22);
  septumShape.quadraticCurveTo(0.62, 0.04, 0.24, 0.34);
  septumShape.lineTo(-0.34, 0.44);
  septumShape.quadraticCurveTo(-0.5, 0.18, -0.46, -0.22);

  const septumGeo = trackGeo(
    new THREE.ExtrudeGeometry(septumShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    }),
  );
  septumGeo.center();
  const septumMesh = new THREE.Mesh(septumGeo, septumMat);
  septumMesh.rotation.y = Math.PI / 2;
  septumMesh.position.set(-0.04, 0.02, 0.06);
  septumGroup.add(septumMesh);

  // Hard Palate bony floor separating nasal & oral cavities
  const hardPalate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.055, 0.96)),
    nasalBoneMat,
  );
  hardPalate.position.set(0, -0.25, 0.05);
  septumGroup.add(hardPalate);

  registerPart(
    septumGroup,
    'nasal-septum',
    'Nasal Cavity & Nasal Septum',
    new THREE.Vector3(-0.28, 0, 0),
  );

  // 3. Three Scroll-Shaped Nasal Conchae (Superior, Middle, Inferior Turbinates) + Passages
  const conchaeGroup = new THREE.Group();
  const turbinateSpecs = [
    { y: 0.22, len: 0.46, r: 0.058, z: -0.08, name: 'Superior Concha' },
    { y: 0.04, len: 0.68, r: 0.075, z: 0.02, name: 'Middle Concha' },
    { y: -0.13, len: 0.78, r: 0.088, z: 0.06, name: 'Inferior Concha' },
  ];

  turbinateSpecs.forEach((tb, idx) => {
    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.24, tb.y + 0.02, tb.z + tb.len * 0.48),
        new THREE.Vector3(side * 0.14, tb.y + 0.04, tb.z + tb.len * 0.12),
        new THREE.Vector3(side * 0.15, tb.y, tb.z - tb.len * 0.2),
        new THREE.Vector3(side * 0.23, tb.y - 0.03, tb.z - tb.len * 0.48),
      ]);
      const turbGeo = trackGeo(new THREE.TubeGeometry(curve, 24, tb.r, 14, false));
      const turb = new THREE.Mesh(turbGeo, mucosaMat);
      turb.scale.set(0.75, 1.05, 1.0);
      if (idx === 2) turb.scale.set(0.82, 1.15, 1.0);
      conchaeGroup.add(turb);
    }
  });

  // Lateral mucosal wall backing
  const lateralWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.05, 0.56, 0.94)),
    mucosaMat,
  );
  lateralWall.position.set(0.28, 0.04, 0.03);
  conchaeGroup.add(lateralWall);

  registerPart(
    conchaeGroup,
    'nasal-conchae',
    'Superior, Middle & Inferior Nasal Conchae (Turbinates)',
    new THREE.Vector3(0.3, 0, 0),
  );

  // 4. Olfactory Bulb, Cribriform Plate & Neural Filaments (CN I)
  const olfactoryGroup = new THREE.Group();
  const cribriformPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.032, 0.44)),
    nasalBoneMat,
  );
  cribriformPlate.position.set(0, 0.36, 0.04);
  olfactoryGroup.add(cribriformPlate);

  for (const side of [-1, 1]) {
    const bulb = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.045, 0.14, 8, 12)), olfactoryMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(side * 0.08, 0.43, 0.08);
    olfactoryGroup.add(bulb);

    const tract = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 10)), olfactoryMat);
    tract.rotation.x = Math.PI / 2;
    tract.position.set(side * 0.08, 0.43, -0.14);
    olfactoryGroup.add(tract);

    for (let f = 0; f < 6; f++) {
      const filament = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.008, 0.006, 0.15, 6)),
        olfactoryMat,
      );
      filament.position.set(side * (0.06 + (f % 2) * 0.04), 0.33, -0.06 + f * 0.048);
      olfactoryGroup.add(filament);
    }
  }

  // Golden olfactory mucosa patch at roof
  const olfPatch = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.02, 0.34)),
    olfactoryMat,
  );
  olfPatch.position.set(0, 0.32, 0.04);
  olfactoryGroup.add(olfPatch);

  registerPart(
    olfactoryGroup,
    'olfactory-region',
    'Olfactory Region, Bulb & Neural Filaments',
    new THREE.Vector3(0, 0.32, 0),
  );

  // 5. Four Paranasal Sinuses (Frontal, Ethmoid, Sphenoid, Maxillary)
  const sinusGroup = new THREE.Group();

  // Frontal sinus (above bridge)
  for (const side of [-1, 1]) {
    const frontal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 16, 14)), sinusMat);
    frontal.scale.set(0.85, 1.35, 0.72);
    frontal.position.set(side * 0.11, 0.56, 0.31);
    sinusGroup.add(frontal);

    // Ethmoid air cell honeycomb cluster
    for (let e = 0; e < 4; e++) {
      const eth = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 10, 10)), sinusMat);
      eth.position.set(side * 0.24, 0.28 + (e % 2) * 0.07, 0.18 - e * 0.09);
      sinusGroup.add(eth);
    }

    // Large Maxillary Sinus lateral to inferior nasal cavity
    const maxillary = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 18, 16)), sinusMat);
    maxillary.scale.set(0.95, 1.05, 1.15);
    maxillary.position.set(side * 0.42, -0.06, 0.14);
    sinusGroup.add(maxillary);
  }

  // Deep posterior Sphenoid Sinus
  const sphenoid = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 18, 16)), sinusMat);
  sphenoid.scale.set(1.25, 0.95, 1.05);
  sphenoid.position.set(0, 0.22, -0.34);
  sinusGroup.add(sphenoid);

  registerPart(
    sinusGroup,
    'paranasal-sinuses',
    'Paranasal Sinuses (Frontal, Maxillary, Ethmoid & Sphenoid)',
    new THREE.Vector3(-0.22, 0.18, -0.22),
  );

  // Animated inhaled air / olfactory odorant shimmer particles along nasal airflow path
  const airCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.09, -0.32, 0.72),
    new THREE.Vector3(0.09, -0.05, 0.42),
    new THREE.Vector3(0.1, 0.16, 0.06),
    new THREE.Vector3(0.08, 0.05, -0.36),
    new THREE.Vector3(0.06, -0.25, -0.52),
  ]);
  const airGeo = trackGeo(new THREE.SphereGeometry(0.022, 8, 8));
  const airMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.85,
    }),
  );
  const airParticles: { mesh: THREE.Mesh; offset: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(airGeo, airMat);
    motionGroup.add(m);
    airParticles.push({ mesh: m, offset: i / 10 });
  }

  const animate = (elapsed: number, viewMode: NoseViewMode = 'anatomy', internalView = false) => {
    const showSinusHighlight = viewMode === 'sinuses';
    const isInternal = internalView || showSinusHighlight;

    const targetSkinOpacity = showSinusHighlight ? 0.18 : internalView ? 0.24 : 0.92;
    skinShellMat.opacity += (targetSkinOpacity - skinShellMat.opacity) * 0.12;
    skinShellMat.depthWrite = !isInternal;

    const targetSeptumOpacity = isInternal ? 0.38 : 0.86;
    septumMat.opacity += (targetSeptumOpacity - septumMat.opacity) * 0.12;

    const targetSinusOpacity = showSinusHighlight ? 0.68 : 0.34;
    sinusMat.opacity += (targetSinusOpacity - sinusMat.opacity) * 0.12;
    sinusMat.emissiveIntensity = showSinusHighlight
      ? 0.48 + Math.sin(elapsed * 2.5) * 0.14
      : 0.22;

    // Subtle respiratory airflow along nasal turbinates
    airParticles.forEach((ap) => {
      const u = (ap.offset + elapsed * 0.28) % 1;
      airCurve.getPointAt(u, ap.mesh.position);
    });
  };

  return {
    group,
    motionGroup,
    parts,
    structures: NOSE_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
