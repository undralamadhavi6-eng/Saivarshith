import * as THREE from 'three';

export type ReproductiveViewMode = 'female' | 'male';

export interface ReproductiveStructureInfo {
  id: string;
  name: string;
  latin: string;
  role: string;
  description: string;
  anchorLocal: THREE.Vector3;
  color: string;
  sex: 'female' | 'male';
}

export interface ReproductiveSubPart {
  structureId: string;
  mesh: THREE.Object3D;
  label: string;
  offsetDir: THREE.Vector3;
}

export interface Built3DReproductive {
  group: THREE.Group;
  motionGroup: THREE.Group;
  femaleGroup: THREE.Group;
  maleGroup: THREE.Group;
  parts: ReproductiveSubPart[];
  structures: ReproductiveStructureInfo[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  animate: (elapsed: number, viewMode?: ReproductiveViewMode, internalView?: boolean) => void;
}

export const FEMALE_REPRODUCTIVE_STRUCTURES: ReproductiveStructureInfo[] = [
  {
    id: 'uterus-layers',
    name: 'Uterus (Fundus, Body, Cervix & Wall Layers)',
    latin: 'Uterus (Perimetrium, Myometrium & Endometrium)',
    role: 'Implantation & Gestational Organ',
    description:
      'Pear-shaped thick-walled muscular organ comprising outer serosal perimetrium, dense smooth-muscle myometrium, hormone-responsive inner endometrium, and cervical canal.',
    anchorLocal: new THREE.Vector3(0.0, 0.72, 0.25),
    color: '#ec4899',
    sex: 'female',
  },
  {
    id: 'fallopian-tubes',
    name: 'Fallopian Tubes & Fimbriae',
    latin: 'Tubae uterinae & Fimbriae tubariae',
    role: 'Ovum Capture & Fertilization Conduit',
    description:
      'Bilateral ciliated tubes (isthmus, ampulla, infundibulum) whose finger-like fimbriae sweep ovulated oocytes from the ovary into the ampullary fertilization zone.',
    anchorLocal: new THREE.Vector3(-0.96, 0.54, 0.15),
    color: '#f472b6',
    sex: 'female',
  },
  {
    id: 'ovaries',
    name: 'Ovaries & Developing Follicles',
    latin: 'Ovaria & Folliculi ovarici',
    role: 'Oogenesis & Estradiol/Progesterone Synthesis',
    description:
      'Paired almond-shaped gonads suspended by ovarian ligaments, containing maturing cortical follicles that release oocytes and regulate reproductive hormonal cycles.',
    anchorLocal: new THREE.Vector3(0.96, 0.18, 0.18),
    color: '#fbbf24',
    sex: 'female',
  },
  {
    id: 'vagina-ligaments',
    name: 'Vaginal Canal & Supporting Ligaments',
    latin: 'Vagina, Ligamentum latum & Ligamentum teres',
    role: 'Fibromuscular Canal & Pelvic Suspension',
    description:
      'Distensible rugated fibromuscular canal meeting the uterine cervix at the fornices, stabilized laterally by the broad, ovarian, and round ligaments.',
    anchorLocal: new THREE.Vector3(-0.78, -0.76, 0.2),
    color: '#fb7185',
    sex: 'female',
  },
];

export const MALE_REPRODUCTIVE_STRUCTURES: ReproductiveStructureInfo[] = [
  {
    id: 'testes',
    name: 'Testes & Seminiferous Lobules',
    latin: 'Testes & Tubuli seminiferi',
    role: 'Spermatogenesis & Testosterone Production',
    description:
      'Paired ovoid gonads encased in fibrous tunica albuginea; internal septa divide ~250 lobules packed with coiled seminiferous tubules and Leydig endocrine cells.',
    anchorLocal: new THREE.Vector3(-0.88, -0.58, 0.22),
    color: '#f472b6',
    sex: 'male',
  },
  {
    id: 'epididymis-vas',
    name: 'Epididymis & Vas Deferens',
    latin: 'Epididymis & Ductus deferens',
    role: 'Sperm Maturation & Muscular Transport',
    description:
      'Comma-shaped coiled epididymal duct along the posterior testis where sperm gain motility, continuing upward as the thick-walled vas deferens over the bladder.',
    anchorLocal: new THREE.Vector3(0.92, -0.18, 0.18),
    color: '#fbbf24',
    sex: 'male',
  },
  {
    id: 'prostate-seminal',
    name: 'Prostate Gland, Seminal Vesicles & Ejaculatory Ducts',
    latin: 'Prostata, Glandulae vesiculosae & Ductus ejaculatorii',
    role: 'Alkaline & Fructose-Rich Seminal Secretion',
    description:
      'Chestnut-shaped prostate encircling the prostatic urethra below the bladder neck, joined posteriorly by paired lobulated seminal vesicles via ejaculatory ducts.',
    anchorLocal: new THREE.Vector3(0.86, 0.56, 0.22),
    color: '#a855f7',
    sex: 'male',
  },
  {
    id: 'urethra-support',
    name: 'Prostatic / Membranous Urethra & Spermatic Vessels',
    latin: 'Urethra masculina & Funiculus spermaticus',
    role: 'Ductal Conduit & Gonadal Perfusion',
    description:
      'Central urethral passage traversing the prostate and bulbourethral glands, accompanied by testicular arteries and pampiniform venous plexus.',
    anchorLocal: new THREE.Vector3(-0.84, 0.45, 0.22),
    color: '#38bdf8',
    sex: 'male',
  },
];

export const REPRODUCTIVE_STRUCTURES: ReproductiveStructureInfo[] = [
  ...FEMALE_REPRODUCTIVE_STRUCTURES,
  ...MALE_REPRODUCTIVE_STRUCTURES,
];

function createTissueTexture(baseHex: string, accentHex: string, maxAnisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 256;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + 8, 170, y - 8, 256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildSculptedReproductive(options?: {
  highDetail?: boolean;
  maxAnisotropy?: number;
}): Built3DReproductive {
  const highDetail = options?.highDetail ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;
  const seg = highDetail ? 32 : 16;

  const group = new THREE.Group();
  const motionGroup = new THREE.Group();
  const femaleGroup = new THREE.Group();
  const maleGroup = new THREE.Group();
  group.add(motionGroup);
  motionGroup.add(femaleGroup, maleGroup);

  const parts: ReproductiveSubPart[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const uterineTex = createTissueTexture('#cc687d', '#9f2c4a', maxAnisotropy);
  textures.push(uterineTex);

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

  // Shared clinical PBR materials
  const femaleMyoMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd97388,
      map: uterineTex,
      roughness: 0.36,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const femaleAnteriorWindowMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd97388,
      map: uterineTex,
      roughness: 0.36,
      clearcoat: 0.65,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const endometriumMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbe185d,
      roughness: 0.32,
      clearcoat: 0.78,
      side: THREE.DoubleSide,
    }),
  );

