import * as THREE from 'three';

export type ImmuneViewMode = 'microscopic' | 'cells' | 'organs';

export interface ImmuneStructureInfo {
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
  mode?: ImmuneViewMode;
}

export interface ImmuneSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DImmune {
  group: THREE.Group;
  motionGroup: THREE.Group;
  microscopicGroup: THREE.Group;
  cellsGroup: THREE.Group;
  organsGroup: THREE.Group;
  parts: ImmuneSubPart[];
  structures: ImmuneStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: ImmuneViewMode, internalView?: boolean) => void;
}

export const IMMUNE_STRUCTURES: ImmuneStructureInfo[] = [
  // --- MICROSCOPIC DEFENSE SCENE HOTSPOTS ---
  {
    id: 'macrophage',
    name: 'Macrophage (Phagocytosis)',
    latin: 'Macrophagocytus',
    role: 'Frontline Phagocyte & Antigen-Presenting Sentinel',
    description:
      'Large tissue-resident phagocyte extending ruffled pseudopodia around opsonized pathogens, digesting them inside phagolysosomes and presenting fragments via MHC-II.',
    location: 'Connective tissues, alveoli, liver Kupffer niche, lymph node sinuses',
    functions: 'Engulfs bacteria/debris (phagocytosis), secretes inflammatory cytokines, activates T cells.',
    related: 'Monocyte, Antibody opsonization, Complement C3b, Helper T cell',
    anchorLocal: new THREE.Vector3(-0.78, 0.28, 0.42),
    color: '#fb923c',
    mode: 'microscopic',
  },
  {
    id: 'dendritic-cell',
    name: 'Dendritic Cell & MHC Presentation',
    latin: 'Cellula dendritica & Complexus MHC',
    role: 'Professional Antigen-Presenting Bridge (Innate → Adaptive)',
    description:
      'Stellate sentinel covered in membrane veils that captures peripheral antigens, migrates to lymph nodes, and displays peptide antigens on MHC molecules to activate naive T cells.',
    location: 'Skin (Langerhans), mucosae, blood, T-cell paracortex of lymph nodes',
    functions: 'Cross-presents antigens on MHC-I/II, delivers co-stimulatory signals to Helper & Cytotoxic T cells.',
    related: 'MHC complex, Helper T cell, Cytokines',
    anchorLocal: new THREE.Vector3(-0.1, 0.72, 0.35),
    color: '#c084fc',
    mode: 'microscopic',
  },
  {
    id: 'antibody-complex',
    name: 'Antibodies (Y-Shaped IgG) & Antigen Binding',
    latin: 'Immunoglobulina & Epigona antigenica',
    role: 'Humoral Neutralization, Opsonization & Agglutination',
    description:
      'Y-shaped glycoprotein immunoglobulins secreted by plasma cells; twin Fab arms lock onto specific pathogen surface epitopes while the Fc stem flags targets for phagocytosis and complement.',
    location: 'Plasma, lymph, mucosal secretions (IgA), interstitial fluid',
    functions: 'Neutralizes toxins/viruses, coats bacteria for macrophages, triggers classical complement cascade.',
    related: 'Plasma cell, B lymphocyte, Complement proteins, Macrophage',
    anchorLocal: new THREE.Vector3(0.45, 0.56, 0.38),
    color: '#38bdf8',
    mode: 'microscopic',
  },
  {
    id: 'plasma-cell',
    name: 'Plasma Cell (Effector B Cell)',
    latin: 'Plasmocytus',
    role: 'High-Output Antibody Factory',
    description:
      'Terminally differentiated B lymphocyte packed with concentric rough endoplasmic reticulum and an eccentric clock-face nucleus, secreting thousands of antigen-specific antibodies per second.',
    location: 'Lymph node medullary cords, spleen red pulp, bone marrow niches',
    functions: 'Mass-produces IgM, IgG, IgA, or IgE immunoglobulins during humoral immunity.',
    related: 'B lymphocyte, Memory B cell, Helper T cell',
    anchorLocal: new THREE.Vector3(0.84, 0.28, 0.36),
    color: '#60a5fa',
    mode: 'microscopic',
  },
  {
    id: 'helper-t-cell',
    name: 'Helper T Cell (CD4+) & Cytokine Signaling',
    latin: 'Lymphocytus T auxiliaris (CD4+)',
    role: 'Master Coordinator of Adaptive Immunity',
    description:
      'Recognizes peptide-MHC-II complexes on dendritic cells and macrophages, releasing targeted interleukins and interferons (cytokines) to license B cells, cytotoxic T cells, and macrophages.',
    location: 'Circulating blood, lymph node paracortex, inflamed tissues',
    functions: 'Orchestrates antibody class-switching, macrophage killing boost, and CD8+ memory.',
    related: 'Dendritic cell, Cytokines, B lymphocyte, Cytotoxic T cell',
    anchorLocal: new THREE.Vector3(0.18, -0.58, 0.42),
    color: '#2dd4bf',
    mode: 'microscopic',
  },
  {
    id: 'nk-complement',
    name: 'NK Cell & Complement Membrane Attack Complex',
    latin: 'Cellula NK & Complexus complementi (MAC)',
    role: 'Rapid Perforin Cytolysis & Pore-Forming Cascade',
    description:
      'Natural Killer lymphocytes detect missing MHC-I on stressed/infected cells and release perforin/granzymes, working alongside serum complement rings that punch osmotic pores into microbes.',
    location: 'Bloodstream, spleen, liver, infected capillary beds',
    functions: 'Eliminates virus-infected and tumor cells without prior sensitization; lyses pathogens directly.',
    related: 'Cytotoxic T cell, Antibodies, Pathogen antigen',
    anchorLocal: new THREE.Vector3(-0.74, -0.54, 0.38),
    color: '#f43f5e',
    mode: 'microscopic',
  },

  // --- ALL 15 IMMUNE CELLS GALLERY (CLICKABLE ON CANVAS + PIN HIGHLIGHTS IN CELLS MODE) ---
  {
    id: 'b-lymphocyte',
    name: 'B Lymphocyte (B Cell)',
    latin: 'Lymphocytus B',
    role: 'Humoral Antigen-Specific Receptor Cell',
    description:
      'Bone-marrow-derived lymphocyte displaying thousands of membrane-bound IgM/IgD B-cell receptors (BCRs) that bind native antigens directly.',
    location: 'Bone marrow (maturation), lymph node follicles, spleen',
    functions: 'Captures soluble antigen, presents on MHC-II, differentiates into plasma and memory B cells.',
    related: 'Plasma cell, Memory B cell, Helper T cell',
    anchorLocal: new THREE.Vector3(-0.92, 0.65, 0.28),
    color: '#38bdf8',
    mode: 'cells',
  },
  {
    id: 't-lymphocyte',
    name: 'T Lymphocyte (Naive T Cell)',
    latin: 'Lymphocytus T',
    role: 'Thymus-Educated Cellular Immune Precursor',
    description:
      'Thymus-matured lymphocyte expressing clone-specific T-cell receptors (TCR) and CD3 signaling chains, scanning lymph nodes for matching MHC-peptide complexes.',
    location: 'Thymus (maturation), lymph node paracortex, blood',
    functions: 'Commits into Helper (CD4+), Cytotoxic (CD8+), or Regulatory lineages upon activation.',
    related: 'Thymus, Helper T cell, Cytotoxic T cell',
    anchorLocal: new THREE.Vector3(-0.46, 0.78, 0.25),
    color: '#22d3ee',
    mode: 'cells',
  },
  {
    id: 'cytotoxic-t-cell',
    name: 'Cytotoxic T Cell (CD8+)',
    latin: 'Lymphocytus T cytotoxicus (CD8+)',
    role: 'Targeted Intracellular Pathogen & Tumor Killer',
    description:
      'Recognizes foreign peptides displayed on host MHC-I molecules and induces apoptosis in virus-infected or malignant cells using perforin pores and granzyme B.',
    location: 'Lymph nodes, bloodstream, infected peripheral organs',
    functions: 'Precision cell-mediated killing while sparing healthy neighboring cells.',
    related: 'Helper T cell, NK cell, Memory T cell',
    anchorLocal: new THREE.Vector3(0.46, 0.78, 0.25),
    color: '#06b6d4',
    mode: 'cells',
  },
  {
    id: 'regulatory-t-cell',
    name: 'Regulatory T Cell (Treg)',
    latin: 'Lymphocytus T regulatorius (FOXP3+)',
    role: 'Self-Tolerance & Autoimmune Suppressor',
    description:
      'Specialized CD4+ CD25+ FOXP3+ T cell releasing IL-10 and TGF-beta to restrain excessive immune inflammation and prevent autoimmunity.',
    location: 'Thymus, mucosal gut/lung tissues, lymph nodes',
    functions: 'Terminates immune responses post-clearance and maintains peripheral self-tolerance.',
    related: 'Helper T cell, Thymus, Cytokines',
    anchorLocal: new THREE.Vector3(0.92, 0.65, 0.25),
    color: '#10b981',
    mode: 'cells',
  },
  {
    id: 'memory-b-cell',
    name: 'Memory B Cell',
    latin: 'Lymphocytus B memoriae',
    role: 'Long-Lived Humoral Recall Cell',
    description:
      'Affinity-matured quiescent B cell generated in germinal centers that persists for decades and rapidly differentiates into high-affinity plasma cells upon re-exposure.',
    location: 'Spleen marginal zone, lymph nodes, bone marrow',
    functions: 'Powers rapid secondary antibody surges underlying vaccine & post-infection immunity.',
    related: 'B lymphocyte, Plasma cell, Germinal center',
    anchorLocal: new THREE.Vector3(-0.92, 0.14, 0.35),
    color: '#a855f7',
    mode: 'cells',
  },
  {
    id: 'memory-t-cell',
    name: 'Memory T Cell',
    latin: 'Lymphocytus T memoriae',
    role: 'Rapid Cellular Recall Sentinel',
    description:
      'Antigen-experienced central and effector memory T cells patrolling lymphoid organs and peripheral barriers with lowered activation thresholds.',
    location: 'Skin, lung/gut mucosae, lymph nodes, bone marrow',
    functions: 'Launches immediate cytokine and cytotoxic responses on repeat pathogen encounter.',
    related: 'Helper T cell, Cytotoxic T cell, Memory B cell',
    anchorLocal: new THREE.Vector3(0.92, 0.14, 0.35),
    color: '#f59e0b',
    mode: 'cells',
  },
  {
    id: 'neutrophil',
    name: 'Neutrophil (PMN)',
    latin: 'Granulocytus neutrophilus',
    role: 'First-Responder Bacterial Killer (Multi-Lobed Nucleus)',
    description:
      'Most abundant white blood cell (50–70%), instantly recognizable by its 3–5 lobe connected nucleus; swarms infection sites via chemotaxis to phagocytose bacteria and cast NETs.',
    location: 'Circulating blood, marginated lung pool, acute infection sites',
    functions: 'Oxidative respiratory burst, degranulation, neutrophil extracellular traps (NETs).',
    related: 'Macrophage, Complement C5a, Bone marrow',
    anchorLocal: new THREE.Vector3(-0.88, -0.42, 0.32),
    color: '#e2e8f0',
    mode: 'cells',
  },
  {
    id: 'eosinophil',
    name: 'Eosinophil',
    latin: 'Granulocytus eosinophilus',
    role: 'Parasitic Defense & Allergic Granulocyte',
    description:
      'Distinguished by a bilobed spectacle nucleus and bright reddish-orange cationic granules (major basic protein) targeting helminth parasites and modulating allergic airways.',
    location: 'GI tract lamina propria, lungs, bloodstream (1–4%)',
    functions: 'Releases cytotoxic granule proteins onto multicellular parasites; regulates IgE inflammation.',
    related: 'Basophil, Antibodies (IgE), Mast cell',
    anchorLocal: new THREE.Vector3(-0.34, -0.78, 0.32),
    color: '#fb7185',
    mode: 'cells',
  },
  {
    id: 'basophil',
    name: 'Basophil',
    latin: 'Granulocytus basophilus',
    role: 'Histamine & Heparin Vascular Amplifier',
    description:
      'Rarest circulating granulocyte (<1%) packed with large deep-violet basophilic granules rich in histamine and heparin that trigger rapid vasodilation and recruit leukocytes.',
    location: 'Bloodstream and sites of IgE-mediated or parasitic inflammation',
    functions: 'Releases histamine, leukotrienes, and IL-4 to amplify Th2 and vascular permeability responses.',
    related: 'Eosinophil, Antibodies (IgE), Cytokines',
    anchorLocal: new THREE.Vector3(0.34, -0.78, 0.32),
    color: '#818cf8',
    mode: 'cells',
  },
  {
    id: 'monocyte',
    name: 'Monocyte',
    latin: 'Monocytus',
    role: 'Circulating Macrophage & Dendritic Precursor',
    description:
      'Largest circulating leukocyte featuring a classic kidney-bean / horseshoe nucleus; patrols blood for 1–3 days before extravasating into tissues to mature into macrophages or dendritic cells.',
    location: 'Bone marrow origin, bloodstream, splenic reservoir',
    functions: 'Diapedesis into tissues, replenishes tissue macrophages and monocyte-derived dendritic cells.',
    related: 'Macrophage, Dendritic cell, Bone marrow',
    anchorLocal: new THREE.Vector3(0.88, -0.42, 0.32),
    color: '#facc15',
    mode: 'cells',
  },
  {
    id: 'nk-cell',
    name: 'Natural Killer (NK) Cell',
    latin: 'Lymphocytus NK',
    role: 'Innate Cytotoxic Tumor & Virus Surveillance',
    description:
      'Large granular innate lymphoid cell armed with perforin and granzyme vesicles that kills stressed cells lacking normal MHC-I self-markers.',
    location: 'Bloodstream, spleen, uterus, liver',
    functions: 'Instant cytolysis, antibody-dependent cellular cytotoxicity (ADCC), IFN-gamma release.',
    related: 'Cytotoxic T cell, Antibodies, Complement',
    anchorLocal: new THREE.Vector3(0, 0.0, 0.45),
    color: '#f43f5e',
  },
  {
    id: 'molecular-complexes',
    name: 'Cytokines, Complement & MHC Complexes',
    latin: 'Cytokina, Complementum & Complexus MHC',
    role: 'Molecular Immune Language & Opsonization Network',
    description:
      'Interleukins/interferons coordinate leukocyte activation, serum complement proteins assemble lytic pores, and MHC I/II molecules present pathogen peptides to T receptors.',
    location: 'Cell membranes, plasma, extracellular matrix',
    functions: 'Chemotaxis, fever/acute-phase signaling, pathogen lysis, T-cell antigen recognition.',
    related: 'Antibodies, Helper T cell, Dendritic cell',
    anchorLocal: new THREE.Vector3(0, -0.18, 0.42),
    color: '#2dd4bf',
  },

  // --- IMMUNE ORGANS VIEW HOTSPOTS ---
  {
    id: 'bone-marrow-organ',
    name: 'Red Bone Marrow (Primary Organ)',
    latin: 'Medulla ossium rubra',
    role: 'Hematopoietic Origin of All Immune Cells & B-Cell Maturation',
    description:
      'Vascular trabecular niche inside long bones, pelvis, and sternum where hematopoietic stem cells generate myeloid granulocytes, monocytes, NK cells, and B lymphocytes.',
    location: 'Femoral epiphyses/diaphysis, pelvis, ribs, sternum',
    functions: 'Hematopoiesis, B-cell central tolerance selection, long-lived plasma cell survival.',
    related: 'B lymphocyte, Neutrophil, Monocyte, Thymus',
    anchorLocal: new THREE.Vector3(-0.74, -0.66, 0.32),
    color: '#f43f5e',
    mode: 'organs',
  },
  {
    id: 'thymus-organ',
    name: 'Thymus (Primary Organ)',
    latin: 'Thymus',
    role: 'T-Lymphocyte Education & Central Tolerance',
    description:
      'Bilobed anterior mediastinal organ where bone-marrow thymocytes undergo positive and negative MHC selection to produce self-tolerant CD4+, CD8+, and Treg cells.',
    location: 'Superior anterior mediastinum behind manubrium',
    functions: 'T-cell receptor rearrangement, autoimmune clone deletion, thymosin secretion.',
    related: 'T lymphocyte, Helper T cell, Regulatory T cell',
    anchorLocal: new THREE.Vector3(0.74, 0.62, 0.34),
    color: '#fbbf24',
    mode: 'organs',
  },
  {
    id: 'secondary-organs-spleen-malt',
    name: 'Secondary Organs (Spleen, Nodes, Tonsils, Peyer Patches, Appendix, MALT)',
    latin: 'Splen, Nodi, Tonsillae, Folliculi aggregati & MALT',
    role: 'Adaptive Activation Hubs Across Blood, Lymph & Mucosae',
    description:
      'Spleen filters bloodborne pathogens; lymph nodes screen tissue lymph; Waldeyer tonsils, bronchial MALT, ileal Peyer patches, and the appendix defend mucosal entry portals.',
    location: 'Pharynx, mediastinum, LUQ spleen, mesentery, distal ileum',
    functions: 'Concentrates antigens for naive B/T cell encounter, IgA mucosal secretion, memory retention.',
    related: 'Lymphatic system, IgA antibodies, Dendritic cells',
    anchorLocal: new THREE.Vector3(0.8, 0.08, 0.36),
    color: '#a855f7',
    mode: 'organs',
  },
];

