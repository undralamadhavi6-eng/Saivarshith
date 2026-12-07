import * as THREE from 'three';

export type GallbladderViewMode = 'external' | 'cutaway';

export interface GallbladderStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  location: string;
  functions: string;
  related: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface GallbladderSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DGallbladder {
  group: THREE.Group;
  motionGroup: THREE.Group;
  parts: GallbladderSubPart[];
  structures: GallbladderStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: GallbladderViewMode, internalView?: boolean) => void;
}

export const GALLBLADDER_STRUCTURES: GallbladderStructureInfo[] = [
  {
    id: 'fundus',
    name: 'Fundus',
    latin: 'Fundus vesicae biliaris',
    role: 'Rounded Anterior-Inferior Dome',
    description:
      'Blind, bulbous distal pole of the pear-shaped gallbladder projecting slightly beyond the inferior border of the liver near the right ninth costal cartilage.',
    location: 'Inferior-anterior pole near the right costal margin',
    functions: 'Dependent bile reservoir dome with deep mucosal folds that expand during filling',
    related: 'Gallbladder body & anterior abdominal wall',
    anchorLocal: new THREE.Vector3(-0.62, -0.38, 0.34),
    color: '#84cc16',
  },
  {
    id: 'body',
    name: 'Body',
    latin: 'Corpus vesicae biliaris',
    role: 'Primary Bile Concentration Chamber',
    description:
      'Central muscular reservoir nestled inside the cystic fossa of the liver; its columnar microvilli actively absorb water and electrolytes to concentrate hepatic bile 5-to-10-fold.',
    location: 'Gallbladder fossa on the visceral surface of the liver',
    functions: 'Bile concentration, mucus secretion & CCK-triggered smooth muscle contraction',
    related: 'Fundus, neck & adjacent superior duodenum',
    anchorLocal: new THREE.Vector3(-0.22, 0.04, 0.32),
    color: '#65a30d',
  },
  {
    id: 'neck',
    name: 'Neck',
    latin: 'Collum vesicae biliaris',
    role: 'Infundibular S-Shaped Outflow Funnel',
    description:
      'Tapering superior-medial segment curving in a gentle S-bend (with Hartmann’s pouch along its inferior bulge) where bile funnels smoothly toward the cystic duct.',
    location: 'Medial apex adjacent to the porta hepatis',
    functions: 'Funneling stored bile into the cystic duct while preventing stone passage',
    related: 'Body, cystic duct & cystic artery',
    anchorLocal: new THREE.Vector3(0.16, 0.34, 0.18),
    color: '#a3e635',
  },
  {
    id: 'cystic-duct',
    name: 'Cystic duct',
    latin: 'Ductus cysticus',
    role: 'Spiral-Valved Bidirectional Conduit',
    description:
      'Tortuous duct containing concentric crescentic mucosal folds (spiral valves of Heister) that keep the lumen patent and regulate bidirectional bile entry and ejection.',
    location: 'Connecting the gallbladder neck to the common hepatic duct',
    functions: 'Bidirectional bile flow control & prevention of lumen collapse',
    related: 'Gallbladder neck, common hepatic duct & common bile duct',
    anchorLocal: new THREE.Vector3(0.47, 0.09, 0.16),
    color: '#bef264',
  },
  {
    id: 'common-hepatic-duct',
    name: 'Common hepatic duct',
    latin: 'Ductus hepaticus communis',
    role: 'Extrahepatic Hepatic Bile Collector',
    description:
      'Formed at the liver hilum by the convergence of the right and left hepatic ducts, transporting newly synthesized bile downward from all liver segments.',
    location: 'Porta hepatis descending along the hepatoduodenal ligament',
    functions: 'Continuous transport of freshly secreted hepatic bile toward the biliary confluence',
    related: 'Right & left hepatic ducts, cystic duct & common bile duct',
    anchorLocal: new THREE.Vector3(0.60, 0.34, 0.14),
    color: '#eab308',
  },
  {
    id: 'common-bile-duct',
    name: 'Common bile duct',
    latin: 'Ductus choledochus',
    role: 'Final Duodenal Bile Conduit',
    description:
      'Formed by the union of the common hepatic and cystic ducts, descending posterior to the duodenum and pancreatic head to deliver bile via the sphincter of Oddi.',
    location: 'Free margin of the hepatoduodenal ligament into the descending duodenum',
    functions: 'Delivering concentrated bile into the duodenum for dietary fat emulsification',
    related: 'Cystic duct, common hepatic duct, pancreas & duodenum',
    anchorLocal: new THREE.Vector3(0.54, -0.58, 0.12),
    color: '#facc15',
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

function createGallbladderTextures(highDetail: boolean, maxAnisotropy: number) {
  const size = highDetail ? 512 : 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const mucosaCanvas = document.createElement('canvas');
  mucosaCanvas.width = size;
  mucosaCanvas.height = size;
  const mCtx = mucosaCanvas.getContext('2d');

  if (cCtx && bCtx && rCtx && mCtx) {
    // Rich olive-bile serosal gradient matching wet biological gallbladder tissue
    const grad = cCtx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0.0, '#4f6221');
    grad.addColorStop(0.38, '#5f7328');
    grad.addColorStop(0.72, '#495a1d');
    grad.addColorStop(1.0, '#68792c');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = '#484848';
    rCtx.fillRect(0, 0, size, size);

    mCtx.fillStyle = '#566821';
    mCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(8421);

    // Subtle internal bile-amber & dark olive subserosal mottling
    const patchCount = highDetail ? 140 : 60;
    for (let i = 0; i < patchCount; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = (0.04 + rand() * 0.11) * size;
      const g = cCtx.createRadialGradient(x, y, 0, x, y, rad);
      const tone = rand();
      if (tone < 0.36) {
        g.addColorStop(0, 'rgba(138, 128, 42, 0.34)');
        g.addColorStop(1, 'rgba(138, 128, 42, 0)');
      } else if (tone < 0.72) {
        g.addColorStop(0, 'rgba(42, 56, 15, 0.36)');
        g.addColorStop(1, 'rgba(42, 56, 15, 0)');
      } else {
        g.addColorStop(0, 'rgba(116, 134, 52, 0.30)');
        g.addColorStop(1, 'rgba(116, 134, 52, 0)');
      }
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(x, y, rad, 0, Math.PI * 2);
      cCtx.fill();

      // Matching organic dimple undulations in bump & wetness variation in roughness
      const bg = bCtx.createRadialGradient(x, y, 0, x, y, rad * 0.75);
      const bVal = rand() > 0.5 ? 'rgba(205,205,205,0.22)' : 'rgba(55,55,55,0.24)';
      bg.addColorStop(0, bVal);
      bg.addColorStop(1, 'rgba(128,128,128,0)');
      bCtx.fillStyle = bg;
      bCtx.beginPath();
      bCtx.arc(x, y, rad * 0.75, 0, Math.PI * 2);
      bCtx.fill();

      const rg = rCtx.createRadialGradient(x, y, 0, x, y, rad * 0.65);
      rg.addColorStop(0, rand() > 0.5 ? 'rgba(38,38,38,0.28)' : 'rgba(92,92,92,0.22)');
      rg.addColorStop(1, 'rgba(72,72,72,0)');
      rCtx.fillStyle = rg;
      rCtx.beginPath();
      rCtx.arc(x, y, rad * 0.65, 0, Math.PI * 2);
      rCtx.fill();
    }

    // Fine pebbled subserosal muscularis weave & collagen highlights
    const fiberCount = highDetail ? 280 : 100;
    for (let i = 0; i < fiberCount; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const ang = rand() * Math.PI * 2;
      const len = (0.03 + rand() * 0.05) * size;
      cCtx.strokeStyle = rand() > 0.5 ? 'rgba(182, 174, 96, 0.14)' : 'rgba(34, 46, 12, 0.18)';
      cCtx.lineWidth = 1.1 + rand() * 1.4;
      cCtx.beginPath();
      cCtx.moveTo(x - Math.cos(ang) * len, y - Math.sin(ang) * len);
      cCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      cCtx.stroke();

      bCtx.strokeStyle = rand() > 0.5 ? 'rgba(175,175,175,0.18)' : 'rgba(80,80,80,0.18)';
      bCtx.lineWidth = 1.6;
      bCtx.beginPath();
      bCtx.moveTo(x - Math.cos(ang) * len, y - Math.sin(ang) * len);
      bCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      bCtx.stroke();
    }

    // Delicate subserosal capillary & venule arborizations
    const vesselCount = highDetail ? 36 : 14;
    for (let v = 0; v < vesselCount; v++) {
      let vx = rand() * size;
      let vy = rand() * size;
      let ang = rand() * Math.PI * 2;
      cCtx.strokeStyle = v % 3 === 0 ? 'rgba(54, 114, 148, 0.34)' : 'rgba(148, 36, 34, 0.42)';
      cCtx.lineWidth = 0.8 + rand() * 0.9;
      cCtx.beginPath();
      cCtx.moveTo(vx, vy);
      for (let s = 0; s < 6; s++) {
        ang += (rand() - 0.5) * 0.78;
        vx += Math.cos(ang) * (size * 0.032);
        vy += Math.sin(ang) * (size * 0.032);
        cCtx.lineTo(vx, vy);
      }
      cCtx.stroke();
    }

    // Honeycomb reticular mucosal texture for internal cutaway lining
    const cols = highDetail ? 16 : 10;
    const cellW = size / cols;
    mCtx.strokeStyle = 'rgba(196, 178, 78, 0.55)';
    mCtx.lineWidth = highDetail ? 2.4 : 1.8;
    for (let gy = -1; gy <= cols + 1; gy++) {
      for (let gx = -1; gx <= cols + 1; gx++) {
        const cx = (gx + (gy % 2 === 0 ? 0 : 0.5)) * cellW + (rand() - 0.5) * cellW * 0.16;
        const cy = gy * cellW * 0.86 + (rand() - 0.5) * cellW * 0.16;
        const r = cellW * 0.52;
        mCtx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (k === 0) mCtx.moveTo(px, py);
          else mCtx.lineTo(px, py);
        }
        mCtx.closePath();
        mCtx.fillStyle = rand() > 0.5 ? 'rgba(66, 82, 22, 0.48)' : 'rgba(98, 108, 32, 0.42)';
        mCtx.fill();
        mCtx.stroke();
      }
    }
  }

  const setupTex = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  return {
    colorTex: setupTex(colorCanvas, true),
    bumpTex: setupTex(bumpCanvas, false),
    roughTex: setupTex(roughCanvas, false),
    mucosaTex: setupTex(mucosaCanvas, true),
  };
}