  const ovaryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4d098,
      roughness: 0.42,
      clearcoat: 0.5,
    }),
  );

  const follicleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfde68a,
      emissive: 0x92400e,
      emissiveIntensity: 0.25,
      roughness: 0.22,
      clearcoat: 0.85,
    }),
  );

  const ligamentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf3d4dc,
      roughness: 0.48,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    }),
  );

  const maleTunicaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6d5d8,
      roughness: 0.35,
      clearcoat: 0.65,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const seminiferousMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd98a76,
      roughness: 0.44,
      clearcoat: 0.45,
    }),
  );

  const prostateMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc27b88,
      map: uterineTex,
      roughness: 0.4,
      clearcoat: 0.55,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    }),
  );

  const seminalVesicleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4a373,
      roughness: 0.42,
      clearcoat: 0.5,
    }),
  );

  const vasMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      roughness: 0.36,
      clearcoat: 0.55,
    }),
  );

  const urethraMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.3,
      clearcoat: 0.65,
      transparent: true,
      opacity: 0.72,
    }),
  );

  // =========================================================
  // 1. FEMALE REPRODUCTIVE ANATOMY (CLINICAL ATLAS MODEL)
  // =========================================================
  const uterusGroup = new THREE.Group();

  // Posterior pear-shaped uterus shell (perimetrium + myometrium)
  const postUterus = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.38, seg, 22, Math.PI * 0.5, Math.PI, 0, Math.PI)),
    femaleMyoMat,
  );
  postUterus.scale.set(1.05, 1.48, 0.72);
  postUterus.position.set(0, 0.25, 0);
  uterusGroup.add(postUterus);

  // Anterior window (opens smoothly in internal cutaway mode to reveal endometrium & uterine cavity)
  const antUterus = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.38, seg, 22, -Math.PI * 0.5, Math.PI, 0, Math.PI)),
    femaleAnteriorWindowMat,
  );
  antUterus.scale.set(1.05, 1.48, 0.72);
  antUterus.position.set(0, 0.25, 0);
  uterusGroup.add(antUterus);

  // Inner triangular Endometrial lining & cavity
  const endoShape = new THREE.Shape();
  endoShape.moveTo(-0.22, 0.26);
  endoShape.quadraticCurveTo(0, 0.32, 0.22, 0.26);
  endoShape.lineTo(0.04, -0.32);
  endoShape.lineTo(-0.04, -0.32);
  endoShape.closePath();
  const endoMesh = new THREE.Mesh(
    trackGeo(
      new THREE.ExtrudeGeometry(endoShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      }),
    ),
    endometriumMat,
  );
  endoMesh.position.set(0, 0.24, -0.08);
  uterusGroup.add(endoMesh);

  // Cervix cylinder transitioning into vaginal vault
  const cervix = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.15, 0.17, 0.28, 20)),
    femaleMyoMat,
  );
  cervix.position.set(0, -0.34, 0);
  uterusGroup.add(cervix);

  registerPart(
    femaleGroup,
    uterusGroup,
    'uterus-layers',
    'Uterus (Fundus, Body, Cervix & Wall Layers)',
    new THREE.Vector3(0, 0.2, 0),
  );

  // Bilateral Fallopian Tubes + Fimbriae
  const tubesGroup = new THREE.Group();
  for (const s of [-1, 1]) {
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.28, 0.48, 0),
      new THREE.Vector3(s * 0.56, 0.56, -0.02),
      new THREE.Vector3(s * 0.84, 0.42, -0.04),
      new THREE.Vector3(s * 0.88, 0.16, 0.02),
    ]);
    const tube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(tubeCurve, 26, 0.052, 12, false)),
      femaleMyoMat,
    );
    tubesGroup.add(tube);

    // Sweeping Fimbriae around ovary
    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2;
      const fimbria = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.022, 0.14, 8)),
        endometriumMat,
      );
      fimbria.position.set(
        s * 0.86 + Math.cos(ang) * 0.045,
        0.09,
        0.02 + Math.sin(ang) * 0.045,
      );
      fimbria.rotation.x = Math.PI + Math.sin(ang) * 0.45;
      fimbria.rotation.z = Math.cos(ang) * 0.45;
      tubesGroup.add(fimbria);
    }
  }
  registerPart(
    femaleGroup,
    tubesGroup,
    'fallopian-tubes',
    'Fallopian Tubes & Fimbriae',
    new THREE.Vector3(-0.25, 0.25, 0),
  );

  // Paired Ovaries + Maturing Follicles
  const ovariesGroup = new THREE.Group();
  for (const s of [-1, 1]) {
    const ovary = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 18, 16)), ovaryMat);
    ovary.scale.set(1.3, 0.85, 0.72);
    ovary.position.set(s * 0.72, 0.08, 0.02);
    ovariesGroup.add(ovary);

    // Ovarian follicles
    for (let fl = 0; fl < 4; fl++) {
      const fol = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.028 + fl * 0.006, 10, 10)),
        follicleMat,
      );
      fol.position.set(s * (0.68 + fl * 0.04), 0.08 + ((fl % 2) - 0.5) * 0.06, 0.08);
      ovariesGroup.add(fol);
    }

    // Ovarian ligament anchoring to uterus
    const ovLig = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8)),
      ligamentMat,
    );
    ovLig.rotation.z = Math.PI / 2 - s * 0.2;
    ovLig.position.set(s * 0.48, 0.16, 0.01);
    ovariesGroup.add(ovLig);
  }
  registerPart(
    femaleGroup,
    ovariesGroup,
    'ovaries',
    'Ovaries & Developing Follicles',
    new THREE.Vector3(0.28, 0, 0),
  );

  // Vaginal Canal + Broad Ligaments
  const vaginaGroup = new THREE.Group();
  const vaginalCanal = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.18, 0.62, 20, 4, true)),
    femaleMyoMat,
  );
  vaginalCanal.scale.set(1.15, 1.0, 0.75);
  vaginalCanal.position.set(0, -0.68, 0);
  vaginaGroup.add(vaginalCanal);

  // Broad ligament wing membranes
  for (const s of [-1, 1]) {
    const broad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.55, 0.65)),
      ligamentMat,
    );
    broad.position.set(s * 0.46, 0.12, -0.02);
    broad.rotation.z = s * -0.15;
    vaginaGroup.add(broad);
  }
  registerPart(
    femaleGroup,
    vaginaGroup,
    'vagina-ligaments',
    'Vaginal Canal & Supporting Ligaments',
    new THREE.Vector3(0, -0.3, 0),
  );

  // =========================================================
  // 2. MALE REPRODUCTIVE ANATOMY (CLINICAL ATLAS MODEL)
  // =========================================================

  // Paired Testes (Tunica albuginea + cutaway seminiferous lobules)
  const testesGroup = new THREE.Group();
  for (const s of [-1, 1]) {
    const testisPost = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.2, seg, 18, Math.PI * 0.5, Math.PI, 0, Math.PI)),
      maleTunicaMat,
    );
    testisPost.scale.set(0.84, 1.24, 0.88);
    testisPost.position.set(s * 0.34, -0.46, 0.04);
    testesGroup.add(testisPost);

    const testisAnt = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.2, seg, 18, -Math.PI * 0.5, Math.PI, 0, Math.PI)),
      maleTunicaMat,
    );
    testisAnt.scale.set(0.84, 1.24, 0.88);
    testisAnt.position.set(s * 0.34, -0.46, 0.04);
    testesGroup.add(testisAnt);

    // Internal Seminiferous Lobules visible on cutaway
    for (let l = 0; l < 5; l++) {
      const lob = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.068, 12, 10)),
        seminiferousMat,
      );
      lob.scale.set(0.9, 0.65, 0.75);
      lob.position.set(s * 0.34, -0.6 + l * 0.072, 0.04);
      testesGroup.add(lob);
    }
  }
  registerPart(
    maleGroup,
    testesGroup,
    'testes',
    'Testes & Seminiferous Lobules',
    new THREE.Vector3(-0.22, -0.22, 0),
  );

  // Comma-shaped Epididymis + Sweeping Vas Deferens
  const epiVasGroup = new THREE.Group();
  for (const s of [-1, 1]) {
    const epiCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.35, -0.2, 0.02),
      new THREE.Vector3(s * 0.45, -0.32, -0.09),
      new THREE.Vector3(s * 0.44, -0.54, -0.1),
      new THREE.Vector3(s * 0.38, -0.68, -0.04),
    ]);
    epiVasGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(epiCurve, 22, 0.046, 12, false)), seminiferousMat),
    );

    // Sweeping Vas Deferens ascending & arching posteriorly toward prostate
    const vasCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.38, -0.66, -0.04),
      new THREE.Vector3(s * 0.56, -0.12, 0.02),
      new THREE.Vector3(s * 0.52, 0.45, 0.08),
      new THREE.Vector3(s * 0.24, 0.68, -0.14),
      new THREE.Vector3(s * 0.08, 0.52, -0.18),
    ]);
    epiVasGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(vasCurve, 32, 0.028, 10, false)), vasMat),
    );
  }
  registerPart(
    maleGroup,
    epiVasGroup,
    'epididymis-vas',
    'Epididymis & Vas Deferens',
    new THREE.Vector3(0.28, 0, 0),
  );

  // Chestnut-shaped Prostate Gland + Lobulated Posterior Seminal Vesicles
  const prostateGroup = new THREE.Group();
  const prostatePost = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, seg, 18, Math.PI * 0.5, Math.PI, 0, Math.PI)),
    prostateMat,
  );
  prostatePost.scale.set(1.12, 0.92, 0.9);
  prostatePost.position.set(0, 0.44, 0);
  prostateGroup.add(prostatePost);

  const prostateAnt = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, seg, 18, -Math.PI * 0.5, Math.PI, 0, Math.PI)),
    prostateMat,
  );
  prostateAnt.scale.set(1.12, 0.92, 0.9);
  prostateAnt.position.set(0, 0.44, 0);
  prostateGroup.add(prostateAnt);

  // Paired lobulated Seminal Vesicles superolateral & posterior to prostate
  for (const s of [-1, 1]) {
    for (let sv = 0; sv < 4; sv++) {
      const lobe = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.068 - sv * 0.008, 12, 10)),
        seminalVesicleMat,
      );
      lobe.position.set(s * (0.14 + sv * 0.07), 0.56 + sv * 0.055, -0.18);
      prostateGroup.add(lobe);
    }
    // Ejaculatory duct entering posterior prostate
    const ejDuct = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.012, 0.24, 8)),
      vasMat,
    );
    ejDuct.position.set(s * 0.05, 0.48, -0.09);
    ejDuct.rotation.z = s * 0.22;
    ejDuct.rotation.x = 0.45;
    prostateGroup.add(ejDuct);
  }

  registerPart(
    maleGroup,
    prostateGroup,
    'prostate-seminal',
    'Prostate Gland, Seminal Vesicles & Ejaculatory Ducts',
    new THREE.Vector3(0, 0.25, 0),
  );

  // Prostatic & Membranous Urethra + Bulbourethral Glands + Spermatic Vessels
  const maleUrethraGroup = new THREE.Group();
  const centralUrethra = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.038, 0.034, 0.65, 14)),
    urethraMat,
  );
  centralUrethra.position.set(0, 0.34, 0);
  maleUrethraGroup.add(centralUrethra);

  // Bulbourethral (Cowper) glands below prostate
  for (const s of [-1, 1]) {
    const cowper = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.042, 10, 10)),
      seminalVesicleMat,
    );
    cowper.position.set(s * 0.075, 0.14, -0.04);
    maleUrethraGroup.add(cowper);

    // Spermatic cord vessels
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.34, -0.25, 0.04),
      new THREE.Vector3(s * 0.5, 0.28, 0.08),
      new THREE.Vector3(s * 0.44, 0.85, 0.0),
    ]);
    maleUrethraGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(cordCurve, 18, 0.022, 8, false)),
        trackMat(new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.32 })),
      ),
    );
  }
  registerPart(
    maleGroup,
    maleUrethraGroup,
    'urethra-support',
    'Prostatic / Membranous Urethra & Spermatic Vessels',
    new THREE.Vector3(-0.22, 0.15, 0),
  );

  maleGroup.visible = false;

  const animate = (
    elapsed: number,
    viewMode: ReproductiveViewMode = 'female',
    internalView = false,
  ) => {
    const showMale = viewMode === 'male';
    femaleGroup.visible = !showMale;
    maleGroup.visible = showMale;

    // Cross-section opacity on outer uterine / testicular / prostatic walls
    const targetWinOpacity = internalView ? 0.14 : 1.0;
    femaleAnteriorWindowMat.opacity += (targetWinOpacity - femaleAnteriorWindowMat.opacity) * 0.14;
    femaleAnteriorWindowMat.depthWrite = !internalView;

    maleTunicaMat.opacity += (targetWinOpacity - maleTunicaMat.opacity) * 0.14;
    maleTunicaMat.depthWrite = !internalView;

    prostateMat.opacity += (targetWinOpacity - prostateMat.opacity) * 0.14;
    prostateMat.depthWrite = !internalView;

    // Gentle physiological micro-motion
    motionGroup.position.y = Math.sin(elapsed * 1.1) * 0.012;
  };

  return {
    group,
    motionGroup,
    femaleGroup,
    maleGroup,
    parts,
    structures: REPRODUCTIVE_STRUCTURES,
    materials,
    textures,
    geometries,
    animate,
  };
}
