import * as THREE from 'three';

export type ThroatViewMode = 'full' | 'sagittal' | 'larynx';

export interface ThroatStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
}

export interface ThroatSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DThroat {
  group: THREE.Group;
  motionGroup: THREE.Group;
  fullGroup: THREE.Group;
  larynxGroup: THREE.Group;
  parts: ThroatSubPart[];
  structures: ThroatStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: ThroatViewMode, internalView?: boolean) => void;
}

export const THROAT_STRUCTURES: ThroatStructureInfo[] = [
  {
    id: 'pharynx',
    name: 'Pharynx (Naso-, Oro- & Laryngopharynx)',
    latin: 'Pharynx (Pars nasalis, oralis et laryngea)',
    role: 'Shared Aerodigestive Muscular Funnel',
    description:
      'Three-part fibromuscular tube extending from the skull base to C6, lined with pharyngeal constrictor muscles that propel swallowed boluses into the esophagus while conducting air to the larynx.',
    anchorLocal: new THREE.Vector3(-0.92, 0.72, 0.15),
    color: '#fb7185',
  },
  {
    id: 'soft-palate-tonsils',
    name: 'Soft Palate, Uvula & Tonsils',
    latin: 'Palatum molle, Uvula & Tonsilla palatina',
    role: 'Nasopharyngeal Seal & Mucosal Immunity',
    description:
      'Muscular soft palate and uvula elevate during swallowing to block food from entering the nose, flanked by palatine and lingual tonsils forming Waldeyer’s immune surveillance ring.',
    anchorLocal: new THREE.Vector3(0.88, 0.86, 0.25),
    color: '#f472b6',
  },
  {
    id: 'tongue-epiglottis',
    name: 'Tongue Base & Epiglottis',
    latin: 'Radix linguae & Epiglottis',
    role: 'Swallowing Airway Shield',
    description:
      'Posterior tongue base presses backward during deglutition while the leaf-shaped elastic epiglottis folds over the laryngeal inlet to prevent food or liquid aspiration.',
    anchorLocal: new THREE.Vector3(0.96, 0.36, 0.32),
    color: '#e879f9',
  },
  {
    id: 'larynx-cartilages',
    name: 'Larynx (Thyroid, Cricoid & Arytenoid Cartilages)',
    latin: 'Cartilago thyroidea, cricoidea et arytenoidea',
    role: 'Protective Cartilaginous Voice Box',
    description:
      'Shield-like hyaline thyroid cartilage (Adam’s apple), complete signet-ring cricoid cartilage below, and paired pyramidal arytenoids that pivot to tense or relax the vocal folds.',
    anchorLocal: new THREE.Vector3(0.88, -0.18, 0.34),
    color: '#7dd3fc',
  },
  {
    id: 'vocal-cords',
    name: 'Vocal Cords & Glottis',
    latin: 'Plicae vocales & Rima glottidis',
    role: 'Phonation & Pitch Modulation',
    description:
      'Pearly elastic true vocal ligaments covered in stratified squamous mucosa vibrate in expired air; arytenoid rotation adjusts glottic aperture and vocal frequency.',
    anchorLocal: new THREE.Vector3(-0.92, -0.05, 0.35),
    color: '#fef08a',
  },
  {
    id: 'trachea-esophagus',
    name: 'Trachea & Upper Esophagus',
    latin: 'Trachea & Oesophagus',
    role: 'Anterior Airway & Posterior Food Conduit',
    description:
      'C-shaped hyaline tracheal rings maintain an open airway anteriorly while the collapsed muscular esophagus sits directly posteriorly, expanding smoothly during bolus passage.',
    anchorLocal: new THREE.Vector3(-0.88, -0.82, -0.12),
    color: '#38bdf8',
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

function createMucosaTextures(highDetail: boolean, maxAnisotropy: number) {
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
    grad.addColorStop(0.0, '#d96b75');
    grad.addColorStop(0.5, '#c4515e');
    grad.addColorStop(1.0, '#a63b49');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const rand = seededRandom(4109);
    // Striated pharyngeal muscular fibers & glistening capillary beds
    for (let i = 0; i < (highDetail ? 280 : 110); i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 14 + rand() * 36;
      const h = 4 + rand() * 8;
      cCtx.fillStyle = rand() > 0.5 ? 'rgba(244, 148, 158, 0.16)' : 'rgba(130, 32, 48, 0.16)';
      cCtx.beginPath();
      cCtx.ellipse(x, y, w, h, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = rand() > 0.5 ? 'rgba(165, 165, 165, 0.25)' : 'rgba(90, 90, 90, 0.25)';
      bCtx.beginPath();
      bCtx.ellipse(x, y, w * 0.8, h * 0.8, 0, 0, Math.PI * 2);
      bCtx.fill();
    }

    for (let v = 0; v < (highDetail ? 36 : 14); v++) {
      let vx = rand() * size;
      let vy = rand() * size;
      let ang = rand() * Math.PI * 2;
      cCtx.strokeStyle = 'rgba(168, 28, 48, 0.35)';
      cCtx.lineWidth = 1.1;
      cCtx.beginPath();
      cCtx.moveTo(vx, vy);
      for (let s = 0; s < 5; s++) {
        ang += (rand() - 0.5) * 0.65;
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

export function buildSculptedThroat(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DThroat {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;
  const seg = highDetail ? 32 : 16;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const fullGroup = new THREE.Group();
  const larynxGroup = new THREE.Group();
  group.add(motionGroup);
  motionGroup.add(fullGroup, larynxGroup);

  const parts: ThroatSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const { colorTex, bumpTex } = createMucosaTextures(highDetail, maxAnisotropy);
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
  const mucosaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe67c86,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.014,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
      sheen: 0.35,
      sheenColor: new THREE.Color(0xfbcfe8),
    }),
  );

  const outerShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd1626e,
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.01,
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.45,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
    }),
  );

  const muscleCutMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x9f3344,
      map: colorTex,
      roughness: 0.48,
      clearcoat: 0.35,
      side: THREE.DoubleSide,
    }),
  );

  const cartilageMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbfe3f7,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
      sheen: 0.2,
      sheenColor: new THREE.Color(0xe0f2fe),
    }),
  );

  const ligamentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      roughness: 0.36,
      clearcoat: 0.45,
    }),
  );

  const vocalCordMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfef9c3,
      emissive: 0x713f12,
      emissiveIntensity: 0.14,
      roughness: 0.26,
      clearcoat: 0.75,
    }),
  );

  const tonsilMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe879a8,
      bumpMap: bumpTex,
      bumpScale: 0.025,
      roughness: 0.48,
      clearcoat: 0.45,
    }),
  );

  const hyoidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe7dec8,
      roughness: 0.45,
      metalness: 0.03,
      clearcoat: 0.3,
    }),
  );

  // =========================================================
  // FULL / SAGITTAL ANATOMICAL AIRWAY ASSEMBLY
  // =========================================================

  // 1. Posterior Pharyngeal Wall & Constrictor Muscles (open anteriorly/right-sagittally for inspection)
  const pharynxGroup = new THREE.Group();
  const pharynxWallGeo = trackGeo(
    new THREE.CylinderGeometry(0.32, 0.26, 1.35, seg, 16, true, Math.PI * 0.55, Math.PI * 1.15),
  );
  const pharynxWall = new THREE.Mesh(pharynxWallGeo, muscleCutMat);
  pharynxWall.position.set(0, 0.58, -0.14);
  pharynxGroup.add(pharynxWall);

  // Outer translucent lateral pharyngeal sleeve (toggles opacity in sagittal/internal mode)
  const outerPharynxSleeveGeo = trackGeo(
    new THREE.CylinderGeometry(0.34, 0.28, 1.35, seg, 12, true, -Math.PI * 0.3, Math.PI * 0.85),
  );
  const outerPharynxSleeve = new THREE.Mesh(outerPharynxSleeveGeo, outerShellMat);
  outerPharynxSleeve.position.set(0, 0.58, -0.14);
  pharynxGroup.add(outerPharynxSleeve);

  // Constrictor muscular bands wrapping posteriorly
  for (let i = 0; i < 3; i++) {
    const bandGeo = trackGeo(
      new THREE.TorusGeometry(0.31 - i * 0.02, 0.028, 10, seg, Math.PI * 1.15),
    );
    const band = new THREE.Mesh(bandGeo, muscleCutMat);
    band.rotation.x = Math.PI / 2;
    band.rotation.z = Math.PI * 0.92;
    band.position.set(0, 0.92 - i * 0.32, -0.14);
    pharynxGroup.add(band);
  }
  registerPart(
    fullGroup,
    pharynxGroup,
    'pharynx',
    'Pharynx (Naso-, Oro- & Laryngopharynx)',
    new THREE.Vector3(-0.12, 0.14, -0.25),
  );

  // 2. Soft Palate, Uvula & Waldeyer Tonsillar Ring
  const palateGroup = new THREE.Group();
  const palateCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.05, 0.38),
    new THREE.Vector3(0, 1.02, 0.18),
    new THREE.Vector3(0, 0.88, 0.02),
    new THREE.Vector3(0, 0.72, -0.05),
  ]);
  const palateArch = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(palateCurve, 20, 0.068, 14, false)),
    mucosaMat,
  );
  palateArch.scale.set(2.3, 0.75, 1.0);
  palateGroup.add(palateArch);

  // Pendulous Uvula tip
  const uvula = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.036, 0.075, 8, 12)), mucosaMat);
  uvula.position.set(0, 0.67, -0.05);
  uvula.rotation.x = 0.25;
  palateGroup.add(uvula);

  // Paired Palatine Tonsils + Adenoids (pharyngeal tonsil)
  for (const side of [-1, 1]) {
    const palatineTonsil = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.068, 16, 14)),
      tonsilMat,
    );
    palatineTonsil.scale.set(0.75, 1.25, 0.9);
    palatineTonsil.position.set(side * 0.21, 0.65, 0.04);
    palateGroup.add(palatineTonsil);
  }
  const adenoid = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 16, 12)), tonsilMat);
  adenoid.scale.set(1.3, 0.85, 0.65);
  adenoid.position.set(0, 1.15, -0.28);
  palateGroup.add(adenoid);

  registerPart(
    fullGroup,
    palateGroup,
    'soft-palate-tonsils',
    'Soft Palate, Uvula & Tonsils',
    new THREE.Vector3(0, 0.28, 0.2),
  );

  // 3. Tongue Base & Leaf-Shaped Epiglottis
  const tongueEpiglottisGroup = new THREE.Group();
  const tongueBaseGeo = trackGeo(new THREE.SphereGeometry(0.28, seg, 20));
  const tongueBase = new THREE.Mesh(tongueBaseGeo, mucosaMat);
  tongueBase.scale.set(0.85, 0.72, 1.28);
  tongueBase.position.set(0, 0.45, 0.36);
  tongueEpiglottisGroup.add(tongueBase);

  // Leaf-shaped Elastic Epiglottis
  const epiShape = new THREE.Shape();
  epiShape.moveTo(0, -0.14);
  epiShape.bezierCurveTo(0.11, -0.08, 0.14, 0.12, 0.07, 0.22);
  epiShape.quadraticCurveTo(0, 0.28, -0.07, 0.22);
  epiShape.bezierCurveTo(-0.14, 0.12, -0.11, -0.08, 0, -0.14);
  const epiGeo = trackGeo(
    new THREE.ExtrudeGeometry(epiShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
    }),
  );
  epiGeo.center();
  const epiglottisMesh = new THREE.Mesh(epiGeo, cartilageMat);
  epiglottisMesh.position.set(0, 0.24, 0.08);
  epiglottisMesh.rotation.x = -0.45;
  tongueEpiglottisGroup.add(epiglottisMesh);

  // Hyoid Bone horseshoe above larynx
  const hyoid = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.24, 0.026, 10, seg, Math.PI * 1.15)),
    hyoidMat,
  );
  hyoid.rotation.x = Math.PI / 2;
  hyoid.rotation.z = -Math.PI * 0.08;
  hyoid.position.set(0, 0.28, 0.14);
  tongueEpiglottisGroup.add(hyoid);

  registerPart(
    fullGroup,
    tongueEpiglottisGroup,
    'tongue-epiglottis',
    'Tongue Base & Epiglottis',
    new THREE.Vector3(0, 0.12, 0.35),
  );

  // 4. Larynx Cartilages (Thyroid Shield, Cricoid Signet Ring, Arytenoids & Thyrohyoid Membrane)
  const larynxCartilageGroup = new THREE.Group();

  // Thyrohyoid membrane connecting hyoid to thyroid cartilage
  const membrane = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.22, 0.23, 0.16, seg, 4, true, -Math.PI * 0.45, Math.PI * 0.9)),
    ligamentMat,
  );
  membrane.position.set(0, 0.18, 0.06);
  larynxCartilageGroup.add(membrane);

  // Shield-like Thyroid Cartilage (with anterior laryngeal prominence)
  for (const side of [-1, 1]) {
    const laminaGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.26, 0.036, 4, 4, 2));
    const lamina = new THREE.Mesh(laminaGeo, cartilageMat);
    lamina.position.set(side * 0.11, -0.04, 0.12);
    lamina.rotation.y = side * -0.58;
    larynxCartilageGroup.add(lamina);
  }
  // Thyroid notch & superior horns
  const prominence = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 12, 12)), cartilageMat);
  prominence.scale.set(0.75, 1.4, 1.1);
  prominence.position.set(0, -0.02, 0.22);
  larynxCartilageGroup.add(prominence);

  // Cricoid Cartilage (complete signet ring narrower anteriorly, taller posteriorly)
  const cricoidFront = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.19, 0.035, 12, seg)),
    cartilageMat,
  );
  cricoidFront.rotation.x = Math.PI / 2;
  cricoidFront.position.set(0, -0.25, 0.06);
  larynxCartilageGroup.add(cricoidFront);

  const cricoidLamina = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.19, 0.19, 0.14, seg, 2, true, Math.PI * 0.72, Math.PI * 0.56)),
    cartilageMat,
  );
  cricoidLamina.position.set(0, -0.21, 0.06);
  larynxCartilageGroup.add(cricoidLamina);

  // Paired Arytenoid Cartilages atop posterior cricoid
  const arytenoids: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const ary = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.038, 0.09, 10)), cartilageMat);
    ary.position.set(side * 0.07, -0.1, -0.07);
    larynxCartilageGroup.add(ary);
    arytenoids.push(ary);
  }

  registerPart(
    fullGroup,
    larynxCartilageGroup,
    'larynx-cartilages',
    'Larynx (Thyroid, Cricoid & Arytenoid Cartilages)',
    new THREE.Vector3(0.24, -0.05, 0.22),
  );

  // 5. True & False Vocal Cords (inside laryngeal lumen)
  const vocalCordsGroup = new THREE.Group();
  const trueCordL = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.02, 0.19, 8, 12)), vocalCordMat);
  trueCordL.rotation.x = Math.PI / 2;
  trueCordL.rotation.z = -0.12;
  trueCordL.position.set(-0.035, -0.06, 0.05);

  const trueCordR = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.02, 0.19, 8, 12)), vocalCordMat);
  trueCordR.rotation.x = Math.PI / 2;
  trueCordR.rotation.z = 0.12;
  trueCordR.position.set(0.035, -0.06, 0.05);

  // False vestibular folds just superior
  for (const side of [-1, 1]) {
    const falseCord = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.024, 0.18, 6, 10)), mucosaMat);
    falseCord.rotation.x = Math.PI / 2;
    falseCord.rotation.z = side * 0.14;
    falseCord.position.set(side * 0.065, -0.01, 0.05);
    vocalCordsGroup.add(falseCord);
  }
  vocalCordsGroup.add(trueCordL, trueCordR);

  registerPart(
    fullGroup,
    vocalCordsGroup,
    'vocal-cords',
    'Vocal Cords & Glottis',
    new THREE.Vector3(-0.24, 0, 0.15),
  );

  // 6. Trachea (Anterior C-rings) & Muscular Esophagus (Posterior)
  const lowerAirwayGroup = new THREE.Group();
  // Trachea fibroelastic membrane tube
  const tracheaTube = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.175, 0.17, 0.72, seg, 4, true)),
    ligamentMat,
  );
  tracheaTube.position.set(0, -0.66, 0.06);
  lowerAirwayGroup.add(tracheaTube);

  for (let i = 0; i < 8; i++) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.182, 0.022, 10, seg, Math.PI * 1.48)),
      cartilageMat,
    );
    ring.rotation.x = Math.PI / 2;
    ring.rotation.z = -Math.PI * 0.24;
    ring.position.set(0, -0.36 - i * 0.085, 0.06);
    lowerAirwayGroup.add(ring);
  }

  // Posterior muscular Esophagus
  const esoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.18, -0.17),
    new THREE.Vector3(0, -0.58, -0.18),
    new THREE.Vector3(-0.03, -1.04, -0.18),
  ]);
  const esophagus = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(esoCurve, 20, 0.115, 16, false)),
    mucosaMat,
  );
  esophagus.scale.set(1.2, 1.0, 0.65);
  lowerAirwayGroup.add(esophagus);

  registerPart(
    fullGroup,
    lowerAirwayGroup,
    'trachea-esophagus',
    'Trachea & Upper Esophagus',
    new THREE.Vector3(0, -0.25, -0.15),
  );

  // =========================================================
  // DEDICATED LARYNX / VOCAL CORD INSPECTION MODE
  // =========================================================
  const larynxViewRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.48, 0.075, 16, 40)),
    cartilageMat,
  );
  larynxViewRing.rotation.x = Math.PI / 2;
  larynxGroup.add(larynxViewRing);

  const larynxMucosaRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.41, 0.065, 16, 40)),
    mucosaMat,
  );
  larynxMucosaRim.rotation.x = Math.PI / 2;
  larynxGroup.add(larynxMucosaRim);

  const zoomCordL = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.055, 0.56, 10, 16)), vocalCordMat);
  zoomCordL.rotation.x = Math.PI / 2;
  zoomCordL.rotation.z = -0.18;
  zoomCordL.position.set(-0.085, 0.02, 0.02);

  const zoomCordR = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.055, 0.56, 10, 16)), vocalCordMat);
  zoomCordR.rotation.x = Math.PI / 2;
  zoomCordR.rotation.z = 0.18;
  zoomCordR.position.set(0.085, 0.02, 0.02);

  for (const side of [-1, 1]) {
    const zoomFalse = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.065, 0.52, 8, 14)), mucosaMat);
    zoomFalse.rotation.x = Math.PI / 2;
    zoomFalse.rotation.z = side * 0.22;
    zoomFalse.position.set(side * 0.19, 0.09, 0.02);
    larynxGroup.add(zoomFalse);

    const zoomAry = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.075, 0.17, 12)), cartilageMat);
    zoomAry.position.set(side * 0.14, 0.06, -0.34);
    larynxGroup.add(zoomAry);
  }
  const zoomEpiglottis = new THREE.Mesh(epiGeo, cartilageMat);
  zoomEpiglottis.scale.set(2.1, 1.9, 1.8);
  zoomEpiglottis.position.set(0, 0.22, 0.42);
  zoomEpiglottis.rotation.x = -0.52;
  larynxGroup.add(zoomEpiglottis, zoomCordL, zoomCordR);
  larynxGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.userData.structureId = 'vocal-cords';
      c.userData.regionLabel = 'Vocal Cords & Glottis (Superior Laryngeal View)';
    }
  });
  larynxGroup.rotation.x = 0.52;
  larynxGroup.visible = false;

  const animate = (elapsed: number, viewMode: ThroatViewMode = 'full', internalView = false) => {
    const isLarynx = viewMode === 'larynx';
    const isSagittal = viewMode === 'sagittal' || internalView;

    fullGroup.visible = !isLarynx;
    larynxGroup.visible = isLarynx;

    // Smooth shell transparency in sagittal/internal mode
    const targetShellOpacity = isSagittal ? 0.14 : 0.94;
    outerShellMat.opacity += (targetShellOpacity - outerShellMat.opacity) * 0.12;
    outerShellMat.depthWrite = !isSagittal;

    // Gentle physiological respiratory vocal fold opening/closing + subtle phonation micro-vibration
    const breathPhase = Math.sin(elapsed * 1.45);
    const glottisGap = 0.032 + (breathPhase * 0.5 + 0.5) * 0.022;
    const microVibe = Math.sin(elapsed * 34) * 0.0025;

    trueCordL.position.x = -(glottisGap + microVibe);
    trueCordR.position.x = glottisGap + microVibe;
    trueCordL.rotation.z = -(0.08 + breathPhase * 0.06);
    trueCordR.rotation.z = 0.08 + breathPhase * 0.06;

    arytenoids[0].rotation.z = 0.08 + breathPhase * 0.05;
    arytenoids[1].rotation.z = -(0.08 + breathPhase * 0.05);

    // Epiglottis subtle respiratory tilt
    epiglottisMesh.rotation.x = -0.45 + Math.sin(elapsed * 0.9) * 0.04;

    // Zoomed vocal cord mode phonation motion
    const zoomGap = 0.075 + (breathPhase * 0.5 + 0.5) * 0.055;
    zoomCordL.position.x = -(zoomGap + microVibe * 2);
    zoomCordR.position.x = zoomGap + microVibe * 2;
    zoomCordL.rotation.z = -(0.14 + breathPhase * 0.09);
    zoomCordR.rotation.z = 0.14 + breathPhase * 0.09;

    // Gentle trachea/larynx respiratory lift
    motionGroup.position.y = Math.sin(elapsed * 1.45) * 0.014;
  };

  return {
    group,
    motionGroup,
    fullGroup,
    larynxGroup,
    parts,
    structures: THROAT_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
