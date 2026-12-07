import * as THREE from 'three';

export interface EyeStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface EyeSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DEye {
  group: THREE.Group;
  gazeGroup: THREE.Group;
  parts: EyeSubPart[];
  structures: EyeStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, gazeX?: number, gazeY?: number) => void;
}

export const EYE_STRUCTURES: EyeStructureInfo[] = [
  {
    id: 'cornea',
    name: 'Cornea',
    latin: 'Cornea',
    role: 'Primary Refractive Dome (~43 Diopters)',
    description:
      'Transparent, avascular curved anterior window coated by tear film. Provides roughly two-thirds of the eye’s total optical focusing power.',
    anchorLocal: new THREE.Vector3(0.24, 0.26, 0.94),
    color: '#38bdf8',
  },
  {
    id: 'iris',
    name: 'Iris & Stromal Fibers',
    latin: 'Iris',
    role: 'Pigmented Optical Diaphragm',
    description:
      'Radial dilator and circular sphincter smooth muscles woven through collagen stroma that regulate pupil diameter and impart eye color.',
    anchorLocal: new THREE.Vector3(-0.32, 0.08, 0.82),
    color: '#22d3ee',
  },
  {
    id: 'pupil',
    name: 'Pupil & Crystalline Lens',
    latin: 'Pupilla & Lens',
    role: 'Light Aperture & Dynamic Accommodation',
    description:
      'Central aperture admitting light rays onto the flexible crystalline lens behind it, dynamically constricting or dilating in response to brightness.',
    anchorLocal: new THREE.Vector3(0, 0, 0.86),
    color: '#94a3b8',
  },
  {
    id: 'limbus',
    name: 'Corneal Limbus',
    latin: 'Limbus corneae',
    role: 'Corneoscleral Junction & Stem Niche',
    description:
      'Transition ring housing corneal epithelial stem cells and aqueous humor drainage channels (trabecular meshwork and Schlemm’s canal).',
    anchorLocal: new THREE.Vector3(0.46, -0.14, 0.78),
    color: '#60a5fa',
  },
  {
    id: 'sclera',
    name: 'Sclera & Episcleral Vessels',
    latin: 'Sclera',
    role: 'Protective Fibrous Tunic',
    description:
      'Dense, collagen-rich white outer coat maintaining intraocular globe shape and anchored by fine superficial conjunctival & episcleral vessels.',
    anchorLocal: new THREE.Vector3(-0.78, 0.22, 0.44),
    color: '#f87171',
  },
  {
    id: 'optic-nerve',
    name: 'Optic Nerve (CN II)',
    latin: 'Nervus opticus',
    role: 'Retinal Signal Conduit (~1.2M Axons)',
    description:
      'Exits the posterior nasal globe carrying encoded visual action potentials from retinal ganglion cells to the brain’s visual cortex.',
    anchorLocal: new THREE.Vector3(-0.22, -0.04, -1.16),
    color: '#fde047',
  },
];

