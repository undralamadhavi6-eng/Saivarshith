import * as THREE from 'three';

export type TeethViewMode = 'arches' | 'cutaway';

export interface TeethStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface TeethSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DTeeth {
  group: THREE.Group;
  motionGroup: THREE.Group;
  archesGroup: THREE.Group;
  cutawayGroup: THREE.Group;
  parts: TeethSubPart[];
  structures: TeethStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: TeethViewMode, internalView?: boolean) => void;
}

export const TEETH_STRUCTURES: TeethStructureInfo[] = [
  {
    id: 'incisors-canines',
    name: 'Incisors & Canines (Anterior Arch)',
    latin: 'Dentes incisivi & Dentes canini',
    role: 'Shearing & Tearing Anterior Dentition',
    description:
      'Chisel-edged central and lateral incisors slice food cleanly, flanked by pointed conical canines anchored by long single roots at the dental arch corners.',
    anchorLocal: new THREE.Vector3(0.0, 0.34, 0.96),
    color: '#f8fafc',
  },
  {
    id: 'premolars-molars',
    name: 'Premolars & Molars (Posterior Arch)',
    latin: 'Dentes premolares & Dentes molares (1st, 2nd, 3rd)',
    role: 'Crushing & Occlusal Grinding',
    description:
      'Bicuspid premolars transition to broad multi-cusp 1st, 2nd, and 3rd molars supported by bifurcated mandibular and trifurcated maxillary roots.',
    anchorLocal: new THREE.Vector3(-0.95, 0.14, -0.08),
    color: '#e2e8f0',
  },
  {
    id: 'enamel-dentin',
    name: 'Enamel, Dentin & Cementum (Cross-Section)',
    latin: 'Enamelum, Dentinum & Cementum',
    role: 'Hard Calcified Crown & Shock-Absorbing Core',
    description:
      'Acellular translucent enamel (~96% hydroxyapatite, hardest biological substance) shields living tubular dentin; cementum anchors periodontal fibers along the root.',
    anchorLocal: new THREE.Vector3(0.92, 0.56, 0.25),
    color: '#fef3c7',
  },
  {
    id: 'pulp-canal',
    name: 'Dental Pulp, Pulp Chamber, Root Canal & Apical Foramen',
    latin: 'Pulpa dentis, Canalis radicis & Foramen apicis dentis',
    role: 'Neurovascular Vitality & Sensory Innervation',
    description:
      'Living soft tissue inside the central pulp chamber and tapering root canals supplying arterioles, venules, and trigeminal sensory nerves through the apical foramen.',
    anchorLocal: new THREE.Vector3(0.92, -0.15, 0.28),
    color: '#ef4444',
  },
  {
    id: 'periodontium-bone',
    name: 'Gingiva, Periodontal Ligament, Alveolar Bone & Mandibular Nerve',
    latin: 'Gingiva, Ligamentum periodontale & Os alveolare',
    role: 'Shock-Absorbing Socket Suspension & Innervation',
    description:
      'Vascularized pink gingiva seals the cervical neck while collagenous periodontal ligament suspends roots inside porous alveolar bone fed by inferior alveolar nerves and vessels.',
    anchorLocal: new THREE.Vector3(-0.88, -0.58, 0.24),
    color: '#fb7185',
  },
];

