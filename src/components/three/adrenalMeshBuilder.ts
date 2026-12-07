import * as THREE from 'three';

export type AdrenalViewMode = 'system' | 'left-right' | 'cutaway' | 'cortex-only' | 'medulla-only';

export interface AdrenalStructureInfo {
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
  mode?: 'system' | 'cutaway';
}

export interface AdrenalSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DAdrenal {
  group: THREE.Group;
  motionGroup: THREE.Group;
  systemGroup: THREE.Group;
  cutawayGroup: THREE.Group;
  parts: AdrenalSubPart[];
  structures: AdrenalStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: AdrenalViewMode, internalView?: boolean) => void;
}

export const ADRENAL_STRUCTURES: AdrenalStructureInfo[] = [
  // --- SYSTEM & BILATERAL VIEW STRUCTURES ---
  {
    id: 'right-adrenal-gland',
    name: 'Right Adrenal Gland (Pyramidal)',
    latin: 'Glandula suprarenalis dextra',
    role: 'Pyramidal Retroperitoneal Endocrine Gland',
    description:
      'Triangular/pyramidal golden-amber gland capping the superior pole of the right kidney beneath the liver; drains directly into the adjacent inferior vena cava via a short right suprarenal vein.',
    location: 'Right retroperitoneum atop right kidney (T12–L1), posterior to IVC',
    functions: 'Secretes aldosterone, cortisol, DHEA androgens (cortex) and catecholamines (medulla).',
    related: 'Right kidney, Inferior vena cava, Right suprarenal vein',
    anchorLocal: new THREE.Vector3(-0.78, 0.72, 0.25),
    color: '#fbbf24',
    mode: 'system',
  },
  {
    id: 'left-adrenal-gland',
    name: 'Left Adrenal Gland (Crescent / Semilunar)',
    latin: 'Glandula suprarenalis sinistra',
    role: 'Semilunar Left Suprarenal Endocrine Gland',
    description:
      'Larger crescent-shaped gland draping medially along the superomedial border of the left kidney; drains inferiorly through a longer left suprarenal vein into the left renal vein.',
    location: 'Left retroperitoneum atop left kidney, medial to spleen',
    functions: 'Coordinates systemic stress cortisol, blood pressure aldosterone, and adrenaline surges.',
    related: 'Left kidney, Abdominal aorta, Left renal vein',
    anchorLocal: new THREE.Vector3(0.78, 0.78, 0.25),
    color: '#f59e0b',
    mode: 'system',
  },
  {
    id: 'suprarenal-vasculature',
    name: 'Aorta, IVC & Suprarenal Arteries/Veins',
    latin: 'Arteriae & Venae suprarenales',
    role: 'Rich Triple-Artery Supply & Asymmetric Venous Outflow',
    description:
      'Each gland receives superior (inferior phrenic), middle (abdominal aorta), and inferior (renal artery) suprarenal branches, while venous blood exits via a single central vein (short right → IVC; longer left → left renal vein).',
    location: 'Retroperitoneal great vessel axis flanking L1–L2',
    functions: 'Delivers cholesterol & oxygen to cortex; exports hormones rapidly into systemic venous return.',
    related: 'Abdominal aorta, IVC, Renal arteries & veins',
    anchorLocal: new THREE.Vector3(0.0, 0.88, 0.26),
    color: '#ef4444',
    mode: 'system',
  },
  {
    id: 'kidneys-perirenal',
    name: 'Bilateral Kidneys & Perirenal Fascia/Fat',
    latin: 'Renes & Capsula adiposa perirenalis',
    role: 'Anatomical Support & Renin-Angiotensin-Aldosterone Axis',
    description:
      'Adrenal glands sit nested within Gerota renal fascia and protective perirenal fat directly atop the superior renal poles, separated by a thin fascial septum.',
    location: 'Retroperitoneal T12–L3 paravertebral gutters',
    functions: 'Kidneys trigger adrenal aldosterone secretion via renin-angiotensin-II signaling.',
    related: 'Zona glomerulosa, Renal arteries, Ureters',
    anchorLocal: new THREE.Vector3(-0.84, -0.35, 0.26),
    color: '#9f4a45',
    mode: 'system',
  },

  // --- ENLARGED INTERNAL CROSS-SECTION STRUCTURES ---
  {
    id: 'adrenal-capsule',
    name: 'Adrenal Fibrous Capsule',
    latin: 'Capsula fibrosa glandulae suprarenalis',
    role: 'Protective Connective Tissue Envelope & Vascular Entry',
    description:
      'Dense collagenous outer rind encasing each gland, housing capsular arterial plexuses that penetrate inward as sinusoidal capillaries through all three cortical zones.',
    location: 'Outermost surface layer of the adrenal gland',
    functions: 'Structural integrity and radial subcapsular arterial distribution.',
    related: 'Zona glomerulosa, Suprarenal arteries',
    anchorLocal: new THREE.Vector3(-0.88, 0.56, 0.34),
    color: '#fef08a',
    mode: 'cutaway',
  },
  {
    id: 'zona-glomerulosa',
    name: 'Zona Glomerulosa (Aldosterone)',
    latin: 'Zona glomerulosa corticis',
    role: 'Outer Cortex — Mineralocorticoid Salt & BP Control',
    description:
      'Outermost cortical layer (~15% thickness) arranged in rounded clusters beneath the capsule; driven by angiotensin II and serum K+ to synthesize aldosterone.',
    location: 'Directly beneath the adrenal capsule',
    functions: 'Aldosterone promotes renal Na+ retention, K+ excretion, and extracellular blood pressure.',
    related: 'Adrenal capsule, Zona fasciculata, Kidneys',
    anchorLocal: new THREE.Vector3(0.86, 0.56, 0.34),
    color: '#facc15',
    mode: 'cutaway',
  },
  {
    id: 'zona-fasciculata',
    name: 'Zona Fasciculata (Cortisol)',
    latin: 'Zona fasciculata corticis',
    role: 'Middle Cortex — Glucocorticoid Stress & Glucose Homeostasis',
    description:
      'Thickest (~75%) lipid-laden radial cord layer giving the adrenal cortex its bright golden-yellow appearance; stimulated by pituitary ACTH to secrete cortisol.',
    location: 'Central bulk of the adrenal cortex',
    functions: 'Cortisol raises gluconeogenesis, modulates inflammation, and sustains vascular catecholamine tone.',
    related: 'Pituitary ACTH, Zona glomerulosa, Zona reticularis',
    anchorLocal: new THREE.Vector3(-0.88, 0.04, 0.38),
    color: '#f59e0b',
    mode: 'cutaway',
  },
  {
    id: 'zona-reticularis',
    name: 'Zona Reticularis (Adrenal Androgens)',
    latin: 'Zona reticularis corticis',
    role: 'Inner Cortex — DHEA & Androstenedione Synthesis',
    description:
      'Innermost anastomosing cortical network bordering the medulla; synthesizes weak adrenal androgens (DHEA, DHEA-S, androstenedione) under ACTH stimulation.',
    location: 'Deep cortical margin surrounding the medulla',
    functions: 'Contributes secondary sex steroid precursors in both sexes.',
    related: 'Zona fasciculata, Adrenal medulla',
    anchorLocal: new THREE.Vector3(0.88, 0.04, 0.38),
    color: '#d97706',
    mode: 'cutaway',
  },
  {
    id: 'adrenal-medulla',
    name: 'Adrenal Medulla (Epinephrine & Norepinephrine)',
    latin: 'Medulla glandulae suprarenalis',
    role: 'Sympathetic Neuroendocrine Fight-or-Flight Core',
    description:
      'Dark reddish-brown neural-crest-derived core (~10% volume) packed with chromaffin cells innervated directly by preganglionic sympathetic splanchnic fibers; releases ~80% epinephrine and ~20% norepinephrine.',
    location: 'Central interior surrounded by adrenal cortex',
    functions: 'Surges heart rate, bronchodilation, cardiac output, and glycogenolysis during acute stress.',
    related: 'Central medullary vein, Sympathetic nerves, Cortisol',
    anchorLocal: new THREE.Vector3(-0.76, -0.58, 0.38),
    color: '#be123c',
    mode: 'cutaway',
  },
  {
    id: 'central-vein',
    name: 'Central Medullary Vein & Hormone Secretion',
    latin: 'Vena centralis glandulae suprarenalis',
    role: 'Cortical & Medullary Hormone Export Conduit',
    description:
      'Thick-walled muscular central vein collecting steroid-enriched cortical sinusoids and catecholamine-rich medullary blood for rapid systemic delivery.',
    location: 'Longitudinal core axis exiting via the adrenal hilum',
    functions: 'Channels aldosterone, cortisol, androgens, epinephrine, and norepinephrine into venous outflow.',
    related: 'Adrenal medulla, Right & Left suprarenal veins',
    anchorLocal: new THREE.Vector3(0.76, -0.58, 0.38),
    color: '#3b82f6',
    mode: 'cutaway',
  },
];