// Deterministic pseudo-random helper so procedural textures look richly organic without frame jitter
function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createScleraTextures(highDetail: boolean, maxAnisotropy: number) {
  const w = highDetail ? 1024 : 512;
  const h = highDetail ? 512 : 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Equirectangular map where v=0 (top of canvas, y=0) is the anterior +Z pole (after rotateX(PI/2))
    // Wait: Canvas y=0 maps to V=1 in WebGL CanvasTexture (flipY=true), which is north pole (+Z)!
    // So y=0 is the center of the cornea/iris aperture, y=h*0.18 is the limbus, y=h*0.5 is the equator, y=h is posterior pole.
    const baseGrad = cCtx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0.0, '#102438'); // dark behind-iris core
    baseGrad.addColorStop(0.14, '#1b354e'); // subtle limbal duskiness
    baseGrad.addColorStop(0.20, '#f4ece6'); // bright moist white anterior sclera
    baseGrad.addColorStop(0.42, '#efe0d6'); // warm creamy ivory
    baseGrad.addColorStop(0.68, '#e3b2a6'); // warm vascularized equatorial flush
    baseGrad.addColorStop(1.0, '#c86a62'); // deeper posterior vascular muscle bed
    cCtx.fillStyle = baseGrad;
    cCtx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    const rand = seededRandom(4219);

    // Soft mottled warm tissue & subtle subconjunctival blotches
    for (let i = 0; i < (highDetail ? 180 : 80); i++) {
      const cx = rand() * w;
      const cy = h * (0.22 + rand() * 0.72);
      const rad = (highDetail ? 26 : 14) + rand() * (highDetail ? 50 : 25);
      const g = cCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
      const pink = rand() > 0.4;
      g.addColorStop(0, pink ? 'rgba(218, 120, 112, 0.13)' : 'rgba(252, 245, 240, 0.15)');
      g.addColorStop(1, 'rgba(240, 220, 210, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      cCtx.fill();
    }

    // Recursive tortuous episcleral & conjunctival blood vessels flowing from posterior/equator toward limbus
    const drawVesselBranch = (
      x: number,
      y: number,
      angle: number,
      length: number,
      width: number,
      depth: number,
      alpha: number,
    ) => {
      if (depth <= 0 || y < h * 0.175) return;

      const steps = 6;
      const stepLen = length / steps;
      let cx = x;
      let cy = y;
      let curAngle = angle;

      cCtx.lineCap = 'round';
      bCtx.lineCap = 'round';

      cCtx.beginPath();
      cCtx.moveTo(cx, cy);
      bCtx.beginPath();
      bCtx.moveTo(cx, cy);

      for (let s = 0; s < steps; s++) {
        curAngle += (rand() - 0.5) * 0.55;
        // Gently steer branches toward anterior (smaller y) but keep organic meandering
        curAngle = curAngle * 0.85 + (-Math.PI / 2) * 0.15;
        cx += Math.cos(curAngle) * stepLen;
        cy += Math.sin(curAngle) * stepLen;
        if (cy < h * 0.17) break;
        cCtx.lineTo(cx, cy);
        bCtx.lineTo(cx, cy);

        // Occasional side capillary twig
        if (depth > 1 && s > 1 && rand() < 0.45) {
          const twigAngle = curAngle + (rand() > 0.5 ? 1 : -1) * (0.45 + rand() * 0.55);
          drawVesselBranch(
            cx,
            cy,
            twigAngle,
            length * (0.42 + rand() * 0.22),
            width * 0.58,
            depth - 1,
            alpha * 0.82,
          );
        }
      }

      const redTone = depth >= 3 ? `rgba(182, 24, 28, ${alpha})` : `rgba(210, 46, 44, ${alpha})`;
      cCtx.strokeStyle = redTone;
      cCtx.lineWidth = width;
      cCtx.stroke();

      // Subtle dark crimson halo around main vessels for fleshy depth
      if (depth >= 3) {
        cCtx.strokeStyle = `rgba(195, 72, 68, ${alpha * 0.25})`;
        cCtx.lineWidth = width * 2.4;
        cCtx.stroke();
      }

      // Raised vascular bump relief
      bCtx.strokeStyle = `rgba(225, 225, 225, ${Math.min(0.65, alpha * 0.7)})`;
      bCtx.lineWidth = width * 1.15;
      bCtx.stroke();

      // Continue main trunk bifurcation
      if (depth > 1 && cy > h * 0.19) {
        const split = 0.25 + rand() * 0.4;
        drawVesselBranch(cx, cy, curAngle - split, length * 0.68, width * 0.65, depth - 1, alpha * 0.88);
        if (rand() > 0.35) {
          drawVesselBranch(cx, cy, curAngle + split, length * 0.58, width * 0.55, depth - 1, alpha * 0.8);
        }
      }
    };

    const trunkCount = highDetail ? 26 : 14;
    for (let t = 0; t < trunkCount; t++) {
      // Cluster slightly heavier on nasal & temporal lateral horizons (like real eye photography)
      const uNorm = t / trunkCount + (rand() - 0.5) * 0.03;
      const startX = ((uNorm + 1) % 1) * w;
      const startY = h * (0.58 + rand() * 0.32);
      const startAngle = -Math.PI / 2 + (rand() - 0.5) * 0.65;
      const trunkLen = h * (0.14 + rand() * 0.12);
      const trunkWidth = (highDetail ? 2.6 : 1.5) * (0.75 + rand() * 0.6);

      // Draw wrapped across horizontal seam so 360 texture never shows a seam line
      drawVesselBranch(startX, startY, startAngle, trunkLen, trunkWidth, highDetail ? 4 : 3, 0.82);
      if (startX < w * 0.25) {
        drawVesselBranch(startX + w, startY, startAngle, trunkLen, trunkWidth, highDetail ? 3 : 2, 0.75);
      } else if (startX > w * 0.75) {
        drawVesselBranch(startX - w, startY, startAngle, trunkLen, trunkWidth, highDetail ? 3 : 2, 0.75);
      }
    }

    // Fine limbal capillary arcade fade-out (soft blur right at the corneal limbus y ≈ h*0.16..h*0.21)
    const limbusGrad = cCtx.createLinearGradient(0, h * 0.13, 0, h * 0.22);
    limbusGrad.addColorStop(0.0, 'rgba(13, 30, 50, 0.95)');
    limbusGrad.addColorStop(0.35, 'rgba(28, 56, 82, 0.72)');
    limbusGrad.addColorStop(0.68, 'rgba(218, 224, 232, 0.35)');
    limbusGrad.addColorStop(1.0, 'rgba(244, 236, 230, 0.0)');
    cCtx.fillStyle = limbusGrad;
    cCtx.fillRect(0, h * 0.13, w, h * 0.1);
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.ClampToEdgeWrapping;
  colorTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.ClampToEdgeWrapping;
  bumpTex.anisotropy = maxAnisotropy;

  return { colorTex, bumpTex };
}