function createMembraneTexture(baseHex: string, poreHex: string, maxAniso: number) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
    grad.addColorStop(0, poreHex);
    grad.addColorStop(0.5, baseHex);
    grad.addColorStop(1, baseHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 240; i++) {
      const x = (Math.sin(i * 41.3) * 0.5 + 0.5) * 256;
      const y = (Math.cos(i * 19.7) * 0.5 + 0.5) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)';
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 5), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

export function buildSculptedImmune(options: {
  highDetail?: boolean;
  maxAnisotropy?: number;
} = {}): Built3DImmune {
  const highDetail = options.highDetail ?? true;
  const maxAniso = options.maxAnisotropy ?? 4;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const microscopicGroup = new THREE.Group();
  const cellsGroup = new THREE.Group();
  const organsGroup = new THREE.Group();
  motionGroup.add(microscopicGroup, cellsGroup, organsGroup);
  group.add(motionGroup);

  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const parts: ImmuneSubPart[] = [];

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

  const memTexCool = trackTex(createMembraneTexture('#0284c7', '#67e8f9', maxAniso));
  const memTexWarm = trackTex(createMembraneTexture('#d97706', '#fde68a', maxAniso));
  const lumenTex = trackTex(createMembraneTexture('#7f1d1d', '#be123c', maxAniso));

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

  // Reusable Y-Shaped Antibody Builder
  const yStemGeo = trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 8));
  const yArmGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.055, 8));
  const createAntibodyMesh = (mat: THREE.Material, scale = 1.0) => {
    const ab = new THREE.Group();
    const stem = new THREE.Mesh(yStemGeo, mat);
    stem.position.y = -0.025;
    const armL = new THREE.Mesh(yArmGeo, mat);
    armL.position.set(-0.022, 0.024, 0);
    armL.rotation.z = 0.62;
    const armR = new THREE.Mesh(yArmGeo, mat);
    armR.position.set(0.022, 0.024, 0);
    armR.rotation.z = -0.62;
    ab.add(stem, armL, armR);
    ab.scale.setScalar(scale);
    return ab;
  };

  // Reusable receptor spike/granule helper
  const spikeGeo = trackGeo(new THREE.CylinderGeometry(0.006, 0.009, 0.045, 6));
  const granuleGeo = trackGeo(new THREE.SphereGeometry(0.016, 8, 8));
  const nucleusMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b0764,
      emissive: 0x6b21a8,
      emissiveIntensity: 0.28,
      roughness: 0.35,
      clearcoat: 0.45,
    }),
  );

  const antibodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.78,
      roughness: 0.18,
      clearcoat: 0.85,
    }),
  );

  const cytokineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x14b8a6,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    }),
  );

  // =========================================================
  // 1. MICROSCOPIC IMMUNE DEFENSE & VASCULAR LUMEN SCENE
  // =========================================================
  const lumenMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x7f1d1d,
      map: lumenTex,
      roughness: 0.42,
      clearcoat: 0.55,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );
  const lumenTunnel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.38, 1.38, 2.8, 32, 1, true, 0, Math.PI * 1.45)),
    lumenMat,
  );
  lumenTunnel.rotation.z = Math.PI / 2;
  lumenTunnel.rotation.x = 0.65;
  microscopicGroup.add(lumenTunnel);

  // Background biconcave Red Blood Cells in bloodstream (InstancedMesh with computeBoundingSphere)
  const rbcGeo = trackGeo(new THREE.TorusGeometry(0.068, 0.026, 10, 20));
  const rbcMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c,
      roughness: 0.32,
      clearcoat: 0.65,
    }),
  );
  const rbcCount = highDetail ? 14 : 8;
  const rbcInst = new THREE.InstancedMesh(rbcGeo, rbcMat, rbcCount);
  const rbcDummy = new THREE.Object3D();
  for (let i = 0; i < rbcCount; i++) {
    rbcDummy.position.set(
      ((i % 7) - 3) * 0.42,
      Math.sin(i * 1.9) * 0.68,
      -0.65 + (i % 3) * 0.28,
    );
    rbcDummy.rotation.set(i * 0.7, i * 1.1, i * 0.4);
    rbcDummy.updateMatrix();
    rbcInst.setMatrixAt(i, rbcDummy.matrix);
  }
  rbcInst.instanceMatrix.needsUpdate = true;
  rbcInst.computeBoundingSphere();
  microscopicGroup.add(rbcInst);

  // --- A. Macrophage Phagocytosis (Left focal hero) ---
  const microMacroGroup = new THREE.Group();
  microMacroGroup.position.set(-0.62, 0.04, 0.08);
  const macroBodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfb923c,
      map: memTexWarm,
      roughness: 0.32,
      clearcoat: 0.75,
      transparent: true,
      opacity: 0.72,
    }),
  );
  const macroGeo = trackGeo(new THREE.IcosahedronGeometry(0.32, 3));
  const mPos = macroGeo.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    const vx = mPos.getX(i);
    const vy = mPos.getY(i);
    const vz = mPos.getZ(i);
    const ruffle = 1 + 0.14 * Math.sin(vx * 11) * Math.cos(vy * 9) * Math.sin(vz * 10);
    // Slight phagocytic cup indentation toward +X
    const cup = vx > 0.16 && Math.abs(vy) < 0.15 ? 0.76 : 1.0;
    mPos.setXYZ(i, vx * ruffle * cup, vy * ruffle, vz * ruffle);
  }
  macroGeo.computeVertexNormals();
  const macroBody = new THREE.Mesh(macroGeo, macroBodyMat);
  const macroNucleus = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.055, 12, 20, Math.PI * 1.35)), nucleusMat);
  macroNucleus.position.set(-0.07, 0.02, 0);
  macroNucleus.rotation.z = 0.8;
  microMacroGroup.add(macroBody, macroNucleus);

  // Dynamic pseudopod tentacles reaching to engulf pathogen
  const pseudopods: THREE.Mesh[] = [];
  [
    [0.24, 0.2, 0.08, -0.4],
    [0.26, -0.18, 0.06, 0.4],
    [0.22, 0.05, -0.18, -0.2],
    [-0.28, 0.22, -0.08, 0.7],
    [-0.26, -0.24, 0.1, -0.6],
  ].forEach(([px, py, pz, rz]) => {
    const pod = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.065, 0.28, 10)), macroBodyMat);
    pod.position.set(px, py, pz);
    pod.rotation.z = rz - Math.PI / 2;
    pseudopods.push(pod);
    microMacroGroup.add(pod);
  });

  // Opsonized Spiked Pathogen inside Phagocytic Cup + Bound Y-Antibodies
  const pathogenMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x991b1b,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    }),
  );
  const engulfedPathogen = new THREE.Group();
  engulfedPathogen.position.set(0.32, 0.01, 0.04);
  const pathCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 16, 14)), pathogenMat);
  engulfedPathogen.add(pathCore);
  for (let i = 0; i < 14; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 14);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const dir = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi),
      Math.sin(phi) * Math.sin(theta),
    );
    const sp = new THREE.Mesh(spikeGeo, pathogenMat);
    sp.position.copy(dir).multiplyScalar(0.13);
    sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    engulfedPathogen.add(sp);
    if (i % 3 === 0) {
      const ab = createAntibodyMesh(antibodyMat, 1.05);
      ab.position.copy(dir).multiplyScalar(0.175);
      ab.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      engulfedPathogen.add(ab);
    }
  }
  microMacroGroup.add(engulfedPathogen);
  registerPart('macrophage', microMacroGroup, 'Macrophage (Phagocytosis)', new THREE.Vector3(-0.35, 0.1, 0.1));
  microscopicGroup.add(microMacroGroup);

  // --- B. Dendritic Cell + MHC Presentation Synapse (Top Center) ---
  const microDendriticGroup = new THREE.Group();
  microDendriticGroup.position.set(-0.04, 0.56, -0.04);
  const dendMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      map: memTexCool,
      roughness: 0.28,
      clearcoat: 0.72,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const dendCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.17, 18, 16)), dendMat);
  const dendNuc = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 12, 10)), nucleusMat);
  microDendriticGroup.add(dendCore, dendNuc);
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const zAng = ((i % 3) - 1) * 0.45;
    const dendArm = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.042, 0.26, 8)), dendMat);
    dendArm.position.set(Math.cos(ang) * 0.2, Math.sin(ang) * 0.2, zAng * 0.25);
    dendArm.rotation.z = ang - Math.PI / 2;
    microDendriticGroup.add(dendArm);
  }
  // MHC-II Antigen Presentation Complex bridging downward toward Helper T Cell
  const mhcMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 0.85,
    }),
  );
  const mhcBridge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10)), mhcMat);
  mhcBridge.position.set(0.08, -0.22, 0.04);
  mhcBridge.rotation.z = -0.35;
  microDendriticGroup.add(mhcBridge);
  registerPart('dendritic-cell', microDendriticGroup, 'Dendritic Cell & MHC Presentation', new THREE.Vector3(0, 0.35, 0.05));
  microscopicGroup.add(microDendriticGroup);

  // --- C. Helper T Cell (CD4+) & Cytokine Burst (Lower Center) ---
  const microHelperGroup = new THREE.Group();
  microHelperGroup.position.set(0.16, -0.22, 0.12);
  const helperMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x2dd4bf,
      map: memTexCool,
      roughness: 0.26,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const helperCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 20, 18)), helperMat);
  const helperNuc = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.115, 14, 12)), nucleusMat);
  microHelperGroup.add(helperCore, helperNuc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tcr = new THREE.Mesh(spikeGeo, mhcMat);
    tcr.position.set(Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0);
    tcr.rotation.z = a - Math.PI / 2;
    microHelperGroup.add(tcr);
  }
  registerPart('helper-t-cell', microHelperGroup, 'Helper T Cell (CD4+) & Cytokines', new THREE.Vector3(0.05, -0.25, 0.15));
  microscopicGroup.add(microHelperGroup);

  // --- D. Plasma Cell Secreting Streaming Antibodies (Right Focal Hero) ---
  const microPlasmaGroup = new THREE.Group();
  microPlasmaGroup.position.set(0.74, 0.06, 0.02);
  const plasmaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x60a5fa,
      map: memTexCool,
      roughness: 0.24,
      clearcoat: 0.82,
      transparent: true,
      opacity: 0.74,
    }),
  );
  const plasmaCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.27, 24, 20)), plasmaMat);
  plasmaCore.scale.set(1.16, 0.94, 0.96);
  const plasmaNuc = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 14, 12)), nucleusMat);
  plasmaNuc.position.set(0.1, 0.03, 0); // characteristic eccentric nucleus
  microPlasmaGroup.add(plasmaCore, plasmaNuc);
  registerPart('plasma-cell', microPlasmaGroup, 'Plasma Cell (Antibody Factory)', new THREE.Vector3(0.32, 0.12, 0.1));
  microscopicGroup.add(microPlasmaGroup);

  // Flowing Antibodies (from Plasma Cell -> Macrophage/Pathogens) + Cytokines (Helper T -> Plasma & Macrophage)
  const antibodySwarmGroup = new THREE.Group();
  const dynamicAntibodies: { mesh: THREE.Group; t0: number; lane: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const ab = createAntibodyMesh(antibodyMat, 1.15);
    antibodySwarmGroup.add(ab);
    dynamicAntibodies.push({ mesh: ab, t0: i / 16, lane: (i % 5) - 2 });
  }
  registerPart('antibody-complex', antibodySwarmGroup, 'Antibodies (Y-Shaped IgG)', new THREE.Vector3(0, 0.25, 0.22));
  microscopicGroup.add(antibodySwarmGroup);

  const cytokineSwarm: { mesh: THREE.Mesh; t0: number; dir: number }[] = [];
  const cytoGroup = new THREE.Group();
  for (let i = 0; i < 18; i++) {
    const p = new THREE.Mesh(granuleGeo, cytokineMat);
    p.scale.setScalar(0.85);
    cytoGroup.add(p);
    cytokineSwarm.push({ mesh: p, t0: i / 18, dir: i % 2 === 0 ? 1 : -1 });
  }
  registerPart('molecular-complexes', cytoGroup, 'Cytokines, Complement & MHC Complexes', new THREE.Vector3(0, -0.15, 0.2));
  microscopicGroup.add(cytoGroup);

  // --- E. NK Cell & Complement MAC Lysis (Lower Left) ---
  const microNkGroup = new THREE.Group();
  microNkGroup.position.set(-0.56, -0.42, -0.06);
  const nkMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf43f5e,
      roughness: 0.28,
      clearcoat: 0.78,
      transparent: true,
      opacity: 0.76,
    }),
  );
  const nkCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 18, 16)), nkMat);
  const nkNuc = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 12, 10)), nucleusMat);
  microNkGroup.add(nkCore, nkNuc);
  for (let i = 0; i < 6; i++) {
    const gr = new THREE.Mesh(granuleGeo, cytokineMat);
    gr.position.set(Math.cos(i) * 0.08, Math.sin(i * 1.4) * 0.08, 0.06);
    microNkGroup.add(gr);
  }
  // Complement MAC ring punching pore into free pathogen target
  const macRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.065, 0.018, 10, 18)),
    mhcMat,
  );
  macRing.position.set(0.24, -0.04, 0.08);
  macRing.rotation.y = 0.6;
  const targetVirus = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.1, 1)), pathogenMat);
  targetVirus.position.set(0.28, -0.05, 0.04);
  microNkGroup.add(macRing, targetVirus);
  registerPart('nk-complement', microNkGroup, 'NK Cell & Complement MAC Ring', new THREE.Vector3(-0.28, -0.25, 0.1));
  microscopicGroup.add(microNkGroup);

  // =========================================================
  // 2. ALL 15 IMMUNE CELL TYPES + MOLECULES EXHIBITION (`cells`)
  // =========================================================
  interface CellSpec {
    id: string;
    label: string;
    pos: [number, number, number];
    color: number;
    kind:
      | 'bcell'
      | 'tcell'
      | 'helper'
      | 'cytotoxic'
      | 'treg'
      | 'memb'
      | 'memt'
      | 'plasma'
      | 'nk'
      | 'macrophage'
      | 'neutrophil'
      | 'eosinophil'
      | 'basophil'
      | 'monocyte'
      | 'dendritic';
  }

  const CELL_SPECS: CellSpec[] = [
    // Adaptive Lymphocytes (Top arc)
    { id: 'b-lymphocyte', label: 'B Lymphocyte', pos: [-1.1, 0.68, 0.0], color: 0x38bdf8, kind: 'bcell' },
    { id: 't-lymphocyte', label: 'T Lymphocyte', pos: [-0.55, 0.82, 0.0], color: 0x22d3ee, kind: 'tcell' },
    { id: 'helper-t-cell', label: 'Helper T Cell (CD4+)', pos: [0.0, 0.86, 0.0], color: 0x2dd4bf, kind: 'helper' },
    { id: 'cytotoxic-t-cell', label: 'Cytotoxic T Cell (CD8+)', pos: [0.55, 0.82, 0.0], color: 0x06b6d4, kind: 'cytotoxic' },
    { id: 'regulatory-t-cell', label: 'Regulatory T Cell (Treg)', pos: [1.1, 0.68, 0.0], color: 0x10b981, kind: 'treg' },
    // Memory, Effector & Innate Lymphocytes (Middle arc)
    { id: 'memory-b-cell', label: 'Memory B Cell', pos: [-1.1, 0.08, 0.14], color: 0xa855f7, kind: 'memb' },
    { id: 'plasma-cell', label: 'Plasma Cell', pos: [-0.55, 0.12, 0.14], color: 0x60a5fa, kind: 'plasma' },
    { id: 'nk-cell', label: 'Natural Killer (NK) Cell', pos: [0.0, 0.14, 0.16], color: 0xf43f5e, kind: 'nk' },
    { id: 'dendritic-cell', label: 'Dendritic Cell', pos: [0.55, 0.12, 0.14], color: 0xc084fc, kind: 'dendritic' },
    { id: 'memory-t-cell', label: 'Memory T Cell', pos: [1.1, 0.08, 0.14], color: 0xf59e0b, kind: 'memt' },
    // Phagocytes & Granulocytes (Lower arc)
    { id: 'neutrophil', label: 'Neutrophil (Multi-Lobed)', pos: [-1.05, -0.58, 0.05], color: 0xe2e8f0, kind: 'neutrophil' },
    { id: 'eosinophil', label: 'Eosinophil (Bilobed)', pos: [-0.52, -0.68, 0.05], color: 0xfb7185, kind: 'eosinophil' },
    { id: 'macrophage', label: 'Macrophage', pos: [0.0, -0.72, 0.08], color: 0xfb923c, kind: 'macrophage' },
    { id: 'basophil', label: 'Basophil (Histamine)', pos: [0.52, -0.68, 0.05], color: 0x818cf8, kind: 'basophil' },
    { id: 'monocyte', label: 'Monocyte (Kidney Nucleus)', pos: [1.05, -0.58, 0.05], color: 0xfacc15, kind: 'monocyte' },
  ];

  const cellRotators: THREE.Group[] = [];
  const baseCellSphere = trackGeo(new THREE.SphereGeometry(0.175, 22, 18));
  const lobeGeo = trackGeo(new THREE.SphereGeometry(0.054, 12, 10));

  CELL_SPECS.forEach((spec, idx) => {
    const cg = new THREE.Group();
    cg.position.set(...spec.pos);
    const cellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: spec.color,
        roughness: 0.25,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.68,
      }),
    );

    if (spec.kind === 'macrophage') {
      const ameba = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.19, 2)), cellMat);
      cg.add(ameba);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        const pod = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.04, 0.14, 8)), cellMat);
        pod.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0);
        pod.rotation.z = a - Math.PI / 2;
        cg.add(pod);
      }
      const nuc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.07, 0.032, 10, 16, Math.PI * 1.3)), nucleusMat);
      cg.add(nuc);
    } else if (spec.kind === 'dendritic') {
      cg.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 18, 14)), cellMat));
      cg.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), nucleusMat));
      for (let d = 0; d < 10; d++) {
        const phi = Math.acos(1 - (2 * (d + 0.5)) / 10);
        const theta = Math.PI * (1 + Math.sqrt(5)) * d;
        const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
        const br = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.028, 0.18, 7)), cellMat);
        br.position.copy(dir).multiplyScalar(0.17);
        br.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        cg.add(br);
      }
    } else if (spec.kind === 'neutrophil') {
      cg.add(new THREE.Mesh(baseCellSphere, cellMat));
      // 4-lobe segmented nucleus
      [
        [-0.06, 0.05, 0],
        [0.05, 0.06, 0.02],
        [0.06, -0.05, -0.02],
        [-0.05, -0.06, 0.01],
      ].forEach(([lx, ly, lz]) => {
        const l = new THREE.Mesh(lobeGeo, nucleusMat);
        l.scale.setScalar(0.75);
        l.position.set(lx, ly, lz);
        cg.add(l);
      });
    } else if (spec.kind === 'eosinophil') {
      cg.add(new THREE.Mesh(baseCellSphere, cellMat));
      // Bilobed spectacle nucleus
      [-0.055, 0.055].forEach((lx) => {
        const l = new THREE.Mesh(lobeGeo, nucleusMat);
        l.position.set(lx, 0, 0);
        cg.add(l);
      });
      // Red-orange eosinophilic granules
      const eoGranMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.4 }));
      for (let g = 0; g < 10; g++) {
        const gr = new THREE.Mesh(granuleGeo, eoGranMat);
        gr.position.set(Math.cos(g * 1.3) * 0.11, Math.sin(g * 1.9) * 0.11, Math.sin(g) * 0.07);
        cg.add(gr);
      }
    } else if (spec.kind === 'basophil') {
      cg.add(new THREE.Mesh(baseCellSphere, cellMat));
      cg.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.065, 0.032, 8, 16, Math.PI * 1.5)), nucleusMat));
      const basoGranMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4338ca, emissive: 0x3730a3, emissiveIntensity: 0.5 }));
      for (let g = 0; g < 14; g++) {
        const gr = new THREE.Mesh(granuleGeo, basoGranMat);
        gr.scale.setScalar(1.15);
        gr.position.set(Math.cos(g * 1.7) * 0.11, Math.sin(g * 2.1) * 0.11, Math.cos(g * 0.9) * 0.09);
        cg.add(gr);
      }
    } else if (spec.kind === 'monocyte') {
      const mono = new THREE.Mesh(baseCellSphere, cellMat);
      mono.scale.setScalar(1.14);
      cg.add(mono);
      // Classic kidney-bean nucleus
      const bean = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.082, 0.044, 12, 18, Math.PI * 1.25)), nucleusMat);
      bean.rotation.z = 0.6;
      cg.add(bean);
    } else if (spec.kind === 'plasma') {
      const pm = new THREE.Mesh(baseCellSphere, cellMat);
      pm.scale.set(1.16, 0.92, 0.95);
      cg.add(pm);
      const eccNuc = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 12, 10)), nucleusMat);
      eccNuc.position.set(0.065, 0.02, 0);
      cg.add(eccNuc);
      const ab = createAntibodyMesh(antibodyMat, 0.85);
      ab.position.set(-0.22, 0.08, 0.04);
      cg.add(ab);
    } else {
      // Lymphocytes (B, T, Helper, Cytotoxic, Treg, Memory B/T, NK)
      cg.add(new THREE.Mesh(baseCellSphere, cellMat));
      const roundNuc = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.112, 14, 12)), nucleusMat);
      cg.add(roundNuc);
      if (spec.kind === 'bcell' || spec.kind === 'memb') {
        for (let r = 0; r < 6; r++) {
          const a = (r / 6) * Math.PI * 2;
          const bcr = createAntibodyMesh(antibodyMat, 0.55);
          bcr.position.set(Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0);
          bcr.rotation.z = a - Math.PI / 2;
          cg.add(bcr);
        }
      } else if (spec.kind === 'nk' || spec.kind === 'cytotoxic') {
        for (let g = 0; g < 6; g++) {
          const gr = new THREE.Mesh(granuleGeo, cytokineMat);
          gr.position.set(Math.cos(g * 1.2) * 0.12, Math.sin(g * 1.5) * 0.12, 0.08);
          cg.add(gr);
        }
      } else {
        // TCR / CD4 / Treg surface receptors
        for (let r = 0; r < 7; r++) {
          const a = (r / 7) * Math.PI * 2;
          const rec = new THREE.Mesh(spikeGeo, mhcMat);
          rec.position.set(Math.cos(a) * 0.185, Math.sin(a) * 0.185, 0);
          rec.rotation.z = a - Math.PI / 2;
          cg.add(rec);
        }
      }
    }

    cg.userData.baseRot = idx * 0.4;
    cellRotators.push(cg);
    registerPart(spec.id, cg, spec.label, new THREE.Vector3(spec.pos[0] * 0.3, spec.pos[1] * 0.3, 0.15));
    cellsGroup.add(cg);
  });

  // Central Molecular Showcase in Cells Mode (Antibody, Antigen, Complement, Cytokine, MHC)
  const molShowcase = new THREE.Group();
  molShowcase.position.set(0, -0.26, 0.12);
  const bigAb = createAntibodyMesh(antibodyMat, 1.8);
  bigAb.position.set(-0.22, 0, 0);
  const bigCompl = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.08, 0.022, 10, 18)), mhcMat);
  bigCompl.position.set(0.2, 0, 0);
  molShowcase.add(bigAb, bigCompl);
  registerPart('molecular-complexes', molShowcase, 'Antibody, Complement & MHC Molecules', new THREE.Vector3(0, -0.15, 0.25));
  cellsGroup.add(molShowcase);
  cellsGroup.visible = false;

  // =========================================================
  // 3. PRIMARY & SECONDARY IMMUNE ORGANS VIEW (`organs`)
  // =========================================================
  const bodyGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.24,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const torsoPts = [
    new THREE.Vector2(0.01, -0.35),
    new THREE.Vector2(0.24, -0.28),
    new THREE.Vector2(0.27, -0.12),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.32, 0.38),
    new THREE.Vector2(0.35, 0.56),
    new THREE.Vector2(0.21, 0.72),
    new THREE.Vector2(0.01, 0.76),
  ];
  const shellTorso = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(torsoPts, 24)), bodyGlassMat);
  shellTorso.scale.set(1.12, 1, 0.66);
  const shellHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 18, 16)), bodyGlassMat);
  shellHead.scale.set(0.92, 1.12, 0.98);
  shellHead.position.set(0, 1.06, 0.01);
  organsGroup.add(shellTorso, shellHead);

  // Primary: Red Bone Marrow (Femoral & Sternal Marrow)
  const marrowGroup = new THREE.Group();
  const boneShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.45, transparent: true, opacity: 0.32 }),
  );
  const marrowCoreMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe11d48,
      emissive: 0xbe123c,
      emissiveIntensity: 0.45,
      roughness: 0.32,
    }),
  );
  [-1, 1].forEach((side) => {
    const femurOut = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.058, 0.48, 8, 14)), boneShellMat);
    femurOut.position.set(side * 0.17, -0.62, 0);
    const femurIn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.025, 0.45, 12)), marrowCoreMat);
    femurIn.position.set(side * 0.17, -0.62, 0);
    marrowGroup.add(femurOut, femurIn);
  });
  const sternumMarrow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.24, 0.028)), marrowCoreMat);
  sternumMarrow.position.set(0, 0.45, 0.12);
  marrowGroup.add(sternumMarrow);
  registerPart('bone-marrow-organ', marrowGroup, 'Red Bone Marrow (Primary Organ)', new THREE.Vector3(0, -0.3, 0.22));
  organsGroup.add(marrowGroup);

  // Primary: Thymus
  const thymusOrgGroup = new THREE.Group();
  const thymusOrgMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.28,
      roughness: 0.36,
      clearcoat: 0.5,
    }),
  );
  [-1, 1].forEach((side) => {
    const lobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 16, 14)), thymusOrgMat);
    lobe.scale.set(0.78, 1.48, 0.55);
    lobe.position.set(side * 0.044, 0.58, 0.08);
    lobe.rotation.z = side * -0.15;
    thymusOrgGroup.add(lobe);
  });
  registerPart('thymus-organ', thymusOrgGroup, 'Thymus (Primary T-Cell Organ)', new THREE.Vector3(0.24, 0.22, 0.18));
  organsGroup.add(thymusOrgGroup);

  // Secondary: Spleen + Lymph Nodes + Tonsils + Peyer's Patches + Appendix + MALT
  const secOrgGroup = new THREE.Group();
  const spleenOrgMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xa855f7, emissive: 0x6b21a8, emissiveIntensity: 0.28, roughness: 0.3, clearcoat: 0.7 }),
  );
  const spleenMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.115, 20, 16)), spleenOrgMat);
  spleenMesh.scale.set(0.85, 1.32, 0.62);
  spleenMesh.position.set(0.19, 0.16, 0.01);
  spleenMesh.rotation.z = -0.32;
  secOrgGroup.add(spleenMesh);

  const nodeSecMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.35, roughness: 0.3 }),
  );
  [
    [-0.08, 0.85, 0.03],
    [0.08, 0.85, 0.03],
    [-0.24, 0.54, 0.04],
    [0.24, 0.54, 0.04],
    [-0.14, -0.32, 0.06],
    [0.14, -0.32, 0.06],
    [0.0, 0.98, 0.08], // Tonsils
    [-0.06, -0.14, 0.09], // Peyer patch
    [0.06, -0.16, 0.09],
    [-0.14, -0.22, 0.06], // Appendix
    [-0.08, 0.42, 0.07], // Bronchial MALT
    [0.08, 0.42, 0.07],
  ].forEach(([nx, ny, nz]) => {
    const n = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 10, 8)), nodeSecMat);
    n.position.set(nx, ny, nz);
    secOrgGroup.add(n);
  });
  registerPart(
    'secondary-organs-spleen-malt',
    secOrgGroup,
    'Spleen, Lymph Nodes, Tonsils, Peyer Patches & MALT',
    new THREE.Vector3(0.28, 0.0, 0.25),
  );
  organsGroup.add(secOrgGroup);
  organsGroup.visible = false;

  const animate = (
    elapsed: number,
    viewMode: ImmuneViewMode = 'microscopic',
    internalView = false,
  ) => {
    microscopicGroup.visible = viewMode === 'microscopic';
    cellsGroup.visible = viewMode === 'cells';
    organsGroup.visible = viewMode === 'organs';

    if (viewMode === 'microscopic') {
      // Pseudopodia phagocytic engulfing wave
      pseudopods.forEach((pod, idx) => {
        pod.scale.y = 1 + Math.sin(elapsed * 2.6 + idx * 1.1) * 0.18;
      });
      engulfedPathogen.rotation.y = elapsed * 0.7;
      engulfedPathogen.position.x = 0.3 + Math.sin(elapsed * 1.5) * 0.035;

      // Antibody flight from Plasma Cell (+0.62, +0.06) to Pathogen (-0.28, +0.05)
      dynamicAntibodies.forEach((item) => {
        const u = (item.t0 + elapsed * 0.22) % 1;
        const x = THREE.MathUtils.lerp(0.62, -0.3, u);
        const y = 0.06 + Math.sin(u * Math.PI) * 0.28 + item.lane * 0.08;
        const z = 0.08 + Math.cos(u * Math.PI * 2 + item.lane) * 0.14;
        item.mesh.position.set(x, y, z);
        item.mesh.rotation.set(u * 4, elapsed + item.lane, u * 3);
      });

      // Cytokine communication pulses from Helper T Cell (0.16, -0.22) outward
      cytokineSwarm.forEach((item) => {
        const u = (item.t0 + elapsed * 0.34) % 1;
        const destX = item.dir > 0 ? 0.68 : -0.52;
        const destY = item.dir > 0 ? 0.04 : 0.06;
        item.mesh.position.set(
          THREE.MathUtils.lerp(0.16, destX, u),
          THREE.MathUtils.lerp(-0.2, destY, u) + Math.sin(u * Math.PI) * 0.14,
          0.12 + Math.sin(u * Math.PI * 3) * 0.06,
        );
      });

      microDendriticGroup.position.y = 0.56 + Math.sin(elapsed * 1.7) * 0.028;
      microNkGroup.position.y = -0.42 + Math.cos(elapsed * 1.9) * 0.025;
      lumenMat.opacity = internalView ? 0.14 : 0.34;
    } else if (viewMode === 'cells') {
      cellRotators.forEach((cg, idx) => {
        cg.rotation.y = elapsed * 0.55 + (cg.userData.baseRot as number);
        cg.position.y += Math.sin(elapsed * 1.6 + idx) * 0.0006;
      });
      molShowcase.rotation.y = elapsed * 0.65;
    } else {
      bodyGlassMat.opacity += ((internalView ? 0.04 : 0.14) - bodyGlassMat.opacity) * 0.15;
    }

    motionGroup.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.009);
  };

  return {
    group,
    motionGroup,
    microscopicGroup,
    cellsGroup,
    organsGroup,
    parts,
    structures: IMMUNE_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