interface ParallelFrame {
  point: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3; // points mostly upward/right
  binormal: THREE.Vector3; // points anteriorly (+Z) when aligned
}

function buildParallelTransportFrames(
  curve: THREE.Curve<THREE.Vector3>,
  segments: number,
): ParallelFrame[] {
  const frames: ParallelFrame[] = [];
  const t0 = curve.getTangentAt(0).normalize();
  const upRef = new THREE.Vector3(0, 0, 1);
  let b0 = new THREE.Vector3().crossVectors(t0, new THREE.Vector3(0, 1, 0));
  if (b0.lengthSq() < 1e-4) {
    b0 = new THREE.Vector3().crossVectors(t0, upRef);
  }
  b0.normalize();
  // Ensure binormal at u=0 faces generally +Z (anterior viewer side)
  if (b0.z < 0) b0.negate();
  let n0 = new THREE.Vector3().crossVectors(b0, t0).normalize();

  frames.push({
    point: curve.getPointAt(0),
    tangent: t0,
    normal: n0,
    binormal: b0,
  });

  const q = new THREE.Quaternion();
  for (let i = 1; i <= segments; i++) {
    const u = i / segments;
    const prev = frames[i - 1];
    const ti = curve.getTangentAt(u).normalize();
    q.setFromUnitVectors(prev.tangent, ti);
    const ni = prev.normal.clone().applyQuaternion(q).normalize();
    const bi = new THREE.Vector3().crossVectors(ti, ni).normalize();
    frames.push({
      point: curve.getPointAt(u),
      tangent: ti,
      normal: ni,
      binormal: bi,
    });
  }
  return frames;
}

