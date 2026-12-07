import * as THREE from 'three';

export interface StomachStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface StomachSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DStomach {
  group: THREE.Group;
  motionGroup: THREE.Group;
  parts: StomachSubPart[];
  structures: StomachStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, pointerX?: number, pointerY?: number) => void;
}

export const STOMACH_STRUCTURES: StomachStructureInfo[] = [
  {
    id: 'cardia',
    name: 'Cardia',
    latin: 'Pars cardiaca gastrica',
    role: 'Esophageal-Gastric Junction',
    description:
      'Inlet collar surrounding the lower esophageal sphincter where swallowed food bolus enters the stomach while preventing acid reflux upward.',
    anchorLocal: new THREE.Vector3(-0.12, 0.74, 0.18),
    color: '#fb7185',
  },
  {
    id: 'fundus',
    name: 'Fundus',
    latin: 'Fundus gastricus',
    role: 'Superior Dome & Gas Reservoir',
    description:
      'Rounded upper dome tucking beneath the left hemidiaphragm; temporarily stores undigested food and collects swallowed air/gastric gases.',
    anchorLocal: new THREE.Vector3(0.32, 0.82, 0.28),
    color: '#f97316',
  },
  {
    id: 'body',
    name: 'Body (Corpus)',
    latin: 'Corpus gastricum',
    role: 'Primary Enzymatic & Acid Churning Chamber',
    description:
      'Largest central J-shaped region lined with parietal and chief cells secreting hydrochloric acid (pH 1.5–2.0) and pepsinogen to break down proteins.',
    anchorLocal: new THREE.Vector3(0.14, 0.16, 0.36),
    color: '#fb923c',
  },
  {
    id: 'pylorus',
    name: 'Pylorus',
    latin: 'Pars pylorica & Sphincter pylori',
    role: 'Gastric Grinding Antrum & Outlet Valve',
    description:
      'Funnel-shaped pyloric antrum and thick smooth-muscle pyloric sphincter that meters liquefied chyme into the small intestine in controlled jets.',
    anchorLocal: new THREE.Vector3(-0.44, -0.32, 0.18),
    color: '#f59e0b',
  },
  {
    id: 'duodenum',
    name: 'Duodenum',
    latin: 'Duodenum',
    role: 'First Segment of Small Intestine',
    description:
      'C-shaped retroperitoneal conduit receiving acidic chyme from the pylorus alongside alkaline bicarbonate, pancreatic enzymes, and bile.',
    anchorLocal: new THREE.Vector3(-0.74, -0.58, 0.12),
    color: '#eab308',
  },
  {
    id: 'gastric-vessels',
    name: 'Gastric & Gastroepiploic Vessels',
    latin: 'Arteriae gastricae & gastroepiploicae',
    role: 'Celiac Trunk Vascular Supply',
    description:
      'Rich anastomosing arterial and venous arcades running along the lesser and greater curvatures to nourish vigorous smooth-muscle motility and mucosa.',
    anchorLocal: new THREE.Vector3(-0.04, 0.34, 0.28),
    color: '#ef4444',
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

function createGastricSerosaTextures(highDetail: boolean, maxAnisotropy: number) {
  const size = highDetail ? 1024 : 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Moist pinkish-salmon visceral peritoneum gradient
    const baseGrad = cCtx.createLinearGradient(0, 0, size, size);
    baseGrad.addColorStop(0.0, '#de9384');
    baseGrad.addColorStop(0.35, '#d47c71');
    baseGrad.addColorStop(0.7, '#c76962');
    baseGrad.addColorStop(1.0, '#db8c7e');
    cCtx.fillStyle = baseGrad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(7319);

    // Subtle organic mucosal/smooth-muscle marbling & subserosal adipose patches
    for (let i = 0; i < (highDetail ? 260 : 100); i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const rad = (highDetail ? 18 : 10) + rand() * (highDetail ? 44 : 22);
      const g = cCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
      const tone = rand();
      if (tone < 0.25) {
        g.addColorStop(0, 'rgba(244, 212, 178, 0.22)'); // creamy subserosal fat sheen
      } else if (tone < 0.65) {
        g.addColorStop(0, 'rgba(235, 165, 150, 0.20)');
      } else {
        g.addColorStop(0, 'rgba(164, 58, 62, 0.20)');
      }
      g.addColorStop(1, 'rgba(212, 124, 113, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      cCtx.fill();
    }

    // Fine longitudinal & oblique smooth-muscle fiber striations in bump map
    for (let f = 0; f < (highDetail ? 140 : 60); f++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 30 + rand() * 80;
      const ang = (rand() - 0.5) * 0.45 + Math.PI * 0.5;
      bCtx.strokeStyle = rand() > 0.5 ? 'rgba(165, 165, 165, 0.22)' : 'rgba(95, 95, 95, 0.22)';
      bCtx.lineWidth = 1.5 + rand() * 2.0;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.quadraticCurveTo(
        x + Math.cos(ang + 0.15) * len * 0.5,
        y + Math.sin(ang + 0.15) * len * 0.5,
        x + Math.cos(ang) * len,
        y + Math.sin(ang) * len,
      );
      bCtx.stroke();
    }

    // Fine branching subserosal arterioles (crimson) & venules (deep violet-blue)
    const drawSubserosalVessel = (
      x: number,
      y: number,
      angle: number,
      length: number,
      width: number,
      depth: number,
      isVein: boolean,
    ) => {
      if (depth <= 0) return;
      const steps = 5;
      const stepLen = length / steps;
      let cx = x;
      let cy = y;
      let curAng = angle;

      cCtx.lineCap = 'round';
      bCtx.lineCap = 'round';
      cCtx.beginPath();
      cCtx.moveTo(cx, cy);
      bCtx.beginPath();
      bCtx.moveTo(cx, cy);

      for (let s = 0; s < steps; s++) {
        curAng += (rand() - 0.5) * 0.7;
        cx += Math.cos(curAng) * stepLen;
        cy += Math.sin(curAng) * stepLen;
        cCtx.lineTo(cx, cy);
        bCtx.lineTo(cx, cy);

        if (depth > 1 && s > 0 && rand() < 0.5) {
          drawSubserosalVessel(
            cx,
            cy,
            curAng + (rand() > 0.5 ? 1 : -1) * (0.45 + rand() * 0.5),
            length * 0.55,
            width * 0.62,
            depth - 1,
            isVein,
          );
        }
      }

      const alpha = 0.28 + depth * 0.18;
      cCtx.strokeStyle = isVein
        ? `rgba(68, 86, 152, ${alpha * 0.85})`
        : `rgba(176, 26, 36, ${alpha})`;
      cCtx.lineWidth = width;
      cCtx.stroke();

      bCtx.strokeStyle = `rgba(218, 218, 218, ${alpha * 0.6})`;
      bCtx.lineWidth = width * 1.1;
      bCtx.stroke();

      if (depth > 1) {
        drawSubserosalVessel(
          cx,
          cy,
          curAng + (rand() - 0.5) * 0.5,
          length * 0.72,
          width * 0.66,
          depth - 1,
          isVein,
        );
      }
    };

    const vesselOriginCount = highDetail ? 36 : 16;
    for (let v = 0; v < vesselOriginCount; v++) {
      // Originate mainly along u≈0.0/1.0 (lesser curvature) & u≈0.5 (greater curvature)
      const alongLesser = v % 2 === 0;
      const startX = alongLesser ? (rand() > 0.5 ? 0.04 : 0.96) * size : (0.44 + rand() * 0.12) * size;
      const startY = rand() * size;
      const dirX = alongLesser ? (startX < size * 0.5 ? 0 : Math.PI) : rand() > 0.5 ? 0 : Math.PI;
      const ang = dirX + (rand() - 0.5) * 0.8;
      const isVein = v % 3 === 0;
      drawSubserosalVessel(
        startX,
        startY,
        ang,
        size * (0.08 + rand() * 0.07),
        highDetail ? 2.4 : 1.5,
        highDetail ? 3 : 2,
        isVein,
      );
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

/**
 * Generates a custom sculpted J-shaped anatomical stomach BufferGeometry
 * from the Fundus dome -> Body -> Angular Incisure -> Pyloric Antrum -> Pyloric Sphincter.
 */
function buildSculptedGastricBodyGeometry(highDetail: boolean): {
  geometry: THREE.BufferGeometry;
  spine: THREE.CatmullRomCurve3;
  surfacePoint: (t: number, theta: number, lift?: number) => THREE.Vector3;
} {
  // Anatomical centerline in anterior view (+X = patient left, -X = patient right, +Y = superior)
  const spine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, 0.96, -0.02), // 0.00 Fundus apex dome
    new THREE.Vector3(0.34, 0.72, 0.02), // 0.18 Fundus belly
    new THREE.Vector3(0.24, 0.34, 0.06), // 0.38 Upper Body
    new THREE.Vector3(0.06, -0.08, 0.07), // 0.58 Lower Body
    new THREE.Vector3(-0.22, -0.35, 0.05), // 0.78 Pyloric Antrum
    new THREE.Vector3(-0.46, -0.32, 0.01), // 1.00 Pyloric Sphincter exit
  ]);

  const profileAt = (t: number) => {
    // Dome closure at t=0, smooth anatomical taper toward pyloric sphincter at t=1
    let domeCap = 1;
    if (t < 0.14) {
      domeCap = Math.sin((t / 0.14) * (Math.PI / 2));
    }
    // Broad body tapering past angular incisure into narrow pyloric canal
    const baseRadius =
      0.40 * Math.pow(1 - t * 0.56, 0.85) +
      Math.sin(t * Math.PI) * 0.08 -
      (t > 0.84 ? Math.pow((t - 0.84) / 0.16, 1.6) * 0.095 : 0);

    const r = Math.max(0.002, baseRadius * domeCap);
    // Anterior-posterior gentle natural flattening (rz ~ 0.82 * rx)
    return {
      rx: r,
      ry: r * 0.82,
      greaterBulge: Math.sin(t * Math.PI * 0.9) * 0.11,
    };
  };

  const tSegs = highDetail ? 72 : 30;
  const rSegs = highDetail ? 44 : 20;

  const frames = spine.computeFrenetFrames(tSegs, false);
  const vertices: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cPink = new THREE.Color(0xeb9b8e);
  const cMid = new THREE.Color(0xd5766c);
  const cLesserFat = new THREE.Color(0xf2cfb0);
  const cDeep = new THREE.Color(0xb1494d);
  const col = new THREE.Color();

  const worldUp = new THREE.Vector3(0, 1, 0);
  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  const binorm = new THREE.Vector3();
  const pos = new THREE.Vector3();

  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    spine.getPointAt(t, pt);
    tan.copy(frames.tangents[i]).normalize();

    // Construct twist-free anatomical cross-section basis (side points toward Greater/Lesser curvature; binorm points Anterior/Posterior)
    binorm.set(0, 0, 1);
    side.crossVectors(binorm, tan).normalize();
    binorm.crossVectors(tan, side).normalize();

    const { rx, ry, greaterBulge } = profileAt(t);

    for (let j = 0; j <= rSegs; j++) {
      const u = j / rSegs;
      const theta = u * Math.PI * 2;
      // theta = 0 -> Lesser curvature side (-side at upper body); theta = PI -> Greater curvature (+side)
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Asymmetrical greater-curvature belly & slight organic serosal undulation
      const greaterFactor = cosT > 0 ? 1 + cosT * (greaterBulge / Math.max(rx, 0.08)) : 1 - Math.abs(cosT) * 0.14;
      const rugaeWave = 1 + Math.sin(t * 26 + theta * 3) * 0.014 + Math.cos(t * 14 - theta * 2) * 0.01;

      const localX = cosT * rx * greaterFactor * rugaeWave;
      const localZ = sinT * ry * rugaeWave;

      pos.copy(pt).addScaledVector(side, localX).addScaledVector(binorm, localZ);
      vertices.push(pos.x, pos.y, pos.z);
      uvs.push(u, t);

      // Vertex color shading: slightly richer rosy-crimson at pyloric antrum, creamy subserosal highlights near curvatures
      col.copy(cMid).lerp(cPink, 0.35 + 0.35 * Math.abs(sinT));
      if (Math.abs(cosT) > 0.72) {
        col.lerp(cLesserFat, 0.25);
      }
      if (t > 0.78) {
        col.lerp(cDeep, (t - 0.78) * 1.4);
      }
      colors.push(col.r, col.g, col.b);
    }
  }

  for (let i = 0; i < tSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * (rSegs + 1) + j;
      const b = (i + 1) * (rSegs + 1) + j;
      const c = (i + 1) * (rSegs + 1) + (j + 1);
      const d = i * (rSegs + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // Keep worldUp referenced cleanly to avoid lint unused-var warnings
  void worldUp;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const surfacePoint = (t: number, theta: number, lift = 0.01) => {
    const clampedT = THREE.MathUtils.clamp(t, 0.02, 0.98);
    const p = spine.getPointAt(clampedT);
    const tg = spine.getTangentAt(clampedT).normalize();
    const bn = new THREE.Vector3(0, 0, 1);
    const sd = new THREE.Vector3().crossVectors(bn, tg).normalize();
    bn.crossVectors(tg, sd).normalize();

    const { rx, ry, greaterBulge } = profileAt(clampedT);
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const greaterFactor = cosT > 0 ? 1 + cosT * (greaterBulge / Math.max(rx, 0.08)) : 1 - Math.abs(cosT) * 0.14;
    const rugaeWave = 1 + Math.sin(clampedT * 26 + theta * 3) * 0.014 + Math.cos(clampedT * 14 - theta * 2) * 0.01;

    const lx = cosT * (rx * greaterFactor * rugaeWave + lift);
    const lz = sinT * (ry * rugaeWave + lift);
    return p.clone().addScaledVector(sd, lx).addScaledVector(bn, lz);
  };

  return { geometry, spine, surfacePoint };
}

export function buildSculptedStomach(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DStomach {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  group.add(motionGroup);

  const parts: StomachSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex: serosaTex, bumpTex: serosaBump } = createGastricSerosaTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [serosaTex, serosaBump];

  const stomachMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: serosaTex,
    bumpMap: serosaBump,
    bumpScale: 0.018,
    roughness: 0.25,
    metalness: 0.02,
    clearcoat: 0.88,
    clearcoatRoughness: 0.14,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffd4c8),
    emissive: new THREE.Color(0x3a1014),
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide,
  });

  const mucosaTubeMat = new THREE.MeshPhysicalMaterial({
    map: serosaTex,
    bumpMap: serosaBump,
    bumpScale: 0.014,
    color: 0xe38f82,
    roughness: 0.29,
    metalness: 0.02,
    clearcoat: 0.82,
    clearcoatRoughness: 0.18,
    emissive: new THREE.Color(0x361116),
    emissiveIntensity: 0.14,
  });

  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xc81d2b,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    emissive: new THREE.Color(0x450a0a),
    emissiveIntensity: 0.2,
  });

  const veinMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b528c,
    roughness: 0.26,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
    emissive: new THREE.Color(0x0f172a),
    emissiveIntensity: 0.15,
  });

  const omentumFatMat = new THREE.MeshPhysicalMaterial({
    color: 0xe4be8d,
    bumpMap: serosaBump,
    bumpScale: 0.022,
    roughness: 0.38,
    clearcoat: 0.6,
    clearcoatRoughness: 0.24,
  });

  materials.push(stomachMat, mucosaTubeMat, arteryMat, veinMat, omentumFatMat);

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

  // 1. Main J-Shaped Gastric Chamber (Fundus + Body + Pyloric Antrum)
  const { geometry: bodyGeo, surfacePoint } = buildSculptedGastricBodyGeometry(highDetail);
  geometries.push(bodyGeo);
  const bodyMesh = new THREE.Mesh(bodyGeo, stomachMat);
  registerPart(
    motionGroup,
    bodyMesh,
    'body',
    'Gastric Body (Corpus) & Fundus',
    new THREE.Vector3(0.25, 0.08, 0.25),
  );

  // Invisible hit/label anchor region over Fundus dome for clicking 'Fundus' directly
  const fundusZoneGeo = new THREE.SphereGeometry(0.32, highDetail ? 18 : 10, highDetail ? 14 : 8);
  geometries.push(fundusZoneGeo);
  const fundusZoneMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  materials.push(fundusZoneMat);
  const fundusZone = new THREE.Mesh(fundusZoneGeo, fundusZoneMat);
  fundusZone.position.set(0.32, 0.78, 0.06);
  registerPart(
    motionGroup,
    fundusZone,
    'fundus',
    'Gastric Fundus (Superior Dome)',
    new THREE.Vector3(0.35, 0.45, 0.1),
  );

  // 2. Esophagus & Cardia Junction (descending smoothly into superior-medial stomach)
  const cardiaGroup = new THREE.Group();
  const esophCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 1.32, -0.06),
    new THREE.Vector3(-0.16, 1.04, -0.03),
    new THREE.Vector3(-0.10, 0.78, 0.01),
    new THREE.Vector3(0.02, 0.56, 0.03),
  ]);
  const esophGeo = new THREE.TubeGeometry(esophCurve, highDetail ? 26 : 12, 0.128, highDetail ? 20 : 10, false);
  // Flare slightly at the lower esophageal cardia junction so it blends seamlessly into the stomach
  const ePos = esophGeo.attributes.position;
  for (let i = 0; i < ePos.count; i++) {
    const py = ePos.getY(i);
    if (py < 0.78) {
      const flare = 1 + THREE.MathUtils.clamp((0.78 - py) / 0.25, 0, 1) * 0.32;
      const cx = THREE.MathUtils.lerp(-0.1, 0.02, THREE.MathUtils.clamp((0.78 - py) / 0.22, 0, 1));
      ePos.setX(i, cx + (ePos.getX(i) - cx) * flare);
      ePos.setZ(i, (ePos.getZ(i) - 0.02) * flare + 0.02);
    }
  }
  esophGeo.computeVertexNormals();
  geometries.push(esophGeo);
  cardiaGroup.add(new THREE.Mesh(esophGeo, mucosaTubeMat));

  // Cardiac sphincter muscular collar band
  const cardiaCollarGeo = new THREE.TorusGeometry(0.132, 0.024, highDetail ? 12 : 8, highDetail ? 28 : 14);
  cardiaCollarGeo.rotateX(Math.PI / 2 - 0.22);
  geometries.push(cardiaCollarGeo);
  const cardiaCollar = new THREE.Mesh(cardiaCollarGeo, mucosaTubeMat);
  cardiaCollar.position.set(-0.09, 0.76, 0.01);
  cardiaGroup.add(cardiaCollar);

  registerPart(
    motionGroup,
    cardiaGroup,
    'cardia',
    'Esophagus & Cardia (LES)',
    new THREE.Vector3(-0.22, 0.52, 0),
  );

  // 3. Pyloric Sphincter & Pyloric Antrum Collar
  const pylorusGroup = new THREE.Group();
  const pyloricSphincterGeo = new THREE.TorusGeometry(0.128, 0.036, highDetail ? 14 : 8, highDetail ? 28 : 14);
  pyloricSphincterGeo.rotateY(Math.PI / 2);
  geometries.push(pyloricSphincterGeo);
  const pyloricRing = new THREE.Mesh(pyloricSphincterGeo, stomachMat);
  pyloricRing.position.set(-0.46, -0.32, 0.01);
  pyloricRing.rotation.z = -0.25;
  pylorusGroup.add(pyloricRing);

  const pyloricCanalGeo = new THREE.SphereGeometry(0.22, highDetail ? 20 : 10, highDetail ? 14 : 8);
  pyloricCanalGeo.scale(1.2, 0.85, 0.85);
  geometries.push(pyloricCanalGeo);
  const pyloricAntrumBulb = new THREE.Mesh(pyloricCanalGeo, stomachMat);
  pyloricAntrumBulb.position.set(-0.32, -0.34, 0.03);
  pylorusGroup.add(pyloricAntrumBulb);

  registerPart(
    motionGroup,
    pylorusGroup,
    'pylorus',
    'Pyloric Antrum & Sphincter',
    new THREE.Vector3(-0.36, -0.28, 0.18),
  );

  // 4. Duodenum (C-loop exiting Pylorus) + Subserosal Pancreatic/Omental Bed inside C-curve
  const duodenumGroup = new THREE.Group();
  const duoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.46, -0.32, 0.01),
    new THREE.Vector3(-0.68, -0.24, -0.02),
    new THREE.Vector3(-0.82, -0.48, -0.06),
    new THREE.Vector3(-0.74, -0.82, -0.07),
    new THREE.Vector3(-0.44, -0.96, -0.05),
    new THREE.Vector3(-0.18, -0.92, -0.04),
  ]);
  const duoGeo = new THREE.TubeGeometry(duoCurve, highDetail ? 36 : 16, 0.132, highDetail ? 20 : 10, false);
  // Subtle circular duodenal serosal constrictions (matching real duodenum segments)
  const dPos = duoGeo.attributes.position;
  for (let i = 0; i < dPos.count; i++) {
    const px = dPos.getX(i);
    const py = dPos.getY(i);
    const ringMod = 1 + Math.sin(px * 24 + py * 20) * 0.035;
    dPos.setZ(i, dPos.getZ(i) * ringMod);
  }
  duoGeo.computeVertexNormals();
  geometries.push(duoGeo);
  duodenumGroup.add(new THREE.Mesh(duoGeo, mucosaTubeMat));

  // Subtle omental/mesenteric lobulated fat nestled inside the duodenal C-curve (as seen in reference specimen)
  if (highDetail) {
    const omentumBedGeo = new THREE.SphereGeometry(0.24, 18, 14);
    omentumBedGeo.scale(1.15, 0.9, 0.52);
    geometries.push(omentumBedGeo);
    const omentumBed = new THREE.Mesh(omentumBedGeo, omentumFatMat);
    omentumBed.position.set(-0.56, -0.62, -0.08);
    duodenumGroup.add(omentumBed);
  }

  registerPart(
    motionGroup,
    duodenumGroup,
    'duodenum',
    'Duodenum (C-Loop)',
    new THREE.Vector3(-0.55, -0.45, 0),
  );

  // 5. 3D Gastric & Gastroepiploic Vascular Arcades hugging Lesser & Greater Curvatures
  const vesselsGroup = new THREE.Group();
  const sampleSurfaceCurve = (coords: [number, number][], lift = 0.008) =>
    coords.map(([tVal, th]) => surfacePoint(tVal, th, lift));

  const vesselPaths: [THREE.Vector3[], THREE.Material, number][] = [
    // Left & Right Gastric Artery along Lesser Curvature (anterior-medial border)
    [
      [
        new THREE.Vector3(-0.08, 0.88, 0.09),
        ...sampleSurfaceCurve(
          [
            [0.2, Math.PI - 0.3],
            [0.36, Math.PI - 0.35],
            [0.54, Math.PI - 0.32],
            [0.72, Math.PI - 0.28],
            [0.9, Math.PI - 0.2],
          ],
          0.01,
        ),
      ],
      arteryMat,
      0.015,
    ],
    // Accompanying Gastric Vein along Lesser Curvature
    [
      [
        new THREE.Vector3(-0.11, 0.85, 0.06),
        ...sampleSurfaceCurve(
          [
            [0.22, Math.PI - 0.48],
            [0.38, Math.PI - 0.52],
            [0.56, Math.PI - 0.48],
            [0.76, Math.PI - 0.42],
          ],
          0.008,
        ),
      ],
      veinMat,
      0.012,
    ],
    // Left & Right Gastroepiploic Artery along convex Greater Curvature
    [
      sampleSurfaceCurve(
        [
          [0.18, 0.14],
          [0.34, 0.18],
          [0.52, 0.2],
          [0.7, 0.18],
          [0.88, 0.14],
        ],
        0.011,
      ),
      arteryMat,
      0.015,
    ],
    // Gastroepiploic Vein hugging Greater Curvature
    [
      sampleSurfaceCurve(
        [
          [0.2, 0.02],
          [0.36, 0.04],
          [0.54, 0.06],
          [0.72, 0.04],
          [0.86, 0.02],
        ],
        0.009,
      ),
      veinMat,
      0.012,
    ],
  ];

  if (highDetail) {
    // Tortuous anterior & posterior subserosal branches fanning cleanly across the stomach wall
    vesselPaths.push(
      [
        sampleSurfaceCurve(
          [
            [0.24, Math.PI - 0.3],
            [0.26, Math.PI * 0.68],
            [0.3, Math.PI * 0.46],
            [0.33, Math.PI * 0.28],
          ],
          0.007,
        ),
        arteryMat,
        0.0075,
      ],
      [
        sampleSurfaceCurve(
          [
            [0.44, Math.PI - 0.34],
            [0.48, Math.PI * 0.64],
            [0.52, Math.PI * 0.44],
            [0.56, Math.PI * 0.26],
          ],
          0.007,
        ),
        arteryMat,
        0.0075,
      ],
      [
        sampleSurfaceCurve(
          [
            [0.64, Math.PI - 0.3],
            [0.68, Math.PI * 0.6],
            [0.74, Math.PI * 0.38],
          ],
          0.0065,
        ),
        veinMat,
        0.0065,
      ],
      [
        sampleSurfaceCurve(
          [
            [0.38, 0.18],
            [0.4, Math.PI * 0.26],
            [0.44, Math.PI * 0.44],
          ],
          0.0065,
        ),
        veinMat,
        0.0065,
      ],
      [
        sampleSurfaceCurve(
          [
            [0.38, -0.15],
            [0.44, -Math.PI * 0.45],
            [0.48, -Math.PI * 0.72],
          ],
          0.007,
        ),
        arteryMat,
        0.0075,
      ],
    );
  }

  vesselPaths.forEach(([pts, mat, rad]) => {
    const vCurve = new THREE.CatmullRomCurve3(pts);
    const vGeo = new THREE.TubeGeometry(vCurve, highDetail ? 26 : 12, rad, highDetail ? 8 : 6, false);
    geometries.push(vGeo);
    vesselsGroup.add(new THREE.Mesh(vGeo, mat));
  });

  registerPart(
    motionGroup,
    vesselsGroup,
    'gastric-vessels',
    'Gastric & Gastroepiploic Vessels',
    new THREE.Vector3(0, 0.15, 0.42),
  );

  // Continuous physiological gastric peristalsis + responsive cursor micro-parallax tilt
  let smoothTiltX = 0;
  let smoothTiltY = 0;
  let lastElapsed = 0;

  const animate = (elapsed: number, pointerX = 0, pointerY = 0) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    // Gentle churning peristaltic contraction wave (~3 cycles/min paced smoothly for visibility)
    const waveA = Math.sin(elapsed * 1.9);
    const waveB = Math.sin(elapsed * 1.9 - 1.1);
    bodyMesh.scale.set(
      1 + waveA * 0.024,
      1 - waveA * 0.015,
      1 + waveA * 0.022,
    );
    pylorusGroup.scale.set(
      1 + waveB * 0.032,
      1 - waveB * 0.024,
      1 + waveB * 0.032,
    );

    // Subtle interactive mouse movement response
    const targetTiltY = THREE.MathUtils.clamp(pointerX, -1, 1) * 0.14;
    const targetTiltX = THREE.MathUtils.clamp(-pointerY, -1, 1) * 0.1;
    smoothTiltX = THREE.MathUtils.damp(smoothTiltX, targetTiltX, 6, dt);
    smoothTiltY = THREE.MathUtils.damp(smoothTiltY, targetTiltY, 6, dt);
    motionGroup.rotation.x = smoothTiltX;
    motionGroup.rotation.z = -smoothTiltY * 0.45;
  };

  return {
    group,
    motionGroup,
    parts,
    structures: STOMACH_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
