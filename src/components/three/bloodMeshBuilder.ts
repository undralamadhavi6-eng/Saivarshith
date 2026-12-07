import * as THREE from 'three';

export type BloodViewMode = 'stream' | 'lineup';

export interface BloodStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface BloodSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DBlood {
  group: THREE.Group;
  motionGroup: THREE.Group;
  streamGroup: THREE.Group;
  lineupGroup: THREE.Group;
  parts: BloodSubPart[];
  structures: BloodStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: BloodViewMode, internalView?: boolean) => void;
}

export const BLOOD_STRUCTURES: BloodStructureInfo[] = [
  {
    id: 'rbc',
    name: 'Red Blood Cells (Erythrocytes)',
    latin: 'Erythrocyti',
    role: 'Oxygen & CO₂ Hemoglobin Transport',
    description:
      'Flexible biconcave discoid cells (~7.5 µm) packed with iron-rich hemoglobin; their central depression maximizes surface-area-to-volume ratio for rapid alveolar gas exchange.',
    anchorLocal: new THREE.Vector3(-0.92, 0.46, 0.25),
    color: '#ef4444',
  },
  {
    id: 'neutrophil',
    name: 'Neutrophil (Granulocyte WBC)',
    latin: 'Neutrophilum',
    role: 'Rapid Innate Bacterial First Responder',
    description:
      'Most abundant white blood cell (~55–70%), distinguished by a multi-lobed (3–5 lobe) nucleus and fine cytoplasmic enzymes that engulf pathogens and form NET traps.',
    anchorLocal: new THREE.Vector3(0.88, 0.56, 0.2),
    color: '#e2e8f0',
  },
  {
    id: 'lymphocyte',
    name: 'Lymphocyte (T & B Cells)',
    latin: 'Lymphocytus',
    role: 'Adaptive Cellular & Antibody Immunity',
    description:
      'Compact spherical leukocyte dominated by a large, dense round nucleus surrounded by a thin sky-blue rim of cytoplasm; coordinates memory immunity and antibody synthesis.',
    anchorLocal: new THREE.Vector3(0.96, 0.02, 0.22),
    color: '#60a5fa',
  },
  {
    id: 'monocyte',
    name: 'Monocyte (Macrophage Precursor)',
    latin: 'Monocytus',
    role: 'Large Phagocytic Tissue Scavenger',
    description:
      'Largest circulating leukocyte featuring a classic kidney- or horseshoe-shaped nucleus; migrates into tissues to mature into macrophages and antigen-presenting dendritic cells.',
    anchorLocal: new THREE.Vector3(-0.96, -0.05, 0.24),
    color: '#a78bfa',
  },
  {
    id: 'eosinophil-basophil',
    name: 'Eosinophil & Basophil (Specialized Granulocytes)',
    latin: 'Eosinophilum & Basophilum',
    role: 'Parasite Defense, Allergy & Histamine Modulation',
    description:
      'Eosinophils carry bilobed nuclei with crimson-orange cytotoxic granules; basophils pack deep violet histamine and heparin granules regulating allergic vascular responses.',
    anchorLocal: new THREE.Vector3(0.86, -0.58, 0.2),
    color: '#f97316',
  },
  {
    id: 'platelets-plasma',
    name: 'Platelets (Thrombocytes) & Blood Plasma',
    latin: 'Thrombocyti & Plasma sanguinis',
    role: 'Coagulation Plugging & Fluid Matrix',
    description:
      'Irregular spiky anucleate platelet fragments adhere to injured vessel walls to initiate clotting, suspended inside translucent golden-amber protein-rich blood plasma.',
    anchorLocal: new THREE.Vector3(-0.84, -0.62, 0.2),
    color: '#fcd34d',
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

function createBiconcaveRbcGeometry(highDetail: boolean): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = highDetail ? 26 : 16;
  // Smooth Evans-Fung empirical parametric biconcave RBC profile
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI;
    const r = Math.sin(theta) * 0.24;
    const rn = r / 0.24;
    const halfThick =
      0.5 *
      0.24 *
      Math.sqrt(Math.max(0, 1 - rn * rn)) *
      (0.207 + 2.003 * rn * rn - 1.123 * Math.pow(rn, 4));
    const y = i <= steps / 2 ? halfThick : -halfThick;
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, highDetail ? 34 : 20);
}