function createIrisTextures(highDetail: boolean, maxAnisotropy: number) {
  const size = highDetail ? 1024 : 512;
  const cx = size * 0.5;
  const cy = size * 0.5;
  const outerR = size * 0.485;
  const pupilR = size * 0.175;
  const collaretteR = size * 0.285;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Deep recessed dark-navy iris crypt floor
    const bgGrad = cCtx.createRadialGradient(cx, cy, pupilR * 0.8, cx, cy, outerR);
    bgGrad.addColorStop(0.0, '#05080f');
    bgGrad.addColorStop(0.24, '#081b2d');
    bgGrad.addColorStop(0.55, '#0b385c');
    bgGrad.addColorStop(0.84, '#0c2c4a');
    bgGrad.addColorStop(0.95, '#091d33');
    bgGrad.addColorStop(1.0, '#0b1829');
    cCtx.fillStyle = bgGrad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(8841);

    // 1. Dark recessed stromal Fuchs' crypts (radial shadows between collagen ridges)
    const cryptCount = highDetail ? 120 : 60;
    for (let k = 0; k < cryptCount; k++) {
      const ang = (k / cryptCount) * Math.PI * 2 + (rand() - 0.5) * 0.06;
      const r1 = pupilR + (outerR - pupilR) * (0.22 + rand() * 0.35);
      const r2 = r1 + (outerR - pupilR) * (0.14 + rand() * 0.22);
      const spread = 0.025 + rand() * 0.03;

      cCtx.fillStyle = 'rgba(4, 14, 28, 0.55)';
      cCtx.beginPath();
      cCtx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      cCtx.lineTo(cx + Math.cos(ang - spread) * r2, cy + Math.sin(ang - spread) * r2);
      cCtx.lineTo(cx + Math.cos(ang + spread) * r2, cy + Math.sin(ang + spread) * r2);
      cCtx.closePath();
      cCtx.fill();

      bCtx.fillStyle = 'rgba(18, 18, 18, 0.65)';
      bCtx.beginPath();
      bCtx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      bCtx.lineTo(cx + Math.cos(ang - spread) * r2, cy + Math.sin(ang - spread) * r2);
      bCtx.lineTo(cx + Math.cos(ang + spread) * r2, cy + Math.sin(ang + spread) * r2);
      bCtx.closePath();
      bCtx.fill();
    }

    // 2. Wavy radial blue-cyan-silver stromal collagen trabeculae fibers
    const fiberCount = highDetail ? 680 : 280;
    for (let i = 0; i < fiberCount; i++) {
      const baseAngle = (i / fiberCount) * Math.PI * 2 + (rand() - 0.5) * 0.02;
      const startR = pupilR * (1.02 + rand() * 0.14);
      const endR = outerR * (0.86 + rand() * 0.12);
      const midR = collaretteR + (rand() - 0.5) * size * 0.04;

      const wave1 = (rand() - 0.5) * 0.07;
      const wave2 = (rand() - 0.5) * 0.05;

      const x0 = cx + Math.cos(baseAngle) * startR;
      const y0 = cy + Math.sin(baseAngle) * startR;
      const xm = cx + Math.cos(baseAngle + wave1) * midR;
      const ym = cy + Math.sin(baseAngle + wave1) * midR;
      const x1 = cx + Math.cos(baseAngle + wave2) * endR;
      const y1 = cy + Math.sin(baseAngle + wave2) * endR;

      const palettePick = rand();
      let strokeColor = 'rgba(56, 174, 214, 0.55)';
      if (palettePick < 0.25) strokeColor = 'rgba(165, 228, 245, 0.65)';
      else if (palettePick < 0.55) strokeColor = 'rgba(34, 134, 186, 0.62)';
      else if (palettePick < 0.8) strokeColor = 'rgba(20, 88, 138, 0.68)';

      cCtx.strokeStyle = strokeColor;
      cCtx.lineWidth = highDetail ? 0.9 + rand() * 1.4 : 0.8 + rand() * 1.0;
      cCtx.beginPath();
      cCtx.moveTo(x0, y0);
      cCtx.quadraticCurveTo(xm, ym, x1, y1);
      cCtx.stroke();

      // Bright bump ridges for tactile fibrous depth
      bCtx.strokeStyle = `rgba(215, 215, 215, ${0.28 + rand() * 0.42})`;
      bCtx.lineWidth = highDetail ? 1.1 + rand() * 1.2 : 0.9;
      bCtx.beginPath();
      bCtx.moveTo(x0, y0);
      bCtx.quadraticCurveTo(xm, ym, x1, y1);
      bCtx.stroke();
    }

    // 3. Golden-amber / ochre peripupillary collarette & zig-zag ridge
    const colSteps = highDetail ? 240 : 120;
    cCtx.strokeStyle = 'rgba(222, 168, 86, 0.72)';
    cCtx.lineWidth = highDetail ? 2.2 : 1.5;
    cCtx.beginPath();
    for (let i = 0; i <= colSteps; i++) {
      const a = (i / colSteps) * Math.PI * 2;
      const jagged = Math.sin(i * 11.3) * size * 0.015 + Math.cos(i * 5.7) * size * 0.01;
      const r = collaretteR + jagged;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) cCtx.moveTo(px, py);
      else cCtx.lineTo(px, py);
    }
    cCtx.closePath();
    cCtx.stroke();

    // Inner amber-hazel radiating spokes inside the collarette
    const innerSpokes = highDetail ? 220 : 110;
    for (let i = 0; i < innerSpokes; i++) {
      const a = (i / innerSpokes) * Math.PI * 2 + (rand() - 0.5) * 0.03;
      const r0 = pupilR * 1.02;
      const r1 = collaretteR * (0.9 + rand() * 0.25);
      cCtx.strokeStyle = rand() > 0.3 ? 'rgba(214, 152, 68, 0.58)' : 'rgba(148, 198, 212, 0.5)';
      cCtx.lineWidth = highDetail ? 1.1 : 0.8;
      cCtx.beginPath();
      cCtx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      cCtx.lineTo(cx + Math.cos(a + (rand() - 0.5) * 0.04) * r1, cy + Math.sin(a + (rand() - 0.5) * 0.04) * r1);
      cCtx.stroke();
    }

    // 4. Outer dark limbal ring vignette + crisp dark pupillary ruff border
    const limbalRing = cCtx.createRadialGradient(cx, cy, outerR * 0.78, cx, cy, outerR * 1.02);
    limbalRing.addColorStop(0.0, 'rgba(6, 20, 38, 0)');
    limbalRing.addColorStop(0.65, 'rgba(7, 25, 48, 0.65)');
    limbalRing.addColorStop(1.0, 'rgba(5, 14, 28, 0.95)');
    cCtx.fillStyle = limbalRing;
    cCtx.beginPath();
    cCtx.arc(cx, cy, outerR * 1.02, 0, Math.PI * 2);
    cCtx.fill();

    // Dark velvet pupil center & fine serrated pupillary ruff
    cCtx.fillStyle = '#020306';
    cCtx.beginPath();
    cCtx.arc(cx, cy, pupilR * 0.98, 0, Math.PI * 2);
    cCtx.fill();
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.anisotropy = maxAnisotropy;

  return { colorTex, bumpTex };
}