/**
 * Generates seamless unified vertex grid & smooth normals across the entire pear-shaped
 * gallbladder (fundus -> body -> neck), then slices cleanly into anterior/posterior meshes
 * per anatomical region so there are ZERO lighting seams when assembled while still
 * allowing individual hover, click inspection, hide, cutaway, and explode-layers separation.
 */
function createGallbladderRegionGeometries(
  curve: THREE.CatmullRomCurve3,
  highDetail: boolean,
  radiusOffset = 0,
  amplitudeScale = 1,
) {
  const nu = highDetail ? 72 : 36;
  const nvHalf = highDetail ? 24 : 12; // per anterior/posterior half -> total ring = 2 * nvHalf
  const nv = nvHalf * 2;
  const frames = buildParallelTransportFrames(curve, nu);

  const positions: THREE.Vector3[][] = [];
  const uvs: THREE.Vector2[][] = [];

  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const frame = frames[i];
    const rowPos: THREE.Vector3[] = [];
    const rowUv: THREE.Vector2[] = [];

    // Pear profile along u in [0, 1]
    let rLong = 0;
    if (u < 0.0001) {
      rLong = 0.002;
    } else if (u < 0.28) {
      const s = u / 0.28;
      rLong = Math.pow(Math.sin(s * Math.PI * 0.5), 0.72) * 0.365;
    } else if (u < 0.72) {
      const s = (u - 0.28) / 0.44;
      rLong = 0.365 * (1 - s * 0.33); // 0.365 -> 0.244
    } else {
      const s = (u - 0.72) / 0.28;
      const smoothS = s * s * (3 - 2 * s);
      rLong = 0.244 * (1 - smoothS) + 0.082 * smoothS;
    }

    // Subtle Hartmann's pouch asymmetric fullness around infundibulum (u ~ 0.73)
    const pouchFactor = Math.exp(-Math.pow((u - 0.73) / 0.11, 2));

    for (let j = 0; j <= nv; j++) {
      // theta = -PI/2 -> +PI/2 (anterior +Z face), +PI/2 -> 3PI/2 (posterior -Z face)
      const theta = -Math.PI * 0.5 + (j / nv) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Asymmetric organic pear fullness + subtle liver-fossa flattening posteriorly + micro-lobulation
      const pouchBulge = pouchFactor * Math.max(0, -sinT * 0.7 + 0.45) * 0.048;
      const hepaticFlatten = cosT < 0 ? 1 + cosT * 0.08 : 1.0;
      const organicRipple =
        1 +
        amplitudeScale *
          (0.025 * Math.sin(u * 24 + theta * 3) +
            0.014 * Math.cos(u * 38 - theta * 5) +
            0.01 * Math.sin(u * 14 - theta * 2));

      const radius = Math.max(
        0.002,
        (rLong * hepaticFlatten + pouchBulge * (u > 0.05 ? 1 : 0)) * organicRipple + radiusOffset,
      );

      // Slight axial dome rounding at apex u = 0 so tip looks smoothly bulbous
      const p = frame.point
        .clone()
        .addScaledVector(frame.binormal, cosT * radius)
        .addScaledVector(frame.normal, sinT * radius * 0.94);

      rowPos.push(p);
      rowUv.push(new THREE.Vector2(j / nv, u));
    }
    positions.push(rowPos);
    uvs.push(rowUv);
  }

  // Compute unified smooth normals across the entire surface BEFORE slicing regions
  const normals: THREE.Vector3[][] = Array.from({ length: nu + 1 }, () =>
    Array.from({ length: nv + 1 }, () => new THREE.Vector3()),
  );

  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const fn = new THREE.Vector3();

  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const p00 = positions[i][j];
      const p10 = positions[i + 1][j];
      const p11 = positions[i + 1][j + 1];
      const p01 = positions[i][j + 1];

      // Tri 1: p00 -> p01 -> p11
      e1.subVectors(p01, p00);
      e2.subVectors(p11, p00);
      fn.crossVectors(e1, e2);
      normals[i][j].add(fn);
      normals[i][j + 1].add(fn);
      normals[i + 1][j + 1].add(fn);

      // Tri 2: p00 -> p11 -> p10
      e1.subVectors(p11, p00);
      e2.subVectors(p10, p00);
      fn.crossVectors(e1, e2);
      normals[i][j].add(fn);
      normals[i + 1][j + 1].add(fn);
      normals[i + 1][j].add(fn);
    }
  }

  // Stitch seam normals at j = 0 and j = nv so full circumference wraps seamlessly
  for (let i = 0; i <= nu; i++) {
    const seamN = normals[i][0].clone().add(normals[i][nv]).normalize();
    normals[i][0].copy(seamN);
    normals[i][nv].copy(seamN);
    for (let j = 1; j < nv; j++) {
      normals[i][j].normalize();
    }
  }
  // Smooth apex pole normal at i = 0
  const apexNormal = curve.getTangentAt(0).negate().normalize();
  for (let j = 0; j <= nv; j++) {
    normals[0][j].copy(apexNormal);
  }

  const buildSlice = (uStartIdx: number, uEndIdx: number, jStartIdx: number, jEndIdx: number) => {
    const rows = uEndIdx - uStartIdx + 1;
    const cols = jEndIdx - jStartIdx + 1;
    const posArr = new Float32Array(rows * cols * 3);
    const normArr = new Float32Array(rows * cols * 3);
    const uvArr = new Float32Array(rows * cols * 2);
    const indices: number[] = [];

    let ptr3 = 0;
    let ptr2 = 0;
    for (let r = 0; r < rows; r++) {
      const ui = uStartIdx + r;
      for (let c = 0; c < cols; c++) {
        const vj = jStartIdx + c;
        const p = positions[ui][vj];
        const n = normals[ui][vj];
        const uv = uvs[ui][vj];
        posArr[ptr3] = p.x;
        posArr[ptr3 + 1] = p.y;
        posArr[ptr3 + 2] = p.z;
        normArr[ptr3] = n.x;
        normArr[ptr3 + 1] = n.y;
        normArr[ptr3 + 2] = n.z;
        uvArr[ptr2] = uv.x;
        uvArr[ptr2 + 1] = uv.y;
        ptr3 += 3;
        ptr2 += 2;
      }
    }

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = r * cols + c;
        const b = r * cols + c + 1;
        const d = (r + 1) * cols + c;
        const e = (r + 1) * cols + c + 1;
        indices.push(a, b, e, a, e, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    geo.setIndex(indices);
    return geo;
  };

  const uSplit1 = Math.round(nu * 0.3);
  const uSplit2 = Math.round(nu * 0.72);

  return {
    fundusAnt: buildSlice(0, uSplit1, 0, nvHalf),
    fundusPost: buildSlice(0, uSplit1, nvHalf, nv),
    bodyAnt: buildSlice(uSplit1, uSplit2, 0, nvHalf),
    bodyPost: buildSlice(uSplit1, uSplit2, nvHalf, nv),
    neckAnt: buildSlice(uSplit2, nu, 0, nvHalf),
    neckPost: buildSlice(uSplit2, nu, nvHalf, nv),
    fullPostInner: buildSlice(1, nu - 1, nvHalf, nv),
    frames,
  };
}