function createPlasmaTexture(maxAnisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
    g.addColorStop(0, 'rgba(253, 224, 71, 0.26)');
    g.addColorStop(0.55, 'rgba(245, 158, 11, 0.14)');
    g.addColorStop(1, 'rgba(220, 38, 38, 0.08)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildSculptedBlood(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DBlood {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const streamGroup = new THREE.Group();
  const lineupGroup = new THREE.Group();
  group.add(motionGroup);
  motionGroup.add(streamGroup, lineupGroup);

  const parts: BloodSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const plasmaTex = createPlasmaTexture(maxAnisotropy);
  textures.push(plasmaTex);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const registerPart = (
    parent: THREE.Object3D,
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
    parent.add(mesh);
    parts.push({ structureId, mesh, label, offsetDir });
  };

  // Materials
  const rbcMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      emissive: 0x450a0a,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.8,
      clearcoatRoughness: 0.18,
      sheen: 0.45,
      sheenColor: new THREE.Color(0xfca5a5),
    }),
  );

  const wbcCytoplasmMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      roughness: 0.35,
      clearcoat: 0.65,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    }),
  );

  const nucleusMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x4c1d95,
      emissive: 0x2e1065,
      emissiveIntensity: 0.3,
      roughness: 0.38,
      clearcoat: 0.5,
    }),
  );

  const eosinGranuleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf97316,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.25,
      roughness: 0.35,
      clearcoat: 0.5,
    }),
  );

  const basoGranuleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x6d28d9,
      emissive: 0x3b0764,
      emissiveIntensity: 0.32,
      roughness: 0.36,
      clearcoat: 0.55,
    }),
  );

  const plateletMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.2,
      roughness: 0.38,
      clearcoat: 0.6,
    }),
  );

  const plasmaSphereMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfde68a,
      map: plasmaTex,
      roughness: 0.15,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const rbcGeo = trackGeo(createBiconcaveRbcGeometry(highDetail));
  const granuleGeo = trackGeo(new THREE.SphereGeometry(0.024, 8, 8));

  // Helper factories for the 5 authentic Leukocytes + spiky Platelets
  const createNeutrophil = () => {
    const g = new THREE.Group();
    const cell = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.28, 3)), wbcCytoplasmMat);
    g.add(cell);
    // 4-lobed neutrophil nucleus linked by thin chromatin strands
    const lobeOffsets = [
      new THREE.Vector3(-0.09, 0.08, 0.02),
      new THREE.Vector3(0.09, 0.07, -0.02),
      new THREE.Vector3(0.08, -0.08, 0.04),
      new THREE.Vector3(-0.07, -0.09, -0.03),
    ];
    lobeOffsets.forEach((pos, idx) => {
      const lobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 12, 12)), nucleusMat);
      lobe.position.copy(pos);
      g.add(lobe);
      if (idx > 0) {
        const strand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.15, 6)), nucleusMat);
        strand.position.copy(pos).add(lobeOffsets[idx - 1]).multiplyScalar(0.5);
        strand.lookAt(pos);
        strand.rotateX(Math.PI / 2);
        g.add(strand);
      }
    });
    return g;
  };

  const createLymphocyte = () => {
    const g = new THREE.Group();
    const cell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.23, 22, 22)), wbcCytoplasmMat);
    const bigNuc = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.175, 18, 18)), nucleusMat);
    bigNuc.position.set(0.02, 0.01, 0.01);
    g.add(cell, bigNuc);
    return g;
  };

  const createMonocyte = () => {
    const g = new THREE.Group();
    const cell = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.32, 3)), wbcCytoplasmMat);
    const kidneyNuc = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.11, 0.072, 12, 20, Math.PI * 1.28)),
      nucleusMat,
    );
    kidneyNuc.rotation.z = 0.65;
    g.add(cell, kidneyNuc);
    return g;
  };

  const createEosinophil = () => {
    const g = new THREE.Group();
    const cell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.26, 20, 20)), wbcCytoplasmMat);
    g.add(cell);
    // Bilobed nucleus
    for (const s of [-1, 1]) {
      const lobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.078, 12, 12)), nucleusMat);
      lobe.position.set(s * 0.085, 0.01, 0);
      g.add(lobe);
    }
    const bridge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 6)), nucleusMat);
    bridge.rotation.z = Math.PI / 2;
    g.add(bridge);
    // Bright orange-red granules
    const rand = seededRandom(811);
    for (let i = 0; i < 18; i++) {
      const gr = new THREE.Mesh(granuleGeo, eosinGranuleMat);
      const a = rand() * Math.PI * 2;
      const b = rand() * Math.PI;
      const r = 0.13 + rand() * 0.08;
      gr.position.set(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a));
      g.add(gr);
    }
    return g;
  };

  const createBasophil = () => {
    const g = new THREE.Group();
    const cell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.25, 20, 20)), wbcCytoplasmMat);
    const sNuc = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.095, 0.052, 10, 18, Math.PI * 1.4)),
      nucleusMat,
    );
    g.add(cell, sNuc);
    const rand = seededRandom(922);
    for (let i = 0; i < 24; i++) {
      const gr = new THREE.Mesh(granuleGeo, basoGranuleMat);
      const a = rand() * Math.PI * 2;
      const b = rand() * Math.PI;
      const r = 0.11 + rand() * 0.1;
      gr.position.set(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a));
      g.add(gr);
    }
    return g;
  };

  const createPlatelet = (scale = 1) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.078 * scale, 1)), plateletMat);
    body.scale.set(1.2, 0.55, 1.0);
    g.add(body);
    for (let p = 0; p < 5; p++) {
      const spike = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.014 * scale, 0.075 * scale, 6)),
        plateletMat,
      );
      const ang = (p / 5) * Math.PI * 2;
      spike.position.set(Math.cos(ang) * 0.08 * scale, (p % 2 === 0 ? 1 : -1) * 0.015, Math.sin(ang) * 0.08 * scale);
      spike.rotation.z = -Math.cos(ang) * 1.2;
      spike.rotation.x = Math.sin(ang) * 1.2;
      g.add(spike);
    }
    return g;
  };

  // =========================================================
  // STREAM MODE: CIRCULATING MICROSCOPIC BLOOD ENVIRONMENT
  // =========================================================
  const rand = seededRandom(2026);
  const rbcCount = highDetail ? 36 : 20;
  const rbcData: {
    basePos: THREE.Vector3;
    rot: THREE.Euler;
    spinSpeed: THREE.Vector3;
    scale: number;
    phase: number;
  }[] = [];

  const rbcInstanced = new THREE.InstancedMesh(rbcGeo, rbcMat, rbcCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rbcCount; i++) {
    const basePos = new THREE.Vector3(
      (rand() - 0.5) * 2.25,
      (rand() - 0.5) * 1.45,
      (rand() - 0.5) * 1.5,
    );
    const rot = new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const scale = 0.72 + rand() * 0.55;
    rbcData.push({
      basePos,
      rot,
      spinSpeed: new THREE.Vector3(0.25 + rand() * 0.45, 0.3 + rand() * 0.5, 0.2 + rand() * 0.4),
      scale,
      phase: rand() * Math.PI * 2,
    });
    dummy.position.copy(basePos);
    dummy.rotation.copy(rot);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    rbcInstanced.setMatrixAt(i, dummy.matrix);
  }
  rbcInstanced.instanceMatrix.needsUpdate = true;
  rbcInstanced.computeBoundingSphere();
  rbcInstanced.frustumCulled = false;
  registerPart(streamGroup, rbcInstanced, 'rbc', 'Red Blood Cells (Erythrocytes)', new THREE.Vector3(0, 0, 0));

  // All 5 WBC types floating in the plasma stream
  const neutrophilStream = createNeutrophil();
  neutrophilStream.position.set(0.45, 0.48, 0.25);
  registerPart(streamGroup, neutrophilStream, 'neutrophil', 'Neutrophil (Granulocyte WBC)', new THREE.Vector3(0.25, 0.25, 0));

  const lymphocyteStream = createLymphocyte();
  lymphocyteStream.position.set(0.58, -0.04, -0.2);
  registerPart(streamGroup, lymphocyteStream, 'lymphocyte', 'Lymphocyte (T & B Cells)', new THREE.Vector3(0.3, 0, 0));

  const monocyteStream = createMonocyte();
  monocyteStream.position.set(-0.56, 0.12, 0.18);
  registerPart(streamGroup, monocyteStream, 'monocyte', 'Monocyte (Macrophage Precursor)', new THREE.Vector3(-0.3, 0.1, 0));

  const eosStream = createEosinophil();
  eosStream.position.set(0.38, -0.52, 0.3);
  registerPart(
    streamGroup,
    eosStream,
    'eosinophil-basophil',
    'Eosinophil & Basophil',
    new THREE.Vector3(0.2, -0.25, 0),
  );

  const basoStream = createBasophil();
  basoStream.position.set(-0.22, 0.56, -0.32);
  registerPart(
    streamGroup,
    basoStream,
    'eosinophil-basophil',
    'Eosinophil & Basophil',
    new THREE.Vector3(-0.1, 0.3, 0),
  );

  // Platelets cluster + translucent plasma fluid medium
  const plateletGroup = new THREE.Group();
  const plateletMeta: { mesh: THREE.Object3D; basePos: THREE.Vector3; phase: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const pl = createPlatelet(0.85 + rand() * 0.45);
    const basePos = new THREE.Vector3(
      (rand() - 0.5) * 2.0,
      (rand() - 0.5) * 1.4,
      (rand() - 0.5) * 1.4,
    );
    pl.position.copy(basePos);
    pl.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    plateletGroup.add(pl);
    plateletMeta.push({ mesh: pl, basePos, phase: rand() * Math.PI * 2 });
  }
  const plasmaEnclosure = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.38, 1.38, 1.75, 28, 1, true)),
    plasmaSphereMat,
  );
  plasmaEnclosure.rotation.z = Math.PI / 2;
  plateletGroup.add(plasmaEnclosure);
  registerPart(
    streamGroup,
    plateletGroup,
    'platelets-plasma',
    'Platelets & Blood Plasma',
    new THREE.Vector3(0, -0.2, 0),
  );

  // =========================================================
  // LINEUP MODE: CLEAR IDENTIFICATION OF EVERY BLOOD CELL TYPE
  // =========================================================
  const rbcHero = new THREE.Mesh(rbcGeo, rbcMat);
  rbcHero.scale.setScalar(1.35);
  rbcHero.rotation.x = 0.72;
  rbcHero.position.set(-1.15, 0.32, 0);
  registerPart(lineupGroup, rbcHero, 'rbc', 'Red Blood Cell (Erythrocyte)', new THREE.Vector3(-0.3, 0.1, 0));

  const neutHero = createNeutrophil();
  neutHero.position.set(-0.38, 0.36, 0);
  registerPart(lineupGroup, neutHero, 'neutrophil', 'Neutrophil', new THREE.Vector3(-0.1, 0.2, 0));

  const lymphHero = createLymphocyte();
  lymphHero.position.set(0.38, 0.36, 0);
  registerPart(lineupGroup, lymphHero, 'lymphocyte', 'Lymphocyte', new THREE.Vector3(0.1, 0.2, 0));

  const monoHero = createMonocyte();
  monoHero.position.set(1.12, 0.34, 0);
  registerPart(lineupGroup, monoHero, 'monocyte', 'Monocyte', new THREE.Vector3(0.3, 0.1, 0));

  const eosHero = createEosinophil();
  eosHero.position.set(-0.68, -0.38, 0);
  registerPart(lineupGroup, eosHero, 'eosinophil-basophil', 'Eosinophil', new THREE.Vector3(-0.2, -0.2, 0));

  const basoHero = createBasophil();
  basoHero.position.set(0.05, -0.38, 0);
  registerPart(lineupGroup, basoHero, 'eosinophil-basophil', 'Basophil', new THREE.Vector3(0, -0.25, 0));

  const platHero = createPlatelet(1.9);
  platHero.position.set(0.82, -0.38, 0);
  registerPart(lineupGroup, platHero, 'platelets-plasma', 'Platelet (Thrombocyte)', new THREE.Vector3(0.25, -0.2, 0));

  lineupGroup.visible = false;

  const floatingWbcs = [
    { mesh: neutrophilStream, base: neutrophilStream.position.clone(), phase: 0.2 },
    { mesh: lymphocyteStream, base: lymphocyteStream.position.clone(), phase: 1.4 },
    { mesh: monocyteStream, base: monocyteStream.position.clone(), phase: 2.5 },
    { mesh: eosStream, base: eosStream.position.clone(), phase: 3.7 },
    { mesh: basoStream, base: basoStream.position.clone(), phase: 4.9 },
  ];

  const animate = (elapsed: number, viewMode: BloodViewMode = 'stream', internalView = false) => {
    const showLineup = viewMode === 'lineup' || internalView;
    streamGroup.visible = !showLineup;
    lineupGroup.visible = showLineup;

    // Flowing & tumbling RBCs in plasma
    if (!showLineup) {
      for (let i = 0; i < rbcData.length; i++) {
        const d = rbcData[i];
        const driftX = ((d.basePos.x + 1.25 + elapsed * 0.22) % 2.5) - 1.25;
        dummy.position.set(
          driftX,
          d.basePos.y + Math.sin(elapsed * 1.1 + d.phase) * 0.05,
          d.basePos.z + Math.cos(elapsed * 0.9 + d.phase) * 0.05,
        );
        dummy.rotation.set(
          d.rot.x + elapsed * d.spinSpeed.x,
          d.rot.y + elapsed * d.spinSpeed.y,
          d.rot.z + elapsed * d.spinSpeed.z,
        );
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        rbcInstanced.setMatrixAt(i, dummy.matrix);
      }
      rbcInstanced.instanceMatrix.needsUpdate = true;

      floatingWbcs.forEach((w) => {
        w.mesh.position.set(
          w.base.x + Math.sin(elapsed * 0.6 + w.phase) * 0.07,
          w.base.y + Math.cos(elapsed * 0.75 + w.phase) * 0.06,
          w.base.z + Math.sin(elapsed * 0.5 + w.phase) * 0.05,
        );
        w.mesh.rotation.y = elapsed * 0.35 + w.phase;
        w.mesh.rotation.x = Math.sin(elapsed * 0.4 + w.phase) * 0.25;
      });

      plateletMeta.forEach((pm) => {
        const px = ((pm.basePos.x + 1.15 + elapsed * 0.26) % 2.3) - 1.15;
        pm.mesh.position.set(
          px,
          pm.basePos.y + Math.sin(elapsed * 1.5 + pm.phase) * 0.04,
          pm.basePos.z,
        );
        pm.mesh.rotation.y += 0.015;
      });
    } else {
      [rbcHero, neutHero, lymphHero, monoHero, eosHero, basoHero, platHero].forEach((m, idx) => {
        m.rotation.y = elapsed * 0.45 + idx * 0.5;
      });
    }
  };

  return {
    group,
    motionGroup,
    streamGroup,
    lineupGroup,
    parts,
    structures: BLOOD_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