export function buildSculptedEye(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
  isSoftwareGl?: boolean;
}): Built3DEye {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;
  const isSoftwareGl = options.isSoftwareGl ?? false;

  const group = new THREE.Group();
  const gazeGroup = new THREE.Group();
  group.add(gazeGroup);

  const parts: EyeSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex: scleraTex, bumpTex: scleraBump } = createScleraTextures(highDetail, maxAniso);
  const { colorTex: irisTex, bumpTex: irisBump } = createIrisTextures(highDetail, maxAniso);
  textures.push(scleraTex, scleraBump, irisTex, irisBump);

  // Materials
  const scleraMat = new THREE.MeshPhysicalMaterial({
    map: scleraTex,
    bumpMap: scleraBump,
    bumpScale: 0.016,
    roughness: 0.19,
    metalness: 0.0,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    sheen: 0.25,
    sheenColor: new THREE.Color(0xffe4e6),
    envMapIntensity: 1.35,
  });

  const irisMat = new THREE.MeshPhysicalMaterial({
    map: irisTex,
    bumpMap: irisBump,
    bumpScale: 0.045,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    side: THREE.DoubleSide,
  });

  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x020306,
    roughness: 0.95,
    metalness: 0.0,
  });

  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.06,
    metalness: 0.0,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });

  const corneaMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.02,
    metalness: 0.0,
    ior: 1.376,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: isSoftwareGl ? 1.8 : 2.3,
    transparent: true,
    opacity: isSoftwareGl ? 0.24 : 0.16,
    depthWrite: false,
  });

  const limbusMat = new THREE.MeshPhysicalMaterial({
    color: 0x163856,
    roughness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });

  const opticNerveMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6d4b8,
    roughness: 0.46,
    clearcoat: 0.35,
    emissive: new THREE.Color(0x3a2a16),
    emissiveIntensity: 0.12,
  });

  const retinalVesselMat = new THREE.MeshPhysicalMaterial({
    color: 0xc82834,
    roughness: 0.25,
    clearcoat: 0.75,
  });

  const eyelidMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9a08c,
    roughness: 0.58,
    metalness: 0.02,
    clearcoat: 0.15,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.94,
  });

  materials.push(
    scleraMat,
    irisMat,
    pupilMat,
    lensMat,
    corneaMat,
    limbusMat,
    opticNerveMat,
    retinalVesselMat,
    eyelidMat,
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

  // 1. Sclera Globe (truncated anterior pole opening for recessed iris chamber + realistic eyeball geometry)
  const scleraRadius = 0.95;
  const limbusTheta = 0.475; // ~27.2° opening radius (~0.435 radius aperture)
  const scleraGeo = new THREE.SphereGeometry(
    scleraRadius,
    highDetail ? 72 : 28,
    highDetail ? 56 : 22,
    0,
    Math.PI * 2,
    limbusTheta,
    Math.PI - limbusTheta,
  );
  // Rotate +Y pole -> +Z so the iris aperture & texture gradient face directly forward (+Z)
  scleraGeo.rotateX(Math.PI / 2);
  geometries.push(scleraGeo);
  const scleraMesh = new THREE.Mesh(scleraGeo, scleraMat);
  scleraMesh.scale.set(1, 1, 1.02);
  registerPart(
    gazeGroup,
    scleraMesh,
    'sclera',
    'Sclera & Episcleral Blood Vessels',
    new THREE.Vector3(0, 0, -0.35),
  );

  // 2. Concave Iris Disc (recessed behind cornea, gently dished toward pupil for natural parallax)
  const irisOuterR = 0.448;
  const irisInnerR = 0.155;
  const irisGeo = new THREE.RingGeometry(irisInnerR, irisOuterR, highDetail ? 72 : 32, highDetail ? 12 : 4);
  const irisPos = irisGeo.attributes.position;
  const irisUv = irisGeo.attributes.uv;
  for (let i = 0; i < irisPos.count; i++) {
    const x = irisPos.getX(i);
    const y = irisPos.getY(i);
    const r = Math.hypot(x, y);
    const t = THREE.MathUtils.clamp((r - irisInnerR) / (irisOuterR - irisInnerR), 0, 1);
    // Dish gently forward toward the collarette & slightly concave back toward pupil
    const zDish = Math.sin(t * Math.PI) * 0.022 - (1 - t) * 0.028;
    irisPos.setZ(i, zDish);

    // Map radially onto the 1024x1024 iris CanvasTexture
    const uvScale = 0.485 / irisOuterR;
    irisUv.setXY(i, 0.5 + x * uvScale, 0.5 + y * uvScale);
  }
  irisGeo.computeVertexNormals();
  geometries.push(irisGeo);

  const irisMesh = new THREE.Mesh(irisGeo, irisMat);
  irisMesh.position.set(0, 0, 0.855);
  irisMesh.renderOrder = 2;
  registerPart(
    gazeGroup,
    irisMesh,
    'iris',
    'Iris & Radial Stromal Fibers',
    new THREE.Vector3(0, 0, 0.25),
  );

  // 3. Pupil Aperture & Interior Crystalline Lens Chamber
  const pupilGroup = new THREE.Group();
  const pupilBackGeo = new THREE.SphereGeometry(0.32, highDetail ? 24 : 12, highDetail ? 16 : 8);
  pupilBackGeo.scale(1, 1, 0.45);
  geometries.push(pupilBackGeo);
  const pupilBack = new THREE.Mesh(pupilBackGeo, pupilMat);
  pupilBack.position.set(0, 0, 0.72);
  pupilGroup.add(pupilBack);

  const pupilRingGeo = new THREE.CircleGeometry(0.168, highDetail ? 40 : 20);
  geometries.push(pupilRingGeo);
  const pupilDisc = new THREE.Mesh(pupilRingGeo, pupilMat);
  pupilDisc.position.set(0, 0, 0.822);
  pupilGroup.add(pupilDisc);

  const lensGeo = new THREE.SphereGeometry(0.19, highDetail ? 24 : 12, highDetail ? 16 : 8);
  lensGeo.scale(1, 1, 0.38);
  geometries.push(lensGeo);
  const lensMesh = new THREE.Mesh(lensGeo, lensMat);
  lensMesh.position.set(0, 0, 0.80);
  lensMesh.renderOrder = 1;
  pupilGroup.add(lensMesh);

  registerPart(
    gazeGroup,
    pupilGroup,
    'pupil',
    'Pupil & Crystalline Lens',
    new THREE.Vector3(0, 0, 0.08),
  );

  // 4. Corneal Limbus Transition Ring (soft dusky blue-grey collar sealing cornea to sclera)
  const limbusGeo = new THREE.TorusGeometry(0.438, 0.024, highDetail ? 16 : 8, highDetail ? 64 : 28);
  limbusGeo.scale(1, 1, 0.65);
  geometries.push(limbusGeo);
  const limbusMesh = new THREE.Mesh(limbusGeo, limbusMat);
  limbusMesh.position.set(0, 0, 0.86);
  limbusMesh.renderOrder = 3;
  registerPart(
    gazeGroup,
    limbusMesh,
    'limbus',
    'Corneal Limbus',
    new THREE.Vector3(0, 0, 0.42),
  );

  // 5. Protruding Transparent Refractive Cornea Dome
  const corneaGeo = new THREE.SphereGeometry(
    0.585,
    highDetail ? 56 : 24,
    highDetail ? 36 : 16,
    0,
    Math.PI * 2,
    0,
    0.89,
  );
  corneaGeo.rotateX(Math.PI / 2);
  geometries.push(corneaGeo);
  const corneaMesh = new THREE.Mesh(corneaGeo, corneaMat);
  corneaMesh.position.set(0, 0, 0.48); // Apex extends cleanly to z = 1.065 ahead of sclera
  corneaMesh.renderOrder = 4;
  registerPart(
    gazeGroup,
    corneaMesh,
    'cornea',
    'Transparent Cornea Dome',
    new THREE.Vector3(0, 0, 0.72),
  );

  // 6. Posterior Optic Nerve (CN II) Stalk & Central Retinal Vessels
  const opticGroup = new THREE.Group();
  const nerveCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, -0.02, -0.88),
    new THREE.Vector3(-0.22, -0.05, -1.16),
    new THREE.Vector3(-0.32, -0.1, -1.42),
  ]);
  const nerveGeo = new THREE.TubeGeometry(nerveCurve, highDetail ? 20 : 10, 0.145, highDetail ? 18 : 10, false);
  geometries.push(nerveGeo);
  const nerveMesh = new THREE.Mesh(nerveGeo, opticNerveMat);
  opticGroup.add(nerveMesh);

  // Dural sheath flare at scleral canal exit
  const collarGeo = new THREE.CylinderGeometry(0.155, 0.21, 0.14, highDetail ? 20 : 10);
  collarGeo.rotateX(Math.PI / 2);
  geometries.push(collarGeo);
  const collarMesh = new THREE.Mesh(collarGeo, opticNerveMat);
  collarMesh.position.set(-0.15, -0.025, -0.92);
  collarMesh.lookAt(new THREE.Vector3(-0.32, -0.1, -1.42));
  opticGroup.add(collarMesh);

  if (highDetail) {
    // Central retinal artery/vein hugging optic nerve sheath
    const vesselCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1, 0.1, -0.92),
      new THREE.Vector3(-0.19, 0.08, -1.16),
      new THREE.Vector3(-0.27, 0.03, -1.4),
    ]);
    const vesselGeo = new THREE.TubeGeometry(vesselCurve, 14, 0.018, 8, false);
    geometries.push(vesselGeo);
    opticGroup.add(new THREE.Mesh(vesselGeo, retinalVesselMat));
  }

  registerPart(
    gazeGroup,
    opticGroup,
    'optic-nerve',
    'Optic Nerve (CN II) & Sheath',
    new THREE.Vector3(-0.18, -0.04, -0.62),
  );

  // 7. Subtle Anatomical Blink Eyelid Curtains (hidden when open so 360° eyeball stays unobstructed)
  const blinkRig = new THREE.Group();
  group.add(blinkRig);

  const upperLidGeo = new THREE.SphereGeometry(
    1.08,
    highDetail ? 40 : 16,
    highDetail ? 20 : 8,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.42,
  );
  geometries.push(upperLidGeo);
  const upperLid = new THREE.Mesh(upperLidGeo, eyelidMat);
  upperLid.renderOrder = 5;
  upperLid.visible = false;

  const lowerLidGeo = new THREE.SphereGeometry(
    1.075,
    highDetail ? 40 : 16,
    highDetail ? 20 : 8,
    0,
    Math.PI * 2,
    Math.PI * 0.58,
    Math.PI * 0.42,
  );
  geometries.push(lowerLidGeo);
  const lowerLid = new THREE.Mesh(lowerLidGeo, eyelidMat);
  lowerLid.renderOrder = 5;
  lowerLid.visible = false;

  blinkRig.add(upperLid, lowerLid);

  let smoothGazeX = 0;
  let smoothGazeY = 0;
  let lastElapsed = 0;

  const animate = (elapsed: number, gazeX = 0, gazeY = 0) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    // 1. Lifelike smooth eye-tracking + subtle involuntary microsaccades
    const microX = Math.sin(elapsed * 2.1) * 0.014 + Math.sin(elapsed * 5.7) * 0.005;
    const microY = Math.cos(elapsed * 1.7) * 0.011;
    const targetYaw = THREE.MathUtils.clamp(gazeX, -1, 1) * 0.34 + microX;
    const targetPitch = THREE.MathUtils.clamp(-gazeY, -1, 1) * 0.24 + microY;

    smoothGazeX = THREE.MathUtils.damp(smoothGazeX, targetYaw, 9, dt);
    smoothGazeY = THREE.MathUtils.damp(smoothGazeY, targetPitch, 9, dt);

    gazeGroup.rotation.y = smoothGazeX;
    gazeGroup.rotation.x = smoothGazeY;

    // 2. Subtle natural pupillary light/focus micro-pulsation
    const pupilPulse = 1 + Math.sin(elapsed * 1.4) * 0.055;
    pupilDisc.scale.set(pupilPulse, pupilPulse, 1);

    // 3. Natural blinking cycle every ~4.6 seconds (quick ~0.28s blink)
    if (highDetail) {
      const cycle = elapsed % 4.6;
      const blinkDuration = 0.28;
      if (cycle < blinkDuration) {
        const phase = cycle / blinkDuration; // 0 -> 1
        const closeAmt = Math.sin(phase * Math.PI); // smooth 0 -> 1 -> 0
        upperLid.visible = closeAmt > 0.04;
        lowerLid.visible = closeAmt > 0.04;
        // Sweep upper lid from top back down over anterior +Z equator; lower lid meets it gently
        upperLid.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.32, Math.PI * 0.36, closeAmt);
        lowerLid.rotation.x = THREE.MathUtils.lerp(Math.PI * 0.3, -Math.PI * 0.22, closeAmt);
      } else {
        upperLid.visible = false;
        lowerLid.visible = false;
      }
    }
  };

  return {
    group,
    gazeGroup,
    parts,
    structures: EYE_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
