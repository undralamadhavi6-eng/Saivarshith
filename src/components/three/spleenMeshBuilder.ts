import * as THREE from 'three';

export type SpleenViewMode = 'external' | 'cross-section';

export interface SpleenStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface SpleenSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DSpleen {
  group: THREE.Group;
  motionGroup: THREE.Group;
  externalShell: THREE.Mesh;
  parts: SpleenSubPart[];
  structures: SpleenStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: SpleenViewMode, internalView?: boolean) => void;
}

export const SPLEEN_STRUCTURES: SpleenStructureInfo[] = [
  {
    id: 'capsule-borders',
    name: 'Splenic Capsule, Diaphragmatic Surface & Notched Border',
    latin: 'Capsula fibrosa, Facies diaphragmatica & Margo superior',
    role: 'Protective Fibroelastic Envelope',
    description:
      'Smooth convex diaphragmatic surface sits beneath ribs 9–11; its sharp anterior-superior border bears characteristic splenic notches remnants of fetal lobulation.',
    anchorLocal: new THREE.Vector3(-0.92, 0.56, 0.2),
    color: '#9d174d',
  },
  {
    id: 'hilum-vessels',
    name: 'Splenic Hilum, Tortuous Splenic Artery & Splenic Vein',
    latin: 'Hilum splenicum, Arteria & Vena splenica',
    role: 'High-Flow Lymphoid & Hematologic Conduit',
    description:
      'Medial cleft on the visceral surface where the characteristically coiled, tortuous splenic artery enters and the wide splenic vein exits toward the hepatic portal vein.',
    anchorLocal: new THREE.Vector3(0.88, 0.08, 0.35),
    color: '#ef4444',
  },
  {
    id: 'red-pulp',
    name: 'Red Pulp & Venous Sinusoids',
    latin: 'Pulpa rubra & Sinus splenici',
    role: 'Erythrocyte Filtration & Iron Recycling',
    description:
      'Macrophage-lined splenic cords and leaky venous sinusoids test red blood cell flexibility, clearing senescent 120-day erythrocytes and storing platelets.',
    anchorLocal: new THREE.Vector3(-0.84, -0.34, 0.32),
    color: '#be123c',
  },
  {
    id: 'white-pulp',
    name: 'White Pulp & Fibrous Trabeculae',
    latin: 'Pulpa alba (PALS) & Trabeculae splenicae',
    role: 'Adaptive Blood-Borne Immunity',
    description:
      'Pale lymphoid nodules (B-cell follicles and T-cell PALS cuffs) surrounding central arterioles between collagenous trabecular partitions.',
    anchorLocal: new THREE.Vector3(0.82, -0.46, 0.28),
    color: '#f9a8d4',
  },
  {
    id: 'visceral-context',
    name: 'Pancreatic Tail & Visceral Relations',
    latin: 'Cauda pancreatis & Impressio gastrica',
    role: 'Left Upper Quadrant Anatomical Relations',
    description:
      'The tail of the pancreas reaches directly to the splenic hilum via the splenorenal ligament, nestled beside the gastric fundus and left kidney.',
    anchorLocal: new THREE.Vector3(0.68, 0.62, -0.25),
    color: '#f59e0b',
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

function createSpleenTextures(highDetail: boolean, maxAnisotropy: number) {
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
    grad.addColorStop(0.0, '#7c1d3d');
    grad.addColorStop(0.5, '#681533');
    grad.addColorStop(1.0, '#4f0f26');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(3347);
    for (let i = 0; i < (highDetail ? 360 : 120); i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 4 + rand() * 14;
      const g = cCtx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, rand() > 0.5 ? 'rgba(164, 48, 88, 0.28)' : 'rgba(54, 8, 28, 0.3)');
      g.addColorStop(1, 'rgba(104, 21, 51, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = rand() > 0.5 ? 'rgba(170,170,170,0.22)' : 'rgba(65,65,65,0.22)';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.75, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Subtle subcapsular venous network
    for (let v = 0; v < (highDetail ? 32 : 12); v++) {
      let vx = rand() * size;
      let vy = rand() * size;
      let ang = rand() * Math.PI * 2;
      cCtx.strokeStyle = 'rgba(219, 112, 147, 0.25)';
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

function createSculptedSpleenGeometry(highDetail: boolean): THREE.SphereGeometry {
  const seg = highDetail ? 48 : 24;
  const geo = new THREE.SphereGeometry(0.66, seg, Math.round(seg * 0.75));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Bean/coffee-bean wedge proportions (convex lateral diaphragmatic, concave medial visceral)
    y *= 1.38;
    z *= 0.85;
    x *= 0.68;

    // Bend along C-curve around ribs
    const yNorm = y / 0.91;
    x -= (1 - yNorm * yNorm) * 0.12;
    z += Math.sin(yNorm * 1.4) * 0.08;

    // Concave visceral/hilum depression on +X medial side
    if (x > 0.08 && Math.abs(yNorm) < 0.55) {
      const hilumDepth = (1 - Math.abs(yNorm) / 0.55) * 0.14;
      x -= hilumDepth;
    }

    // Two characteristic splenic notches along anterior-superior border (+Z, +Y)
    if (z > 0.15 && y > -0.1) {
      const n1 = Math.exp(-Math.pow((y - 0.34) / 0.08, 2)) * 0.075;
      const n2 = Math.exp(-Math.pow((y - 0.08) / 0.075, 2)) * 0.065;
      z -= n1 + n2;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedSpleen(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DSpleen {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  group.add(motionGroup);

  const parts: SpleenSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createSpleenTextures(highDetail, maxAnisotropy);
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
  const capsuleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8b1e42,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.018,
      roughness: 0.3,
      metalness: 0.03,
      clearcoat: 0.78,
      clearcoatRoughness: 0.16,
      sheen: 0.3,
      sheenColor: new THREE.Color(0xf9a8d4),
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const redPulpMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x9f1239,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.028,
      roughness: 0.44,
      clearcoat: 0.45,
    }),
  );

  const whitePulpMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfce7f3,
      emissive: 0x9d174d,
      emissiveIntensity: 0.16,
      roughness: 0.38,
      clearcoat: 0.4,
    }),
  );

  const trabeculaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2a5b6,
      roughness: 0.48,
      clearcoat: 0.3,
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

  const pancreasContextMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      roughness: 0.55,
      transparent: true,
      opacity: 0.52,
    }),
  );

  // 1. External Splenic Capsule & Borders
  const externalGeo = trackGeo(createSculptedSpleenGeometry(highDetail));
  const externalShell = new THREE.Mesh(externalGeo, capsuleMat);
  externalShell.position.set(-0.18, 0.04, 0);
  externalShell.rotation.z = 0.22;
  registerPart(
    externalShell,
    'capsule-borders',
    'Splenic Capsule, Diaphragmatic Surface & Notched Border',
    new THREE.Vector3(-0.32, 0.12, 0),
  );

  // 2. Internal Cross-Section (Red Pulp Mass + Fibrous Trabeculae + White Pulp Nodules)
  const redPulpGroup = new THREE.Group();
  redPulpGroup.position.set(-0.18, 0.04, 0);
  redPulpGroup.rotation.z = 0.22;

  const redPulpCore = new THREE.Mesh(trackGeo(createSculptedSpleenGeometry(false)), redPulpMat);
  redPulpCore.scale.setScalar(0.86);
  redPulpGroup.add(redPulpCore);
  registerPart(
    redPulpGroup,
    'red-pulp',
    'Red Pulp & Venous Sinusoids',
    new THREE.Vector3(-0.14, -0.22, 0.18),
  );

  const whitePulpGroup = new THREE.Group();
  whitePulpGroup.position.set(-0.18, 0.04, 0);
  whitePulpGroup.rotation.z = 0.22;

  const rand = seededRandom(8842);
  // Scattered pale Malpighian White Pulp follicles
  const noduleGeo = trackGeo(new THREE.SphereGeometry(0.052, 12, 10));
  for (let i = 0; i < (highDetail ? 26 : 12); i++) {
    const t = (rand() - 0.5) * 1.15;
    const ang = rand() * Math.PI * 2;
    const r = 0.08 + rand() * 0.22;
    const nod = new THREE.Mesh(noduleGeo, whitePulpMat);
    nod.scale.setScalar(0.75 + rand() * 0.65);
    nod.position.set(Math.cos(ang) * r * 0.72, t, Math.sin(ang) * r * 0.9);
    whitePulpGroup.add(nod);
  }
  // Collagenous Fibrous Trabeculae radiating inward from capsule
  for (let tr = 0; tr < 10; tr++) {
    const a = (tr / 10) * Math.PI * 2;
    const y = ((tr % 5) - 2) * 0.22;
    const trabCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.36, y, Math.sin(a) * 0.44),
      new THREE.Vector3(Math.cos(a) * 0.18, y * 0.8, Math.sin(a) * 0.22),
      new THREE.Vector3(Math.cos(a + 0.3) * 0.06, y * 0.6, Math.sin(a + 0.3) * 0.08),
    ]);
    whitePulpGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(trabCurve, 10, 0.016, 6, false)), trabeculaMat),
    );
  }
  registerPart(
    whitePulpGroup,
    'white-pulp',
    'White Pulp & Fibrous Trabeculae',
    new THREE.Vector3(0.18, -0.22, 0.22),
  );

  // 3. Splenic Hilum, Characteristic Tortuous Splenic Artery & Splenic Vein
  const vesselsGroup = new THREE.Group();

  // Serpentine / Tortuous Splenic Artery approaching hilum from right celiac axis
  const artCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.95, 0.24, -0.15),
    new THREE.Vector3(0.72, 0.34, 0.02),
    new THREE.Vector3(0.54, 0.14, -0.05),
    new THREE.Vector3(0.36, 0.32, 0.08),
    new THREE.Vector3(0.18, 0.1, 0.02),
    new THREE.Vector3(-0.04, 0.14, 0.05),
  ]);
  vesselsGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(artCurve, 44, 0.042, 12, false)), arteryMat),
  );

  // Hilar arterial branches penetrating spleen
  for (const by of [0.36, 0.12, -0.14, -0.34]) {
    const brCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.12, 0.03),
      new THREE.Vector3(-0.08, by * 0.85, 0.08),
      new THREE.Vector3(-0.22, by, 0.02),
    ]);
    vesselsGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(brCurve, 14, 0.022, 8, false)), arteryMat),
    );
  }

  // Straighter wider Splenic Vein running inferior to artery
  const veinCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, 0.02, 0.14),
    new THREE.Vector3(0.16, -0.02, 0.12),
    new THREE.Vector3(0.52, -0.04, 0.04),
    new THREE.Vector3(0.96, 0.02, -0.08),
  ]);
  vesselsGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(veinCurve, 28, 0.052, 12, false)), veinMat),
  );

  for (const by of [0.28, -0.02, -0.26]) {
    const vBrCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, by, 0.14),
      new THREE.Vector3(-0.08, by * 0.65, 0.15),
      new THREE.Vector3(0.04, 0.0, 0.14),
    ]);
    vesselsGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(vBrCurve, 12, 0.026, 8, false)), veinMat),
    );
  }

  registerPart(
    vesselsGroup,
    'hilum-vessels',
    'Splenic Hilum, Tortuous Splenic Artery & Splenic Vein',
    new THREE.Vector3(0.35, 0, 0.15),
  );

  // 4. Contextual Tail of Pancreas approaching hilum
  const contextGroup = new THREE.Group();
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.92, -0.14, 0.02),
    new THREE.Vector3(0.56, -0.1, 0.08),
    new THREE.Vector3(0.24, -0.02, 0.12),
    new THREE.Vector3(0.05, 0.06, 0.09),
  ]);
  const pancTail = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(tailCurve, 20, 0.105, 14, false)),
    pancreasContextMat,
  );
  pancTail.scale.set(1.0, 1.15, 0.62);
  contextGroup.add(pancTail);
  registerPart(
    contextGroup,
    'visceral-context',
    'Pancreatic Tail & Visceral Relations',
    new THREE.Vector3(0.28, -0.18, -0.12),
  );

  const animate = (elapsed: number, viewMode: SpleenViewMode = 'external', internalView = false) => {
    const isCutaway = viewMode === 'cross-section' || internalView;

    const targetShellOpacity = isCutaway ? 0.24 : 1.0;
    capsuleMat.opacity += (targetShellOpacity - capsuleMat.opacity) * 0.12;
    capsuleMat.depthWrite = !isCutaway;

    // Gentle physiological arterial perfusion pulse
    const pulse = 1 + Math.sin(elapsed * 2.4) * 0.014;
    motionGroup.scale.setScalar(pulse);
  };

  return {
    group,
    motionGroup,
    externalShell,
    parts,
    structures: SPLEEN_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