/**
 * Generates an organic lofted biliary duct (with optional spiral valve constrictions for the cystic duct),
 * split cleanly into anterior window (translucent in cutaway) and posterior solid wall.
 */
function createBiliaryDuctGeometries(
  curve: THREE.CatmullRomCurve3,
  radiusStart: number,
  radiusEnd: number,
  nu: number,
  nvHalf: number,
  spiralValvesCount = 0,
) {
  const nv = nvHalf * 2;
  const frames = buildParallelTransportFrames(curve, nu);
  const positions: THREE.Vector3[][] = [];
  const uvs: THREE.Vector2[][] = [];

  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const frame = frames[i];
    const rowPos: THREE.Vector3[] = [];
    const rowUv: THREE.Vector2[] = [];

    const baseR = THREE.MathUtils.lerp(radiusStart, radiusEnd, u);
    const spiralEnvelope = Math.sin(u * Math.PI); // fade spiral ridges smoothly at ends

    for (let j = 0; j <= nv; j++) {
      const theta = -Math.PI * 0.5 + (j / nv) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      let r = baseR;
      if (spiralValvesCount > 0) {
        const wave = Math.sin(u * Math.PI * 2 * spiralValvesCount + theta * 0.85);
        r *= 1 + spiralEnvelope * (0.24 * wave + 0.06 * Math.cos(u * 26));
      } else {
        // Subtle longitudinal physiological ductal waviness
        r *= 1 + 0.045 * Math.sin(u * 18 + theta * 2);
      }

      const p = frame.point
        .clone()
        .addScaledVector(frame.binormal, cosT * r)
        .addScaledVector(frame.normal, sinT * r);
      rowPos.push(p);
      rowUv.push(new THREE.Vector2(j / nv, u));
    }
    positions.push(rowPos);
    uvs.push(rowUv);
  }

  const normals: THREE.Vector3[][] = Array.from({ length: nu + 1 }, () =>
    Array.from({ length: nv + 1 }, () => new THREE.Vector3()),
  );
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const fn = new THREE.Vector3();

  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const p00 = positions[i][j];
      const p10 = positions[i + 1][j];
      const p11 = positions[i + 1][j + 1];
      const p01 = positions[i][j + 1];

      e1.subVectors(p01, p00);
      e2.subVectors(p11, p00);
      fn.crossVectors(e1, e2);
      normals[i][j].add(fn);
      normals[i][j + 1].add(fn);
      normals[i + 1][j + 1].add(fn);

      e1.subVectors(p11, p00);
      e2.subVectors(p10, p00);
      fn.crossVectors(e1, e2);
      normals[i][j].add(fn);
      normals[i + 1][j + 1].add(fn);
      normals[i + 1][j].add(fn);
    }
  }

  for (let i = 0; i <= nu; i++) {
    const seamN = normals[i][0].clone().add(normals[i][nv]).normalize();
    normals[i][0].copy(seamN);
    normals[i][nv].copy(seamN);
    for (let j = 1; j < nv; j++) {
      normals[i][j].normalize();
    }
  }

  const buildHalf = (jStartIdx: number, jEndIdx: number) => {
    const rows = nu + 1;
    const cols = jEndIdx - jStartIdx + 1;
    const posArr = new Float32Array(rows * cols * 3);
    const normArr = new Float32Array(rows * cols * 3);
    const uvArr = new Float32Array(rows * cols * 2);
    const indices: number[] = [];

    let ptr3 = 0;
    let ptr2 = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const vj = jStartIdx + c;
        const p = positions[r][vj];
        const n = normals[r][vj];
        const uv = uvs[r][vj];
        posArr[ptr3] = p.x;
        posArr[ptr3 + 1] = p.y;
        posArr[ptr3 + 2] = p.z;
        normArr[ptr3] = n.x;
        normArr[ptr3 + 1] = n.y;
        normArr[ptr3 + 2] = n.z;
        uvArr[ptr2] = uv.x;
        uvArr[ptr2 + 1] = uv.y;
        ptr3 += 3;
        ptr2 += 2;
      }
    }

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = r * cols + c;
        const b = r * cols + c + 1;
        const d = (r + 1) * cols + c;
        const e = (r + 1) * cols + c + 1;
        indices.push(a, b, e, a, e, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    geo.setIndex(indices);
    return geo;
  };

  return {
    antGeo: buildHalf(0, nvHalf),
    postGeo: buildHalf(nvHalf, nv),
    frames,
  };
}

