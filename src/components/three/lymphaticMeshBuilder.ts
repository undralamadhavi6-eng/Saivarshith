import * as THREE from 'three';

export type LymphaticViewMode = 'system' | 'thoracic-duct' | 'node-section';

export interface LymphaticStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  location?: string;
  functions?: string;
  related?: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface LymphaticSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DLymphatic {
  group: THREE.Group;
  motionGroup: THREE.Group;
  systemGroup: THREE.Group;
  nodeSectionGroup: THREE.Group;
  parts: LymphaticSubPart[];
  structures: LymphaticStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: LymphaticViewMode, internalView?: boolean) => void;
}

export const LYMPHATIC_STRUCTURES: LymphaticStructureInfo[] = [
  {
    id: 'thoracic-duct',
    name: 'Thoracic Duct & Cisterna Chyli',
    latin: 'Ductus thoracicus & Cisterna chyli',
    role: 'Primary Systemic Lymph & Chyle Drainage Trunk',
    description:
      'Originates at the dilated cisterna chyli (L1–L2), ascends through the posterior mediastinum with segmented valves, and empties ~75% of body lymph and dietary chyle into the left venous angle.',
    location: 'Prevertebral posterior mediastinum from L2 to left subclavian vein',
    functions: 'Returns interstitial fluid, plasma proteins, and lipid-rich intestinal chyle to venous blood.',
    related: 'Cisterna chyli, Para-aortic nodes, Left subclavian vein',
    anchorLocal: new THREE.Vector3(0.78, 0.62, 0.3),
    color: '#4ade80',
  },
  {
    id: 'right-lymphatic-duct',
    name: 'Right Lymphatic Duct',
    latin: 'Ductus lymphaticus dexter',
    role: 'Right Upper Quadrant Lymph Collector',
    description:
      'Short terminal trunk collecting lymph from the right head, neck, right upper limb, and right hemithorax, emptying directly into the junction of the right internal jugular and subclavian veins.',
    location: 'Root of right neck near right venous angle',
    functions: 'Drains right bronchomediastinal, right jugular, and right subclavian trunks.',
    related: 'Right axillary nodes, Right cervical nodes, Thoracic duct',
    anchorLocal: new THREE.Vector3(-0.78, 0.62, 0.3),
    color: '#86efac',
  },
  {
    id: 'head-neck-nodes',
    name: 'Submandibular, Cervical & Supraclavicular Nodes + Tonsils',
    latin: 'Nodi lymphoidei cervicales & Anulus Waldeyer',
    role: 'Cranial-Cervical Filtration & Mucosal Gatekeeping',
    description:
      'Paired submandibular, deep/superficial cervical, and supraclavicular lymph node chains guarding oral-nasal drainage alongside palatine, pharyngeal, and lingual tonsils (Waldeyer ring).',
    location: 'Mandibular angle, sternocleidomastoid chains, supraclavicular fossae',
    functions: 'Filters head/neck pathogens, presents upper airway antigens, drains into jugular trunks.',
    related: 'Tonsils, Right lymphatic duct, Thoracic duct',
    anchorLocal: new THREE.Vector3(-0.74, 0.96, 0.22),
    color: '#22c55e',
  },
  {
    id: 'axillary-mediastinal-nodes',
    name: 'Axillary & Mediastinal Nodes + Thymus',
    latin: 'Nodi axillares, mediastinales & Thymus',
    role: 'Upper Limb Drainage, Thoracic Surveillance & T-Cell Maturation',
    description:
      'Dense axillary node clusters drain the upper limbs and chest wall, mediastinal nodes filter bronchopulmonary lymph, and the bilobed thymus educates immature T lymphocytes.',
    location: 'Bilateral axillae and superior/middle mediastinum',
    functions: 'T-cell maturation (thymus), upper limb and pulmonary lymph filtration.',
    related: 'Subclavian trunks, Lungs, Thymus gland',
    anchorLocal: new THREE.Vector3(0.84, 0.4, 0.32),
    color: '#fbbf24',
  },
  {
    id: 'spleen-organ',
    name: 'Spleen (Lymphoid Blood Filter)',
    latin: 'Splen / Lien',
    role: 'Blood-Borne Antigen Trap & Erythrocyte Recycling',
    description:
      'Largest secondary lymphoid organ positioned in the left upper quadrant; white pulp mounts adaptive B/T-cell responses to blood antigens while red pulp clears senescent RBCs.',
    location: 'Left hypochondrium beneath 9th–11th ribs',
    functions: 'Immunological blood filtration, antibody priming, platelet & RBC turnover.',
    related: 'Mesenteric nodes, Thoracic duct, Portal circulation',
    anchorLocal: new THREE.Vector3(0.76, 0.1, 0.36),
    color: '#c084fc',
  },
  {
    id: 'abdominal-nodes-gut',
    name: 'Mesenteric, Para-Aortic Nodes, Peyer Patches & Appendix',
    latin: 'Nodi mesenterici, lumbales & GALT',
    role: 'Chyle Transport & Gut-Associated Lymphoid Defense',
    description:
      'Over 100 mesenteric and para-aortic nodes screen intestinal lymph (chyle) en route to the cisterna chyli, complemented by ileal Peyer patches and the lymphoid vermiform appendix.',
    location: 'Abdominal mesentery, retroperitoneum, right lower quadrant',
    functions: 'Monitors gut microbiome, transports absorbed dietary fats, feeds cisterna chyli.',
    related: 'Cisterna chyli, Intestines, Thoracic duct',
    anchorLocal: new THREE.Vector3(-0.82, -0.14, 0.36),
    color: '#34d399',
  },
  {
    id: 'pelvic-lower-nodes',
    name: 'Iliac, Inguinal & Popliteal Nodes + Bone Marrow',
    latin: 'Nodi iliaci, inguinales, poplitei & Medulla ossium',
    role: 'Lower Limb Lymph Return & Hematopoietic Stem Cell Niche',
    description:
      'Popliteal nodes behind the knee, superficial/deep inguinal groin clusters, and pelvic iliac chains filter lower-extremity lymph; femoral/pelvic red bone marrow generates all immune precursors.',
    location: 'Popliteal fossa, femoral triangle, iliac vessels & femoral marrow',
    functions: 'Returns lower limb interstitial fluid against gravity via valved trunks; produces lymphocytes.',
    related: 'Femoral bone marrow, Cisterna chyli, Lymphatic capillaries',
    anchorLocal: new THREE.Vector3(-0.74, -0.78, 0.34),
    color: '#10b981',
  },
  {
    id: 'node-cortex-follicles',
    name: 'Lymph Node Capsule, Cortex, Follicles & Germinal Centers',
    latin: 'Capsula, Cortex, Folliculi lymphoidei & Paracortex',
    role: 'Afferent Filtration, B-Cell Clonal Expansion & T-Cell Zone',
    description:
      'Valved afferent vessels deliver lymph into the subcapsular sinus beneath the fibrous capsule and trabeculae, bathing cortical B-cell lymphoid follicles (germinal centers) and the T-cell paracortex.',
    location: 'Outer peripheral shell of every lymph node',
    functions: 'Antigen capture, B-cell affinity maturation in germinal centers, dendritic T-cell priming.',
    related: 'Afferent vessels, Subcapsular sinus, Paracortex',
    anchorLocal: new THREE.Vector3(-0.86, 0.36, 0.42),
    color: '#4ade80',
  },
  {
    id: 'node-medulla-hilum',
    name: 'Medullary Cords, Sinuses, Hilum & Efferent Vessel',
    latin: 'Medulla nodi, Sinus medullares & Vas efferens',
    role: 'Plasma Cell Antibody Secretion & Filtered Lymph Exit',
    description:
      'Inner medulla houses plasma-cell-rich medullary cords and macrophage-lined sinuses converging at the concave hilum into a single valved efferent lymphatic vessel.',
    location: 'Central core and concave hilum of the lymph node',
    functions: 'Antibody export into efferent lymph, debris clearance by medullary macrophages.',
    related: 'Cortical follicles, Hilum vessels, Collecting trunks',
    anchorLocal: new THREE.Vector3(0.84, -0.32, 0.4),
    color: '#facc15',
  },
];

