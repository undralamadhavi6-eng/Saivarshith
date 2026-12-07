import * as THREE from 'three';

export interface LiverStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface LiverSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DLiver {
  group: THREE.Group;
  motionGroup: THREE.Group;
  parts: LiverSubPart[];
  structures: LiverStructureInfo[];
  materials: THREE.Material[];
  parenchymaMaterials: THREE.MeshPhysicalMaterial[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, internalView?: boolean) => void;
}

export const LIVER_STRUCTURES: LiverStructureInfo[] = [
  {
    id: 'right-lobe',
    name: 'Right Hepatic Lobe',
    latin: 'Lobus hepatis dexter',
    role: 'Dominant Metabolic Parenchyma',
    description:
      'Accounts for roughly two-thirds of liver mass beneath the right hemidiaphragm, housing segments V–VIII responsible for detoxification, protein synthesis, and glycogen storage.',
    anchorLocal: new THREE.Vector3(-0.62, 0.22, 0.42),
    color: '#b45348',
  },
  {
    id: 'left-lobe',
    name: 'Left Hepatic Lobe',
    latin: 'Lobus hepatis sinister',
    role: 'Medial Wedge & Falciform Division',
    description:
      'Tapering left lobe separated anteriorly from the right lobe by the falciform ligament and extending across the epigastrium above the stomach.',
    anchorLocal: new THREE.Vector3(0.56, 0.28, 0.26),
    color: '#c96458',
  },
  {
    id: 'caudate-lobe',
    name: 'Caudate Lobe',
    latin: 'Lobus caudatus (Segment I)',
    role: 'Independent Posterior Venous Segment',
    description:
      'Positioned posteriorly between the inferior vena cava and ligamentum venosum; drains directly into the IVC via short emissary hepatic veins.',
    anchorLocal: new THREE.Vector3(-0.08, 0.26, -0.44),
    color: '#9f3e38',
  },
  {
    id: 'quadrate-lobe',
    name: 'Quadrate Lobe',
    latin: 'Lobus quadratus (Segment IVb)',
    role: 'Inferior Visceral Segment',
    description:
      'Located on the inferior visceral surface framed by the gallbladder fossa on the right, round ligament fissure on the left, and porta hepatis posteriorly.',
    anchorLocal: new THREE.Vector3(0.08, -0.26, 0.16),
    color: '#a84a40',
  },
  {
    id: 'gallbladder-ducts',
    name: 'Gallbladder & Bile Ducts',
    latin: 'Vesica biliaris & Ductus biliaris',
    role: 'Bile Storage & Biliary Tree',
    description:
      'Pear-shaped muscular sac storing and concentrating hepatic bile before releasing it through the cystic and common bile ducts into the duodenum.',
    anchorLocal: new THREE.Vector3(-0.42, -0.42, 0.34),
    color: '#84cc16',
  },
  {
    id: 'portal-vein',
    name: 'Hepatic Portal Vein',
    latin: 'Vena portae hepatis',
    role: 'Nutrient-Rich Venous Inflow (~75%)',
    description:
      'Delivers venous blood rich in absorbed nutrients, hormones, and toxins from the gastrointestinal tract and spleen directly to hepatic sinusoids.',
    anchorLocal: new THREE.Vector3(0.06, -0.44, -0.06),
    color: '#3b82f6',
  },
  {
    id: 'hepatic-artery',
    name: 'Proper Hepatic Artery',
    latin: 'Arteria hepatica propria',
    role: 'Oxygenated Arterial Supply (~25%)',
    description:
      'Supplies high-oxygen blood from the celiac trunk to hepatocytes and intrahepatic bile duct epithelium alongside the portal triad.',
    anchorLocal: new THREE.Vector3(0.22, -0.42, 0.04),
    color: '#ef4444',
  },
  {
    id: 'hepatic-veins',
    name: 'Hepatic Veins & IVC',
    latin: 'Venae hepaticae & Vena cava inferior',
    role: 'Systemic Venous Outflow',
    description:
      'Right, middle, and left hepatic veins collect filtered sinusoidal blood from all lobules and empty directly into the inferior vena cava.',
    anchorLocal: new THREE.Vector3(-0.08, 0.72, -0.26),
    color: '#60a5fa',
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

function createHepaticTextures(highDetail: boolean, maxAnisotropy: number) {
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
    // Rich mahogany-reddish-brown liver parenchyma
    const grad = cCtx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0.0, '#8d433b');
    grad.addColorStop(0.45, '#7e3630');
    grad.addColorStop(0.85, '#6c2b27');
    grad.addColorStop(1.0, '#873d36');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    const rand = seededRandom(5107);

    // Subtle hexagonal/polygonal hepatic lobule mottling under Glisson's capsule
    const lobuleCount = highDetail ? 340 : 120;
    for (let i = 0; i < lobuleCount; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rad = (highDetail ? 10 : 6) + rand() * (highDetail ? 18 : 10);
      const g = cCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
      g.addColorStop(0, rand() > 0.5 ? 'rgba(165, 84, 72, 0.22)' : 'rgba(84, 24, 22, 0.22)');
      g.addColorStop(1, 'rgba(126, 54, 48, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.strokeStyle = 'rgba(65, 65, 65, 0.24)';
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.arc(cx, cy, rad * 0.85, 0, Math.PI * 1.4);
      bCtx.stroke();
    }

    // Fine subcapsular venules & Glisson's capsule micro-sheen threads
    const vesselCount = highDetail ? 70 : 28;
    for (let k = 0; k < vesselCount; k++) {
      let vx = rand() * w;
      let vy = rand() * h;
      let ang = rand() * Math.PI * 2;
      cCtx.strokeStyle = k % 3 === 0 ? 'rgba(58, 36, 56, 0.28)' : 'rgba(135, 34, 34, 0.25)';
      cCtx.lineWidth = 0.8 + rand() * 1.1;
      cCtx.beginPath();
      cCtx.moveTo(vx, vy);
      bCtx.strokeStyle = 'rgba(170, 170, 170, 0.25)';
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.moveTo(vx, vy);
      for (let s = 0; s < 5; s++) {
        ang += (rand() - 0.5) * 0.7;
        vx += Math.cos(ang) * (w * 0.025);
        vy += Math.sin(ang) * (w * 0.025);
        cCtx.lineTo(vx, vy);
        bCtx.lineTo(vx, vy);
      }
      cCtx.stroke();
      bCtx.stroke();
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

function buildSculptedLiverLobeGeometry(side: 'right' | 'left', highDetail: boolean): THREE.BufferGeometry {
  const isRight = side === 'right';
  const segW = highDetail ? 54 : 22;
  const segH = highDetail ? 42 : 18;
  const geo = new THREE.SphereGeometry(0.68, segW, segH);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const c = new THREE.Color();

  const cTop = new THREE.Color(0x9b4d44);
  const cBase = new THREE.Color(0x7d352f);
  const cInferior = new THREE.Color(0x5e221f);

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    if (isRight) {
      // Broad dome curving superiorly under right diaphragm and tapering sharply inferiorly
      v.x *= 1.02;
      v.y *= 0.88;
      v.z *= 0.84;

      // Flatten medial face next to falciform fissure (+X)
      if (v.x > 0) v.x *= 0.36;
      // Slope inferior-anterior visceral underside cleanly upward-backward
      if (v.y < 0) {
        const slope = THREE.MathUtils.clamp(-v.y / 0.6, 0, 1);
        v.y *= 0.72 + (v.z < 0 ? 0.28 : 0);
        v.z -= slope * 0.16;
      }
      // Gentle gallbladder fossa recess on inferior right surface
      if (v.y < -0.15 && v.x > -0.35 && v.x < -0.02 && v.z > 0.05) {
        v.y += 0.09;
      }
      // Subtle costal rib impressions on lateral dome
      if (v.x < -0.35 && v.y > -0.1) {
        v.x += Math.sin(v.y * 14) * 0.008;
      }
    } else {
      // Tapering triangular wedge extending toward the patient's left (+X in anterior viewer)
      const taper = THREE.MathUtils.clamp((v.x + 0.68) / 1.36, 0, 1); // 0 = medial fissure, 1 = sharp lateral tip
      v.x *= 1.08;
      v.y *= 0.76 * (1 - taper * 0.68);
      v.z *= 0.72 * (1 - taper * 0.56);

      // Lift lateral left tip slightly upward like a sharp anatomical wedge
      v.y += taper * 0.22;

      // Flatten medial border facing falciform ligament (-X)
      if (v.x < 0) v.x *= 0.34;
      // Concave gastric impression on inferior visceral face
      if (v.y < 0 && v.z < 0.1) {
        v.y += 0.06 * (1 - taper);
      }
    }

    pos.setXYZ(i, v.x, v.y, v.z);

    const normY = THREE.MathUtils.clamp((v.y + 0.55) / 1.1, 0, 1);
    c.copy(cBase).lerp(cTop, normY * 0.75);
    if (v.y < -0.2) c.lerp(cInferior, 0.35);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedLiver(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DLiver {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  group.add(motionGroup);
  const parts: LiverSubPart[] = [];
  const materials: THREE.Material[] = [];
  const parenchymaMaterials: THREE.MeshPhysicalMaterial[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createHepaticTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const liverMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.018,
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    sheen: 0.25,
    sheenColor: new THREE.Color(0xdba19a),
    emissive: new THREE.Color(0x3a120f),
    emissiveIntensity: 0.12,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const ligamentMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8ded3,
    roughness: 0.42,
    clearcoat: 0.5,
    transparent: true,
    opacity: 0.96,
  });

  const gallbladderMat = new THREE.MeshPhysicalMaterial({
    color: 0x6b8a28,
    bumpMap: bumpTex,
    bumpScale: 0.012,
    roughness: 0.25,
    clearcoat: 0.88,
    clearcoatRoughness: 0.14,
    emissive: new THREE.Color(0x28360a),
    emissiveIntensity: 0.18,
  });

  const bileDuctMat = new THREE.MeshPhysicalMaterial({
    color: 0x84a832,
    roughness: 0.28,
    clearcoat: 0.8,
  });

  const portalVeinMat = new THREE.MeshPhysicalMaterial({
    color: 0x365b8c,
    roughness: 0.28,
    clearcoat: 0.78,
  });

  const hepaticVeinMat = new THREE.MeshPhysicalMaterial({
    color: 0x4b74a8,
    roughness: 0.28,
    clearcoat: 0.78,
  });

  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xc82432,
    roughness: 0.24,
    clearcoat: 0.84,
  });

  materials.push(
    liverMat,
    ligamentMat,
    gallbladderMat,
    bileDuctMat,
    portalVeinMat,
    hepaticVeinMat,
    arteryMat,
  );
  parenchymaMaterials.push(liverMat);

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

  // 1. Right Hepatic Lobe (-X in anterior viewer) + Falciform Ligament Ribbon
  const rightGroup = new THREE.Group();
  const rightGeo = buildSculptedLiverLobeGeometry('right', highDetail);
  geometries.push(rightGeo);
  const rightMesh = new THREE.Mesh(rightGeo, liverMat);
  rightMesh.position.set(-0.34, 0.04, 0.02);
  rightMesh.renderOrder = 2;
  rightGroup.add(rightMesh);

  // Creamy fibrous Falciform Ligament & Ligamentum Teres bridging lobes
  const falcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.56, 0.16),
    new THREE.Vector3(0.02, 0.26, 0.34),
    new THREE.Vector3(0.04, -0.06, 0.36),
    new THREE.Vector3(0.06, -0.34, 0.26),
  ]);
  const falcGeo = new THREE.TubeGeometry(falcCurve, highDetail ? 22 : 10, 0.048, highDetail ? 12 : 8, false);
  falcGeo.scale(0.65, 1, 1.35);
  geometries.push(falcGeo);
  rightGroup.add(new THREE.Mesh(falcGeo, ligamentMat));

  registerPart(motionGroup, rightGroup, 'right-lobe', 'Right Hepatic Lobe & Falciform Ligament', new THREE.Vector3(-0.48, 0.06, 0.15));

  // 2. Left Hepatic Lobe (+X wedge in anterior viewer)
  const leftGeo = buildSculptedLiverLobeGeometry('left', highDetail);
  geometries.push(leftGeo);
  const leftMesh = new THREE.Mesh(leftGeo, liverMat);
  leftMesh.position.set(0.32, 0.14, 0.0);
  leftMesh.renderOrder = 2;
  registerPart(motionGroup, leftMesh, 'left-lobe', 'Left Hepatic Lobe', new THREE.Vector3(0.5, 0.12, 0.15));

  // 3. Caudate Lobe (Posterior superior lobe adjacent to IVC)
  const caudateGeo = new THREE.SphereGeometry(0.21, highDetail ? 22 : 12, highDetail ? 16 : 8);
  caudateGeo.scale(0.82, 1.25, 0.7);
  geometries.push(caudateGeo);
  const caudateMesh = new THREE.Mesh(caudateGeo, liverMat);
  caudateMesh.position.set(-0.06, 0.24, -0.34);
  caudateMesh.renderOrder = 2;
  registerPart(motionGroup, caudateMesh, 'caudate-lobe', 'Caudate Lobe (Segment I)', new THREE.Vector3(0, 0.22, -0.55));

  // 4. Quadrate Lobe (Inferior visceral lobe between gallbladder & round ligament)
  const quadrateGeo = new THREE.SphereGeometry(0.2, highDetail ? 22 : 12, highDetail ? 16 : 8);
  quadrateGeo.scale(0.95, 0.65, 0.9);
  geometries.push(quadrateGeo);
  const quadrateMesh = new THREE.Mesh(quadrateGeo, liverMat);
  quadrateMesh.position.set(-0.04, -0.22, 0.14);
  quadrateMesh.renderOrder = 2;
  registerPart(motionGroup, quadrateMesh, 'quadrate-lobe', 'Quadrate Lobe (Segment IVb)', new THREE.Vector3(0, -0.35, 0.35));

  // 5. Gallbladder & Intra/Extrahepatic Biliary Duct Tree
  const biliaryGroup = new THREE.Group();
  const gbGeo = new THREE.SphereGeometry(0.16, highDetail ? 26 : 12, highDetail ? 20 : 10);
  gbGeo.scale(0.92, 0.85, 1.55);
  geometries.push(gbGeo);
  const gbMesh = new THREE.Mesh(gbGeo, gallbladderMat);
  gbMesh.position.set(-0.34, -0.34, 0.24);
  gbMesh.rotation.set(0.25, -0.45, 0);
  biliaryGroup.add(gbMesh);

  const ductPaths: [THREE.Vector3[], number][] = [
    // Cystic + Common Bile Duct
    [[new THREE.Vector3(-0.24, -0.32, 0.12), new THREE.Vector3(-0.1, -0.35, 0.04), new THREE.Vector3(-0.08, -0.68, 0.0)], 0.028],
    // Common Hepatic Duct + Right & Left Hepatic Ducts (visible internally)
    [[new THREE.Vector3(-0.1, -0.35, 0.04), new THREE.Vector3(-0.06, -0.14, -0.02), new THREE.Vector3(-0.26, 0.08, -0.02), new THREE.Vector3(-0.48, 0.22, -0.02)], 0.022],
    [[new THREE.Vector3(-0.06, -0.14, -0.02), new THREE.Vector3(0.18, 0.06, 0.0), new THREE.Vector3(0.42, 0.16, 0.0)], 0.02],
  ];
  ductPaths.forEach(([pts, rad]) => {
    const dGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), highDetail ? 18 : 8, rad, highDetail ? 10 : 6, false);
    geometries.push(dGeo);
    biliaryGroup.add(new THREE.Mesh(dGeo, bileDuctMat));
  });
  registerPart(motionGroup, biliaryGroup, 'gallbladder-ducts', 'Gallbladder & Biliary Tree', new THREE.Vector3(-0.25, -0.55, 0.35));

  // 6. Hepatic Portal Vein & Intrahepatic Portal Branches
  const portalGroup = new THREE.Group();
  const portalPaths: [THREE.Vector3[], number][] = [
    [[new THREE.Vector3(0.06, -0.7, -0.08), new THREE.Vector3(0.02, -0.36, -0.06), new THREE.Vector3(-0.02, -0.12, -0.04)], 0.056],
    [[new THREE.Vector3(-0.02, -0.12, -0.04), new THREE.Vector3(-0.3, 0.06, -0.02), new THREE.Vector3(-0.58, 0.16, 0.02)], 0.036],
    [[new THREE.Vector3(-0.3, 0.06, -0.02), new THREE.Vector3(-0.46, -0.1, 0.06)], 0.024],
    [[new THREE.Vector3(-0.02, -0.12, -0.04), new THREE.Vector3(0.24, 0.08, -0.02), new THREE.Vector3(0.54, 0.18, 0.0)], 0.032],
  ];
  portalPaths.forEach(([pts, rad]) => {
    const pGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), highDetail ? 18 : 8, rad, highDetail ? 12 : 6, false);
    geometries.push(pGeo);
    portalGroup.add(new THREE.Mesh(pGeo, portalVeinMat));
  });
  registerPart(motionGroup, portalGroup, 'portal-vein', 'Hepatic Portal Vein & Branches', new THREE.Vector3(0.15, -0.42, -0.22));

  // 7. Proper Hepatic Artery & Intrahepatic Arterial Tree
  const arteryGroup = new THREE.Group();
  const arteryPaths: [THREE.Vector3[], number][] = [
    [[new THREE.Vector3(0.18, -0.66, 0.0), new THREE.Vector3(0.12, -0.36, -0.01), new THREE.Vector3(0.04, -0.12, 0.0)], 0.028],
    [[new THREE.Vector3(0.04, -0.12, 0.0), new THREE.Vector3(-0.24, 0.08, 0.03), new THREE.Vector3(-0.52, 0.22, 0.04)], 0.019],
    [[new THREE.Vector3(0.04, -0.12, 0.0), new THREE.Vector3(0.28, 0.12, 0.02), new THREE.Vector3(0.52, 0.22, 0.02)], 0.018],
  ];
  arteryPaths.forEach(([pts, rad]) => {
    const aGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), highDetail ? 18 : 8, rad, highDetail ? 10 : 6, false);
    geometries.push(aGeo);
    arteryGroup.add(new THREE.Mesh(aGeo, arteryMat));
  });
  registerPart(motionGroup, arteryGroup, 'hepatic-artery', 'Proper Hepatic Artery', new THREE.Vector3(0.28, -0.35, 0.2));

  // 8. Inferior Vena Cava & Right/Middle/Left Hepatic Veins (Superior drainage)
  const hepaticVeinGroup = new THREE.Group();
  const ivcGeo = new THREE.CylinderGeometry(0.09, 0.095, 1.48, highDetail ? 20 : 10);
  geometries.push(ivcGeo);
  const ivcMesh = new THREE.Mesh(ivcGeo, hepaticVeinMat);
  ivcMesh.position.set(-0.08, 0.1, -0.26);
  hepaticVeinGroup.add(ivcMesh);

  const hvPaths: [THREE.Vector3[], number][] = [
    [[new THREE.Vector3(-0.08, 0.48, -0.24), new THREE.Vector3(-0.34, 0.38, -0.1), new THREE.Vector3(-0.62, 0.18, 0.02)], 0.038],
    [[new THREE.Vector3(-0.08, 0.48, -0.24), new THREE.Vector3(-0.12, 0.28, 0.06), new THREE.Vector3(-0.16, 0.06, 0.18)], 0.032],
    [[new THREE.Vector3(-0.08, 0.48, -0.24), new THREE.Vector3(0.18, 0.34, -0.06), new THREE.Vector3(0.46, 0.24, 0.0)], 0.032],
  ];
  hvPaths.forEach(([pts, rad]) => {
    const hGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), highDetail ? 16 : 8, rad, highDetail ? 10 : 6, false);
    geometries.push(hGeo);
    hepaticVeinGroup.add(new THREE.Mesh(hGeo, hepaticVeinMat));
  });
  registerPart(motionGroup, hepaticVeinGroup, 'hepatic-veins', 'Hepatic Veins & Inferior Vena Cava', new THREE.Vector3(0, 0.48, -0.4));

  let smoothOpacity = 1.0;
  let lastElapsed = 0;

  const animate = (elapsed: number, internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    // Smooth transition between solid external hepatic capsule & translucent internal vascular tree
    const targetOp = internalView ? 0.24 : 1.0;
    smoothOpacity = THREE.MathUtils.damp(smoothOpacity, targetOp, 7, dt);
    liverMat.opacity = smoothOpacity;
    liverMat.depthWrite = smoothOpacity > 0.92;

    // Subtle metabolic/vascular pulse on inner motionGroup so external group.scale in HumanBody3D stays intact
    const pulse = 1 + Math.sin(elapsed * 2.2) * 0.008;
    motionGroup.scale.set(pulse, 1, pulse);
  };

  return {
    group,
    motionGroup,
    parts,
    structures: LIVER_STRUCTURES,
    materials,
    parenchymaMaterials,
    textures,
    geometries,
    animate,
  };
}
