import * as THREE from 'three';

export type ThyroidViewMode = 'gland' | 'follicles';

export interface ThyroidStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface ThyroidSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DThyroid {
  group: THREE.Group;
  motionGroup: THREE.Group;
  glandGroup: THREE.Group;
  folliclesGroup: THREE.Group;
  parts: ThyroidSubPart[];
  structures: ThyroidStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: ThyroidViewMode, internalView?: boolean) => void;
}

export const THYROID_STRUCTURES: ThyroidStructureInfo[] = [
  {
    id: 'thyroid-lobes',
    name: 'Right & Left Thyroid Lobes + Isthmus',
    latin: 'Lobus dexter, Lobus sinister & Isthmus glandulae thyroideae',
    role: 'Metabolic Endocrine Factory (T3 / T4)',
    description:
      'Symmetrical butterfly-shaped brownish-red vascular lobes flanking the trachea and joined across tracheal rings 2–4 by the central thyroid isthmus.',
    anchorLocal: new THREE.Vector3(-0.88, -0.05, 0.28),
    color: '#d97757',
  },
  {
    id: 'larynx-trachea',
    name: 'Laryngeal Cartilages, Trachea & Esophagus',
    latin: 'Cartilago thyroidea/cricoidea, Trachea & Oesophagus',
    role: 'Cervical Airway & Digestive Scaffold',
    description:
      'Thyroid cartilage, hyoid bone, cricoid ring, and C-shaped tracheal cartilage rings lie immediately deep to the thyroid isthmus, with the muscular esophagus posteriorly.',
    anchorLocal: new THREE.Vector3(0.0, 0.88, 0.2),
    color: '#bae6fd',
  },
  {
    id: 'neck-vasculature',
    name: 'Carotid Arteries, Jugular Veins & Thyroid Vessels',
    latin: 'A. carotis communis, V. jugularis interna & Aa. thyroideae',
    role: 'High-Flow Endocrine Perfusion',
    description:
      'Superior and inferior thyroid arteries supply dense capillary networks around follicles while lateral common carotid arteries and internal jugular veins flank both lobes.',
    anchorLocal: new THREE.Vector3(0.92, 0.25, 0.14),
    color: '#ef4444',
  },
  {
    id: 'neck-muscles',
    name: 'Cervical Strap Muscles & Capsule',
    latin: 'Mm. infrahyoidei & Capsula fibrosa',
    role: 'Protective Pretracheal Muscular Frame',
    description:
      'Paired infrahyoid strap muscles and fibrous thyroid capsule stabilize the gland against the trachea so it rises naturally during swallowing.',
    anchorLocal: new THREE.Vector3(-0.88, 0.52, -0.1),
    color: '#e11d48',
  },
  {
    id: 'thyroid-follicles',
    name: 'Thyroid Follicles, Colloid & Parafollicular C-Cells',
    latin: 'Folliculi thyroidei, Colloidum & Cellulae parafolliculares',
    role: 'Microscopic Hormone Synthesis & Storage',
    description:
      'Spherical rings of cuboidal follicular cells synthesize thyroglobulin into golden colloid to iodinate T3/T4, while interstitial parafollicular C-cells secrete calcitonin.',
    anchorLocal: new THREE.Vector3(0.84, -0.45, 0.25),
    color: '#fbbf24',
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

function createThyroidTextures(highDetail: boolean, maxAnisotropy: number) {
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
    grad.addColorStop(0.0, '#b95c4b');
    grad.addColorStop(0.5, '#a34639');
    grad.addColorStop(1.0, '#87332a');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Lobular follicle-cluster cobblestone surface
    const rand = seededRandom(6619);
    for (let i = 0; i < (highDetail ? 420 : 140); i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 4 + rand() * 10;
      const g = cCtx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, rand() > 0.45 ? 'rgba(222, 128, 106, 0.34)' : 'rgba(110, 32, 28, 0.32)');
      g.addColorStop(1, 'rgba(163, 70, 57, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = rand() > 0.5 ? 'rgba(205,205,205,0.34)' : 'rgba(65,65,65,0.3)';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine capsular branching vessels
    for (let v = 0; v < (highDetail ? 40 : 14); v++) {
      let vx = rand() * size;
      let vy = rand() * size;
      let ang = rand() * Math.PI * 2;
      cCtx.strokeStyle = v % 3 === 0 ? 'rgba(42, 92, 185, 0.35)' : 'rgba(186, 26, 36, 0.42)';
      cCtx.lineWidth = 1.1;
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

export function buildSculptedThyroid(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DThyroid {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;
  const seg = highDetail ? 32 : 14;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const glandGroup = new THREE.Group();
  const folliclesGroup = new THREE.Group();
  group.add(motionGroup);
  motionGroup.add(glandGroup, folliclesGroup);

  const parts: ThyroidSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createThyroidTextures(highDetail, maxAnisotropy);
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

  // Materials — index 0 MUST be primary thyroid tissue for HumanBody3D organMatMap
  const thyroidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc25949,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.024,
      emissive: 0x431407,
      emissiveIntensity: 0.2,
      roughness: 0.34,
      metalness: 0.03,
      clearcoat: 0.68,
      clearcoatRoughness: 0.18,
      transparent: true,
      opacity: 1,
    }),
  );

  const cartilageMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbde0f4,
      roughness: 0.3,
      clearcoat: 0.62,
    }),
  );

  const hyoidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6dcc6,
      roughness: 0.45,
      clearcoat: 0.25,
    }),
  );

  const arteryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      roughness: 0.28,
      clearcoat: 0.65,
    }),
  );

  const veinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      roughness: 0.3,
      clearcoat: 0.62,
    }),
  );

  const muscleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x9f3344,
      roughness: 0.52,
      clearcoat: 0.25,
      transparent: true,
      opacity: 0.72,
    }),
  );

  const colloidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.22,
      roughness: 0.18,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.85,
    }),
  );

  const follicularCellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfb7185,
      roughness: 0.36,
      clearcoat: 0.55,
    }),
  );

  const cCellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
      emissiveIntensity: 0.28,
      roughness: 0.32,
      clearcoat: 0.65,
    }),
  );

  // =========================================================
  // GLAND MODE: BUTTERFLY THYROID + TRACHEA + NECK VASCULATURE
  // =========================================================

  // 1. Right & Left Lobes + Central Isthmus
  const thyroidGlandOnly = new THREE.Group();
  for (const side of [-1, 1]) {
    const lobeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.22, 0.36, 0.04),
      new THREE.Vector3(side * 0.34, 0.12, 0.11),
      new THREE.Vector3(side * 0.36, -0.14, 0.14),
      new THREE.Vector3(side * 0.25, -0.36, 0.08),
    ]);
    const lobeGeo = trackGeo(new THREE.TubeGeometry(lobeCurve, seg, 0.18, seg, false));
    // Taper superior and inferior poles naturally
    const pos = lobeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp((y + 0.38) / 0.76, 0, 1);
      const bulge = Math.sin(t * Math.PI) * 0.35 + 0.65;
      const cx = side * 0.28;
      pos.setX(i, cx + (pos.getX(i) - cx) * bulge);
      pos.setZ(i, 0.1 + (pos.getZ(i) - 0.1) * bulge);
    }
    lobeGeo.computeVertexNormals();
    const lobeMesh = new THREE.Mesh(lobeGeo, thyroidMat);
    thyroidGlandOnly.add(lobeMesh);

    // Superior & Inferior pole caps for smooth rounded termination
    const supCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 16, 14)), thyroidMat);
    supCap.position.set(side * 0.22, 0.36, 0.04);
    const infCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 16, 14)), thyroidMat);
    infCap.position.set(side * 0.25, -0.36, 0.08);
    thyroidGlandOnly.add(supCap, infCap);

    // Tiny posterior Parathyroid beads (4 glands)
    if (highDetail) {
      for (const py of [0.16, -0.22]) {
        const para = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.036, 10, 10)),
          trackMat(new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, roughness: 0.4, clearcoat: 0.5 })),
        );
        para.position.set(side * 0.31, py, -0.06);
        thyroidGlandOnly.add(para);
      }
    }
  }

  // Central Isthmus bridge across tracheal rings 2-4
  const isthmusCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.28, -0.08, 0.15),
    new THREE.Vector3(-0.12, -0.07, 0.21),
    new THREE.Vector3(0, -0.06, 0.23),
    new THREE.Vector3(0.12, -0.07, 0.21),
    new THREE.Vector3(0.28, -0.08, 0.15),
  ]);
  const isthmusMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(isthmusCurve, 20, 0.105, 16, false)),
    thyroidMat,
  );
  isthmusMesh.scale.set(1.0, 1.35, 0.72);
  thyroidGlandOnly.add(isthmusMesh);

  // Occasional Pyramidal Lobe rising slightly off left isthmus
  const pyramidal = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.045, 0.26, 12)),
    thyroidMat,
  );
  pyramidal.position.set(0.06, 0.14, 0.21);
  pyramidal.rotation.z = -0.14;
  thyroidGlandOnly.add(pyramidal);

  registerPart(
    glandGroup,
    thyroidGlandOnly,
    'thyroid-lobes',
    'Right & Left Thyroid Lobes + Isthmus',
    new THREE.Vector3(0, 0, 0.35),
  );

  // 2. Laryngeal Cartilages, Trachea & Posterior Esophagus
  const scaffoldGroup = new THREE.Group();
  // Hyoid Bone
  const hyoid = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.22, 0.025, 10, seg, Math.PI * 1.15)),
    hyoidMat,
  );
  hyoid.rotation.x = Math.PI / 2;
  hyoid.rotation.z = -Math.PI * 0.08;
  hyoid.position.set(0, 0.78, 0.06);
  scaffoldGroup.add(hyoid);

  // Thyroid cartilage shield
  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.24, 0.032)), cartilageMat);
    plate.position.set(side * 0.1, 0.44, 0.09);
    plate.rotation.y = side * -0.56;
    scaffoldGroup.add(plate);
  }
  // Cricoid cartilage ring
  const cricoid = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.18, 0.03, 10, seg)), cartilageMat);
  cricoid.rotation.x = Math.PI / 2;
  cricoid.position.set(0, 0.24, 0.02);
  scaffoldGroup.add(cricoid);

  // Tracheal tube + C-rings
  const tracheaWall = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.17, 0.165, 0.96, seg, 2, true)),
    hyoidMat,
  );
  tracheaWall.position.set(0, -0.26, 0.0);
  scaffoldGroup.add(tracheaWall);

  for (let i = 0; i < 9; i++) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.175, 0.02, 8, seg, Math.PI * 1.48)),
      cartilageMat,
    );
    ring.rotation.x = Math.PI / 2;
    ring.rotation.z = -Math.PI * 0.24;
    ring.position.set(0, 0.12 - i * 0.095, 0.0);
    scaffoldGroup.add(ring);
  }

  // Posterior muscular Esophagus
  const esophagus = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 1.35, 16)),
    muscleMat,
  );
  esophagus.scale.set(1.25, 1.0, 0.65);
  esophagus.position.set(0, -0.1, -0.2);
  scaffoldGroup.add(esophagus);

  registerPart(
    glandGroup,
    scaffoldGroup,
    'larynx-trachea',
    'Laryngeal Cartilages, Trachea & Esophagus',
    new THREE.Vector3(0, 0.15, -0.22),
  );

  // 3. Cervical & Thyroid Vasculature (Common Carotid, Internal Jugular, Superior & Inferior Thyroid Vessels)
  const vesselsGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const carotid = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.06, 1.55, 14)),
      arteryMat,
    );
    carotid.position.set(side * 0.56, 0.04, -0.04);
    vesselsGroup.add(carotid);

    const jugular = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.072, 0.078, 1.55, 14)),
      veinMat,
    );
    jugular.position.set(side * 0.71, 0.04, -0.07);
    vesselsGroup.add(jugular);

    // Superior thyroid artery curving onto upper pole
    const supThyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.54, 0.56, -0.02),
      new THREE.Vector3(side * 0.36, 0.48, 0.08),
      new THREE.Vector3(side * 0.24, 0.34, 0.12),
      new THREE.Vector3(side * 0.29, 0.15, 0.24),
    ]);
    vesselsGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(supThyCurve, 16, 0.02, 8, false)), arteryMat),
    );

    // Inferior thyroid vein descending from lower pole
    const infVeinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.26, -0.35, 0.15),
      new THREE.Vector3(side * 0.18, -0.62, 0.1),
      new THREE.Vector3(side * 0.14, -0.82, 0.04),
    ]);
    vesselsGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(infVeinCurve, 12, 0.02, 8, false)), veinMat),
    );
  }

  registerPart(
    glandGroup,
    vesselsGroup,
    'neck-vasculature',
    'Carotid Arteries, Jugular Veins & Thyroid Vessels',
    new THREE.Vector3(0.28, 0, -0.1),
  );

  // 4. Strap Neck Muscles (Sternothyroid / Sternocleidomastoid hints)
  if (highDetail) {
    const musclesGroup = new THREE.Group();
    for (const side of [-1, 1]) {
      const scmCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.85, 0.72, -0.18),
        new THREE.Vector3(side * 0.72, 0.15, 0.04),
        new THREE.Vector3(side * 0.32, -0.65, 0.22),
      ]);
      const scm = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(scmCurve, 20, 0.075, 12, false)),
        muscleMat,
      );
      scm.scale.set(1.2, 1.0, 0.65);
      musclesGroup.add(scm);
    }
    registerPart(
      glandGroup,
      musclesGroup,
      'neck-muscles',
      'Cervical Strap Muscles & Capsule',
      new THREE.Vector3(-0.25, 0.2, 0.15),
    );
  }

  // =========================================================
  // MICROSCOPIC MODE: THYROID FOLLICLES, COLLOID & C-CELLS
  // =========================================================
  const follicleCenters = [
    new THREE.Vector3(0, 0.1, 0.06),
    new THREE.Vector3(-0.62, 0.36, -0.1),
    new THREE.Vector3(0.64, 0.32, -0.08),
    new THREE.Vector3(-0.56, -0.45, 0.1),
    new THREE.Vector3(0.54, -0.48, 0.08),
  ];

  follicleCenters.forEach((center, fIdx) => {
    const fCluster = new THREE.Group();
    fCluster.position.copy(center);
    const radius = fIdx === 0 ? 0.42 : 0.31;

    // Translucent golden-amber thyroglobulin colloid sphere
    const colloid = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(radius * 0.84, 24, 24)),
      colloidMat,
    );
    fCluster.add(colloid);

    // Cuboidal follicular epithelial cell ring (hemispherical cutaway on front follicle)
    const cellCount = fIdx === 0 ? 22 : 16;
    for (let c = 0; c < cellCount; c++) {
      const phi = (c / cellCount) * Math.PI * 2;
      const cell = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.085, 0.095, 0.095)),
        follicularCellMat,
      );
      cell.position.set(Math.cos(phi) * radius, Math.sin(phi) * radius, 0);
      cell.rotation.z = phi;
      fCluster.add(cell);

      // Tiny nucleus inside follicular cell
      const nuc = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.025, 8, 8)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0x4c1d95 })),
      );
      nuc.position.copy(cell.position);
      fCluster.add(nuc);
    }

    // Parafollicular C-cells nestled outside basement membrane
    for (let k = 0; k < 3; k++) {
      const ang = k * 2.1 + fIdx;
      const cCell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 12, 12)), cCellMat);
      cCell.position.set(
        Math.cos(ang) * (radius + 0.14),
        Math.sin(ang) * (radius + 0.14),
        0.04,
      );
      fCluster.add(cCell);
    }

    folliclesGroup.add(fCluster);
  });

  // Interfollicular capillary mesh wrapping around follicles
  const capCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.95, 0.15, 0.25),
    new THREE.Vector3(-0.32, 0.42, 0.18),
    new THREE.Vector3(0.32, 0.35, 0.22),
    new THREE.Vector3(0.95, 0.05, 0.15),
  ]);
  folliclesGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(capCurve, 28, 0.032, 10, false)), arteryMat),
  );

  folliclesGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.userData.structureId = 'thyroid-follicles';
      c.userData.regionLabel = 'Thyroid Follicles, Colloid & Parafollicular C-Cells';
    }
  });
  folliclesGroup.visible = false;

  const animate = (elapsed: number, viewMode: ThyroidViewMode = 'gland', internalView = false) => {
    const showFollicles = viewMode === 'follicles';
    glandGroup.visible = !showFollicles;
    folliclesGroup.visible = showFollicles;

    const targetGlandOpacity = internalView && !showFollicles ? 0.42 : 1.0;
    thyroidMat.opacity += (targetGlandOpacity - thyroidMat.opacity) * 0.12;
    thyroidMat.depthWrite = !(internalView && !showFollicles);

    // Subtle swallowing/metabolic pulse on inner motionGroup (never overwrites group.scale)
    const pulse = 1 + Math.sin(elapsed * 1.35) * 0.015;
    motionGroup.scale.setScalar(pulse);
  };

  return {
    group,
    motionGroup,
    glandGroup,
    folliclesGroup,
    parts,
    structures: THYROID_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