function createAdrenalTextures(maxAniso: number) {
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = 512;
  diffCanvas.height = 512;
  const ctx = diffCanvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
    grad.addColorStop(0, '#fcd34d');
    grad.addColorStop(0.55, '#eab308');
    grad.addColorStop(1, '#b45309');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Lobulated golden lipid nodules
    for (let i = 0; i < 320; i++) {
      const x = (Math.sin(i * 37.7) * 0.5 + 0.5) * 512;
      const y = (Math.cos(i * 53.3) * 0.5 + 0.5) * 512;
      const r = 4 + (i % 9);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(254, 240, 138, 0.28)' : 'rgba(146, 64, 14, 0.18)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine capsular arterial arborizations
    ctx.strokeStyle = 'rgba(153, 27, 27, 0.25)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 55; i++) {
      const x0 = (Math.sin(i * 19.3) * 0.5 + 0.5) * 512;
      const y0 = (Math.cos(i * 29.1) * 0.5 + 0.5) * 512;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + 25, y0 - 18, x0 + Math.cos(i) * 54, y0 + Math.sin(i) * 48);
      ctx.stroke();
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
    for (let i = 0; i < 380; i++) {
      const x = (Math.sin(i * 17.3) * 0.5 + 0.5) * 256;
      const y = (Math.cos(i * 31.1) * 0.5 + 0.5) * 256;
      bctx.fillStyle = i % 2 === 0 ? 'rgba(245,245,245,0.28)' : 'rgba(30,30,30,0.24)';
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

export function buildSculptedAdrenal(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
} = {}): Built3DAdrenal {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const systemGroup = new THREE.Group();
  const cutawayGroup = new THREE.Group();
  motionGroup.add(systemGroup, cutawayGroup);
  group.add(motionGroup);

  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const parts: AdrenalSubPart[] = [];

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

  const { diffTex, bumpTex } = createAdrenalTextures(maxAniso);
  trackTex(diffTex);
  trackTex(bumpTex);

  const adrenalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      map: diffTex,
      bumpMap: bumpTex,
      bumpScale: 0.025,
      roughness: 0.36,
      metalness: 0.03,
      clearcoat: 0.62,
      clearcoatRoughness: 0.28,
      emissive: 0x92400e,
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 1.0,
    }),
  );

  const kidneyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8f3a36,
      bumpMap: bumpTex,
      bumpScale: 0.015,
      roughness: 0.28,
      clearcoat: 0.78,
      transparent: true,
      opacity: 1.0,
    }),
  );

  const fatFasciaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfef08a,
      roughness: 0.45,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const arteryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      roughness: 0.28,
      clearcoat: 0.72,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.16,
      transparent: true,
      opacity: 1.0,
    }),
  );

  const veinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      roughness: 0.3,
      clearcoat: 0.68,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.16,
      transparent: true,
      opacity: 1.0,
    }),
  );

  const ureterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2c8a8,
      roughness: 0.4,
      clearcoat: 0.4,
      transparent: true,
      opacity: 0.9,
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
  // 1. BILATERAL SYSTEM VIEW (ASYMMETRIC GLANDS + KIDNEYS + VESSELS)
  // =========================================================
  const makeKidneyGeo = () => {
    const geo = trackGeo(new THREE.SphereGeometry(0.42, highDetail ? 36 : 20, highDetail ? 26 : 16));
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i);
      let y = p.getY(i);
      const z = p.getZ(i);
      const bean = Math.cos((y / 0.42) * 1.45);
      if (x < 0) x *= 0.85;
      x += bean * 0.11;
      y *= 1.38;
      p.setXYZ(i, x, y, z * 0.65);
    }
    geo.computeVertexNormals();
    return geo;
  };
  const kidneyGeo = makeKidneyGeo();

  const kidneysFatGroup = new THREE.Group();
  const rightKidney = new THREE.Mesh(kidneyGeo, kidneyMat);
  rightKidney.position.set(-0.62, -0.2, 0);
  rightKidney.rotation.z = 0.08;

  const leftKidney = new THREE.Mesh(kidneyGeo, kidneyMat);
  leftKidney.scale.x = -1;
  leftKidney.position.set(0.62, -0.1, 0);
  leftKidney.rotation.z = -0.08;

  // Perirenal fat & fascia capsules cradling poles
  const rightFat = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.58, 18, 14)), fatFasciaMat);
  rightFat.scale.set(0.95, 1.38, 0.72);
  rightFat.position.set(-0.62, -0.08, 0);
  const leftFat = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.58, 18, 14)), fatFasciaMat);
  leftFat.scale.set(0.95, 1.38, 0.72);
  leftFat.position.set(0.62, 0.02, 0);

  // Ureters descending
  [-1, 1].forEach((side) => {
    const uc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.42, side < 0 ? -0.22 : -0.12, -0.02),
      new THREE.Vector3(side * 0.34, -0.58, 0),
      new THREE.Vector3(side * 0.28, -1.02, 0.02),
    ]);
    kidneysFatGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(uc, 16, 0.028, 8, false)), ureterMat),
    );
  });
  kidneysFatGroup.add(rightKidney, leftKidney, rightFat, leftFat);
  registerPart(
    'kidneys-perirenal',
    kidneysFatGroup,
    'Bilateral Kidneys & Perirenal Fascia',
    new THREE.Vector3(0, -0.35, -0.15),
  );
  systemGroup.add(kidneysFatGroup);

  // --- Asymmetric Right Adrenal Gland (Pyramidal / Triangular) ---
  const rightAdrenalGroup = new THREE.Group();
  const pyramidGeo = trackGeo(new THREE.ConeGeometry(0.24, 0.36, 20, 8));
  const pyPos = pyramidGeo.attributes.position;
  for (let i = 0; i < pyPos.count; i++) {
    const x = pyPos.getX(i);
    const y = pyPos.getY(i);
    const z = pyPos.getZ(i);
    // Sculpt slightly lobulated organic pyramidal folds & concave renal base
    const bump = 1 + 0.08 * Math.sin(x * 20) * Math.cos(y * 16);
    const baseIndent = y < -0.1 ? 0.05 * Math.cos(x * 8) : 0;
    pyPos.setXYZ(i, x * bump, y + baseIndent, z * 0.64 * bump);
  }
  pyramidGeo.computeVertexNormals();
  const rightAdrenalMesh = new THREE.Mesh(pyramidGeo, adrenalMat);
  rightAdrenalMesh.position.set(-0.56, 0.5, 0.02);
  rightAdrenalMesh.rotation.z = -0.12;
  rightAdrenalGroup.add(rightAdrenalMesh);
  registerPart(
    'right-adrenal-gland',
    rightAdrenalGroup,
    'Right Adrenal Gland (Pyramidal)',
    new THREE.Vector3(-0.35, 0.32, 0.15),
  );
  systemGroup.add(rightAdrenalGroup);

  // --- Asymmetric Left Adrenal Gland (Crescent / Semilunar) ---
  const leftAdrenalGroup = new THREE.Group();
  const crescentShape = new THREE.Shape();
  crescentShape.moveTo(-0.22, -0.14);
  crescentShape.quadraticCurveTo(0.0, 0.28, 0.24, -0.1);
  crescentShape.quadraticCurveTo(0.02, 0.02, -0.22, -0.14);
  const crescentGeo = trackGeo(
    new THREE.ExtrudeGeometry(crescentShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 2,
      bevelSize: 0.045,
      bevelThickness: 0.045,
    }),
  );
  crescentGeo.center();
  const leftAdrenalMesh = new THREE.Mesh(crescentGeo, adrenalMat);
  leftAdrenalMesh.position.set(0.55, 0.56, 0.02);
  leftAdrenalMesh.rotation.z = 0.38;
  leftAdrenalGroup.add(leftAdrenalMesh);
  registerPart(
    'left-adrenal-gland',
    leftAdrenalGroup,
    'Left Adrenal Gland (Semilunar)',
    new THREE.Vector3(0.35, 0.34, 0.15),
  );
  systemGroup.add(leftAdrenalGroup);

  // --- Abdominal Aorta, IVC, Renal Vessels & Suprarenal Arteries/Veins ---
  const vesselsGroup = new THREE.Group();
  const ivcMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 2.05, 18)), veinMat);
  ivcMesh.position.set(-0.125, -0.02, -0.02);
  const aortaMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.095, 2.05, 18)), arteryMat);
  aortaMesh.position.set(0.125, -0.02, -0.02);
  vesselsGroup.add(ivcMesh, aortaMesh);

  const addVessel = (pts: THREE.Vector3[], radius: number, mat: THREE.Material) => {
    const c = new THREE.CatmullRomCurve3(pts);
    vesselsGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(c, 18, radius, 8, false)), mat),
    );
  };

  // Renal arteries & veins
  addVessel([new THREE.Vector3(0.12, -0.14, 0), new THREE.Vector3(-0.22, -0.18, 0), new THREE.Vector3(-0.46, -0.2, 0)], 0.036, arteryMat);
  addVessel([new THREE.Vector3(0.12, -0.08, 0), new THREE.Vector3(0.32, -0.1, 0), new THREE.Vector3(0.46, -0.12, 0)], 0.036, arteryMat);
  addVessel([new THREE.Vector3(-0.12, -0.16, 0.04), new THREE.Vector3(-0.3, -0.19, 0.02), new THREE.Vector3(-0.46, -0.21, 0.02)], 0.042, veinMat);
  addVessel([new THREE.Vector3(-0.12, -0.09, 0.04), new THREE.Vector3(0.22, -0.1, 0.03), new THREE.Vector3(0.46, -0.11, 0.02)], 0.042, veinMat);

  // Superior, Middle & Inferior Suprarenal Arteries (bilateral triple vascular arcade!)
  [-1, 1].forEach((side) => {
    const gx = side * 0.52;
    const gy = side < 0 ? 0.5 : 0.56;
    // Superior suprarenal artery (descending from phrenic artery)
    addVessel([new THREE.Vector3(side * 0.2, 0.85, 0), new THREE.Vector3(gx * 0.72, gy + 0.22, 0.01), new THREE.Vector3(gx, gy + 0.12, 0.02)], 0.014, arteryMat);
    // Middle suprarenal artery (direct from abdominal aorta)
    addVessel([new THREE.Vector3(0.12, gy - 0.04, 0), new THREE.Vector3(gx * 0.58, gy, 0.01), new THREE.Vector3(gx, gy, 0.02)], 0.015, arteryMat);
    // Inferior suprarenal artery (ascending from renal artery)
    addVessel([new THREE.Vector3(side * 0.34, side < 0 ? -0.18 : -0.1, 0.01), new THREE.Vector3(gx * 0.86, gy - 0.14, 0.02), new THREE.Vector3(gx, gy - 0.08, 0.02)], 0.014, arteryMat);
  });

  // Asymmetric Suprarenal Veins (Short Right -> IVC; Long Left -> Left Renal Vein!)
  addVessel([new THREE.Vector3(-0.46, 0.44, 0.03), new THREE.Vector3(-0.28, 0.42, 0.03), new THREE.Vector3(-0.12, 0.4, 0.02)], 0.02, veinMat);
  addVessel([new THREE.Vector3(0.46, 0.48, 0.03), new THREE.Vector3(0.32, 0.22, 0.04), new THREE.Vector3(0.24, -0.09, 0.03)], 0.02, veinMat);

  registerPart(
    'suprarenal-vasculature',
    vesselsGroup,
    'Aorta, IVC & Suprarenal Arteries/Veins',
    new THREE.Vector3(0, 0.22, 0.18),
  );
  systemGroup.add(vesselsGroup);

  // =========================================================
  // 2. ENLARGED INTERNAL LAYER CROSS-SECTION (`cutaway` / `cortex-only` / `medulla-only`)
  // =========================================================
  const makeTriangularSlabGeo = (scaleR: number, depth: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0.88 * scaleR);
    sh.quadraticCurveTo(0.84 * scaleR, 0.05 * scaleR, 0.78 * scaleR, -0.58 * scaleR);
    sh.quadraticCurveTo(0, -0.78 * scaleR, -0.78 * scaleR, -0.58 * scaleR);
    sh.quadraticCurveTo(-0.84 * scaleR, 0.05 * scaleR, 0, 0.88 * scaleR);
    const geo = trackGeo(
      new THREE.ExtrudeGeometry(sh, {
        depth,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.03,
        bevelThickness: 0.03,
      }),
    );
    geo.center();
    return geo;
  };

  const capMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfef08a,
      bumpMap: bumpTex,
      bumpScale: 0.02,
      roughness: 0.42,
      clearcoat: 0.5,
      transparent: true,
      opacity: 0.92,
    }),
  );
  const glomMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfde047,
      roughness: 0.34,
      clearcoat: 0.55,
      emissive: 0xca8a04,
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 1.0,
    }),
  );
  const fascMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      map: diffTex,
      roughness: 0.36,
      clearcoat: 0.5,
      emissive: 0xb45309,
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 1.0,
    }),
  );
  const retMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb45309,
      roughness: 0.4,
      clearcoat: 0.4,
      emissive: 0x78350f,
      emissiveIntensity: 0.18,
      transparent: true,
      opacity: 1.0,
    }),
  );
  const medMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x9f1239,
      bumpMap: bumpTex,
      bumpScale: 0.02,
      roughness: 0.32,
      clearcoat: 0.68,
      emissive: 0xbe123c,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 1.0,
    }),
  );

  // Layer 1: Fibrous Capsule
  const capGroup = new THREE.Group();
  const capSlab = new THREE.Mesh(makeTriangularSlabGeo(1.16, 0.22), capMat);
  capSlab.position.z = -0.06;
  capGroup.add(capSlab);
  registerPart('adrenal-capsule', capGroup, 'Adrenal Fibrous Capsule', new THREE.Vector3(0, 0.35, -0.25));

  // Layer 2: Zona Glomerulosa (Aldosterone)
  const glomGroup = new THREE.Group();
  const glomSlab = new THREE.Mesh(makeTriangularSlabGeo(1.04, 0.22), glomMat);
  glomSlab.position.z = -0.01;
  glomGroup.add(glomSlab);
  registerPart('zona-glomerulosa', glomGroup, 'Zona Glomerulosa (Aldosterone)', new THREE.Vector3(0, 0.24, -0.1));

  // Layer 3: Zona Fasciculata (Cortisol)
  const fascGroup = new THREE.Group();
  const fascSlab = new THREE.Mesh(makeTriangularSlabGeo(0.88, 0.22), fascMat);
  fascSlab.position.z = 0.04;
  fascGroup.add(fascSlab);
  registerPart('zona-fasciculata', fascGroup, 'Zona Fasciculata (Cortisol)', new THREE.Vector3(0, 0.14, 0.05));

  // Layer 4: Zona Reticularis (Adrenal Androgens)
  const retGroup = new THREE.Group();
  const retSlab = new THREE.Mesh(makeTriangularSlabGeo(0.64, 0.22), retMat);
  retSlab.position.z = 0.09;
  retGroup.add(retSlab);
  registerPart('zona-reticularis', retGroup, 'Zona Reticularis (Adrenal Androgens)', new THREE.Vector3(0, 0.05, 0.16));

  // Layer 5: Adrenal Medulla (Epinephrine & Norepinephrine)
  const medGroup = new THREE.Group();
  const medSlab = new THREE.Mesh(makeTriangularSlabGeo(0.42, 0.22), medMat);
  medSlab.position.z = 0.14;
  medGroup.add(medSlab);
  registerPart('adrenal-medulla', medGroup, 'Adrenal Medulla (Epinephrine & Norepinephrine)', new THREE.Vector3(0, -0.06, 0.28));

  // Layer 6: Central Medullary Vein + Animated Hormone Secretion Stream
  const centralVeinGroup = new THREE.Group();
  const cvCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.02, 0.26),
    new THREE.Vector3(0.0, -0.08, 0.27),
    new THREE.Vector3(0.32, -0.34, 0.26),
    new THREE.Vector3(0.74, -0.68, 0.24),
  ]);
  const cvTube = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cvCurve, 24, 0.052, 12, false)), veinMat);
  centralVeinGroup.add(cvTube);

  // Hormone Secretion Particles flowing into central vein (Cortisol/Aldosterone amber + Epinephrine cyan/pink)
  const hormoneFlows: { mesh: THREE.Mesh; offset: number; speed: number }[] = [];
  const hGeo = trackGeo(new THREE.SphereGeometry(0.024, 8, 8));
  const cortMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 1.25 }));
  const epiMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.25 }));
  for (let i = 0; i < 12; i++) {
    const hm = new THREE.Mesh(hGeo, i % 2 === 0 ? cortMat : epiMat);
    centralVeinGroup.add(hm);
    hormoneFlows.push({ mesh: hm, offset: i / 12, speed: 0.32 });
  }
  registerPart('central-vein', centralVeinGroup, 'Central Medullary Vein & Hormone Secretion', new THREE.Vector3(0.28, -0.3, 0.32));

  cutawayGroup.add(capGroup, glomGroup, fascGroup, retGroup, medGroup, centralVeinGroup);
  cutawayGroup.visible = false;

  const animate = (
    elapsed: number,
    viewMode: AdrenalViewMode = 'system',
    internalView = false,
  ) => {
    const isCutawayMode =
      viewMode === 'cutaway' || viewMode === 'cortex-only' || viewMode === 'medulla-only';
    const isLeftRight = viewMode === 'left-right';

    systemGroup.visible = !isCutawayMode;
    cutawayGroup.visible = isCutawayMode;

    if (!isCutawayMode) {
      // Fade kidneys & fat softly in left-right comparison or transparent view
      const targetKidneyOp = isLeftRight ? 0.22 : internalView ? 0.35 : 1.0;
      const targetFatOp = isLeftRight ? 0.04 : internalView ? 0.05 : 0.14;
      kidneyMat.opacity += (targetKidneyOp - kidneyMat.opacity) * 0.15;
      kidneyMat.depthWrite = targetKidneyOp > 0.85;
      fatFasciaMat.opacity += (targetFatOp - fatFasciaMat.opacity) * 0.15;

      const glandScale = isLeftRight ? 1.18 : 1.0;
      rightAdrenalMesh.scale.setScalar(glandScale);
      leftAdrenalMesh.scale.setScalar(glandScale);

      adrenalMat.opacity += ((internalView ? 0.72 : 1.0) - adrenalMat.opacity) * 0.15;
    } else {
      const cortexVis = viewMode !== 'medulla-only';
      const medVis = viewMode !== 'cortex-only';

      const targetCortexOp = cortexVis ? (internalView ? 0.48 : 0.96) : 0.14;
      const targetMedOp = medVis ? 1.0 : 0.16;

      capMat.opacity += (targetCortexOp * 0.92 - capMat.opacity) * 0.15;
      glomMat.opacity += (targetCortexOp - glomMat.opacity) * 0.15;
      fascMat.opacity += (targetCortexOp - fascMat.opacity) * 0.15;
      retMat.opacity += (targetCortexOp - retMat.opacity) * 0.15;
      medMat.opacity += (targetMedOp - medMat.opacity) * 0.15;

      [capMat, glomMat, fascMat, retMat].forEach((m) => {
        m.depthWrite = targetCortexOp > 0.8;
      });
      medMat.depthWrite = targetMedOp > 0.8;

      hormoneFlows.forEach((hf) => {
        const u = (hf.offset + elapsed * hf.speed) % 1;
        cvCurve.getPointAt(u, hf.mesh.position);
      });
    }

    motionGroup.scale.setScalar(1 + Math.sin(elapsed * 1.9) * 0.008);
  };

  return {
    group,
    motionGroup,
    systemGroup,
    cutawayGroup,
    parts,
    structures: ADRENAL_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