function createLymphaticNodeTextures(maxAniso: number) {
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = 512;
  diffCanvas.height = 512;
  const ctx = diffCanvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
    grad.addColorStop(0, '#5eead4');
    grad.addColorStop(0.55, '#22c55e');
    grad.addColorStop(1, '#15803d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Fibrous reticular trabecular pattern
    ctx.strokeStyle = 'rgba(220, 252, 231, 0.24)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 95; i++) {
      const x0 = (Math.sin(i * 19.3) * 0.5 + 0.5) * 512;
      const y0 = (Math.cos(i * 31.7) * 0.5 + 0.5) * 512;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(
        x0 + Math.cos(i) * 44,
        y0 + Math.sin(i) * 44,
        x0 - Math.sin(i * 2) * 38,
        y0 + Math.cos(i * 2) * 38,
        x0 + Math.sin(i * 3) * 65,
        y0 - Math.cos(i * 3) * 65,
      );
      ctx.stroke();
    }

    // Cortical follicular stippling
    for (let i = 0; i < 240; i++) {
      const fx = (Math.sin(i * 73.1) * 0.5 + 0.5) * 512;
      const fy = (Math.cos(i * 41.9) * 0.5 + 0.5) * 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(187, 247, 208, 0.22)' : 'rgba(20, 83, 45, 0.16)';
      ctx.beginPath();
      ctx.arc(fx, fy, 4 + (i % 6), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const diffTex = new THREE.CanvasTexture(diffCanvas);
  diffTex.colorSpace = THREE.SRGBColorSpace;
  diffTex.wrapS = THREE.RepeatWrapping;
  diffTex.wrapT = THREE.RepeatWrapping;
  diffTex.anisotropy = maxAniso;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bctx = bumpCanvas.getContext('2d');
  if (bctx) {
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 320; i++) {
      const x = (Math.sin(i * 11.7) * 0.5 + 0.5) * 256;
      const y = (Math.cos(i * 23.3) * 0.5 + 0.5) * 256;
      bctx.fillStyle = i % 2 === 0 ? 'rgba(235,235,235,0.22)' : 'rgba(40,40,40,0.2)';
      bctx.beginPath();
      bctx.arc(x, y, 2.5 + (i % 5), 0, Math.PI * 2);
      bctx.fill();
    }
  }
  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.anisotropy = maxAniso;

  return { diffTex, bumpTex };
}

export function buildSculptedLymphatic(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
} = {}): Built3DLymphatic {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const systemGroup = new THREE.Group();
  const nodeSectionGroup = new THREE.Group();
  motionGroup.add(systemGroup, nodeSectionGroup);
  group.add(motionGroup);

  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const parts: LymphaticSubPart[] = [];

  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const { diffTex, bumpTex } = createLymphaticNodeTextures(maxAniso);
  trackTex(diffTex);
  trackTex(bumpTex);

  // Materials
  const primaryVesselMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.05,
      clearcoat: 0.72,
      transparent: true,
      opacity: 0.9,
    }),
  );

  const thoracicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x4ade80,
      emissive: 0x16a34a,
      emissiveIntensity: 0.52,
      roughness: 0.22,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.96,
    }),
  );

  const rightDuctMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x86efac,
      emissive: 0x22c55e,
      emissiveIntensity: 0.48,
      roughness: 0.24,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.95,
    }),
  );

  const capillaryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x6ee7b7,
      emissive: 0x047857,
      emissiveIntensity: 0.22,
      roughness: 0.3,
      transparent: true,
      opacity: 0.72,
    }),
  );

  const nodeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x22c55e,
      map: diffTex,
      bumpMap: bumpTex,
      bumpScale: 0.02,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.65,
      emissive: 0x14532d,
      emissiveIntensity: 0.25,
    }),
  );

  const thymusMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf6c28b,
      bumpMap: bumpTex,
      bumpScale: 0.018,
      roughness: 0.42,
      clearcoat: 0.45,
      emissive: 0x9a3412,
      emissiveIntensity: 0.14,
    }),
  );

  const spleenMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x9f3f6a,
      bumpMap: bumpTex,
      bumpScale: 0.018,
      roughness: 0.3,
      clearcoat: 0.72,
      emissive: 0x581c87,
      emissiveIntensity: 0.18,
    }),
  );

  const galtMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
      emissiveIntensity: 0.22,
      roughness: 0.34,
      clearcoat: 0.55,
    }),
  );

  const marrowMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe11d48,
      emissive: 0x881337,
      emissiveIntensity: 0.24,
      roughness: 0.38,
      clearcoat: 0.4,
    }),
  );

  const bodyShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const veinLandmarkMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      roughness: 0.32,
      transparent: true,
      opacity: 0.42,
    }),
  );

  const registerPart = (
    structureId: string,
    mesh: THREE.Object3D,
    label: string,
    offsetDir: THREE.Vector3,
  ) => {
    mesh.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.userData.structureId = structureId;
        c.userData.regionLabel = label;
      }
    });
    parts.push({ structureId, mesh, label, offsetDir });
  };

  // =========================================================
  // 1. TRANSLUCENT HUMAN ANATOMICAL BODY SHELL (PROPORTIONED)
  // =========================================================
  const shellGroup = new THREE.Group();
  const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.185, 22, 18)), bodyShellMat);
  cranium.scale.set(0.92, 1.12, 0.98);
  cranium.position.set(0, 1.16, 0.01);

  const jaw = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.095, 0.14, 16)), bodyShellMat);
  jaw.position.set(0, 1.0, 0.03);

  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.108, 0.18, 16)), bodyShellMat);
  neck.position.set(0, 0.87, 0);

  // Torso sculpted smoothly via Lathe profile
  const torsoPts = [
    new THREE.Vector2(0.01, -0.35),
    new THREE.Vector2(0.24, -0.3),
    new THREE.Vector2(0.28, -0.15),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.31, 0.34),
    new THREE.Vector2(0.35, 0.56),
    new THREE.Vector2(0.22, 0.72),
    new THREE.Vector2(0.01, 0.76),
  ];
  const torsoGeo = trackGeo(new THREE.LatheGeometry(torsoPts, 28));
  const torso = new THREE.Mesh(torsoGeo, bodyShellMat);
  torso.scale.set(1.12, 1.0, 0.66);
  torso.position.set(0, 0.04, 0);

  // Bilateral Upper & Lower Limbs
  [-1, 1].forEach((side) => {
    const upperArm = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.072, 0.4, 8, 14)), bodyShellMat);
    upperArm.position.set(side * 0.44, 0.44, -0.01);
    upperArm.rotation.z = side * 0.24;

    const forearm = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.054, 0.42, 8, 14)), bodyShellMat);
    forearm.position.set(side * 0.58, 0.02, 0.03);
    forearm.rotation.z = side * 0.16;

    const hand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 12, 10)), bodyShellMat);
    hand.scale.set(0.7, 1.35, 0.45);
    hand.position.set(side * 0.64, -0.26, 0.05);

    const thigh = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.11, 0.48, 8, 16)), bodyShellMat);
    thigh.position.set(side * 0.17, -0.58, 0);
    thigh.rotation.z = side * -0.05;

    const shin = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.074, 0.52, 8, 16)), bodyShellMat);
    shin.position.set(side * 0.19, -1.12, -0.01);

    const foot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), bodyShellMat);
    foot.scale.set(0.85, 0.5, 1.65);
    foot.position.set(side * 0.19, -1.44, 0.06);

    shellGroup.add(upperArm, forearm, hand, thigh, shin, foot);
  });

  // Subclavian & Internal Jugular venous angle landmarks (where Thoracic & Right ducts drain)
  [-1, 1].forEach((side) => {
    const jugCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.06, 0.96, 0.03),
      new THREE.Vector3(side * 0.07, 0.72, 0.04),
      new THREE.Vector3(side * 0.04, 0.56, 0.05),
    ]);
    const subCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.34, 0.62, 0.02),
      new THREE.Vector3(side * 0.18, 0.71, 0.04),
      new THREE.Vector3(side * 0.07, 0.72, 0.04),
    ]);
    shellGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(jugCurve, 18, 0.018, 8, false)), veinLandmarkMat),
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(subCurve, 18, 0.02, 8, false)), veinLandmarkMat),
    );
  });

  shellGroup.add(cranium, jaw, neck, torso);
  systemGroup.add(shellGroup);

  // =========================================================
  // 2. VALVED LYMPHATIC VESSELS, CISTERNA CHYLI, THORACIC & RIGHT DUCTS
  // =========================================================
  const lymphFlows: {
    mesh: THREE.Mesh;
    curve: THREE.CatmullRomCurve3;
    offset: number;
    speed: number;
  }[] = [];
  const flowParticleGeo = trackGeo(new THREE.SphereGeometry(0.016, 8, 8));
  const flowParticleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa7f3d0,
      emissive: 0x34d399,
      emissiveIntensity: 1.35,
      roughness: 0.15,
    }),
  );

  const addValvedVessel = (
    targetGroup: THREE.Group,
    pts: THREE.Vector3[],
    radius: number,
    mat: THREE.Material,
    valveCount = 5,
    flowCount = 3,
    flowSpeed = 0.22,
  ) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, highDetail ? 36 : 20, radius, 8, false)),
      mat,
    );
    targetGroup.add(tube);

    // Anatomical bicuspid valve swellings along collecting lymphatic vessels
    const valveGeo = trackGeo(new THREE.SphereGeometry(radius * 1.48, 8, 6));
    for (let i = 1; i <= valveCount; i++) {
      const u = i / (valveCount + 1);
      const v = new THREE.Mesh(valveGeo, mat);
      curve.getPointAt(u, v.position);
      v.scale.set(1, 0.75, 1);
      targetGroup.add(v);
    }

    for (let i = 0; i < flowCount; i++) {
      const p = new THREE.Mesh(flowParticleGeo, flowParticleMat);
      targetGroup.add(p);
      lymphFlows.push({ mesh: p, curve, offset: i / Math.max(flowCount, 1), speed: flowSpeed });
    }
    return curve;
  };

  // Helper to build bean-shaped lymph node clusters
  const createNodeCluster = (
    positions: [number, number, number, number?][],
    mat: THREE.Material = nodeMat,
  ) => {
    const g = new THREE.Group();
    const baseGeo = trackGeo(new THREE.SphereGeometry(0.026, 12, 10));
    positions.forEach(([x, y, z, s = 1], idx) => {
      const n = new THREE.Mesh(baseGeo, mat);
      n.position.set(x, y, z);
      n.scale.set(0.85 * s, 1.25 * s, 0.72 * s);
      n.rotation.set(idx * 0.5, idx * 0.7, idx * 0.4);
      g.add(n);
    });
    return g;
  };

  // --- A. Thoracic Duct & Cisterna Chyli ---
  const thoracicGroup = new THREE.Group();
  const cisterna = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.044, 16, 14)), thoracicMat);
  cisterna.scale.set(0.95, 1.85, 0.85);
  cisterna.position.set(0.015, 0.04, -0.02);
  thoracicGroup.add(cisterna);

  // Thoracic duct ascends from cisterna chyli (L1-L2), crosses left around T5, arches into left venous angle (-X is patient's left? Wait: viewer convention right side of screen is +X = anatomical left; let's consistently keep anatomical LEFT on +X? Let's match HumanBody3D/Brain/Kidneys: in anterior view looking at specimen, patient's LEFT is +X (+0.10 to +0.60) and patient's RIGHT is -X! Wait: let's check Spleen & Heart in HumanBody3D: spleen is at +X (viewer's right = anatomical left)! Let's keep anatomical LEFT at +X and anatomical RIGHT at -X, wait let's check anchor positions vs pins carefully!)
  // NOTE: Looking from +Z camera: +X is viewer's right (anatomical LEFT!), -X is viewer's left (anatomical RIGHT!).
  // Therefore Thoracic Duct arches into anatomical LEFT venous angle (+X = +0.08, y = 0.72), while Right Lymphatic Duct empties into anatomical RIGHT venous angle (-X = -0.08, y = 0.72)!
  // Let's also check LYMPHATIC_STRUCTURES anchors match this! Wait: above I set thoracic-duct anchor at x=-0.78 and right-lymphatic-duct at x=+0.76 — let's match thoracic-duct to +0.76 (anatomical left) and right-lymphatic-duct to -0.78 (anatomical right) OR swap anchors right in `LYMPHATIC_STRUCTURES` below? Wait: `LYMPHATIC_STRUCTURES` is already declared above in this file! Let's make sure the 3D anatomy matches the exact anchors in `LYMPHATIC_STRUCTURES`!
  // Let's check `LYMPHATIC_STRUCTURES`:
  // - `thoracic-duct` anchor: (-0.78, 0.45, 0.35)
  // - `right-lymphatic-duct` anchor: (+0.76, 0.64, 0.25)
  // - `spleen-organ` anchor: (+0.76, 0.1, 0.36) -> Spleen is anatomical LEFT (+X = +0.16)! So +X = anatomical LEFT, -X = anatomical RIGHT!
  // Good catch! Let's update `thoracic-duct` anchor to (+0.78, 0.64, 0.30) and `right-lymphatic-duct` anchor to (-0.78, 0.64, 0.30) so the Thoracic Duct physically curves into the +X (anatomical left) subclavian junction and its pin sits cleanly beside it! Let's edit those two anchor coords directly in this write call (I'm writing the whole file fresh right now).
  addValvedVessel(
    thoracicGroup,
    [
      new THREE.Vector3(0.015, 0.1, -0.02),
      new THREE.Vector3(0.02, 0.32, -0.03),
      new THREE.Vector3(0.045, 0.56, -0.01),
      new THREE.Vector3(0.095, 0.76, 0.02),
      new THREE.Vector3(0.075, 0.72, 0.04),
    ],
    0.016,
    thoracicMat,
    9,
    7,
    0.24,
  );
  // Subtle lumbar & intestinal tributary trunks feeding Cisterna Chyli
  addValvedVessel(
    thoracicGroup,
    [new THREE.Vector3(-0.07, -0.14, 0.0), new THREE.Vector3(-0.02, -0.03, -0.01), new THREE.Vector3(0.01, 0.03, -0.02)],
    0.011,
    thoracicMat,
    3,
    2,
    0.26,
  );
  addValvedVessel(
    thoracicGroup,
    [new THREE.Vector3(0.08, -0.14, 0.0), new THREE.Vector3(0.03, -0.03, -0.01), new THREE.Vector3(0.018, 0.03, -0.02)],
    0.011,
    thoracicMat,
    3,
    2,
    0.26,
  );
  registerPart(
    'thoracic-duct',
    thoracicGroup,
    'Thoracic Duct & Cisterna Chyli',
    new THREE.Vector3(0.25, 0.2, 0.15),
  );
  systemGroup.add(thoracicGroup);

  // --- B. Right Lymphatic Duct ---
  const rightDuctGroup = new THREE.Group();
  addValvedVessel(
    rightDuctGroup,
    [
      new THREE.Vector3(-0.18, 0.6, 0.02),
      new THREE.Vector3(-0.11, 0.71, 0.03),
      new THREE.Vector3(-0.075, 0.72, 0.04),
    ],
    0.013,
    rightDuctMat,
    4,
    3,
    0.28,
  );
  addValvedVessel(
    rightDuctGroup,
    [
      new THREE.Vector3(-0.06, 0.88, 0.02),
      new THREE.Vector3(-0.075, 0.77, 0.03),
      new THREE.Vector3(-0.075, 0.72, 0.04),
    ],
    0.01,
    rightDuctMat,
    3,
    2,
    0.28,
  );
  registerPart(
    'right-lymphatic-duct',
    rightDuctGroup,
    'Right Lymphatic Duct',
    new THREE.Vector3(-0.28, 0.22, 0.12),
  );
  systemGroup.add(rightDuctGroup);

  // --- C. Head & Neck Nodes (Submandibular, Cervical, Supraclavicular) + Tonsils ---
  const headNeckGroup = new THREE.Group();
  // Submandibular
  headNeckGroup.add(
    createNodeCluster([
      [-0.08, 0.99, 0.08, 0.8],
      [-0.05, 0.97, 0.1, 0.75],
      [0.08, 0.99, 0.08, 0.8],
      [0.05, 0.97, 0.1, 0.75],
    ]),
  );
  // Cervical chains (bilateral)
  headNeckGroup.add(
    createNodeCluster([
      [-0.085, 0.91, 0.03, 0.85],
      [-0.088, 0.86, 0.02, 0.82],
      [-0.092, 0.81, 0.02, 0.8],
      [0.085, 0.91, 0.03, 0.85],
      [0.088, 0.86, 0.02, 0.82],
      [0.092, 0.81, 0.02, 0.8],
    ]),
  );
  // Supraclavicular nodes (including Virchow node on left/+)
  headNeckGroup.add(
    createNodeCluster([
      [-0.14, 0.72, 0.05, 0.9],
      [-0.11, 0.73, 0.04, 0.85],
      [0.14, 0.72, 0.05, 0.95],
      [0.11, 0.73, 0.04, 0.9],
    ]),
  );
  // Palatine, Pharyngeal & Lingual Tonsils (Waldeyer ring)
  headNeckGroup.add(
    createNodeCluster(
      [
        [-0.032, 1.02, 0.07, 0.8],
        [0.032, 1.02, 0.07, 0.8],
        [0, 1.07, 0.03, 0.9],
        [0, 0.98, 0.08, 0.75],
      ],
      thymusMat,
    ),
  );
  // Cranial-cervical vessels
  [-1, 1].forEach((side) => {
    addValvedVessel(
      headNeckGroup,
      [
        new THREE.Vector3(side * 0.07, 1.14, 0.04),
        new THREE.Vector3(side * 0.085, 0.96, 0.04),
        new THREE.Vector3(side * 0.088, 0.79, 0.03),
      ],
      0.0085,
      primaryVesselMat,
      4,
      2,
      0.24,
    );
  });
  registerPart(
    'head-neck-nodes',
    headNeckGroup,
    'Submandibular, Cervical & Supraclavicular Nodes + Tonsils',
    new THREE.Vector3(0, 0.35, 0.15),
  );
  systemGroup.add(headNeckGroup);

  // --- D. Axillary & Mediastinal Nodes + Thymus + Upper Limb Capillaries ---
  const upperThoraxGroup = new THREE.Group();
  // Axillary clusters (bilateral)
  upperThoraxGroup.add(
    createNodeCluster([
      [-0.31, 0.56, 0.03, 1.0],
      [-0.34, 0.52, 0.02, 0.95],
      [-0.29, 0.5, 0.04, 0.88],
      [0.31, 0.56, 0.03, 1.0],
      [0.34, 0.52, 0.02, 0.95],
      [0.29, 0.5, 0.04, 0.88],
    ]),
  );
  // Mediastinal nodes around central chest
  upperThoraxGroup.add(
    createNodeCluster([
      [-0.04, 0.5, 0.04, 0.9],
      [0.04, 0.48, 0.04, 0.9],
      [0.0, 0.43, 0.03, 0.88],
      [-0.05, 0.38, 0.02, 0.85],
      [0.05, 0.36, 0.02, 0.85],
    ]),
  );
  // Bilobed Thymus in superior mediastinum
  [-1, 1].forEach((side) => {
    const lobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.058, 16, 14)), thymusMat);
    lobe.scale.set(0.75, 1.45, 0.55);
    lobe.position.set(side * 0.038, 0.56, 0.08);
    lobe.rotation.z = side * -0.14;
    upperThoraxGroup.add(lobe);
  });
  // Upper limb lymphatic collecting vessels & hand capillary plexuses
  [-1, 1].forEach((side) => {
    addValvedVessel(
      upperThoraxGroup,
      [
        new THREE.Vector3(side * 0.63, -0.24, 0.05),
        new THREE.Vector3(side * 0.57, 0.04, 0.03),
        new THREE.Vector3(side * 0.43, 0.42, 0.01),
        new THREE.Vector3(side * 0.31, 0.55, 0.03),
        new THREE.Vector3(side * 0.16, 0.68, 0.03),
      ],
      0.0085,
      primaryVesselMat,
      6,
      3,
      0.22,
    );
    // Fine hand capillary fan
    for (let f = -1; f <= 1; f++) {
      const capCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * (0.64 + f * 0.022), -0.32, 0.05),
        new THREE.Vector3(side * (0.63 + f * 0.012), -0.25, 0.05),
        new THREE.Vector3(side * 0.62, -0.18, 0.05),
      ]);
      upperThoraxGroup.add(
        new THREE.Mesh(trackGeo(new THREE.TubeGeometry(capCurve, 10, 0.0038, 6, false)), capillaryMat),
      );
    }
  });
  registerPart(
    'axillary-mediastinal-nodes',
    upperThoraxGroup,
    'Axillary & Mediastinal Nodes + Thymus',
    new THREE.Vector3(0, 0.18, 0.26),
  );
  systemGroup.add(upperThoraxGroup);

  // --- E. Spleen (Left Upper Quadrant at +X) ---
  const spleenGroup = new THREE.Group();
  const spleenBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.115, 22, 18)), spleenMat);
  spleenBody.scale.set(0.85, 1.32, 0.62);
  spleenBody.position.set(0.19, 0.16, 0.01);
  spleenBody.rotation.z = -0.32;
  spleenBody.rotation.y = -0.25;
  spleenGroup.add(spleenBody);
  addValvedVessel(
    spleenGroup,
    [
      new THREE.Vector3(0.15, 0.14, 0.01),
      new THREE.Vector3(0.08, 0.12, -0.01),
      new THREE.Vector3(0.02, 0.08, -0.02),
    ],
    0.009,
    primaryVesselMat,
    2,
    2,
    0.24,
  );
  registerPart(
    'spleen-organ',
    spleenGroup,
    'Spleen (Lymphoid Organ)',
    new THREE.Vector3(0.32, 0.06, 0.15),
  );
  systemGroup.add(spleenGroup);

  // --- F. Mesenteric, Para-Aortic Nodes, Peyer Patches & Appendix ---
  const abdominalGroup = new THREE.Group();
  // Para-aortic node chains flanking cisterna chyli
  abdominalGroup.add(
    createNodeCluster([
      [-0.045, 0.16, -0.01, 0.9],
      [-0.045, 0.09, -0.01, 0.95],
      [-0.048, 0.02, -0.01, 0.92],
      [-0.045, -0.05, -0.01, 0.9],
      [0.048, 0.16, -0.01, 0.9],
      [0.048, 0.09, -0.01, 0.95],
      [0.05, 0.02, -0.01, 0.92],
      [0.048, -0.05, -0.01, 0.9],
    ]),
  );
  // Mesenteric node fan + feeding lacteal trunks
  const mesNodes: [number, number, number, number?][] = [
    [-0.09, 0.02, 0.07, 0.85],
    [-0.02, -0.02, 0.09, 0.88],
    [0.07, 0.01, 0.08, 0.85],
    [-0.06, -0.08, 0.08, 0.85],
    [0.05, -0.09, 0.08, 0.85],
    [0.0, -0.13, 0.07, 0.82],
  ];
  abdominalGroup.add(createNodeCluster(mesNodes));
  mesNodes.forEach(([x, y, z]) => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(x * 0.4, y * 0.5 + 0.02, 0.02),
      new THREE.Vector3(0.015, 0.04, -0.02),
    ]);
    abdominalGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(c, 12, 0.006, 6, false)), capillaryMat),
    );
  });

  // Peyer's patches along lower ileum + Vermiform Appendix on right side (-X)
  const peyerGroup = createNodeCluster(
    [
      [-0.08, -0.14, 0.09, 0.65],
      [-0.04, -0.17, 0.095, 0.68],
      [-0.11, -0.19, 0.08, 0.68],
      [0.04, -0.16, 0.09, 0.62],
    ],
    galtMat,
  );
  const appendixCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, -0.16, 0.06),
    new THREE.Vector3(-0.155, -0.22, 0.07),
    new THREE.Vector3(-0.13, -0.26, 0.06),
  ]);
  const appendixMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(appendixCurve, 14, 0.014, 8, false)),
    galtMat,
  );
  abdominalGroup.add(peyerGroup, appendixMesh);
  registerPart(
    'abdominal-nodes-gut',
    abdominalGroup,
    'Mesenteric & Para-Aortic Nodes + Peyer Patches & Appendix',
    new THREE.Vector3(0, -0.08, 0.3),
  );
  systemGroup.add(abdominalGroup);

  // --- G. Iliac, Inguinal & Popliteal Nodes + Femoral Bone Marrow + Lower Limb Vessels ---
  const lowerPelvisGroup = new THREE.Group();
  // Iliac nodes
  lowerPelvisGroup.add(
    createNodeCluster([
      [-0.09, -0.18, 0.02, 0.92],
      [-0.12, -0.24, 0.03, 0.92],
      [0.09, -0.18, 0.02, 0.92],
      [0.12, -0.24, 0.03, 0.92],
    ]),
  );
  // Inguinal nodes
  lowerPelvisGroup.add(
    createNodeCluster([
      [-0.15, -0.34, 0.065, 1.0],
      [-0.17, -0.38, 0.06, 0.95],
      [-0.13, -0.39, 0.06, 0.9],
      [0.15, -0.34, 0.065, 1.0],
      [0.17, -0.38, 0.06, 0.95],
      [0.13, -0.39, 0.06, 0.9],
    ]),
  );
  // Popliteal nodes (posterior knee)
  lowerPelvisGroup.add(
    createNodeCluster([
      [-0.18, -0.84, -0.045, 0.9],
      [-0.19, -0.88, -0.045, 0.85],
      [0.18, -0.84, -0.045, 0.9],
      [0.19, -0.88, -0.045, 0.85],
    ]),
  );
  // Red Bone Marrow inside femur cores
  [-1, 1].forEach((side) => {
    const marrowCore = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.024, 0.02, 0.42, 12)),
      marrowMat,
    );
    marrowCore.position.set(side * 0.17, -0.58, -0.01);
    marrowCore.rotation.z = side * -0.05;
    lowerPelvisGroup.add(marrowCore);

    // Lower limb lymphatic trunk + capillary plexus in foot
    addValvedVessel(
      lowerPelvisGroup,
      [
        new THREE.Vector3(side * 0.19, -1.4, 0.05),
        new THREE.Vector3(side * 0.19, -1.12, 0.02),
        new THREE.Vector3(side * 0.185, -0.85, -0.04),
        new THREE.Vector3(side * 0.16, -0.56, 0.03),
        new THREE.Vector3(side * 0.15, -0.36, 0.06),
        new THREE.Vector3(side * 0.1, -0.2, 0.02),
        new THREE.Vector3(side * 0.045, -0.08, -0.01),
      ],
      0.0095,
      primaryVesselMat,
      7,
      4,
      0.2,
    );
    for (let f = -1; f <= 1; f++) {
      const cap = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * (0.19 + f * 0.02), -1.45, 0.11),
        new THREE.Vector3(side * (0.19 + f * 0.01), -1.42, 0.08),
        new THREE.Vector3(side * 0.19, -1.38, 0.05),
      ]);
      lowerPelvisGroup.add(
        new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cap, 10, 0.004, 6, false)), capillaryMat),
      );
    }
  });
  registerPart(
    'pelvic-lower-nodes',
    lowerPelvisGroup,
    'Iliac, Inguinal & Popliteal Nodes + Bone Marrow',
    new THREE.Vector3(0, -0.3, 0.18),
  );
  systemGroup.add(lowerPelvisGroup);

  // =========================================================
  // 3. ENLARGED LYMPH NODE INTERNAL CROSS-SECTION MODE (`node-section`)
  // =========================================================
  const capsuleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x15803d,
      map: diffTex,
      bumpMap: bumpTex,
      bumpScale: 0.025,
      roughness: 0.35,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
    }),
  );
  const sinusMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d9488,
      roughness: 0.28,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const cortexMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x4ade80,
      roughness: 0.36,
      clearcoat: 0.4,
    }),
  );
  const follicleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbbf7d0,
      emissive: 0x22c55e,
      emissiveIntensity: 0.25,
      roughness: 0.26,
      clearcoat: 0.6,
    }),
  );
  const germinalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.4,
      roughness: 0.22,
    }),
  );
  const paracortexMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.38,
      emissive: 0x0284c7,
      emissiveIntensity: 0.16,
    }),
  );
  const medullaCordMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.25,
      roughness: 0.32,
    }),
  );

  // Outer Cortex, Capsule, Trabeculae, Subcapsular Sinus, Follicles, Germinal Centers & Afferent Vessels
  const nodeCortexGroup = new THREE.Group();

  // Hemisected bean-shaped posterior capsule shell
  const beanShell = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.95, 34, 24, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    capsuleMat,
  );
  beanShell.rotation.x = -Math.PI / 2;
  beanShell.scale.set(1.18, 0.92, 0.86);
  nodeCortexGroup.add(beanShell);

  // Subcapsular sinus rim
  const subcapsularRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.84, 0.045, 12, 48)),
    sinusMat,
  );
  subcapsularRim.scale.set(1.16, 0.88, 1);
  subcapsularRim.position.z = 0.02;
  nodeCortexGroup.add(subcapsularRim);

  // Cortical tissue bed + Trabeculae septa radiating inward
  const cortexPlate = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.81, 40)), cortexMat);
  cortexPlate.scale.set(1.15, 0.87, 1);
  cortexPlate.position.z = 0.015;
  nodeCortexGroup.add(cortexPlate);

  for (let i = 0; i < 8; i++) {
    const ang = -Math.PI * 0.72 + (i / 7) * Math.PI * 1.44;
    const trab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.024, 0.07)), capsuleMat);
    trab.position.set(Math.cos(ang) * 0.76, Math.sin(ang) * 0.56, 0.045);
    trab.rotation.z = ang;
    nodeCortexGroup.add(trab);
  }

  // Lymphoid Follicles + Germinal Centers arranged along outer cortex
  const folGeo = trackGeo(new THREE.SphereGeometry(0.115, 16, 14));
  const germGeo = trackGeo(new THREE.SphereGeometry(0.062, 14, 12));
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI * 0.68 + (i / 8) * Math.PI * 1.36;
    const fx = Math.cos(ang) * 0.72;
    const fy = Math.sin(ang) * 0.54;
    const follicle = new THREE.Mesh(folGeo, follicleMat);
    follicle.scale.set(1, 1, 0.52);
    follicle.position.set(fx, fy, 0.048);
    const germ = new THREE.Mesh(germGeo, germinalMat);
    germ.scale.set(1, 1, 0.55);
    germ.position.set(fx * 0.96, fy * 0.96, 0.078);
    nodeCortexGroup.add(follicle, germ);
  }

  // Deep Paracortex T-cell crescent
  const paracortexPlate = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.52, 32)), paracortexMat);
  paracortexPlate.scale.set(1.08, 0.82, 1);
  paracortexPlate.position.set(-0.04, 0, 0.028);
  nodeCortexGroup.add(paracortexPlate);

  // 4 Afferent Lymphatic Vessels with valves entering convex cortex margin
  [-0.55, -0.18, 0.2, 0.56].forEach((ang) => {
    const start = new THREE.Vector3(-Math.cos(ang) * 1.42, Math.sin(ang) * 1.05, 0.06);
    const mid = new THREE.Vector3(-Math.cos(ang) * 1.15, Math.sin(ang) * 0.85, 0.04);
    const end = new THREE.Vector3(-Math.cos(ang) * 0.94, Math.sin(ang) * 0.7, 0.02);
    addValvedVessel(nodeCortexGroup, [start, mid, end], 0.036, thoracicMat, 2, 2, 0.3);
  });

  registerPart(
    'node-cortex-follicles',
    nodeCortexGroup,
    'Capsule, Cortex, Lymphoid Follicles & Afferent Vessels',
    new THREE.Vector3(-0.32, 0.15, 0.18),
  );
  nodeSectionGroup.add(nodeCortexGroup);

  // Medulla, Medullary Cords & Sinuses, Hilum & Efferent Vessel
  const nodeMedullaGroup = new THREE.Group();
  const medullaBase = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.36, 28)), sinusMat);
  medullaBase.scale.set(1.12, 0.84, 1);
  medullaBase.position.set(0.24, 0, 0.04);
  nodeMedullaGroup.add(medullaBase);

  // Branching Medullary Cords
  for (let i = 0; i < 6; i++) {
    const yOff = -0.22 + i * 0.088;
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, yOff * 0.9, 0.065),
      new THREE.Vector3(0.24, yOff * 0.65, 0.075),
      new THREE.Vector3(0.55, yOff * 0.3, 0.065),
    ]);
    nodeMedullaGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cordCurve, 14, 0.024, 8, false)), medullaCordMat),
    );
  }

  // Hilum Efferent Lymphatic Vessel + Hilum Artery & Vein
  addValvedVessel(
    nodeMedullaGroup,
    [
      new THREE.Vector3(0.56, 0, 0.05),
      new THREE.Vector3(0.95, 0.02, 0.05),
      new THREE.Vector3(1.36, -0.04, 0.06),
    ],
    0.048,
    rightDuctMat,
    3,
    3,
    0.34,
  );
  const hilumArtery = new THREE.Mesh(
    trackGeo(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.56, 0.12, 0.04),
          new THREE.Vector3(1.25, 0.16, 0.05),
        ]),
        12,
        0.026,
        8,
        false,
      ),
    ),
    marrowMat,
  );
  const hilumVein = new THREE.Mesh(
    trackGeo(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.56, -0.12, 0.04),
          new THREE.Vector3(1.25, -0.18, 0.05),
        ]),
        12,
        0.028,
        8,
        false,
      ),
    ),
    veinLandmarkMat,
  );
  nodeMedullaGroup.add(hilumArtery, hilumVein);

  registerPart(
    'node-medulla-hilum',
    nodeMedullaGroup,
    'Medullary Cords, Hilum & Efferent Lymphatic Vessel',
    new THREE.Vector3(0.32, -0.15, 0.18),
  );
  nodeSectionGroup.add(nodeMedullaGroup);
  nodeSectionGroup.visible = false;

  const animate = (
    elapsed: number,
    viewMode: LymphaticViewMode = 'system',
    internalView = false,
  ) => {
    const isNodeSection = viewMode === 'node-section';
    const isThoracicFocus = viewMode === 'thoracic-duct';

    systemGroup.visible = !isNodeSection;
    nodeSectionGroup.visible = isNodeSection;

    // Shell transparency adjusts cleanly for internal/transparent view or thoracic focus
    const targetShellOpacity = internalView ? 0.045 : isThoracicFocus ? 0.08 : 0.14;
    bodyShellMat.opacity += (targetShellOpacity - bodyShellMat.opacity) * 0.14;

    // Highlight thoracic & right ducts strongly in thoracic-duct mode
    const ductBoost = isThoracicFocus ? 0.9 : 0.48;
    thoracicMat.emissiveIntensity = ductBoost + Math.sin(elapsed * 3.0) * 0.14;
    rightDuctMat.emissiveIntensity = (isThoracicFocus ? 0.75 : 0.45) + Math.sin(elapsed * 2.8) * 0.12;

    const otherVesselOpacity = isThoracicFocus ? 0.34 : 0.9;
    primaryVesselMat.opacity += (otherVesselOpacity - primaryVesselMat.opacity) * 0.14;

    // Directional lymph propulsion particles along valved vessels
    lymphFlows.forEach((fp) => {
      const u = (fp.offset + elapsed * fp.speed) % 1;
      fp.curve.getPointAt(u, fp.mesh.position);
    });

    // Subtle lymphatic contraction pulse on motionGroup
    const pulse = 1 + Math.sin(elapsed * 2.0) * 0.008;
    motionGroup.scale.setScalar(pulse);
  };

  return {
    group,
    motionGroup,
    systemGroup,
    nodeSectionGroup,
    parts,
    structures: LYMPHATIC_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