export function buildSculptedGallbladder(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DGallbladder {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  group.add(motionGroup);

  const parts: GallbladderSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex, roughTex, mucosaTex } = createGallbladderTextures(
    highDetail,
    maxAnisotropy,
  );
  textures.push(colorTex, bumpTex, roughTex, mucosaTex);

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

  // Materials — realistic moist bile-olive serosa & biliary ducts
  const serosaPostMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.024,
      roughnessMap: roughTex,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.14,
      sheen: 0.25,
      sheenColor: new THREE.Color(0x9ab046),
      side: THREE.DoubleSide,
    }),
  );

  const serosaAntMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.024,
      roughnessMap: roughTex,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.14,
      sheen: 0.25,
      sheenColor: new THREE.Color(0x9ab046),
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const ductPostMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9e89e,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.018,
      roughnessMap: roughTex,
      roughness: 0.32,
      clearcoat: 0.88,
      clearcoatRoughness: 0.16,
      side: THREE.DoubleSide,
    }),
  );

  const ductAntMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9e89e,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.018,
      roughnessMap: roughTex,
      roughness: 0.32,
      clearcoat: 0.88,
      clearcoatRoughness: 0.16,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const mucosaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc2cf65,
      map: mucosaTex,
      bumpMap: mucosaTex,
      bumpScale: 0.032,
      roughness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
      side: THREE.DoubleSide,
    }),
  );

  const valveRidgeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb7c258,
      bumpMap: bumpTex,
      bumpScale: 0.014,
      roughness: 0.3,
      clearcoat: 0.82,
      side: THREE.DoubleSide,
    }),
  );

  const bileFluidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x6f8414,
      emissive: 0x263204,
      emissiveIntensity: 0.32,
      roughness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const arteryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c,
      roughness: 0.28,
      clearcoat: 0.82,
      clearcoatRoughness: 0.18,
    }),
  );

  const veinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b6e9c,
      roughness: 0.32,
      clearcoat: 0.72,
    }),
  );

  const fasciaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8c174,
      roughness: 0.44,
      clearcoat: 0.52,
      transparent: true,
      opacity: 0.88,
    }),
  );

  const hepaticContextMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8f3f36,
      roughness: 0.46,
      clearcoat: 0.45,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: THREE.FrontSide,
    }),
  );

  // 1. Sculpted Gallbladder Centerline Curve (Fundus -> Body -> Hartmann's Pouch -> Neck)
  const sacCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, -0.52, 0.24),
    new THREE.Vector3(-0.56, -0.34, 0.16),
    new THREE.Vector3(-0.24, -0.02, 0.06),
    new THREE.Vector3(0.03, 0.23, -0.01),
    new THREE.Vector3(0.18, 0.30, -0.03),
    new THREE.Vector3(0.30, 0.24, -0.01),
  ]);

  const outerGeos = createGallbladderRegionGeometries(sacCurve, highDetail, 0, 1);
  const innerGeos = createGallbladderRegionGeometries(sacCurve, highDetail, -0.032, 0.7);
  [
    outerGeos.fundusAnt,
    outerGeos.fundusPost,
    outerGeos.bodyAnt,
    outerGeos.bodyPost,
    outerGeos.neckAnt,
    outerGeos.neckPost,
    outerGeos.fullPostInner,
    innerGeos.fundusAnt,
    innerGeos.fundusPost,
    innerGeos.bodyAnt,
    innerGeos.bodyPost,
    innerGeos.neckAnt,
    innerGeos.neckPost,
    innerGeos.fullPostInner,
  ].forEach(trackGeo);

  // Fundus Group
  const fundusGroup = new THREE.Group();
  fundusGroup.add(
    new THREE.Mesh(outerGeos.fundusPost, serosaPostMat),
    new THREE.Mesh(outerGeos.fundusAnt, serosaAntMat),
    new THREE.Mesh(innerGeos.fundusPost, mucosaMat),
  );
  registerPart(fundusGroup, 'fundus', 'Fundus', new THREE.Vector3(-0.34, -0.24, 0.12));

  // Body Group (includes inner honeycomb mucosal layer + cystic artery superficial branches)
  const bodyGroup = new THREE.Group();
  bodyGroup.add(
    new THREE.Mesh(outerGeos.bodyPost, serosaPostMat),
    new THREE.Mesh(outerGeos.bodyAnt, serosaAntMat),
    new THREE.Mesh(innerGeos.bodyPost, mucosaMat),
  );

  // Delicate cystic artery & venule branches coursing cleanly across the gallbladder wall
  const artBranch1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 0.30, 0.06),
    new THREE.Vector3(-0.02, 0.22, 0.17),
    new THREE.Vector3(-0.24, 0.08, 0.26),
    new THREE.Vector3(-0.46, -0.14, 0.28),
  ]);
  const artBranch2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0.18, 0.17),
    new THREE.Vector3(-0.18, -0.12, 0.26),
    new THREE.Vector3(-0.40, -0.34, 0.30),
  ]);
  const artBranch3 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, 0.28, -0.09),
    new THREE.Vector3(-0.08, 0.12, -0.16),
    new THREE.Vector3(-0.32, -0.12, -0.14),
  ]);
  bodyGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(artBranch1, 24, 0.011, 7, false)), arteryMat),
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(artBranch2, 20, 0.0085, 7, false)), arteryMat),
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(artBranch3, 20, 0.009, 7, false)), arteryMat),
  );

  // Concentrated bile pool tucked inside lower lumen (visible when anterior cutaway opens)
  const bilePool = new THREE.Mesh(innerGeos.fundusPost, bileFluidMat);
  bilePool.scale.set(0.95, 0.95, 0.95);
  bilePool.visible = false;
  bodyGroup.add(bilePool);

  registerPart(bodyGroup, 'body', 'Body', new THREE.Vector3(-0.08, 0.05, -0.1));

  // Neck Group (Infundibulum + Hartmann's pouch + S-bend outflow)
  const neckGroup = new THREE.Group();
  neckGroup.add(
    new THREE.Mesh(outerGeos.neckPost, serosaPostMat),
    new THREE.Mesh(outerGeos.neckAnt, serosaAntMat),
    new THREE.Mesh(innerGeos.neckPost, mucosaMat),
  );

  // Main Cystic Artery trunk feeding neck from Calot's triangle
  const cysticArteryTrunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.62, 0.32, -0.05),
    new THREE.Vector3(0.46, 0.26, -0.02),
    new THREE.Vector3(0.31, 0.28, 0.04),
    new THREE.Vector3(0.18, 0.30, 0.06),
  ]);
  neckGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cysticArteryTrunk, 20, 0.014, 8, false)), arteryMat),
  );

  // Fine cystic venule running beside neck
  const cysticVeinCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.55, 0.16, -0.06),
    new THREE.Vector3(0.42, 0.20, -0.05),
    new THREE.Vector3(0.28, 0.25, -0.06),
  ]);
  neckGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cysticVeinCurve, 16, 0.009, 6, false)), veinMat),
  );

  registerPart(neckGroup, 'neck', 'Neck', new THREE.Vector3(0.12, 0.24, 0.12));

  // 2. Cystic Duct with Sculpted Spiral Valves of Heister
  const cysticDuctGroup = new THREE.Group();
  const cysticCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.29, 0.24, -0.01),
    new THREE.Vector3(0.38, 0.17, 0.015),
    new THREE.Vector3(0.46, 0.07, 0.025),
    new THREE.Vector3(0.53, -0.04, 0.005),
    new THREE.Vector3(0.60, -0.14, -0.02),
  ]);
  const cysticLoft = createBiliaryDuctGeometries(
    cysticCurve,
    0.078,
    0.064,
    highDetail ? 44 : 24,
    highDetail ? 14 : 8,
    8,
  );
  trackGeo(cysticLoft.antGeo);
  trackGeo(cysticLoft.postGeo);

  cysticDuctGroup.add(
    new THREE.Mesh(cysticLoft.postGeo, ductPostMat),
    new THREE.Mesh(cysticLoft.antGeo, ductAntMat),
  );

  // Internal crescent mucosal spiral valves of Heister (revealed in cutaway)
  const valveCount = highDetail ? 7 : 5;
  for (let v = 1; v <= valveCount; v++) {
    const u = v / (valveCount + 1);
    const pt = cysticCurve.getPointAt(u);
    const tan = cysticCurve.getTangentAt(u).normalize();
    const valveMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.044, 0.014, 7, 14, Math.PI * 1.15)),
      valveRidgeMat,
    );
    valveMesh.position.copy(pt);
    valveMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    valveMesh.rotateZ(v * 1.1);
    cysticDuctGroup.add(valveMesh);
  }

  // Delicate subserosal yellow-cream connective tissue strand along cystic duct
  const cysticFasciaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, 0.20, 0.04),
    new THREE.Vector3(0.41, 0.11, 0.05),
    new THREE.Vector3(0.50, 0.01, 0.04),
    new THREE.Vector3(0.57, -0.11, 0.02),
  ]);
  cysticDuctGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cysticFasciaCurve, 18, 0.012, 6, false)), fasciaMat),
  );

  registerPart(
    cysticDuctGroup,
    'cystic-duct',
    'Cystic duct',
    new THREE.Vector3(0.24, 0.08, 0.14),
  );

  // 3. Common Hepatic Duct + Right & Left Hepatic Duct Bifurcation
  const commonHepaticGroup = new THREE.Group();
  const rightHepaticCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.36, 0.94, -0.09),
    new THREE.Vector3(0.47, 0.74, -0.07),
    new THREE.Vector3(0.57, 0.56, -0.05),
  ]);
  const leftHepaticCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.82, 0.90, -0.07),
    new THREE.Vector3(0.69, 0.72, -0.06),
    new THREE.Vector3(0.57, 0.56, -0.05),
  ]);
  const chdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.57, 0.56, -0.05),
    new THREE.Vector3(0.59, 0.22, -0.035),
    new THREE.Vector3(0.60, -0.14, -0.02),
  ]);

  const rhdLoft = createBiliaryDuctGeometries(rightHepaticCurve, 0.044, 0.056, 20, 10, 0);
  const lhdLoft = createBiliaryDuctGeometries(leftHepaticCurve, 0.042, 0.056, 20, 10, 0);
  const chdLoft = createBiliaryDuctGeometries(
    chdCurve,
    0.066,
    0.068,
    highDetail ? 32 : 18,
    highDetail ? 12 : 8,
    0,
  );
  [
    rhdLoft.antGeo,
    rhdLoft.postGeo,
    lhdLoft.antGeo,
    lhdLoft.postGeo,
    chdLoft.antGeo,
    chdLoft.postGeo,
  ].forEach(trackGeo);

  commonHepaticGroup.add(
    new THREE.Mesh(rhdLoft.postGeo, ductPostMat),
    new THREE.Mesh(rhdLoft.antGeo, ductAntMat),
    new THREE.Mesh(lhdLoft.postGeo, ductPostMat),
    new THREE.Mesh(lhdLoft.antGeo, ductAntMat),
    new THREE.Mesh(chdLoft.postGeo, ductPostMat),
    new THREE.Mesh(chdLoft.antGeo, ductAntMat),
  );

  // Subtle vascular & adipose connective strands flanking common hepatic duct
  const chdFasciaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.74, 0.78, -0.03),
    new THREE.Vector3(0.64, 0.45, -0.01),
    new THREE.Vector3(0.66, 0.12, 0.0),
    new THREE.Vector3(0.66, -0.12, 0.01),
  ]);
  const chdArteryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.67, 0.62, -0.03),
    new THREE.Vector3(0.66, 0.34, -0.02),
    new THREE.Vector3(0.66, -0.06, -0.01),
  ]);
  commonHepaticGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(chdFasciaCurve, 20, 0.014, 6, false)), fasciaMat),
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(chdArteryCurve, 18, 0.011, 6, false)), arteryMat),
  );

  // Subtle ghostly liver hilum context crescent framing the hepatic duct emergence without blocking 360° view
  const liverCue = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.95, highDetail ? 26 : 16, 18)),
    hepaticContextMat,
  );
  liverCue.scale.set(1.38, 0.52, 0.55);
  liverCue.position.set(0.02, 0.78, -0.34);
  liverCue.rotation.z = -0.18;
  commonHepaticGroup.add(liverCue);

  registerPart(
    commonHepaticGroup,
    'common-hepatic-duct',
    'Common hepatic duct',
    new THREE.Vector3(0.26, 0.32, -0.06),
  );

  // 4. Common Bile Duct descending from Y-confluence toward duodenum
  const commonBileGroup = new THREE.Group();
  const cbdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.60, -0.14, -0.02),
    new THREE.Vector3(0.58, -0.46, -0.035),
    new THREE.Vector3(0.53, -0.80, -0.06),
    new THREE.Vector3(0.47, -1.12, -0.085),
  ]);
  const cbdLoft = createBiliaryDuctGeometries(
    cbdCurve,
    0.072,
    0.052,
    highDetail ? 34 : 18,
    highDetail ? 12 : 8,
    0,
  );
  trackGeo(cbdLoft.antGeo);
  trackGeo(cbdLoft.postGeo);

  commonBileGroup.add(
    new THREE.Mesh(cbdLoft.postGeo, ductPostMat),
    new THREE.Mesh(cbdLoft.antGeo, ductAntMat),
  );

  // Pericholedochal fibrous/adipose tissue & fine arterial twig flanking Common Bile Duct
  const cbdFasciaL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.53, -0.18, 0.01),
    new THREE.Vector3(0.50, -0.52, -0.01),
    new THREE.Vector3(0.44, -0.94, -0.04),
  ]);
  const cbdFasciaR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.66, -0.16, 0.0),
    new THREE.Vector3(0.64, -0.54, -0.02),
    new THREE.Vector3(0.55, -0.98, -0.05),
  ]);
  const cbdArtery = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.65, -0.22, -0.01),
    new THREE.Vector3(0.62, -0.56, -0.02),
    new THREE.Vector3(0.56, -0.94, -0.05),
  ]);
  commonBileGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cbdFasciaL, 18, 0.013, 6, false)), fasciaMat),
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cbdFasciaR, 18, 0.012, 6, false)), fasciaMat),
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cbdArtery, 16, 0.009, 6, false)), arteryMat),
  );

  // Animated golden-olive bile droplets moving along biliary lumen (prominent in cutaway)
  const bileParticleGeo = trackGeo(new THREE.SphereGeometry(0.022, 8, 8));
  const bileParticleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbef264,
      emissive: 0x84cc16,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.0,
    }),
  );
  const fullBilePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, 0.27, -0.02),
    new THREE.Vector3(0.32, 0.22, 0.0),
    new THREE.Vector3(0.47, 0.06, 0.02),
    new THREE.Vector3(0.60, -0.14, -0.02),
    new THREE.Vector3(0.57, -0.52, -0.04),
    new THREE.Vector3(0.47, -1.08, -0.08),
  ]);
  const bileDroplets: { mesh: THREE.Mesh; offset: number }[] = [];
  for (let i = 0; i < 9; i++) {
    const dm = new THREE.Mesh(bileParticleGeo, bileParticleMat);
    commonBileGroup.add(dm);
    bileDroplets.push({ mesh: dm, offset: i / 9 });
  }

  registerPart(
    commonBileGroup,
    'common-bile-duct',
    'Common bile duct',
    new THREE.Vector3(0.24, -0.32, 0.06),
  );

  const animate = (
    elapsed: number,
    viewMode: GallbladderViewMode = 'external',
    internalView = false,
  ) => {
    const isCutaway = viewMode === 'cutaway' || internalView;

    // Smoothly dissolve anterior serosal & ductal wall in cutaway to expose honeycomb rugae,
    // spiral valves of Heister, and bile outflow
    const targetAntOpacity = isCutaway ? 0.09 : 1.0;
    serosaAntMat.opacity += (targetAntOpacity - serosaAntMat.opacity) * 0.14;
    ductAntMat.opacity += (targetAntOpacity - ductAntMat.opacity) * 0.14;
    serosaAntMat.depthWrite = serosaAntMat.opacity > 0.65;
    ductAntMat.depthWrite = ductAntMat.opacity > 0.65;

    const targetBileOpacity = isCutaway ? 0.48 : 0.0;
    bileFluidMat.opacity += (targetBileOpacity - bileFluidMat.opacity) * 0.14;
    bilePool.visible = bileFluidMat.opacity > 0.03;

    const targetParticleOpacity = isCutaway ? 0.88 : 0.0;
    bileParticleMat.opacity += (targetParticleOpacity - bileParticleMat.opacity) * 0.14;

    const targetLiverCue = isCutaway ? 0.04 : 0.12;
    hepaticContextMat.opacity += (targetLiverCue - hepaticContextMat.opacity) * 0.1;

    // Animate bile droplets when in cutaway
    for (let i = 0; i < bileDroplets.length; i++) {
      const bd = bileDroplets[i];
      const u = (bd.offset + elapsed * 0.16) % 1;
      fullBilePath.getPointAt(u, bd.mesh.position);
      bd.mesh.visible = bileParticleMat.opacity > 0.03;
    }

    // Subtle living CCK-like contractile/respiratory micro-motion (~1.3% so labels stay locked)
    const pulse = Math.sin(elapsed * 1.15);
    motionGroup.scale.set(1 + pulse * 0.013, 1 + pulse * 0.011, 1 + pulse * 0.013);
  };

  return {
    group,
    motionGroup,
    parts,
    structures: GALLBLADDER_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
