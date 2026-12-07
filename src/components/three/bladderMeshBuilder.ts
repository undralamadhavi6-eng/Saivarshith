import * as THREE from 'three';

export type BladderViewMode = 'external' | 'cutaway';

export interface BladderStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface BladderSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DBladder {
  group: THREE.Group;
  motionGroup: THREE.Group;
  parts: BladderSubPart[];
  structures: BladderStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: BladderViewMode, internalView?: boolean) => void;
}

export const BLADDER_STRUCTURES: BladderStructureInfo[] = [
  {
    id: 'detrusor-dome',
    name: 'Dome, Body & Detrusor Muscle Wall',
    latin: 'Apex, Corpus vesicae & Tunica muscularis (M. detrusor)',
    role: 'Distensible Smooth Muscle Reservoir',
    description:
      'Interwoven three-layered smooth muscle bundles forming the detrusor wall that relaxes smoothly during low-pressure filling (400–600 mL) and contracts forcefully during micturition.',
    anchorLocal: new THREE.Vector3(-0.88, 0.45, 0.25),
    color: '#d97777',
  },
  {
    id: 'ureters',
    name: 'Left & Right Ureters',
    latin: 'Ureteres dexter et sinister',
    role: 'Oblique Antireflux Urine Inflow',
    description:
      'Muscular tubes descending from both kidneys that tunnel obliquely through the posterior bladder wall, creating a physiological flap valve that prevents urine reflux during voiding.',
    anchorLocal: new THREE.Vector3(0.86, 0.62, -0.18),
    color: '#fbbf24',
  },
  {
    id: 'trigone-orifices',
    name: 'Trigone & Ureteric / Urethral Openings',
    latin: 'Trigonum vesicae & Ostia ureterum',
    role: 'Smooth Triangular Funnelling Floor',
    description:
      'Taut triangular mucosal zone spanning between the two slit-like ureteric openings above and the internal urethral orifice at the bladder neck below.',
    anchorLocal: new THREE.Vector3(0.88, -0.15, 0.25),
    color: '#fca5a5',
  },
  {
    id: 'mucosa-rugae',
    name: 'Transitional Urothelium & Mucosal Rugae',
    latin: 'Urothelium & Plicae mucosae',
    role: 'Leak-Proof Stretchable Lining',
    description:
      'Accordion-like inner mucosal folds lined by specialized transitional epithelial umbrella cells that unfold cleanly as urine volume rises.',
    anchorLocal: new THREE.Vector3(-0.92, -0.08, 0.25),
    color: '#fb7185',
  },
  {
    id: 'urethra-sphincters',
    name: 'Bladder Neck, Urethra & Pelvic Floor Sphincters',
    latin: 'Cervix vesicae, Urethra & M. sphincter urethrae',
    role: 'Voluntary & Involuntary Continence',
    description:
      'Funneled bladder neck guarded by the involuntary internal smooth-muscle sphincter and supported inferiorly by the voluntary pelvic floor musculature and external urethral sphincter.',
    anchorLocal: new THREE.Vector3(0.0, -0.92, 0.22),
    color: '#34d399',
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

function createBladderTextures(highDetail: boolean, maxAnisotropy: number) {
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
    grad.addColorStop(0.0, '#d88284');
    grad.addColorStop(0.5, '#c46a70');
    grad.addColorStop(1.0, '#aa525a');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Criss-crossing detrusor smooth muscle weave
    const rand = seededRandom(1945);
    for (let i = 0; i < (highDetail ? 300 : 110); i++) {
      const x = rand() * size;
      const y = rand() * size;
      const ang = (rand() > 0.5 ? 0.55 : -0.55) + (rand() - 0.5) * 0.25;
      cCtx.strokeStyle = rand() > 0.5 ? 'rgba(239, 168, 170, 0.24)' : 'rgba(135, 52, 62, 0.24)';
      cCtx.lineWidth = 2.0 + rand() * 2.5;
      cCtx.beginPath();
      cCtx.moveTo(x - Math.cos(ang) * 26, y - Math.sin(ang) * 26);
      cCtx.lineTo(x + Math.cos(ang) * 26, y + Math.sin(ang) * 26);
      cCtx.stroke();

      bCtx.strokeStyle = rand() > 0.5 ? 'rgba(190,190,190,0.28)' : 'rgba(70,70,70,0.28)';
      bCtx.lineWidth = 2.5;
      bCtx.beginPath();
      bCtx.moveTo(x - Math.cos(ang) * 24, y - Math.sin(ang) * 24);
      bCtx.lineTo(x + Math.cos(ang) * 24, y + Math.sin(ang) * 24);
      bCtx.stroke();
    }

    // Fine perivesical blood vessels
    for (let v = 0; v < (highDetail ? 32 : 12); v++) {
      let vx = rand() * size;
      let vy = rand() * size;
      let ang = rand() * Math.PI * 2;
      cCtx.strokeStyle = v % 3 === 0 ? 'rgba(37, 99, 235, 0.34)' : 'rgba(185, 28, 28, 0.38)';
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

function createBladderShellGeometry(highDetail: boolean): THREE.SphereGeometry {
  const seg = highDetail ? 44 : 20;
  const geo = new THREE.SphereGeometry(0.56, seg, Math.round(seg * 0.8), 0, Math.PI * 2, 0, Math.PI);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Taper smoothly toward superior apex (dome) and narrow inferiorly toward bladder neck
    const yn = y / 0.56;
    const widthFactor = yn > 0 ? 1.0 - yn * 0.25 : 1.0 + yn * 0.42;
    x *= 1.08 * widthFactor;
    z *= 0.96 * widthFactor;
    y *= 1.08;
    // Slight superior-anterior dome tilt
    z += Math.max(0, yn) * 0.08;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedBladder(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DBladder {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;
  const seg = highDetail ? 32 : 14;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  group.add(motionGroup);

  const parts: BladderSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createBladderTextures(highDetail, maxAnisotropy);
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

  // Materials — index 0 is primary bladder wall for HumanBody3D organMatMap
  const detrusorOuterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd1747a,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.022,
      emissive: 0x4c0519,
      emissiveIntensity: 0.2,
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.62,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const anteriorWindowMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd1747a,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.022,
      roughness: 0.38,
      clearcoat: 0.62,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const mucosaRugaeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe87989,
      bumpMap: bumpTex,
      bumpScale: 0.03,
      roughness: 0.32,
      clearcoat: 0.78,
      side: THREE.DoubleSide,
    }),
  );

  const trigoneMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfecdd3,
      roughness: 0.26,
      clearcoat: 0.85,
      side: THREE.DoubleSide,
    }),
  );

  const ureterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4c089,
      roughness: 0.38,
      clearcoat: 0.55,
    }),
  );

  const sphincterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xa63a4c,
      roughness: 0.45,
      clearcoat: 0.35,
    }),
  );

  const pelvicFloorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8c2d3e,
      roughness: 0.55,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
    }),
  );

  // 1. Posterior/Lateral Bladder Wall + Anterior Window (window dissolves in Cutaway mode)
  const wallGroup = new THREE.Group();
  const fullShellGeo = trackGeo(createBladderShellGeometry(highDetail));
  // Split visually by rendering posterior hemisphere always solid, and anterior cap on anteriorWindowMat
  const postShell = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.56, seg, Math.round(seg * 0.75), Math.PI * 0.5, Math.PI, 0, Math.PI)),
    detrusorOuterMat,
  );
  postShell.scale.set(1.06, 1.08, 0.94);
  wallGroup.add(postShell);

  const antShell = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.56, seg, Math.round(seg * 0.75), -Math.PI * 0.5, Math.PI, 0, Math.PI)),
    anteriorWindowMat,
  );
  antShell.scale.set(1.06, 1.08, 0.94);
  wallGroup.add(antShell);
  fullShellGeo.dispose(); // unused placeholder

  // Median umbilical ligament remnant (urachus) at superior apex
  const urachus = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.055, 0.28, 12)), ureterMat);
  urachus.position.set(0, 0.7, 0.05);
  wallGroup.add(urachus);

  registerPart(
    wallGroup,
    'detrusor-dome',
    'Dome, Body & Detrusor Muscle Wall',
    new THREE.Vector3(0, 0.16, -0.15),
  );

  // 2. Inner Urothelial Mucosal Rugae Lining (revealed inside lumen)
  const rugaeGroup = new THREE.Group();
  const innerLining = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.49, seg, 20, Math.PI * 0.5, Math.PI, 0, Math.PI)),
    mucosaRugaeMat,
  );
  innerLining.scale.set(1.05, 1.05, 0.92);
  rugaeGroup.add(innerLining);

  if (highDetail) {
    // Sculpted accordion rugae folds inside posterior/superior cavity
    for (let r = 0; r < 6; r++) {
      const y = -0.02 + r * 0.085;
      const rugaCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34, y, -0.15),
        new THREE.Vector3(-0.14, y + 0.02, -0.34),
        new THREE.Vector3(0.0, y - 0.01, -0.38),
        new THREE.Vector3(0.16, y + 0.02, -0.34),
        new THREE.Vector3(0.34, y, -0.15),
      ]);
      rugaeGroup.add(
        new THREE.Mesh(trackGeo(new THREE.TubeGeometry(rugaCurve, 18, 0.022, 8, false)), mucosaRugaeMat),
      );
    }
  }
  registerPart(
    rugaeGroup,
    'mucosa-rugae',
    'Transitional Urothelium & Mucosal Rugae',
    new THREE.Vector3(-0.22, 0.05, 0.18),
  );

  // 3. Smooth Triangular Trigone + Ureteric & Internal Urethral Orifices
  const trigoneGroup = new THREE.Group();
  const triShape = new THREE.Shape();
  triShape.moveTo(-0.17, 0.1);
  triShape.lineTo(0.17, 0.1);
  triShape.lineTo(0.0, -0.34);
  triShape.closePath();

  const triGeo = trackGeo(
    new THREE.ExtrudeGeometry(triShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    }),
  );
  const trigoneMesh = new THREE.Mesh(triGeo, trigoneMat);
  trigoneMesh.position.set(0, -0.1, -0.26);
  trigoneMesh.rotation.x = 0.25;
  trigoneGroup.add(trigoneMesh);

  // Left & Right Ureteric Orifices + Interureteric Crest
  const orificeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x4c0519 }));
  for (const s of [-1, 1]) {
    const orifice = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 10, 10)), orificeMat);
    orifice.scale.set(1.3, 0.7, 0.8);
    orifice.position.set(s * 0.16, -0.02, -0.22);
    trigoneGroup.add(orifice);
  }
  const urethralOrifice = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 10, 10)), orificeMat);
  urethralOrifice.position.set(0, -0.44, -0.14);
  trigoneGroup.add(urethralOrifice);

  registerPart(
    trigoneGroup,
    'trigone-orifices',
    'Trigone & Ureteric / Urethral Openings',
    new THREE.Vector3(0.2, -0.1, 0.24),
  );

  // 4. Left & Right Ureters descending posterolaterally
  const uretersGroup = new THREE.Group();
  for (const s of [-1, 1]) {
    const uCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.56, 0.88, -0.26),
      new THREE.Vector3(s * 0.44, 0.46, -0.32),
      new THREE.Vector3(s * 0.34, 0.12, -0.34),
      new THREE.Vector3(s * 0.2, -0.03, -0.24),
    ]);
    uretersGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(uCurve, 24, 0.044, 12, false)), ureterMat),
    );
  }
  registerPart(
    uretersGroup,
    'ureters',
    'Left & Right Ureters',
    new THREE.Vector3(0.24, 0.22, -0.22),
  );

  // 5. Bladder Neck, Urethra, Internal/External Sphincters & Pelvic Floor Sling
  const neckGroup = new THREE.Group();
  const urethraTube = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.078, 0.058, 0.48, 16)),
    ureterMat,
  );
  urethraTube.position.set(0, -0.72, -0.04);
  neckGroup.add(urethraTube);

  const internalSphincter = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.095, 0.035, 10, 22)),
    sphincterMat,
  );
  internalSphincter.rotation.x = Math.PI / 2;
  internalSphincter.position.set(0, -0.54, -0.04);
  neckGroup.add(internalSphincter);

  const externalSphincter = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.088, 0.04, 10, 22)),
    sphincterMat,
  );
  externalSphincter.rotation.x = Math.PI / 2;
  externalSphincter.position.set(0, -0.82, -0.04);
  neckGroup.add(externalSphincter);

  // Supporting Pelvic Floor muscular diaphragm sling
  const pelvicSling = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.58, 0.36, 0.14, 24, 1, true)),
    pelvicFloorMat,
  );
  pelvicSling.scale.set(1.25, 1.0, 0.9);
  pelvicSling.position.set(0, -0.78, -0.04);
  neckGroup.add(pelvicSling);

  registerPart(
    neckGroup,
    'urethra-sphincters',
    'Bladder Neck, Urethra & Pelvic Floor Sphincters',
    new THREE.Vector3(0, -0.32, 0.15),
  );

  const animate = (elapsed: number, viewMode: BladderViewMode = 'external', internalView = false) => {
    const isCutaway = viewMode === 'cutaway' || internalView;

    // Anterior bladder window opens smoothly in cutaway mode to expose trigone, rugae, and ureteric openings
    const targetAntOpacity = isCutaway ? 0.1 : 1.0;
    anteriorWindowMat.opacity += (targetAntOpacity - anteriorWindowMat.opacity) * 0.14;
    anteriorWindowMat.depthWrite = !isCutaway;

    // Gentle physiological detrusor compliance / filling expansion on inner motionGroup
    const fillWave = Math.sin(elapsed * 0.9);
    const sx = 1 + fillWave * 0.032;
    const sy = 1 + fillWave * 0.025;
    motionGroup.scale.set(sx, sy, sx);
  };

  return {
    group,
    motionGroup,
    parts,
    structures: BLADDER_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
