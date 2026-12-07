import * as THREE from 'three';

export interface PancreasStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface PancreasSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DPancreas {
  group: THREE.Group;
  parts: PancreasSubPart[];
  structures: PancreasStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, internalView?: boolean) => void;
}

export const PANCREAS_STRUCTURES: PancreasStructureInfo[] = [
  {
    id: 'head',
    name: 'Head of Pancreas',
    latin: 'Caput pancreatis',
    role: 'Duodenal-C Nestled Exocrine Core',
    description:
      'Expanded right-sided glandular head resting snugly inside the C-shaped duodenal sweep and receiving the descending common bile duct.',
    anchorLocal: new THREE.Vector3(-0.56, -0.14, 0.24),
    color: '#fbbf24',
  },
  {
    id: 'uncinate',
    name: 'Uncinate Process',
    latin: 'Processus uncinatus',
    role: 'Inferior Hook Projection',
    description:
      'Hook-like inferior extension of the pancreatic head curving medially behind the superior mesenteric vessels.',
    anchorLocal: new THREE.Vector3(-0.46, -0.44, 0.14),
    color: '#f59e0b',
  },
  {
    id: 'neck',
    name: 'Neck of Pancreas',
    latin: 'Collum pancreatis',
    role: 'Portal Confluence Bridge',
    description:
      'Narrowed ~2 cm bridge linking the pancreatic head and body directly anterior to the portal vein confluence.',
    anchorLocal: new THREE.Vector3(-0.24, -0.02, 0.2),
    color: '#f472b6',
  },
  {
    id: 'body',
    name: 'Body of Pancreas',
    latin: 'Corpus pancreatis',
    role: 'Central Endocrine & Acinar Gland',
    description:
      'Elongated triangular prism crossing the midline retroperitoneally; rich in pancreatic acini and insulin-producing Islets of Langerhans.',
    anchorLocal: new THREE.Vector3(0.22, 0.08, 0.22),
    color: '#fb7185',
  },
  {
    id: 'tail',
    name: 'Tail of Pancreas',
    latin: 'Cauda pancreatis',
    role: 'Splenic-Hilum Endocrine Tip',
    description:
      'Tapering left extremity extending inside the splenorenal ligament toward the splenic hilum with the highest density of beta cells.',
    anchorLocal: new THREE.Vector3(0.76, 0.22, 0.12),
    color: '#ec4899',
  },
  {
    id: 'main-duct',
    name: 'Main Pancreatic Duct (Wirsung)',
    latin: 'Ductus pancreaticus major',
    role: 'Primary Enzyme Conduit',
    description:
      'Collects bicarbonate and digestive proenzymes along the full length from tail to head, joining the common bile duct at the hepatopancreatic ampulla.',
    anchorLocal: new THREE.Vector3(0.06, 0.02, 0.16),
    color: '#fef08a',
  },
  {
    id: 'accessory-duct',
    name: 'Accessory Duct (Santorini)',
    latin: 'Ductus pancreaticus accessorius',
    role: 'Secondary Upper Head Drainage',
    description:
      'Small auxiliary duct draining the superior-anterior pancreatic head directly into the duodenum via the minor duodenal papilla.',
    anchorLocal: new THREE.Vector3(-0.5, 0.06, 0.16),
    color: '#fde047',
  },
  {
    id: 'surrounding-structures',
    name: 'Duodenum, Bile Duct & Splenic Vessels',
    latin: 'Duodenum & Vasa splenica',
    role: 'Adjacent Biliary & Vascular Context',
    description:
      'Surrounds and supplies the pancreas: the C-loop duodenum receives pancreatic secretions while splenic vessels trace the superior border.',
    anchorLocal: new THREE.Vector3(-0.92, -0.18, 0.12),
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

function createPancreasLobularTextures(highDetail: boolean, maxAnisotropy: number) {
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
    // Pale golden-pink glandular parenchyma base
    const grad = cCtx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0.0, '#eab994');
    grad.addColorStop(0.5, '#e2a286');
    grad.addColorStop(1.0, '#d88e7c');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#484848';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(3941);
    // Distinct cobblestone glandular pancreatic lobules (acinar clusters)
    const count = highDetail ? 650 : 240;
    for (let i = 0; i < count; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const rad = (highDetail ? 10 : 7) + rand() * (highDetail ? 16 : 9);

      const cg = cCtx.createRadialGradient(cx - rad * 0.25, cy - rad * 0.25, 1, cx, cy, rad);
      cg.addColorStop(0, '#f7d6b0');
      cg.addColorStop(0.65, rand() > 0.45 ? '#e4aa86' : '#dc9980');
      cg.addColorStop(1, 'rgba(136, 62, 54, 0.85)');
      cCtx.fillStyle = cg;
      cCtx.beginPath();
      cCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      cCtx.fill();

      // Interlobular crevice ring
      cCtx.strokeStyle = 'rgba(116, 42, 40, 0.42)';
      cCtx.lineWidth = 1.2;
      cCtx.stroke();

      // High-relief lobular dome in bump map
      const bg = bCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
      bg.addColorStop(0, '#f2f2f2');
      bg.addColorStop(0.72, '#b0b0b0');
      bg.addColorStop(1, '#262626');
      bCtx.fillStyle = bg;
      bCtx.beginPath();
      bCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      bCtx.fill();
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

function buildSculptedPancreasGeometry(highDetail: boolean): THREE.BufferGeometry {
  // Anatomical centerline from Head (-X) through Neck & Body across to Tail (+X)
  const spine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, -0.22, 0.02), // Head inferior pole
    new THREE.Vector3(-0.54, -0.08, 0.04), // Head center
    new THREE.Vector3(-0.24, -0.02, 0.05), // Neck
    new THREE.Vector3(0.22, 0.08, 0.02), // Body
    new THREE.Vector3(0.62, 0.18, -0.04), // Distal body
    new THREE.Vector3(0.86, 0.24, -0.06), // Tail
  ]);

  const tSegs = highDetail ? 68 : 28;
  const rSegs = highDetail ? 36 : 16;
  const frames = spine.computeFrenetFrames(tSegs, false);

  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  const binorm = new THREE.Vector3();
  const pos = new THREE.Vector3();

  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    spine.getPointAt(t, pt);
    tan.copy(frames.tangents[i]).normalize();

    binorm.set(0, 0, 1);
    side.crossVectors(binorm, tan).normalize();
    binorm.crossVectors(tan, side).normalize();

    // Smooth dome caps at head & tail + constricted neck around t ~ 0.34
    let cap = 1;
    if (t < 0.08) cap = Math.sin((t / 0.08) * (Math.PI / 2));
    if (t > 0.9) cap = Math.sin(((1 - t) / 0.1) * (Math.PI / 2));

    const neckPinch = 1 - 0.22 * Math.exp(-Math.pow((t - 0.34) / 0.1, 2));
    const headBulb = 1 + 0.55 * Math.exp(-Math.pow((t - 0.14) / 0.14, 2));
    const tailTaper = 1 - Math.pow(t, 1.3) * 0.55;

    const ry = Math.max(0.004, 0.22 * cap * neckPinch * headBulb * tailTaper);
    const rz = ry * 0.68;

    for (let j = 0; j <= rSegs; j++) {
      const u = j / rSegs;
      const theta = u * Math.PI * 2;
      // Cobblestone lobular 3D silhouette modulation
      const lobuleRelief =
        1 +
        Math.sin(t * 42 + theta * 5) * 0.045 +
        Math.cos(t * 28 - theta * 4) * 0.035;

      const lx = Math.cos(theta) * ry * lobuleRelief;
      const lz = Math.sin(theta) * rz * lobuleRelief;

      pos.copy(pt).addScaledVector(side, lx).addScaledVector(binorm, lz);
      vertices.push(pos.x, pos.y, pos.z);
      uvs.push(t * 2.4, u);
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

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedPancreas(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DPancreas {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const parts: PancreasSubPart[] = [];
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createPancreasLobularTextures(highDetail, maxAniso);
  const textures: THREE.Texture[] = [colorTex, bumpTex];

  const glandMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.042,
    roughness: 0.36,
    metalness: 0.02,
    clearcoat: 0.72,
    clearcoatRoughness: 0.22,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffe4d6),
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const ductMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef3c7,
    roughness: 0.24,
    clearcoat: 0.85,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.25,
  });

  const duoContextMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc887d,
    roughness: 0.34,
    clearcoat: 0.75,
    transparent: true,
    opacity: 0.82,
  });

  const bileContextMat = new THREE.MeshPhysicalMaterial({
    color: 0x6b8a28,
    roughness: 0.28,
    clearcoat: 0.85,
  });

  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xc82432,
    roughness: 0.24,
    clearcoat: 0.82,
  });

  const veinMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b63a3,
    roughness: 0.26,
    clearcoat: 0.78,
  });

  materials.push(glandMat, ductMat, duoContextMat, bileContextMat, arteryMat, veinMat);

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

  // 1. Main Glandular Parenchyma (Head, Neck, Body, Tail)
  const glandGeo = buildSculptedPancreasGeometry(highDetail);
  geometries.push(glandGeo);
  const glandMesh = new THREE.Mesh(glandGeo, glandMat);
  glandMesh.renderOrder = 2;
  registerPart(group, glandMesh, 'body', 'Pancreatic Gland (Head, Neck, Body & Tail)', new THREE.Vector3(0, 0, 0.25));

  // Uncinate Process hooking inferiorly from Head
  const uncinateGeo = new THREE.SphereGeometry(0.18, highDetail ? 22 : 10, highDetail ? 16 : 8);
  uncinateGeo.scale(1.1, 0.85, 0.65);
  geometries.push(uncinateGeo);
  const uncinateMesh = new THREE.Mesh(uncinateGeo, glandMat);
  uncinateMesh.position.set(-0.46, -0.38, 0.01);
  uncinateMesh.rotation.z = 0.45;
  uncinateMesh.renderOrder = 2;
  registerPart(group, uncinateMesh, 'uncinate', 'Uncinate Process', new THREE.Vector3(-0.2, -0.45, 0.15));

  // Invisible hit volumes for Head, Neck, Tail identification
  const regionZones: [string, string, [number, number, number], number, THREE.Vector3][] = [
    ['head', 'Head of Pancreas', [-0.56, -0.1, 0.05], 0.28, new THREE.Vector3(-0.35, 0, 0.2)],
    ['neck', 'Neck of Pancreas', [-0.24, -0.02, 0.05], 0.18, new THREE.Vector3(0, 0.2, 0.2)],
    ['tail', 'Tail of Pancreas', [0.76, 0.22, -0.04], 0.18, new THREE.Vector3(0.45, 0.2, 0.15)],
  ];
  const zoneMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  materials.push(zoneMat);
  regionZones.forEach(([id, lbl, pos, rad, dir]) => {
    const zGeo = new THREE.SphereGeometry(rad, 10, 8);
    geometries.push(zGeo);
    const zm = new THREE.Mesh(zGeo, zoneMat);
    zm.position.set(...pos);
    registerPart(group, zm, id, lbl, dir);
  });

  // 2. Main Pancreatic Duct (Wirsung) + Intralobular Side Ductules
  const mainDuctGroup = new THREE.Group();
  const wirsungCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.82, 0.23, -0.05),
    new THREE.Vector3(0.48, 0.15, 0.0),
    new THREE.Vector3(0.12, 0.06, 0.03),
    new THREE.Vector3(-0.24, -0.02, 0.05),
    new THREE.Vector3(-0.56, -0.14, 0.04),
    new THREE.Vector3(-0.78, -0.22, 0.02),
  ]);
  const wirsungGeo = new THREE.TubeGeometry(wirsungCurve, highDetail ? 40 : 16, 0.024, highDetail ? 12 : 6, false);
  geometries.push(wirsungGeo);
  mainDuctGroup.add(new THREE.Mesh(wirsungGeo, ductMat));

  // Fine side interlobular branches draining into Wirsung duct
  const branchCount = highDetail ? 12 : 6;
  for (let b = 0; b < branchCount; b++) {
    const t = 0.14 + (b / branchCount) * 0.76;
    const p0 = wirsungCurve.getPointAt(t);
    const dirY = b % 2 === 0 ? 1 : -1;
    const bCurve = new THREE.CatmullRomCurve3([
      p0,
      new THREE.Vector3(p0.x + 0.04, p0.y + dirY * 0.07, p0.z + 0.01),
      new THREE.Vector3(p0.x + 0.08, p0.y + dirY * 0.12, p0.z),
    ]);
    const bGeo = new THREE.TubeGeometry(bCurve, 8, 0.009, 6, false);
    geometries.push(bGeo);
    mainDuctGroup.add(new THREE.Mesh(bGeo, ductMat));
  }
  registerPart(group, mainDuctGroup, 'main-duct', 'Main Pancreatic Duct (Wirsung)', new THREE.Vector3(0, 0, 0.45));

  // 3. Accessory Pancreatic Duct (Santorini)
  const accCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, -0.06, 0.05),
    new THREE.Vector3(-0.58, 0.04, 0.04),
    new THREE.Vector3(-0.78, 0.06, 0.02),
  ]);
  const accGeo = new THREE.TubeGeometry(accCurve, 14, 0.014, 8, false);
  geometries.push(accGeo);
  const accMesh = new THREE.Mesh(accGeo, ductMat);
  registerPart(group, accMesh, 'accessory-duct', 'Accessory Pancreatic Duct (Santorini)', new THREE.Vector3(-0.2, 0.25, 0.35));

  // 4. Surrounding Digestive & Vascular Context (C-Duodenum, Bile Duct + Gallbladder, Splenic Artery & Vein)
  const contextGroup = new THREE.Group();
  const duoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, 0.34, 0.0),
    new THREE.Vector3(-0.88, 0.18, 0.02),
    new THREE.Vector3(-0.96, -0.18, 0.01),
    new THREE.Vector3(-0.78, -0.52, 0.0),
    new THREE.Vector3(-0.42, -0.56, 0.02),
    new THREE.Vector3(-0.24, -0.72, 0.04),
  ]);
  const duoGeo = new THREE.TubeGeometry(duoCurve, highDetail ? 34 : 14, 0.145, highDetail ? 16 : 8, false);
  geometries.push(duoGeo);
  contextGroup.add(new THREE.Mesh(duoGeo, duoContextMat));

  // Common Bile Duct descending from Gallbladder into Duodenal Ampulla
  const cbdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.64, 0.72, 0.12),
    new THREE.Vector3(-0.58, 0.34, 0.0),
    new THREE.Vector3(-0.62, -0.02, -0.03),
    new THREE.Vector3(-0.76, -0.22, 0.02),
  ]);
  const cbdGeo = new THREE.TubeGeometry(cbdCurve, 22, 0.028, 10, false);
  geometries.push(cbdGeo);
  contextGroup.add(new THREE.Mesh(cbdGeo, bileContextMat));

  if (highDetail) {
    const gbGeo = new THREE.SphereGeometry(0.14, 18, 14);
    gbGeo.scale(0.85, 0.85, 1.5);
    geometries.push(gbGeo);
    const gb = new THREE.Mesh(gbGeo, bileContextMat);
    gb.position.set(-0.74, 0.76, 0.18);
    gb.rotation.set(0.3, -0.5, 0);
    contextGroup.add(gb);
  }

  // Splenic Artery & Vein tracing the superior-posterior margin toward the tail
  const spArtCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.24, -0.06),
    new THREE.Vector3(0.18, 0.26, -0.05),
    new THREE.Vector3(0.56, 0.3, -0.08),
    new THREE.Vector3(0.92, 0.32, -0.08),
  ]);
  const spArtGeo = new THREE.TubeGeometry(spArtCurve, highDetail ? 24 : 10, 0.026, 8, false);
  geometries.push(spArtGeo);
  contextGroup.add(new THREE.Mesh(spArtGeo, arteryMat));

  const spVeinCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.12, -0.1),
    new THREE.Vector3(0.18, 0.16, -0.09),
    new THREE.Vector3(0.58, 0.22, -0.1),
    new THREE.Vector3(0.92, 0.24, -0.1),
  ]);
  const spVeinGeo = new THREE.TubeGeometry(spVeinCurve, highDetail ? 24 : 10, 0.032, 8, false);
  geometries.push(spVeinGeo);
  contextGroup.add(new THREE.Mesh(spVeinGeo, veinMat));

  registerPart(
    group,
    contextGroup,
    'surrounding-structures',
    'Duodenum, Bile Duct & Splenic Vessels',
    new THREE.Vector3(-0.45, 0.15, -0.35),
  );

  let smoothOpacity = 1.0;
  let lastElapsed = 0;

  const animate = (elapsed: number, internalView = false) => {
    const dt = Math.min(Math.max(elapsed - lastElapsed, 0.001), 0.1);
    lastElapsed = elapsed;

    // Smooth cutaway to reveal Main & Accessory Pancreatic Ducts
    const targetOp = internalView ? 0.28 : 1.0;
    smoothOpacity = THREE.MathUtils.damp(smoothOpacity, targetOp, 7, dt);
    glandMat.opacity = smoothOpacity;
    glandMat.depthWrite = smoothOpacity > 0.92;
    duoContextMat.opacity = internalView ? 0.35 : 0.82;

    // Gentle physiological enzymatic/vascular pulse
    const pulse = 1 + Math.sin(elapsed * 1.8) * 0.012;
    glandMesh.scale.set(1, pulse, pulse);
  };

  return {
    group,
    parts,
    structures: PANCREAS_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