function createBoneTexture(maxAnisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ddd3be';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = ((i * 53) % 256);
      const y = ((i * 97) % 256);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(166, 148, 120, 0.22)' : 'rgba(245, 238, 224, 0.22)';
      ctx.fillRect(x, y, 3, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildSculptedTeeth(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DTeeth {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;
  const seg = highDetail ? 24 : 12;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const archesGroup = new THREE.Group();
  const cutawayGroup = new THREE.Group();
  group.add(motionGroup);
  motionGroup.add(archesGroup, cutawayGroup);

  const parts: TeethSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const boneTex = createBoneTexture(maxAnisotropy);
  textures.push(boneTex);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const registerPart = (
    parent: THREE.Object3D,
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
    parent.add(mesh);
    parts.push({ structureId, mesh, label, offsetDir });
  };

  // Materials
  const enamelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf7f4eb,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      sheen: 0.2,
      sheenColor: new THREE.Color(0xffffff),
    }),
  );

  const rootMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6d6b5,
      roughness: 0.42,
      clearcoat: 0.35,
    }),
  );

  const dentinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf3d48c,
      roughness: 0.38,
      clearcoat: 0.45,
      side: THREE.DoubleSide,
    }),
  );

  const pulpMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      clearcoat: 0.72,
    }),
  );

  const gingivaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe87b89,
      roughness: 0.36,
      clearcoat: 0.65,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    }),
  );

  const boneMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdfd4bd,
      map: boneTex,
      roughness: 0.56,
      clearcoat: 0.18,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const pdlMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf9a8d4,
      roughness: 0.45,
    }),
  );

  const nerveMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      emissive: 0x854d0e,
      emissiveIntensity: 0.22,
      roughness: 0.35,
    }),
  );

  const arteryMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.3, clearcoat: 0.6 }),
  );
  const veinMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.32, clearcoat: 0.6 }),
  );

  // =========================================================
  // 1. FULL UPPER (MAXILLARY) & LOWER (MANDIBULAR) DENTAL ARCHES (32 TEETH)
  // =========================================================
  const anteriorGroup = new THREE.Group();
  const posteriorGroup = new THREE.Group();
  const supportGroup = new THREE.Group();

  const buildArch = (isUpper: boolean) => {
    const dirY = isUpper ? 1 : -1;
    const jawY = isUpper ? 0.22 : -0.22;

    // Parabolic dental arch equation: 8 teeth per quadrant (Central Incisor .. 3rd Molar)
    for (const side of [-1, 1]) {
      for (let tIdx = 0; tIdx < 8; tIdx++) {
        // Angle along U-shaped arch from midline (0) back to 3rd molar (~1.38 rad)
        const u = (tIdx + 0.45) / 8.0;
        const theta = u * 1.44;
        const x = side * Math.sin(theta) * (0.48 + u * 0.16);
        const z = Math.cos(theta) * 0.72 - 0.12 - u * 0.18;

        const isAnterior = tIdx < 3; // central incisor, lateral incisor, canine
        const isPremolar = tIdx === 3 || tIdx === 4;

        const tooth = new THREE.Group();
        tooth.position.set(x, jawY, z);
        tooth.rotation.y = side * theta * 0.85;

        // Crown geometry
        const w = isAnterior ? (tIdx === 0 ? 0.088 : 0.074) : isPremolar ? 0.086 : 0.118;
        const h = isAnterior ? 0.145 : 0.115;
        const d = isAnterior ? 0.064 : isPremolar ? 0.092 : 0.114;

        const crownGeo = trackGeo(new THREE.SphereGeometry(0.5, 12, 10));
        const crown = new THREE.Mesh(crownGeo, enamelMat);
        crown.scale.set(w, h, d);
        crown.position.y = -dirY * (h * 0.5);
        tooth.add(crown);

        // Multi-cusp bumps for premolars and molars
        if (!isAnterior) {
          const cuspOffsets = isPremolar
            ? [
                [-0.018, 0.02],
                [0.018, -0.02],
              ]
            : [
                [-0.026, 0.026],
                [0.026, 0.026],
                [-0.026, -0.026],
                [0.026, -0.026],
              ];
          cuspOffsets.forEach(([cx, cz]) => {
            const cusp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 8, 8)), enamelMat);
            cusp.position.set(cx, -dirY * (h * 0.88), cz);
            tooth.add(cusp);
          });
        }

        // Root(s): 1 for anterior, 2 for premolar/lower molar, 3 for upper molar
        const rootCount = isAnterior ? 1 : isUpper && !isPremolar ? 3 : 2;
        for (let r = 0; r < rootCount; r++) {
          const rootLen = tIdx === 2 ? 0.25 : 0.19;
          const rGeo = trackGeo(new THREE.ConeGeometry(0.024, rootLen, 8));
          const root = new THREE.Mesh(rGeo, rootMat);
          const rx = rootCount === 1 ? 0 : (r - (rootCount - 1) * 0.5) * 0.036;
          const rz = rootCount === 3 && r === 1 ? -0.032 : 0;
          root.position.set(rx, dirY * (rootLen * 0.45), rz);
          if (!isUpper) root.rotation.x = Math.PI;
          tooth.add(root);
        }

        if (isAnterior) anteriorGroup.add(tooth);
        else posteriorGroup.add(tooth);
      }
    }

    // Gingiva gum collar + translucent alveolar jawbone + neurovascular bundle
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, jawY, -0.58),
      new THREE.Vector3(-0.48, jawY, 0.28),
      new THREE.Vector3(0.0, jawY, 0.62),
      new THREE.Vector3(0.48, jawY, 0.28),
      new THREE.Vector3(0.62, jawY, -0.58),
    ]);
    const gumRidge = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(archCurve, 32, 0.068, 12, false)),
      gingivaMat,
    );
    gumRidge.position.y = -dirY * 0.015;
    gumRidge.scale.set(1.0, 0.72, 1.0);
    supportGroup.add(gumRidge);

    const boneRidge = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(archCurve, 32, 0.125, 14, false)),
      boneMat,
    );
    boneRidge.position.y = dirY * 0.16;
    boneRidge.scale.set(1.02, 1.35, 1.02);
    supportGroup.add(boneRidge);

    // Inferior / Superior Alveolar Nerve + Artery + Vein running along jaw
    for (const s of [-1, 1]) {
      const nvCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.64, jawY + dirY * 0.24, -0.55),
        new THREE.Vector3(s * 0.52, jawY + dirY * 0.2, 0.05),
        new THREE.Vector3(s * 0.34, jawY + dirY * 0.18, 0.46),
        new THREE.Vector3(s * 0.12, jawY + dirY * 0.18, 0.6),
      ]);
      supportGroup.add(
        new THREE.Mesh(trackGeo(new THREE.TubeGeometry(nvCurve, 20, 0.013, 6, false)), nerveMat),
      );
      supportGroup.add(
        new THREE.Mesh(trackGeo(new THREE.TubeGeometry(nvCurve, 20, 0.009, 6, false)), arteryMat),
      );
    }
  };

  buildArch(true);
  buildArch(false);

  registerPart(
    archesGroup,
    anteriorGroup,
    'incisors-canines',
    'Incisors & Canines (Anterior Arch)',
    new THREE.Vector3(0, 0, 0.28),
  );
  registerPart(
    archesGroup,
    posteriorGroup,
    'premolars-molars',
    'Premolars & Molars (Posterior Arch)',
    new THREE.Vector3(-0.22, 0, -0.15),
  );
  registerPart(
    archesGroup,
    supportGroup,
    'periodontium-bone',
    'Gingiva, Periodontal Ligament, Alveolar Bone & Mandibular Nerve',
    new THREE.Vector3(0, -0.22, 0),
  );

  // =========================================================
  // 2. INTERNAL CROSS-SECTION TOOTH MODE (MOLAR CUTAWAY)
  // =========================================================
  // Half-cutaway Enamel crown (open front to expose Dentin and Pulp Chamber)
  const enamelDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.44, seg, 22, Math.PI * 0.15, Math.PI * 1.15, 0, Math.PI * 0.62)),
    enamelMat,
  );
  enamelDome.scale.set(1.12, 1.08, 0.92);
  enamelDome.position.set(0, 0.28, 0);
  cutawayGroup.add(enamelDome);

  // Molar cusps atop cutaway enamel
  for (const cx of [-0.2, 0.2]) {
    const cusp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 16, 14)), enamelMat);
    cusp.scale.set(1.0, 0.72, 0.85);
    cusp.position.set(cx, 0.66, -0.05);
    cutawayGroup.add(cusp);
  }

  // Dentin core & two roots (cut open anteriorly)
  const dentinBody = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.36, seg, 18, Math.PI * 0.1, Math.PI * 1.25, 0, Math.PI * 0.68)),
    dentinMat,
  );
  dentinBody.scale.set(1.08, 1.02, 0.88);
  dentinBody.position.set(0, 0.26, 0);
  cutawayGroup.add(dentinBody);

  for (const s of [-1, 1]) {
    const rootDentin = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.055, 0.78, 18, 2, true, Math.PI * 0.1, Math.PI * 1.35)),
      dentinMat,
    );
    rootDentin.position.set(s * 0.2, -0.28, 0);
    rootDentin.rotation.z = s * -0.14;
    cutawayGroup.add(rootDentin);

    // Thin Cementum & Periodontal Ligament sleeve around each root
    const pdlSleeve = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.158, 0.068, 0.76, 16, 2, true, Math.PI * 0.1, Math.PI * 1.35)),
      pdlMat,
    );
    pdlSleeve.position.set(s * 0.2, -0.28, 0);
    pdlSleeve.rotation.z = s * -0.14;
    cutawayGroup.add(pdlSleeve);
  }

  // Central Dental Pulp Chamber + Dual Root Canals + Apical Foramen vessels
  const pulpChamber = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 18, 16)), pulpMat);
  pulpChamber.scale.set(1.25, 0.85, 0.72);
  pulpChamber.position.set(0, 0.26, 0.02);
  cutawayGroup.add(pulpChamber);

  for (const s of [-1, 1]) {
    const canalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.11, 0.2, 0.02),
      new THREE.Vector3(s * 0.17, -0.18, 0.02),
      new THREE.Vector3(s * 0.24, -0.68, 0.02),
      new THREE.Vector3(s * 0.05, -0.82, 0.02),
    ]);
    cutawayGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(canalCurve, 20, 0.032, 10, false)), pulpMat),
    );
    cutawayGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(canalCurve, 20, 0.015, 8, false)), nerveMat),
    );
  }

  // Surrounding Gingiva collar & Alveolar Bone socket cross-section
  const cutGingiva = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.92, 0.16, 0.48)),
    gingivaMat,
  );
  cutGingiva.position.set(0, 0.02, -0.06);
  cutawayGroup.add(cutGingiva);

  const cutAlveolarBone = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.96, 0.72, 0.5)),
    boneMat,
  );
  cutAlveolarBone.position.set(0, -0.44, -0.06);
  cutawayGroup.add(cutAlveolarBone);

  // Horizontal inferior alveolar bundle below roots
  const bundleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, -0.82, 0.02),
    new THREE.Vector3(0.0, -0.84, 0.02),
    new THREE.Vector3(0.62, -0.82, 0.02),
  ]);
  cutawayGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(bundleCurve, 16, 0.022, 8, false)), nerveMat),
  );
  cutawayGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(bundleCurve, 16, 0.016, 8, false)), arteryMat),
  );
  cutawayGroup.add(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(bundleCurve, 16, 0.018, 8, false)), veinMat),
  );

  // Tag cutaway sub-meshes with exact structure IDs
  enamelDome.userData.structureId = 'enamel-dentin';
  enamelDome.userData.regionLabel = 'Enamel, Dentin & Cementum';
  dentinBody.userData.structureId = 'enamel-dentin';
  dentinBody.userData.regionLabel = 'Enamel, Dentin & Cementum';
  pulpChamber.userData.structureId = 'pulp-canal';
  pulpChamber.userData.regionLabel = 'Dental Pulp, Pulp Chamber & Root Canal';
  cutGingiva.userData.structureId = 'periodontium-bone';
  cutGingiva.userData.regionLabel = 'Gingiva, Periodontal Ligament & Alveolar Bone';
  cutAlveolarBone.userData.structureId = 'periodontium-bone';
  cutAlveolarBone.userData.regionLabel = 'Gingiva, Periodontal Ligament & Alveolar Bone';

  cutawayGroup.visible = false;

  const animate = (elapsed: number, viewMode: TeethViewMode = 'arches', internalView = false) => {
    const showCutaway = viewMode === 'cutaway' || internalView;
    archesGroup.visible = !showCutaway;
    cutawayGroup.visible = showCutaway;

    // Gentle occlusal micro-breathing / jaw poise on inner motionGroup
    motionGroup.position.y = Math.sin(elapsed * 1.1) * 0.01;
  };

  return {
    group,
    motionGroup,
    archesGroup,
    cutawayGroup,
    parts,
    structures: TEETH_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
