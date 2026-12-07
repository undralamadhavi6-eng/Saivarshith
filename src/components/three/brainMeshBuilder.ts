import * as THREE from 'three';

export type BrainViewMode = 'external' | 'sagittal' | 'coronal' | 'transverse' | 'transparent';

export interface BrainStructureInfo {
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

export interface BrainSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DBrain {
  group: THREE.Group;
  motionGroup: THREE.Group;
  parts: BrainSubPart[];
  structures: BrainStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  synapsePulses: {
    mesh: THREE.Mesh;
    curve: THREE.CatmullRomCurve3;
    offset: number;
    speed: number;
  }[];
  animate: (elapsed: number, viewMode?: BrainViewMode, internalView?: boolean) => void;
}

export const BRAIN_STRUCTURES: BrainStructureInfo[] = [
  {
    id: 'frontal-lobe',
    name: 'Frontal Lobe (Precentral, Sup/Mid/Inf Frontal Gyri)',
    latin: 'Lobus frontalis & Gyrus precentralis',
    role: 'Executive Function, Speech & Voluntary Motor Control',
    description:
      'Anterior cerebral lobe bounded posteriorly by the central sulcus and inferiorly by the lateral sulcus; features superior, middle, and inferior frontal gyri plus the primary motor precentral gyrus.',
    location: 'Anterior cranial fossa behind the forehead',
    functions: 'Planning, working memory, impulse control, Broca speech production, voluntary muscle execution.',
    related: 'Central sulcus, Precentral gyrus, Corpus callosum, Basal ganglia',
    anchorLocal: new THREE.Vector3(-0.78, 0.56, 0.72),
    color: '#e5989b',
  },
  {
    id: 'parietal-lobe',
    name: 'Parietal Lobe (Postcentral Gyrus & Parietal Lobule)',
    latin: 'Lobus parietalis & Gyrus postcentralis',
    role: 'Somatosensory Integration & Spatial Mapping',
    description:
      'Superior-posterior cerebral lobe situated behind the central sulcus; the postcentral gyrus serves as primary somatosensory cortex while superior and inferior parietal lobules process spatial orientation.',
    location: 'Beneath the parietal skull bones superiorly',
    functions: 'Touch, temperature, pain, proprioception, spatial navigation, multisensory calculation.',
    related: 'Central sulcus, Postcentral gyrus, Thalamus, Occipital cortex',
    anchorLocal: new THREE.Vector3(0.76, 0.74, -0.18),
    color: '#d4a373',
  },
  {
    id: 'temporal-lobe',
    name: 'Temporal Lobe & Insular Cortex',
    latin: 'Lobus temporalis & Cortex insularis',
    role: 'Auditory Processing, Language & Interoception',
    description:
      'Inferolateral lobe beneath the lateral (Sylvian) sulcus displaying superior, middle, and inferior temporal gyri; folding open the lateral sulcus reveals the deep insular cortex.',
    location: 'Middle cranial fossa lateral to brainstem',
    functions: 'Hearing, Wernicke speech comprehension, object recognition, visceral taste/emotion (insula).',
    related: 'Lateral sulcus, Insular cortex, Hippocampus, Amygdala',
    anchorLocal: new THREE.Vector3(-0.92, -0.08, 0.14),
    color: '#f4a261',
  },
  {
    id: 'occipital-lobe',
    name: 'Occipital Lobe (Visual Cortex)',
    latin: 'Lobus occipitalis & Cortex visualis',
    role: 'Primary Visual Perception & Color/Motion Decoding',
    description:
      'Posterior pole of the cerebral hemispheres resting atop the cerebellar tentorium, housing primary and associative visual cortex around the calcarine sulcus.',
    location: 'Posterior cranial pole above the cerebellum',
    functions: 'Retinotopic edge, shape, color, motion, and visual depth processing.',
    related: 'Thalamus (LGN), Parietal lobule, Cerebellum',
    anchorLocal: new THREE.Vector3(0.74, 0.18, -0.84),
    color: '#e9c46a',
  },
  {
    id: 'corpus-callosum-ventricles',
    name: 'Corpus Callosum & Ventricular System (Lateral, 3rd & 4th)',
    latin: 'Corpus callosum & Ventriculi encephali',
    role: 'Interhemispheric Commissure & CSF Circulation',
    description:
      'Dense arched white-matter tract (~200M axons) linking left and right hemispheres above the paired C-shaped lateral ventricles, midline third ventricle, and diamond-shaped fourth ventricle.',
    location: 'Deep medial midline beneath longitudinal cerebral fissure',
    functions: 'Synchronizes bilateral cognition; circulates buoyant, protective cerebrospinal fluid (CSF).',
    related: 'White matter, Caudate nucleus, Thalamus, Brainstem',
    anchorLocal: new THREE.Vector3(0.0, 0.86, 0.08),
    color: '#fef08a',
  },
  {
    id: 'thalamus-hypothalamus',
    name: 'Thalamus, Hypothalamus, Pineal & Pituitary Glands',
    latin: 'Thalamus, Hypothalamus, Glandula pinealis & Hypophysis',
    role: 'Sensory Relay, Homeostasis & Neuroendocrine Axis',
    description:
      'Paired egg-shaped thalamic relay hubs sitting above the autonomic hypothalamus, connected inferiorly to the pituitary gland and posteriorly to the melatonin-secreting pineal gland.',
    location: 'Central diencephalon flanking the third ventricle',
    functions: 'Filters all non-olfactory sensory traffic; regulates body temperature, circadian sleep, hunger, and pituitary hormones.',
    related: 'Third ventricle, Limbic system, Pituitary, Pineal gland',
    anchorLocal: new THREE.Vector3(0.84, 0.02, 0.25),
    color: '#fb7185',
  },
  {
    id: 'limbic-basal-ganglia',
    name: 'Basal Ganglia (Caudate, Putamen, Globus Pallidus) & Hippocampus / Amygdala',
    latin: 'Nuclei basales, Hippocampus & Corpus amygdaloideum',
    role: 'Motor Initiation, Memory Consolidation & Emotion',
    description:
      'Subcortical caudate nucleus arching around the putamen and globus pallidus regulates smooth movement, while medial temporal hippocampus and amygdala govern memory and emotional salience.',
    location: 'Deep forebrain surrounding thalamus and inferior lateral ventricles',
    functions: 'Motor planning & habit learning; converting short-term experiences into long-term episodic memories.',
    related: 'Frontal lobe, Temporal lobe, Thalamus, Lateral ventricles',
    anchorLocal: new THREE.Vector3(-0.88, -0.35, -0.18),
    color: '#c084fc',
  },
  {
    id: 'cerebellum-brainstem',
    name: 'Cerebellum (Arbor Vitae) & Brainstem (Midbrain, Pons, Medulla)',
    latin: 'Cerebellum, Arbor vitae, Mesencephalon, Pons & Medulla oblongata',
    role: 'Motor Precision, Balance & Vital Autonomic Survival',
    description:
      'Finely ridged cerebellum with tree-like white-matter arbor vitae coordinates balance and fine movement behind the midbrain, bulbous pons, and cardiorespiratory medulla oblongata.',
    location: 'Posterior cranial fossa inferior to occipital lobes',
    functions: 'Posture, motor coordination, eye tracking; heart rate, breathing rhythm, swallowing, and cranial nerve nuclei.',
    related: 'Fourth ventricle, Spinal cord, Thalamus',
    anchorLocal: new THREE.Vector3(0.68, -0.72, -0.45),
    color: '#93c5fd',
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

// High-resolution natural cortical folding field (gyri cushions separated by deep narrow sulci)
function gyriField(x: number, y: number, z: number): number {
  const wx = x + 0.25 * Math.sin(y * 4.9 + z * 3.8) + 0.12 * Math.cos(z * 6.5 - x * 4.2);
  const wy = y + 0.25 * Math.sin(z * 4.4 + x * 4.7) + 0.12 * Math.cos(x * 6.1 + y * 5.0);
  const wz = z + 0.25 * Math.sin(x * 4.2 + y * 5.2) + 0.12 * Math.cos(y * 6.2 - z * 4.3);

  const w1 = Math.sin(wx * 9.8 + Math.cos(wy * 7.4) * 1.45);
  const w2 = Math.sin(wy * 10.5 + Math.cos(wz * 8.2) * 1.35);
  const w3 = Math.sin(wz * 10.1 + Math.cos(wx * 7.8) * 1.4);

  const r1 = 1 - Math.abs(w1);
  const r2 = 1 - Math.abs(w2);
  const r3 = 1 - Math.abs(w3);

  const combined = r1 * 0.4 + r2 * 0.35 + r3 * 0.25;
  return Math.pow(Math.max(0, combined), 0.72);
}

// Determine which cerebral lobe a cortical vertex belongs to (anatomical sulcal boundaries)
type LobeKey = 'frontal' | 'parietal' | 'temporal' | 'occipital';
function classifyLobe(v: THREE.Vector3): LobeKey {
  // Central sulcus slopes slightly forward as it descends laterally: z ≈ 0.08 + y * 0.26
  const centralSulcusZ = 0.06 + v.y * 0.24;
  // Lateral (Sylvian) sulcus slopes downward-posteriorly: y ≈ -0.05 + z * 0.22
  const lateralSulcusY = -0.04 + v.z * 0.18;

  if (v.z < -0.46 - v.y * 0.18) {
    return 'occipital';
  }
  if (v.y < lateralSulcusY && v.z > -0.48 && v.z < 0.34) {
    return 'temporal';
  }
  if (v.z >= centralSulcusZ) {
    return 'frontal';
  }
  return 'parietal';
}

function createRealisticBrainTextures(highDetail: boolean, maxAnisotropy: number) {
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

  if (cCtx && bCtx && rCtx) {
    // Natural living brain grey-matter pink-tan base
    const grad = cCtx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0.0, '#dfb3aa');
    grad.addColorStop(0.5, '#d39f96');
    grad.addColorStop(1.0, '#c78f86');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = '#585858';
    rCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(9012);
    // Subtle micro-mottling of grey matter & pia mater sheen
    for (let i = 0; i < (highDetail ? 420 : 140); i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 4 + rand() * 14;
      cCtx.fillStyle = rand() > 0.5 ? 'rgba(246, 214, 206, 0.22)' : 'rgba(156, 86, 82, 0.18)';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = rand() > 0.5 ? 'rgba(175,175,175,0.2)' : 'rgba(90,90,90,0.2)';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.8, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Rich pial surface blood vessels (fine branching cerebral arteries & deep-blue cortical veins)
    for (let v = 0; v < (highDetail ? 68 : 24); v++) {
      let vx = rand() * size;
      let vy = rand() * size;
      let ang = rand() * Math.PI * 2;
      const isVein = v % 3 === 0;
      cCtx.strokeStyle = isVein ? 'rgba(44, 62, 130, 0.48)' : 'rgba(162, 24, 38, 0.45)';
      cCtx.lineWidth = isVein ? 1.5 : 1.1;
      cCtx.beginPath();
      cCtx.moveTo(vx, vy);
      for (let s = 0; s < 7; s++) {
        ang += (rand() - 0.5) * 0.72;
        vx += Math.cos(ang) * 12;
        vy += Math.sin(ang) * 12;
        cCtx.lineTo(vx, vy);
      }
      cCtx.stroke();

      bCtx.strokeStyle = 'rgba(220, 220, 220, 0.32)';
      bCtx.lineWidth = 1.4;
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

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.anisotropy = maxAnisotropy;

  return { colorTex, bumpTex, roughTex };
}

function createCerebellarFoliaTexture(highDetail: boolean, maxAnisotropy: number) {
  const size = highDetail ? 512 : 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c88d86';
    ctx.fillRect(0, 0, size, size);
    const step = highDetail ? 6 : 5;
    for (let y = 0; y < size; y += step) {
      ctx.fillStyle = (y / step) % 2 === 0 ? 'rgba(236, 198, 190, 0.42)' : 'rgba(98, 46, 48, 0.42)';
      ctx.fillRect(0, y, size, Math.max(2, step * 0.45));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildLobeSplitHemisphere(
  side: -1 | 1,
  targetLobe: LobeKey | 'all',
  highDetail: boolean,
): THREE.BufferGeometry {
  const segW = highDetail ? 72 : 28;
  const segH = highDetail ? 56 : 22;
  const baseGeo = new THREE.SphereGeometry(0.62, segW, segH);
  const pos = baseGeo.attributes.position;
  const index = baseGeo.index!;

  const transformed: THREE.Vector3[] = [];
  const uvs: number[] = [];
  const uvAttr = baseGeo.attributes.uv;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    const isMedial = (side === -1 && v.x > 0) || (side === 1 && v.x < 0);
    if (isMedial) {
      v.x *= 0.2;
    } else {
      v.x *= 0.9;
    }

    v.z *= 1.4;
    v.y *= 0.96;

    // Frontal pole gentle taper (+z)
    if (v.z > 0.2) {
      const f = (v.z - 0.2) / 0.72;
      v.x *= 1 - f * 0.14;
      v.y -= f * 0.06;
    }

    // Temporal lobe protrusion ventrolaterally
    const tempDist = Math.hypot((v.z - 0.06) * 1.4, (v.y + 0.24) * 1.75);
    if (!isMedial && tempDist < 0.56) {
      const bulge = (1 - tempDist / 0.56) * 0.125;
      v.x += side * bulge;
      v.y -= bulge * 0.65;
    }

    // Flatten inferior orbital/basal surface
    if (v.y < -0.22) {
      v.y = -0.22 + (v.y + 0.22) * 0.42;
    }

    // Deepen anatomical Central Sulcus & Lateral (Sylvian) Sulcus grooves
    const centralDist = Math.abs(v.z - (0.06 + v.y * 0.24));
    const lateralDist = Math.abs(v.y - (-0.04 + v.z * 0.18));
    let landmarkGroove = 0;
    if (!isMedial && v.y > -0.1 && centralDist < 0.055) {
      landmarkGroove = (1 - centralDist / 0.055) * 0.04;
    }
    if (!isMedial && v.z > -0.45 && v.z < 0.38 && lateralDist < 0.055) {
      landmarkGroove = Math.max(landmarkGroove, (1 - lateralDist / 0.055) * 0.055);
    }

    const fold = gyriField(v.x * 1.48 + side * 0.25, v.y * 1.48, v.z * 1.28);
    const disp = (fold - 0.36) * (highDetail ? 0.072 : 0.042) - landmarkGroove;
    const len = v.length() || 1;
    v.x += (v.x / len) * disp;
    v.y += (v.y / len) * disp;
    v.z += (v.z / len) * disp;

    transformed.push(v.clone());
    uvs.push(uvAttr.getX(i), uvAttr.getY(i));
  }

  // Extract triangles belonging to targetLobe (or all triangles)
  const outPos: number[] = [];
  const outUv: number[] = [];
  const outColor: number[] = [];
  const c = new THREE.Color();

  const pushVertex = (idx: number) => {
    const p = transformed[idx];
    outPos.push(p.x, p.y, p.z);
    outUv.push(uvs[idx * 2], uvs[idx * 2 + 1]);

    const fold = gyriField(p.x * 1.48 + side * 0.25, p.y * 1.48, p.z * 1.28);
    // Warm grey-matter crevice shading (darker red-brown in sulci, smooth creamy-pink on gyral crowns)
    const shade = 0.56 + fold * 0.48;
    c.setRGB(shade, shade * 0.94, shade * 0.92);
    outColor.push(c.r, c.g, c.b);
  };

  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i);
    const b = index.getX(i + 1);
    const d = index.getX(i + 2);
    if (targetLobe !== 'all') {
      const mid = transformed[a].clone().add(transformed[b]).add(transformed[d]).multiplyScalar(1 / 3);
      if (classifyLobe(mid) !== targetLobe) continue;
    }
    pushVertex(a);
    pushVertex(b);
    pushVertex(d);
  }

  baseGeo.dispose();
  const outGeo = new THREE.BufferGeometry();
  outGeo.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
  outGeo.setAttribute('uv', new THREE.Float32BufferAttribute(outUv, 2));
  outGeo.setAttribute('color', new THREE.Float32BufferAttribute(outColor, 3));
  outGeo.computeVertexNormals();
  return outGeo;
}

function buildCerebellumGeometry(highDetail: boolean): THREE.BufferGeometry {
  const segW = highDetail ? 48 : 20;
  const segH = highDetail ? 36 : 16;
  const geo = new THREE.SphereGeometry(0.32, segW, segH);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const lobeIndent = 1 - 0.2 * Math.exp(-v.x * v.x * 24);
    v.x *= 1.42;
    v.y *= 0.72 * lobeIndent;
    v.z *= 0.92 * lobeIndent;

    const folia = Math.sin(v.y * 56) * 0.013;
    const len = v.length() || 1;
    v.x += (v.x / len) * folia;
    v.z += (v.z / len) * folia;

    pos.setXYZ(i, v.x, v.y, v.z);
    const shade = 0.78 + Math.sin(v.y * 56) * 0.18;
    colors[i * 3] = shade;
    colors[i * 3 + 1] = shade * 0.92;
    colors[i * 3 + 2] = shade * 0.9;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function buildSculptedBrain(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
  withAmbientNetwork?: boolean;
}): Built3DBrain {
  const highDetail = options?.highDetail ?? true;
  const maxAniso = options?.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  group.add(motionGroup);

  const parts: BrainSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const synapsePulses: Built3DBrain['synapsePulses'] = [];

  const { colorTex, bumpTex, roughTex } = createRealisticBrainTextures(highDetail, maxAniso);
  const foliaTex = createCerebellarFoliaTexture(highDetail, maxAniso);
  textures.push(colorTex, bumpTex, roughTex, foliaTex);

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

  // Materials — index 0 is primary cortex material for HumanBody3D organMatMap
  const makeCortexMat = (tint = 0xffffff) =>
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: tint,
        map: colorTex,
        bumpMap: bumpTex,
        bumpScale: 0.014,
        roughnessMap: roughTex,
        roughness: 0.34,
        metalness: 0.02,
        clearcoat: 0.82,
        clearcoatRoughness: 0.16,
        sheen: 0.28,
        sheenColor: new THREE.Color(0xfbcfe8),
        vertexColors: true,
        emissive: new THREE.Color(0x3f1018),
        emissiveIntensity: 0.12,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
      }),
    );

  const frontalMat = makeCortexMat(0xffeae6);
  const parietalMat = makeCortexMat(0xfde6e2);
  const temporalMat = makeCortexMat(0xfde4de);
  const occipitalMat = makeCortexMat(0xfde8e0);
  const rightShellMat = makeCortexMat(0xffffff);

  const whiteMatterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf7efe4,
      roughness: 0.38,
      clearcoat: 0.45,
      side: THREE.DoubleSide,
    }),
  );

  const greyRimMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc98f89,
      roughness: 0.42,
      clearcoat: 0.38,
      side: THREE.DoubleSide,
    }),
  );

  const ventricleCsfMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
      roughness: 0.16,
      clearcoat: 0.92,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    }),
  );

  const thalamusMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9878b,
      roughness: 0.4,
      clearcoat: 0.48,
    }),
  );

  const basalGangliaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.16,
      roughness: 0.38,
      clearcoat: 0.5,
    }),
  );

  const limbicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.2,
      roughness: 0.36,
      clearcoat: 0.55,
    }),
  );

  const glandMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf43f5e,
      emissive: 0x881337,
      emissiveIntensity: 0.25,
      roughness: 0.32,
      clearcoat: 0.65,
    }),
  );

  const cerebMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf2dcd8,
      map: foliaTex,
      vertexColors: true,
      roughness: 0.38,
      clearcoat: 0.62,
      transparent: true,
      opacity: 1,
    }),
  );

  const stemMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6cfc7,
      roughness: 0.36,
      clearcoat: 0.52,
    }),
  );

  // =========================================================
  // 1. EXTERNAL CEREBRAL HEMISPHERES & 4 SELECTABLE LOBES + INSULA
  // =========================================================
  const lobeSpecs: {
    key: LobeKey;
    mat: THREE.MeshPhysicalMaterial;
    id: string;
    label: string;
    offset: THREE.Vector3;
  }[] = [
    {
      key: 'frontal',
      mat: frontalMat,
      id: 'frontal-lobe',
      label: 'Frontal Lobe (Precentral & Sup/Mid/Inf Frontal Gyri)',
      offset: new THREE.Vector3(0, 0.25, 0.55),
    },
    {
      key: 'parietal',
      mat: parietalMat,
      id: 'parietal-lobe',
      label: 'Parietal Lobe (Postcentral Gyrus & Parietal Lobule)',
      offset: new THREE.Vector3(0, 0.5, -0.18),
    },
    {
      key: 'temporal',
      mat: temporalMat,
      id: 'temporal-lobe',
      label: 'Temporal Lobe & Insular Cortex',
      offset: new THREE.Vector3(-0.48, -0.16, 0.15),
    },
    {
      key: 'occipital',
      mat: occipitalMat,
      id: 'occipital-lobe',
      label: 'Occipital Lobe (Visual Cortex)',
      offset: new THREE.Vector3(0, 0.05, -0.58),
    },
  ];

  // Left Hemisphere split into the 4 selectable lobes (plus deep Insular cortex!)
  lobeSpecs.forEach((spec) => {
    const lobeGroup = new THREE.Group();
    const lGeo = trackGeo(buildLobeSplitHemisphere(-1, spec.key, highDetail));
    const lMesh = new THREE.Mesh(lGeo, spec.mat);
    lMesh.position.set(-0.26, 0.16, 0.02);
    lMesh.rotation.z = 0.04;
    lobeGroup.add(lMesh);

    if (highDetail) {
      const rLobeGeo = trackGeo(buildLobeSplitHemisphere(1, spec.key, highDetail));
      const rLobeMesh = new THREE.Mesh(rLobeGeo, rightShellMat);
      rLobeMesh.position.set(0.26, 0.16, 0.02);
      rLobeMesh.rotation.z = -0.04;
      lobeGroup.add(rLobeMesh);
    }

    // Add deep folded Insular Cortex inside lateral sulcus under temporal/frontal operculum
    if (spec.key === 'temporal' && highDetail) {
      for (const s of [-1, 1]) {
        const insula = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.14, 14, 12)),
          greyRimMat,
        );
        insula.scale.set(0.45, 0.9, 1.35);
        insula.position.set(s * 0.38, 0.14, 0.1);
        lobeGroup.add(insula);
      }
    }

    registerPart(lobeGroup, spec.id, spec.label, spec.offset);
  });

  // For HumanBody3D low-detail fallback compatibility, right hemisphere when !highDetail
  if (!highDetail) {
    const rFull = new THREE.Mesh(trackGeo(buildLobeSplitHemisphere(1, 'all', false)), rightShellMat);
    rFull.position.set(0.26, 0.16, 0.02);
    rFull.rotation.z = -0.04;
    registerPart(rFull, 'frontal-lobe', 'Right Cerebral Hemisphere', new THREE.Vector3(0.4, 0.1, 0));
  }

  // =========================================================
  // 2. CORPUS CALLOSUM & VENTRICULAR SYSTEM (LATERAL, 3RD, 4TH)
  // =========================================================
  const callosumVentricleGroup = new THREE.Group();

  // Arched Corpus Callosum (Genu, Body, Splenium)
  const ccCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, 0.34),
    new THREE.Vector3(0, 0.28, 0.24),
    new THREE.Vector3(0, 0.32, 0.0),
    new THREE.Vector3(0, 0.25, -0.26),
    new THREE.Vector3(0, 0.15, -0.34),
  ]);
  const callosum = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(ccCurve, 28, 0.068, 12, false)),
    whiteMatterMat,
  );
  callosum.scale.set(2.2, 0.72, 1.0);
  callosumVentricleGroup.add(callosum);

  // Paired C-shaped Lateral Ventricles + 3rd & 4th Ventricles
  for (const s of [-1, 1]) {
    const lvCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.1, 0.16, 0.28),
      new THREE.Vector3(s * 0.12, 0.26, 0.06),
      new THREE.Vector3(s * 0.14, 0.18, -0.24),
      new THREE.Vector3(s * 0.24, 0.02, -0.14),
      new THREE.Vector3(s * 0.26, -0.06, 0.12),
    ]);
    callosumVentricleGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(lvCurve, 26, 0.042, 10, false)), ventricleCsfMat),
    );
  }
  const thirdVent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.036, 0.16, 0.18)), ventricleCsfMat);
  thirdVent.position.set(0, 0.08, -0.02);
  const fourthVent = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.068, 0)), ventricleCsfMat);
  fourthVent.scale.set(1.1, 1.35, 0.7);
  fourthVent.position.set(0, -0.26, -0.16);
  callosumVentricleGroup.add(thirdVent, fourthVent);

  registerPart(
    callosumVentricleGroup,
    'corpus-callosum-ventricles',
    'Corpus Callosum & Ventricular System (Lateral, 3rd & 4th)',
    new THREE.Vector3(0, 0.42, 0),
  );

  // =========================================================
  // 3. THALAMUS, HYPOTHALAMUS, PINEAL & PITUITARY GLANDS
  // =========================================================
  const diencephalonGroup = new THREE.Group();
  for (const s of [-1, 1]) {
    const thalamus = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.115, 18, 14)), thalamusMat);
    thalamus.scale.set(0.82, 0.92, 1.45);
    thalamus.position.set(s * 0.095, 0.1, -0.04);
    diencephalonGroup.add(thalamus);
  }
  // Hypothalamus funnel + Pituitary gland + Pineal gland
  const hypothalamus = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.085, 0.14, 12)), thalamusMat);
  hypothalamus.rotation.x = Math.PI;
  hypothalamus.position.set(0, -0.02, 0.08);
  const pituitary = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.044, 12, 12)), glandMat);
  pituitary.position.set(0, -0.14, 0.11);
  const pineal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 10, 10)), glandMat);
  pineal.position.set(0, 0.08, -0.2);
  diencephalonGroup.add(hypothalamus, pituitary, pineal);

  registerPart(
    diencephalonGroup,
    'thalamus-hypothalamus',
    'Thalamus, Hypothalamus, Pineal & Pituitary Glands',
    new THREE.Vector3(0.32, 0, 0.12),
  );

  // =========================================================
  // 4. BASAL GANGLIA (CAUDATE, PUTAMEN, GLOBUS PALLIDUS) & HIPPOCAMPUS / AMYGDALA
  // =========================================================
  const deepNucleiGroup = new THREE.Group();
  for (const s of [-1, 1]) {
    // Sweeping C-shaped Caudate Nucleus arching over thalamus
    const caudateCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.14, 0.14, 0.24),
      new THREE.Vector3(s * 0.16, 0.23, 0.04),
      new THREE.Vector3(s * 0.18, 0.14, -0.18),
      new THREE.Vector3(s * 0.22, -0.02, -0.12),
    ]);
    deepNucleiGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(caudateCurve, 22, 0.035, 10, false)), basalGangliaMat),
    );

    // Putamen (lateral) & Globus Pallidus (medial) lentiform nucleus
    const putamen = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 14, 12)), basalGangliaMat);
    putamen.scale.set(0.65, 1.0, 1.45);
    putamen.position.set(s * 0.27, 0.08, 0.04);
    const globus = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), thalamusMat);
    globus.scale.set(0.65, 0.9, 1.25);
    globus.position.set(s * 0.2, 0.07, 0.02);
    deepNucleiGroup.add(putamen, globus);

    // Hippocampus (seahorse curve) & Amygdala at anterior tip
    const hippoCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.22, -0.09, 0.12),
      new THREE.Vector3(s * 0.24, -0.08, -0.06),
      new THREE.Vector3(s * 0.2, 0.03, -0.22),
      new THREE.Vector3(s * 0.12, 0.18, -0.18),
    ]);
    deepNucleiGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(hippoCurve, 20, 0.036, 10, false)), limbicMat),
    );
    const amygdala = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 12, 10)), glandMat);
    amygdala.position.set(s * 0.22, -0.09, 0.18);
    deepNucleiGroup.add(amygdala);
  }
  registerPart(
    deepNucleiGroup,
    'limbic-basal-ganglia',
    'Basal Ganglia (Caudate, Putamen, Globus Pallidus) & Hippocampus / Amygdala',
    new THREE.Vector3(-0.35, -0.12, 0),
  );

  // =========================================================
  // 5. CEREBELLUM (ARBOR VITAE) & BRAINSTEM (MIDBRAIN, PONS, MEDULLA)
  // =========================================================
  const hindbrainGroup = new THREE.Group();
  const cerebMesh = new THREE.Mesh(trackGeo(buildCerebellumGeometry(highDetail)), cerebMat);
  cerebMesh.position.set(0, -0.34, -0.36);
  cerebMesh.rotation.x = 0.18;
  hindbrainGroup.add(cerebMesh);

  // Internal Arbor Vitae white-matter "Tree of Life" branches inside cerebellum
  for (const s of [-1, 1]) {
    for (let b = 0; b < 5; b++) {
      const ang = -0.7 + b * 0.36;
      const arborCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.08, -0.33, -0.28),
        new THREE.Vector3(s * 0.12, -0.33 + Math.sin(ang) * 0.12, -0.36 - Math.cos(ang) * 0.12),
        new THREE.Vector3(s * 0.14, -0.33 + Math.sin(ang) * 0.19, -0.38 - Math.cos(ang) * 0.2),
      ]);
      hindbrainGroup.add(
        new THREE.Mesh(trackGeo(new THREE.TubeGeometry(arborCurve, 10, 0.015, 6, false)), whiteMatterMat),
      );
    }
  }

  // Midbrain, Pons, Medulla Oblongata
  const midbrain = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.1, 0.18, 14)), stemMat);
  midbrain.position.set(0, -0.16, -0.06);
  midbrain.rotation.x = 0.28;

  const pons = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.175, 18, 16)), stemMat);
  pons.scale.set(1.06, 0.9, 1.12);
  pons.position.set(0, -0.34, -0.02);

  const medulla = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.068, 0.5, 16)), stemMat);
  medulla.position.set(0, -0.62, -0.1);
  medulla.rotation.x = 0.22;
  hindbrainGroup.add(midbrain, pons, medulla);

  registerPart(
    hindbrainGroup,
    'cerebellum-brainstem',
    'Cerebellum (Arbor Vitae) & Brainstem (Midbrain, Pons, Medulla)',
    new THREE.Vector3(0, -0.45, -0.35),
  );

  // =========================================================
  // 6. SECTION CUTAWAY WHITE-MATTER & GREY-MATTER PLATES (SAGITTAL / CORONAL / TRANSVERSE)
  // =========================================================
  const sectionPlatesGroup = new THREE.Group();

  // Sagittal medial white-matter cross-section plate
  const sagPlate = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.56, 32)),
    whiteMatterMat,
  );
  sagPlate.scale.set(1.38, 0.94, 1);
  sagPlate.rotation.y = Math.PI / 2;
  sagPlate.position.set(0.01, 0.16, 0.02);
  sagPlate.visible = false;

  // Coronal section grey-rim + white-matter slice
  const corPlateWhite = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.52, 32)), whiteMatterMat);
  corPlateWhite.scale.set(0.95, 0.9, 1);
  corPlateWhite.position.set(0, 0.16, 0.02);
  const corPlateGrey = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.51, 0.56, 32)), greyRimMat);
  corPlateGrey.scale.set(0.95, 0.9, 1);
  corPlateGrey.position.set(0, 0.16, 0.025);
  corPlateWhite.visible = false;
  corPlateGrey.visible = false;

  // Transverse (axial) section grey-rim + white-matter slice
  const transPlateWhite = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.56, 32)), whiteMatterMat);
  transPlateWhite.scale.set(0.95, 1.32, 1);
  transPlateWhite.rotation.x = -Math.PI / 2;
  transPlateWhite.position.set(0, 0.12, 0.02);
  const transPlateGrey = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.54, 0.59, 32)), greyRimMat);
  transPlateGrey.scale.set(0.95, 1.32, 1);
  transPlateGrey.rotation.x = -Math.PI / 2;
  transPlateGrey.position.set(0, 0.125, 0.02);
  transPlateWhite.visible = false;
  transPlateGrey.visible = false;

  sectionPlatesGroup.add(sagPlate, corPlateWhite, corPlateGrey, transPlateWhite, transPlateGrey);
  motionGroup.add(sectionPlatesGroup);

  const lobeMaterials = [frontalMat, parietalMat, temporalMat, occipitalMat];

  const animate = (elapsed: number, viewMode: BrainViewMode = 'external', internalView = false) => {
    const mode: BrainViewMode = internalView && viewMode === 'external' ? 'transparent' : viewMode;

    const showTransparent = mode === 'transparent';
    const isSagittal = mode === 'sagittal';
    const isCoronal = mode === 'coronal';
    const isTransverse = mode === 'transverse';

    // Adjust outer hemisphere opacity cleanly for section / internal inspection
    const targetLeftOpacity = showTransparent ? 0.18 : isCoronal || isTransverse ? 0.22 : 1.0;
    const targetRightOpacity = isSagittal || showTransparent ? 0.12 : isCoronal || isTransverse ? 0.22 : 1.0;

    lobeMaterials.forEach((m) => {
      m.opacity += (targetLeftOpacity - m.opacity) * 0.14;
      m.depthWrite = targetLeftOpacity > 0.85;
    });
    rightShellMat.opacity += (targetRightOpacity - rightShellMat.opacity) * 0.14;
    rightShellMat.depthWrite = targetRightOpacity > 0.85;

    cerebMat.opacity += ((isSagittal || showTransparent ? 0.34 : 1.0) - cerebMat.opacity) * 0.14;
    cerebMat.depthWrite = !(isSagittal || showTransparent);

    sagPlate.visible = isSagittal;
    corPlateWhite.visible = isCoronal;
    corPlateGrey.visible = isCoronal;
    transPlateWhite.visible = isTransverse;
    transPlateGrey.visible = isTransverse;

    // Subtle living neural perfusion pulse on inner motionGroup
    const pulse = 1 + Math.sin(elapsed * 1.8) * 0.01;
    motionGroup.scale.setScalar(pulse);
  };

  return {
    group,
    motionGroup,
    parts,
    structures: BRAIN_STRUCTURES,
    materials,
    textures,
    geometries,
    synapsePulses,
    animate,
  };
}
