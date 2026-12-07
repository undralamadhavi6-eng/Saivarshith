import * as THREE from 'three';
import { buildSculptedBrain } from './brainMeshBuilder';
import { buildSculptedEye } from './eyeMeshBuilder';
import { buildSculptedThyroid } from './thyroidMeshBuilder';
import { buildSculptedThroat } from './throatMeshBuilder';
import { buildSculptedLungs } from './lungsMeshBuilder';
import { buildSculptedHeart } from './heartMeshBuilder';
import { buildSculptedLiver } from './liverMeshBuilder';
import { buildSculptedStomach } from './stomachMeshBuilder';
import { buildSculptedPancreas } from './pancreasMeshBuilder';
import { buildSculptedSpleen } from './spleenMeshBuilder';
import { buildSculptedKidneys } from './kidneysMeshBuilder';
import { buildSculptedAdrenal } from './adrenalMeshBuilder';
import { buildSculptedIntestines } from './intestinesMeshBuilder';
import { buildSculptedBladder } from './bladderMeshBuilder';
import { buildSculptedReproductive } from './reproductiveMeshBuilder';
import { buildSculptedSpine } from './spineMeshBuilder';

export type AnatomySystemFilter =
  | 'all'
  | 'respiratory'
  | 'cardiovascular'
  | 'digestive'
  | 'nervous'
  | 'urinary'
  | 'lymphatic'
  | 'endocrine'
  | 'reproductive'
  | 'skeletal';

export interface BodyOrganSpec {
  id: string;
  slug: string;
  name: string;
  latin: string;
  system: string;
  systemKey: AnatomySystemFilter;
  secondarySystemKey?: AnatomySystemFilter;
  positionDesc: string;
  basicFunction: string;
  connections: string;
  anchorLocal: THREE.Vector3;
  labelSide: 'left' | 'right';
  color: string;
  pinPriority?: boolean;
}

export const BODY_ANATOMY_REGISTRY: BodyOrganSpec[] = [
  // HEAD & NECK (1-7)
  {
    id: 'brain',
    slug: 'brain',
    name: 'Brain',
    latin: 'Encephalon',
    system: 'Nervous System',
    systemKey: 'nervous',
    positionDesc: 'Cranial cavity inside the skull vault',
    basicFunction: 'Coordinates consciousness, cognition, sensory integration, motor control, and homeostasis.',
    connections: 'Continuous with the spinal cord at the brainstem; supplied by internal carotid and vertebral arteries.',
    anchorLocal: new THREE.Vector3(0.0, 1.65, 0.04),
    labelSide: 'right',
    color: '#F4A29E',
    pinPriority: true,
  },
  {
    id: 'right-eye',
    slug: 'eyes',
    name: 'Right Eye',
    latin: 'Oculus dexter',
    system: 'Nervous & Sensory System',
    systemKey: 'nervous',
    positionDesc: 'Right bony orbital cavity of the skull',
    basicFunction: 'Focuses light onto photoreceptors and transmits visual signals via the optic nerve.',
    connections: 'Optic nerve (CN II) projects to thalamus and occipital visual cortex.',
    anchorLocal: new THREE.Vector3(-0.085, 1.54, 0.22),
    labelSide: 'left',
    color: '#60A5FA',
  },
  {
    id: 'left-eye',
    slug: 'eyes',
    name: 'Left Eye',
    latin: 'Oculus sinister',
    system: 'Nervous & Sensory System',
    systemKey: 'nervous',
    positionDesc: 'Left bony orbital cavity of the skull',
    basicFunction: 'Captures stereoscopic visual depth and luminance alongside the right eye.',
    connections: 'Optic chiasm blends bilateral hemifields toward visual cortex.',
    anchorLocal: new THREE.Vector3(0.085, 1.54, 0.22),
    labelSide: 'right',
    color: '#60A5FA',
  },
  {
    id: 'thyroid',
    slug: 'thyroid',
    name: 'Thyroid Gland',
    latin: 'Glandula thyroidea',
    system: 'Endocrine System',
    systemKey: 'endocrine',
    positionDesc: 'Anterior neck wrapping upper tracheal rings C5–T1',
    basicFunction: 'Synthesizes T3 and T4 thyroid hormones regulating cellular metabolic rate and thermogenesis.',
    connections: 'Straddles trachea below larynx; fed by superior/inferior thyroid arteries.',
    anchorLocal: new THREE.Vector3(0.0, 1.17, 0.09),
    labelSide: 'left',
    color: '#A85549',
    pinPriority: true,
  },
  {
    id: 'trachea',
    slug: 'throat',
    name: 'Trachea & Primary Bronchi',
    latin: 'Trachea & Bronchi principales',
    system: 'Respiratory System',
    systemKey: 'respiratory',
    positionDesc: 'Midline anterior neck descending into superior mediastinum',
    basicFunction: 'Conducts warmed, filtered air past C-shaped hyaline cartilage rings into both lungs.',
    connections: 'Larynx superiorly, carina bifurcation into right and left lungs; lies anterior to esophagus.',
    anchorLocal: new THREE.Vector3(0.0, 1.01, 0.05),
    labelSide: 'right',
    color: '#EFE5D5',
  },
  {
    id: 'esophagus',
    slug: 'throat',
    name: 'Pharynx & Esophagus',
    latin: 'Pharynx & Oesophagus',
    system: 'Digestive System',
    systemKey: 'digestive',
    positionDesc: 'Posterior neck & mediastinum behind the trachea and heart',
    basicFunction: 'Channels swallowed food boluses from pharynx past the larynx to stomach cardia via peristalsis.',
    connections: 'Pharynx superiorly, passes through diaphragmatic hiatus into gastric cardia.',
    anchorLocal: new THREE.Vector3(0.0, 0.92, -0.03),
    labelSide: 'left',
    color: '#DDA0A0',
  },
  {
    id: 'spinal-cord',
    slug: 'spinal-cord',
    name: 'Spinal Cord',
    latin: 'Medulla spinalis',
    system: 'Nervous System',
    systemKey: 'nervous',
    secondarySystemKey: 'skeletal',
    positionDesc: 'Central vertebral canal along posterior midline',
    basicFunction: 'Relays ascending sensory tracts, descending motor commands, and spinal reflexes.',
    connections: 'Foramen magnum (brainstem) to L1–L2 conus medullaris; branches 31 pairs of spinal nerves.',
    anchorLocal: new THREE.Vector3(0.0, 0.55, -0.11),
    labelSide: 'right',
    color: '#FDE68A',
  },

  // CHEST (8-13)
  {
    id: 'right-lung',
    slug: 'lungs',
    name: 'Right Lung (3 Lobes)',
    latin: 'Pulmo dexter',
    system: 'Respiratory System',
    systemKey: 'respiratory',
    positionDesc: 'Right thoracic pleural cavity above the liver dome',
    basicFunction: 'Exchanges inhaled O2 and exhaled CO2 across superior, middle, and inferior lobes.',
    connections: 'Right main bronchus, pulmonary arteries/veins from heart, right hemidiaphragm.',
    anchorLocal: new THREE.Vector3(-0.21, 0.75, 0.07),
    labelSide: 'left',
    color: '#E5989B',
    pinPriority: true,
  },
  {
    id: 'left-lung',
    slug: 'lungs',
    name: 'Left Lung (2 Lobes)',
    latin: 'Pulmo sinister',
    system: 'Respiratory System',
    systemKey: 'respiratory',
    positionDesc: 'Left thoracic pleural cavity with medial cardiac notch',
    basicFunction: 'Performs alveolar gas exchange across superior and inferior lobes beside the heart.',
    connections: 'Left main bronchus, left pulmonary vessels, cardiac notch.',
    anchorLocal: new THREE.Vector3(0.21, 0.75, 0.07),
    labelSide: 'right',
    color: '#E5989B',
    pinPriority: true,
  },
  {
    id: 'heart',
    slug: 'heart',
    name: 'Heart',
    latin: 'Cor',
    system: 'Cardiovascular System',
    systemKey: 'cardiovascular',
    positionDesc: 'Middle mediastinum tilted left into the cardiac notch',
    basicFunction: 'Pumps deoxygenated blood to the lungs and oxygenated blood throughout systemic arteries.',
    connections: 'Aorta, superior/inferior vena cava, pulmonary trunk, coronary circulation.',
    anchorLocal: new THREE.Vector3(0.05, 0.69, 0.13),
    labelSide: 'right',
    color: '#C83E4D',
    pinPriority: true,
  },
  {
    id: 'thymus',
    slug: 'immune',
    name: 'Thymus Gland',
    latin: 'Thymus',
    system: 'Lymphatic & Endocrine System',
    systemKey: 'lymphatic',
    secondarySystemKey: 'endocrine',
    positionDesc: 'Superior anterior mediastinum behind sternum',
    basicFunction: 'Primary lymphoid organ where T lymphocytes mature and acquire self-tolerance.',
    connections: 'Overlies ascending aorta and great vessels; interacts with lymphatic trunks.',
    anchorLocal: new THREE.Vector3(0.0, 0.9, 0.13),
    labelSide: 'left',
    color: '#E8B89A',
  },
  {
    id: 'aorta',
    slug: 'cardiovascular',
    name: 'Aorta & Arterial Tree',
    latin: 'Aorta & Arteriae',
    system: 'Cardiovascular System',
    systemKey: 'cardiovascular',
    positionDesc: 'Arches above the heart and descends along anterior spine',
    basicFunction: 'Distributes high-pressure oxygenated blood to head, arms, viscera, and lower limbs.',
    connections: 'Left ventricle, carotid/subclavian/renal/iliac/femoral arterial branches.',
    anchorLocal: new THREE.Vector3(0.05, 0.85, 0.08),
    labelSide: 'right',
    color: '#DC2626',
    pinPriority: true,
  },
  {
    id: 'vena-cava',
    slug: 'cardiovascular',
    name: 'Superior & Inferior Vena Cava',
    latin: 'Vena cava superior & inferior',
    system: 'Cardiovascular System',
    systemKey: 'cardiovascular',
    positionDesc: 'Right-of-midline great venous axis draining head, torso & limbs',
    basicFunction: 'Returns systemic venous blood from upper and lower body into the right atrium.',
    connections: 'Internal jugular, subclavian, hepatic, renal, and iliac/femoral veins.',
    anchorLocal: new THREE.Vector3(-0.075, 0.83, 0.08),
    labelSide: 'left',
    color: '#2563EB',
  },

  // ABDOMEN (14-25)
  {
    id: 'liver',
    slug: 'liver',
    name: 'Liver',
    latin: 'Hepar',
    system: 'Digestive System',
    systemKey: 'digestive',
    positionDesc: 'Right upper abdominal quadrant beneath right hemidiaphragm',
    basicFunction: 'Detoxifies blood, synthesizes plasma proteins/clotting factors, stores glycogen, produces bile.',
    connections: 'Portal vein, hepatic veins to IVC, gallbladder & biliary tree, stomach.',
    anchorLocal: new THREE.Vector3(-0.15, 0.43, 0.13),
    labelSide: 'left',
    color: '#7C2D28',
    pinPriority: true,
  },
  {
    id: 'gallbladder',
    slug: 'gallbladder',
    name: 'Gallbladder',
    latin: 'Vesica biliaris',
    system: 'Digestive System',
    systemKey: 'digestive',
    positionDesc: 'Inferior visceral fossa beneath the right liver lobe',
    basicFunction: 'Concentrates and stores hepatic bile, releasing it into the duodenum for fat digestion.',
    connections: 'Cystic duct, common hepatic duct, common bile duct into duodenum.',
    anchorLocal: new THREE.Vector3(-0.14, 0.31, 0.15),
    labelSide: 'left',
    color: '#65A30D',
  },
  {
    id: 'stomach',
    slug: 'stomach',
    name: 'Stomach',
    latin: 'Gaster',
    system: 'Digestive System',
    systemKey: 'digestive',
    positionDesc: 'Left upper abdominal quadrant beneath left diaphragm and liver edge',
    basicFunction: 'Churns food with hydrochloric acid and pepsin to initiate protein digestion into chyme.',
    connections: 'Esophagus at cardia, duodenum at pylorus, celiac arterial supply.',
    anchorLocal: new THREE.Vector3(0.15, 0.37, 0.13),
    labelSide: 'right',
    color: '#F3D8C7',
    pinPriority: true,
  },
  {
    id: 'pancreas',
    slug: 'pancreas',
    name: 'Pancreas',
    latin: 'Pancreas',
    system: 'Digestive & Endocrine System',
    systemKey: 'endocrine',
    secondarySystemKey: 'digestive',
    positionDesc: 'Retroperitoneal upper abdomen posterior to the stomach',
    basicFunction: 'Secretes digestive enzymes into duodenum and insulin/glucagon into blood.',
    connections: 'Head cradled by duodenal C-loop; tail touches splenic hilum.',
    anchorLocal: new THREE.Vector3(0.05, 0.25, 0.02),
    labelSide: 'right',
    color: '#F5D0A9',
  },
  {
    id: 'spleen',
    slug: 'spleen',
    name: 'Spleen',
    latin: 'Splen',
    system: 'Lymphatic & Immune System',
    systemKey: 'lymphatic',
    positionDesc: 'Left upper quadrant lateral to stomach fundus beneath ribs 9–11',
    basicFunction: 'Filters blood-borne pathogens, mounts immune responses, and recycles aged red blood cells.',
    connections: 'Splenic artery/vein, tail of pancreas, left hemidiaphragm.',
    anchorLocal: new THREE.Vector3(0.28, 0.36, -0.01),
    labelSide: 'right',
    color: '#883A52',
  },
  {
    id: 'right-kidney',
    slug: 'kidneys',
    name: 'Right Kidney',
    latin: 'Ren dexter',
    system: 'Urinary System',
    systemKey: 'urinary',
    positionDesc: 'Right retroperitoneum (slightly lower beneath liver)',
    basicFunction: 'Filters plasma (~180 L/day), balances electrolytes and pH, produces urine and erythropoietin.',
    connections: 'Right renal artery/vein, right ureter descending to bladder, right adrenal cap.',
    anchorLocal: new THREE.Vector3(-0.15, 0.21, -0.05),
    labelSide: 'left',
    color: '#993B36',
    pinPriority: true,
  },
  {
    id: 'left-kidney',
    slug: 'kidneys',
    name: 'Left Kidney',
    latin: 'Ren sinister',
    system: 'Urinary System',
    systemKey: 'urinary',
    positionDesc: 'Left retroperitoneum beneath spleen (slightly higher than right)',
    basicFunction: 'Regulates blood volume, blood pressure, and nitrogenous waste clearance via nephrons.',
    connections: 'Left renal artery/vein, left ureter descending to bladder, left adrenal cap.',
    anchorLocal: new THREE.Vector3(0.15, 0.23, -0.05),
    labelSide: 'right',
    color: '#993B36',
  },
  {
    id: 'right-adrenal',
    slug: 'adrenal-glands',
    name: 'Right Adrenal Gland',
    latin: 'Glandula suprarenalis dextra',
    system: 'Endocrine System',
    systemKey: 'endocrine',
    positionDesc: 'Superior pole of right kidney beside inferior vena cava',
    basicFunction: 'Pyramidal gland secreting cortisol, aldosterone, androgens, and adrenaline.',
    connections: 'Right suprarenal vein → IVC; caps right renal pole.',
    anchorLocal: new THREE.Vector3(-0.14, 0.3, -0.04),
    labelSide: 'left',
    color: '#EAB308',
  },
  {
    id: 'left-adrenal',
    slug: 'adrenal-glands',
    name: 'Left Adrenal Gland',
    latin: 'Glandula suprarenalis sinistra',
    system: 'Endocrine System',
    systemKey: 'endocrine',
    positionDesc: 'Superomedial pole of left kidney beside abdominal aorta',
    basicFunction: 'Crescent gland regulating stress response, salt/water balance, and sympathetic tone.',
    connections: 'Left suprarenal vein → left renal vein; caps left renal pole.',
    anchorLocal: new THREE.Vector3(0.14, 0.32, -0.04),
    labelSide: 'right',
    color: '#EAB308',
  },
  {
    id: 'small-intestine',
    slug: 'intestines',
    name: 'Small Intestine',
    latin: 'Intestinum tenue',
    system: 'Digestive System',
    systemKey: 'digestive',
    positionDesc: 'Central umbilical and hypogastric abdomen framed by colon',
    basicFunction: 'Completes enzymatic digestion and absorbs ~90% of nutrients across mucosal villi.',
    connections: 'Stomach pylorus via duodenum; empties into cecum at ileocecal valve.',
    anchorLocal: new THREE.Vector3(0.0, -0.03, 0.13),
    labelSide: 'right',
    color: '#EBB4B0',
    pinPriority: true,
  },
  {
    id: 'large-intestine',
    slug: 'intestines',
    name: 'Large Intestine (Colon)',
    latin: 'Intestinum crassum',
    system: 'Digestive System',
    systemKey: 'digestive',
    positionDesc: 'Ascending (right), transverse, descending (left) & sigmoid pelvic frame',
    basicFunction: 'Reabsorbs water and electrolytes, houses symbiotic microbiome, compacts waste.',
    connections: 'Ileocecal junction, appendix, rectum.',
    anchorLocal: new THREE.Vector3(-0.18, 0.03, 0.11),
    labelSide: 'left',
    color: '#DFBEBA',
  },
  {
    id: 'appendix',
    slug: 'intestines',
    name: 'Appendix',
    latin: 'Appendix vermiformis',
    system: 'Digestive & Lymphatic System',
    systemKey: 'digestive',
    secondarySystemKey: 'lymphatic',
    positionDesc: 'Right iliac fossa attached to posteromedial base of cecum',
    basicFunction: 'Acts as a lymphoid mucosal organ and beneficial gut microbiome reservoir.',
    connections: 'Cecum of large intestine, ileocecal mesentery.',
    anchorLocal: new THREE.Vector3(-0.13, -0.17, 0.09),
    labelSide: 'left',
    color: '#86EFAC',
  },

  // PELVIC & SYSTEMIC (26-28)
  {
    id: 'bladder',
    slug: 'bladder',
    name: 'Urinary Bladder',
    latin: 'Vesica urinaria',
    system: 'Urinary System',
    systemKey: 'urinary',
    positionDesc: 'Anterior true pelvis behind pubic symphysis',
    basicFunction: 'Distensible muscular reservoir storing urine until voluntary micturition.',
    connections: 'Receives bilateral ureters from kidneys; drains via urethra.',
    anchorLocal: new THREE.Vector3(0.0, -0.285, 0.14),
    labelSide: 'left',
    color: '#E8B098',
    pinPriority: true,
  },
  {
    id: 'lymphatic-system',
    slug: 'lymphatic',
    name: 'Lymphatic Vessels & Nodes',
    latin: 'Systema lymphaticum',
    system: 'Lymphatic System',
    systemKey: 'lymphatic',
    positionDesc: 'Neck, axillae, mediastinum, thoracic duct, mesentery & groin',
    basicFunction: 'Returns interstitial fluid and chyle to blood while filtering antigens through lymph nodes.',
    connections: 'Thoracic & right lymphatic ducts empty into subclavian venous angles.',
    anchorLocal: new THREE.Vector3(0.14, 0.56, 0.06),
    labelSide: 'right',
    color: '#34D399',
  },
  {
    id: 'reproductive',
    slug: 'reproductive',
    name: 'Reproductive Anatomy',
    latin: 'Systema genitale',
    system: 'Reproductive System',
    systemKey: 'reproductive',
    positionDesc: 'True pelvis posterior-inferior to the urinary bladder',
    basicFunction: 'Produces gametes and sex hormones (estrogen/progesterone or testosterone) for reproduction.',
    connections: 'Pelvic neurovascular plexuses, endocrine hypothalamic-pituitary axis.',
    anchorLocal: new THREE.Vector3(0.0, -0.36, 0.08),
    labelSide: 'right',
    color: '#F472B6',
  },
  {
    id: 'skeletal',
    slug: 'bones',
    name: 'Skeletal Framework (Ribs, Spine, Pelvis)',
    latin: 'Systema skeletale',
    system: 'Skeletal System',
    systemKey: 'skeletal',
    positionDesc: 'Axial ribcage, sternum, clavicles, vertebral column & pelvic girdle',
    basicFunction: 'Shields heart, lungs, brain, and spinal cord while anchoring posture and marrow hematopoiesis.',
    connections: 'Articulates across costovertebral, sternoclavicular, and sacroiliac joints.',
    anchorLocal: new THREE.Vector3(-0.29, 0.58, 0.04),
    labelSide: 'left',
    color: '#CBD5E1',
  },
];

type HighlightableMaterial = THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial;

export interface BuiltFullHumanAnatomy {
  bodyGroup: THREE.Group;
  shellMat: THREE.MeshPhysicalMaterial;
  organGroups: Map<string, THREE.Object3D>;
  organMaterials: Map<string, HighlightableMaterial[]>;
  interactiveMeshes: THREE.Object3D[];
  textures: THREE.Texture[];
  animate: (
    elapsed: number,
    delta: number,
    opts: {
      sex: 'male' | 'female';
      shellOpacity: number;
      activeFilter: AnatomySystemFilter;
      hiddenIds: string[];
      highlightedId: string | null;
    },
  ) => void;
}

export function buildFullHumanAnatomy(options: {
  compact?: boolean;
  maxAnisotropy?: number;
} = {}): BuiltFullHumanAnatomy {
  const compact = options.compact ?? false;
  const highDetail = !compact;
  const maxAniso = options.maxAnisotropy ?? 4;

  const bodyGroup = new THREE.Group();
  const organGroups = new Map<string, THREE.Object3D>();
  const organMaterials = new Map<string, HighlightableMaterial[]>();
  const interactiveMeshes: THREE.Object3D[] = [];
  const textures: THREE.Texture[] = [];

  const trackTextures = (list: THREE.Texture[]) => {
    list.forEach((t) => textures.push(t));
  };

  const registerOrgan = (
    id: string,
    obj: THREE.Object3D,
    explicitMats?: THREE.Material[],
  ) => {
    const spec = BODY_ANATOMY_REGISTRY.find((s) => s.id === id);
    if (!spec) return;

    const collectedSet = new Set<HighlightableMaterial>();
    if (explicitMats) {
      explicitMats.forEach((m) => {
        if (m instanceof THREE.MeshStandardMaterial) {
          collectedSet.add(m);
        }
      });
    }

    obj.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        const mesh = c as THREE.Mesh;
        const matsArr = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        let allInvisibleHit = true;
        matsArr.forEach((m) => {
          if (m && !(m.transparent && m.opacity === 0)) {
            allInvisibleHit = false;
          }
          if (!explicitMats && m instanceof THREE.MeshStandardMaterial) {
            if (!(m.transparent && m.opacity === 0)) {
              collectedSet.add(m);
            }
          }
        });
        if (!allInvisibleHit) {
          mesh.userData.organId = id;
          mesh.userData.organSpec = spec;
          mesh.layers.enable(1);
          interactiveMeshes.push(mesh);
        }
      }
    });

    const matsList = Array.from(collectedSet);
    matsList.forEach((m) => {
      if (m.userData._origEmissiveHex === undefined) {
        m.userData._origEmissiveHex = m.emissive.getHex();
        m.userData._origEmissiveInt = m.emissiveIntensity;
      }
    });

    organGroups.set(id, obj);
    organMaterials.set(id, matsList);
    if (!obj.parent) {
      bodyGroup.add(obj);
    }
  };

  // =========================================================
  // A. ULTRA-REALISTIC TRANSLUCENT DARK-GREY OUTER BODY SHELL
  // =========================================================
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b4252,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  shellMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      vec3 bvNorm = length(vNormal) > 0.0001 ? normalize(vNormal) : vec3(0.0, 0.0, 1.0);
      vec3 bvView = length(vViewPosition) > 0.0001 ? normalize(vViewPosition) : vec3(0.0, 0.0, 1.0);
      float fres = pow(max(0.0001, 1.0 - abs(dot(bvNorm, bvView))), 2.2);
      totalEmissiveRadiance += vec3(0.22, 0.27, 0.34) * fres * 0.95;`,
    );
  };

  const shellGroup = new THREE.Group();
  shellGroup.renderOrder = 10;

  const headGeo = new THREE.SphereGeometry(0.245, compact ? 28 : 38, compact ? 22 : 30);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);
    x *= 0.88;
    y *= 1.18;
    if (y < -0.02) {
      const jawT = Math.min(1, (-y - 0.02) / 0.26);
      x *= 1 - jawT * 0.34;
      if (z > 0) z *= 1 - jawT * 0.14;
    }
    if (z > 0.14 && Math.abs(x) < 0.06 && y > -0.06 && y < 0.08) {
      z += 0.032 * Math.cos((y / 0.08) * Math.PI * 0.5);
    }
    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();
  const outerHead = new THREE.Mesh(headGeo, shellMat);
  outerHead.position.set(0, 1.54, 0.01);
  outerHead.renderOrder = 10;

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), shellMat);
    ear.scale.set(0.42, 1.25, 0.72);
    ear.position.set(side * 0.215, 1.52, -0.01);
    ear.renderOrder = 10;
    shellGroup.add(ear);
  });

  const outerNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.155, 0.28, 22), shellMat);
  outerNeck.position.set(0, 1.2, -0.005);
  outerNeck.renderOrder = 10;

  const torsoPts = [
    new THREE.Vector2(0.01, -0.44),
    new THREE.Vector2(0.32, -0.42),
    new THREE.Vector2(0.38, -0.24),
    new THREE.Vector2(0.34, -0.02),
    new THREE.Vector2(0.32, 0.24),
    new THREE.Vector2(0.41, 0.56),
    new THREE.Vector2(0.46, 0.82),
    new THREE.Vector2(0.34, 0.98),
    new THREE.Vector2(0.15, 1.07),
    new THREE.Vector2(0.01, 1.09),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, compact ? 32 : 44);
  const tPos = torsoGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const y = tPos.getY(i);
    let z = tPos.getZ(i);
    z *= 0.63;
    if (z > 0.08 && y > 0.52 && y < 0.88) {
      z += 0.032 * Math.sin(((y - 0.52) / 0.36) * Math.PI);
    }
    if (z < -0.06 && y > -0.1 && y < 0.35) {
      z += 0.024 * Math.sin(((y + 0.1) / 0.45) * Math.PI);
    }
    tPos.setXYZ(i, x, y, z);
  }
  torsoGeo.computeVertexNormals();
  const outerTorso = new THREE.Mesh(torsoGeo, shellMat);
  outerTorso.position.set(0, 0.05, 0);
  outerTorso.renderOrder = 10;

  const armCaps: THREE.Mesh[] = [];
  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), shellMat);
    sh.scale.set(1.02, 1.12, 0.85);
    sh.position.set(side * 0.44, 0.86, -0.01);
    sh.renderOrder = 10;

    const bic = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.102, 0.34, 18), shellMat);
    bic.position.set(side * 0.49, 0.64, -0.01);
    bic.rotation.z = side * 0.1;
    bic.renderOrder = 10;

    armCaps.push(sh, bic);
    shellGroup.add(sh, bic);
  });

  [-1, 1].forEach((side) => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.138, 0.56, 20), shellMat);
    thigh.position.set(side * 0.185, -0.58, 0.0);
    thigh.rotation.z = side * -0.04;
    thigh.renderOrder = 10;
    shellGroup.add(thigh);
  });

  shellGroup.add(outerHead, outerNeck, outerTorso);
  bodyGroup.add(shellGroup);

  // =========================================================
  // B. SKELETAL RIBCAGE, FACIAL CONTOURS, CLAVICLES & PELVIS
  // =========================================================
  const skeletalGroup = new THREE.Group();
  const boneMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6cfc2,
    roughness: 0.52,
    metalness: 0.06,
    transparent: true,
    opacity: 0.52,
  });

  const faceMaskMat = new THREE.MeshPhysicalMaterial({
    color: 0xb08a84,
    roughness: 0.48,
    metalness: 0.04,
    transparent: true,
    opacity: 0.42,
  });
  const maxilla = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 16), faceMaskMat);
  maxilla.scale.set(0.84, 0.86, 0.72);
  maxilla.position.set(0, 1.44, 0.095);
  const noseBridge = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 8), faceMaskMat);
  noseBridge.position.set(0, 1.49, 0.21);
  noseBridge.rotation.x = 0.25;
  skeletalGroup.add(maxilla, noseBridge);

  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.38, 0.024), boneMat);
  sternum.position.set(0, 0.8, 0.175);
  skeletalGroup.add(sternum);

  [-1, 1].forEach((side) => {
    const clav = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.03, 1.0, 0.16),
          new THREE.Vector3(side * 0.2, 1.03, 0.12),
          new THREE.Vector3(side * 0.36, 0.99, 0.02),
        ]),
        14,
        0.018,
        8,
        false,
      ),
      boneMat,
    );
    skeletalGroup.add(clav);

    for (let r = 0; r < 7; r++) {
      const ry = 0.96 - r * 0.072;
      const rw = 0.24 + Math.sin((r / 6) * Math.PI * 0.8) * 0.11;
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.04, ry + 0.03, -0.11),
        new THREE.Vector3(side * rw, ry, -0.02),
        new THREE.Vector3(side * (rw * 0.72), ry - 0.045, 0.14),
        new THREE.Vector3(side * 0.035, ry - 0.055, 0.175),
      ]);
      skeletalGroup.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 16, 0.012, 6, false), boneMat));
    }

    const ilium = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.034, 8, 18, Math.PI * 0.85), boneMat);
    ilium.position.set(side * 0.19, -0.18, -0.02);
    ilium.rotation.set(0.5, side * 0.4, side < 0 ? 0.4 : Math.PI - 0.4);
    skeletalGroup.add(ilium);
  });

  registerOrgan('skeletal', skeletalGroup, [boneMat, faceMaskMat]);

  // =========================================================
  // C. HEAD & NECK ORGANS — WEBSITE SCULPTED ORGAN BUILDERS
  // =========================================================
  // 1. Sculpted Brain (cerebral lobes with gyri/sulci, cerebellum, corpus callosum, brainstem)
  const brainBuilt = buildSculptedBrain({
    highDetail,
    maxAnisotropy: maxAniso,
    withAmbientNetwork: false,
  });
  trackTextures(brainBuilt.textures);
  brainBuilt.group.position.set(0, 1.605, -0.005);
  brainBuilt.group.scale.setScalar(0.145);
  registerOrgan('brain', brainBuilt.group, brainBuilt.materials);

  // 2 & 3. Right & Left Sculpted Eyes (sclera, layered iris, cornea, lens, optic nerve)
  const rightEyeBuilt = buildSculptedEye({ highDetail: false, maxAnisotropy: maxAniso });
  trackTextures(rightEyeBuilt.textures);
  rightEyeBuilt.group.position.set(-0.078, 1.54, 0.172);
  rightEyeBuilt.group.scale.setScalar(0.042);
  registerOrgan('right-eye', rightEyeBuilt.group, rightEyeBuilt.materials);

  const leftEyeBuilt = buildSculptedEye({ highDetail: false, maxAnisotropy: maxAniso });
  trackTextures(leftEyeBuilt.textures);
  leftEyeBuilt.group.position.set(0.078, 1.54, 0.172);
  leftEyeBuilt.group.scale.setScalar(0.042);
  registerOrgan('left-eye', leftEyeBuilt.group, leftEyeBuilt.materials);

  // 4. Sculpted Thyroid Gland (butterfly lobes, pyramidal lobe, parathyroids, thyroid vessels)
  const thyroidBuilt = buildSculptedThyroid({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(thyroidBuilt.textures);
  // Hide duplicate cervical trachea/esophagus inside thyroid builder since lungs/throat render them cleanly
  thyroidBuilt.parts.forEach((p) => {
    if (p.structureId === 'larynx-trachea') {
      p.mesh.visible = false;
    }
  });
  thyroidBuilt.group.position.set(0, 1.16, 0.052);
  thyroidBuilt.group.scale.setScalar(0.072);
  registerOrgan('thyroid', thyroidBuilt.group, thyroidBuilt.materials);

  // 5 & 8 & 9. Sculpted Lungs & Trachea/Bronchi (split into right-lung, left-lung, and trachea)
  const lungsBuilt = buildSculptedLungs({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(lungsBuilt.textures);
  lungsBuilt.group.position.set(0, 0.77, 0.015);
  lungsBuilt.group.scale.set(0.245, 0.245, 0.23);
  bodyGroup.add(lungsBuilt.group);

  const tracheaWrap = new THREE.Group();
  let rightLungRef: THREE.Object3D | null = null;
  let leftLungRef: THREE.Object3D | null = null;
  lungsBuilt.parts.forEach((p) => {
    if (p.structureId === 'right-lung') rightLungRef = p.mesh;
    else if (p.structureId === 'left-lung') leftLungRef = p.mesh;
    else if (p.structureId === 'trachea' || p.structureId === 'bronchi') {
      tracheaWrap.add(p.mesh);
    } else if (p.structureId === 'diaphragm') {
      p.mesh.visible = false;
    }
  });
  lungsBuilt.group.add(tracheaWrap);

  if (rightLungRef) registerOrgan('right-lung', rightLungRef);
  if (leftLungRef) registerOrgan('left-lung', leftLungRef);
  registerOrgan('trachea', tracheaWrap);

  // 6. Sculpted Throat (Pharynx/Larynx) + Thoracic Esophagus descending to Stomach Cardia
  const esoMasterGroup = new THREE.Group();
  const throatBuilt = buildSculptedThroat({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(throatBuilt.textures);
  throatBuilt.group.position.set(0, 1.255, 0.008);
  throatBuilt.group.scale.set(0.088, 0.095, 0.088);
  esoMasterGroup.add(throatBuilt.group);

  const esoMat = new THREE.MeshPhysicalMaterial({
    color: 0xd99292,
    roughness: 0.36,
    clearcoat: 0.52,
  });
  const esoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.15, -0.015),
    new THREE.Vector3(0, 0.92, -0.022),
    new THREE.Vector3(0.025, 0.66, -0.015),
    new THREE.Vector3(0.085, 0.45, 0.048),
  ]);
  esoMasterGroup.add(new THREE.Mesh(new THREE.TubeGeometry(esoCurve, 28, 0.022, 10, false), esoMat));
  registerOrgan('esophagus', esoMasterGroup, [...throatBuilt.materials, esoMat]);

  // 7. Sculpted Spinal Cord & Vertebral Canal (semi-transparent vertebrae revealing cord & roots)
  const spineBuilt = buildSculptedSpine({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(spineBuilt.textures);
  spineBuilt.group.position.set(0, 0.56, -0.1);
  spineBuilt.group.scale.set(0.42, 0.56, 0.42);
  registerOrgan('spinal-cord', spineBuilt.group, spineBuilt.materials);

  // =========================================================
  // D. CHEST ORGANS — HEART, THYMUS & GREAT VESSELS
  // =========================================================
  // 10. Sculpted 4-Chamber Heart with Coronaries & Great Vessels
  const heartBuilt = buildSculptedHeart({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(heartBuilt.textures);
  heartBuilt.group.position.set(0.048, 0.695, 0.088);
  heartBuilt.group.scale.setScalar(0.155);
  heartBuilt.group.rotation.set(0.06, -0.14, 0.14);
  registerOrgan('heart', heartBuilt.group, heartBuilt.materials);

  // 11. Thymus Gland (bilobed lymphoid mediastinal organ)
  const thymusGroup = new THREE.Group();
  const thymusMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6baa0,
    roughness: 0.4,
    clearcoat: 0.45,
  });
  [-1, 1].forEach((side) => {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), thymusMat);
    lobe.scale.set(0.75, 1.45, 0.52);
    lobe.position.set(side * 0.028, 0.9, 0.115);
    lobe.rotation.z = side * -0.15;
    thymusGroup.add(lobe);
  });
  registerOrgan('thymus', thymusGroup, [thymusMat]);

  // 12 & 13. Systemic Aorta & Vena Cava Trees aligned to torso/limbs
  const addTube = (
    target: THREE.Group,
    pts: THREE.Vector3[],
    radius: number,
    mat: THREE.Material,
  ) => {
    target.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), compact ? 18 : 26, radius, 10, false),
        mat,
      ),
    );
  };

  const aortaGroup = new THREE.Group();
  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: 0xd92626,
    roughness: 0.26,
    clearcoat: 0.72,
  });
  addTube(
    aortaGroup,
    [
      new THREE.Vector3(0.025, 0.78, 0.085),
      new THREE.Vector3(0.01, 0.89, 0.08),
      new THREE.Vector3(0.045, 0.93, 0.02),
      new THREE.Vector3(0.055, 0.76, -0.045),
      new THREE.Vector3(0.025, 0.44, -0.045),
      new THREE.Vector3(0.02, -0.08, -0.03),
    ],
    0.026,
    arteryMat,
  );
  addTube(aortaGroup, [new THREE.Vector3(0.005, 0.91, 0.05), new THREE.Vector3(-0.045, 1.15, 0.04), new THREE.Vector3(-0.055, 1.45, 0.02)], 0.013, arteryMat);
  addTube(aortaGroup, [new THREE.Vector3(0.035, 0.92, 0.03), new THREE.Vector3(0.048, 1.15, 0.04), new THREE.Vector3(0.055, 1.45, 0.02)], 0.013, arteryMat);
  addTube(aortaGroup, [new THREE.Vector3(-0.02, 0.9, 0.05), new THREE.Vector3(-0.24, 0.92, 0.03), new THREE.Vector3(-0.46, 0.82, 0.0), new THREE.Vector3(-0.5, 0.52, 0.0)], 0.014, arteryMat);
  addTube(aortaGroup, [new THREE.Vector3(0.045, 0.92, 0.02), new THREE.Vector3(0.24, 0.92, 0.03), new THREE.Vector3(0.46, 0.82, 0.0), new THREE.Vector3(0.5, 0.52, 0.0)], 0.014, arteryMat);
  addTube(aortaGroup, [new THREE.Vector3(0.02, 0.21, -0.04), new THREE.Vector3(-0.14, 0.19, -0.055)], 0.012, arteryMat);
  addTube(aortaGroup, [new THREE.Vector3(0.02, 0.24, -0.04), new THREE.Vector3(0.14, 0.24, -0.055)], 0.012, arteryMat);
  addTube(aortaGroup, [new THREE.Vector3(0.02, -0.08, -0.03), new THREE.Vector3(-0.08, -0.26, 0.0), new THREE.Vector3(-0.15, -0.5, 0.02), new THREE.Vector3(-0.17, -0.82, 0.01)], 0.018, arteryMat);
  addTube(aortaGroup, [new THREE.Vector3(0.02, -0.08, -0.03), new THREE.Vector3(0.08, -0.26, 0.0), new THREE.Vector3(0.15, -0.5, 0.02), new THREE.Vector3(0.17, -0.82, 0.01)], 0.018, arteryMat);
  registerOrgan('aorta', aortaGroup, [arteryMat]);

  const vcGroup = new THREE.Group();
  const veinMat = new THREE.MeshPhysicalMaterial({
    color: 0x2563eb,
    roughness: 0.28,
    clearcoat: 0.7,
  });
  addTube(vcGroup, [new THREE.Vector3(-0.06, 0.93, 0.055), new THREE.Vector3(-0.04, 0.78, 0.065)], 0.027, veinMat);
  addTube(vcGroup, [new THREE.Vector3(-0.035, 0.65, 0.04), new THREE.Vector3(-0.04, 0.35, -0.025), new THREE.Vector3(-0.035, -0.09, -0.025)], 0.029, veinMat);
  addTube(vcGroup, [new THREE.Vector3(-0.075, 1.44, 0.025), new THREE.Vector3(-0.068, 1.04, 0.05), new THREE.Vector3(-0.06, 0.93, 0.055)], 0.014, veinMat);
  addTube(vcGroup, [new THREE.Vector3(0.075, 1.44, 0.025), new THREE.Vector3(0.065, 1.04, 0.05), new THREE.Vector3(-0.055, 0.93, 0.058)], 0.014, veinMat);
  addTube(vcGroup, [new THREE.Vector3(-0.51, 0.52, 0.01), new THREE.Vector3(-0.44, 0.83, 0.02), new THREE.Vector3(-0.22, 0.95, 0.05), new THREE.Vector3(-0.06, 0.93, 0.055)], 0.015, veinMat);
  addTube(vcGroup, [new THREE.Vector3(0.51, 0.52, 0.01), new THREE.Vector3(0.44, 0.83, 0.02), new THREE.Vector3(0.22, 0.95, 0.05), new THREE.Vector3(-0.055, 0.93, 0.058)], 0.015, veinMat);
  addTube(vcGroup, [new THREE.Vector3(-0.04, 0.19, -0.03), new THREE.Vector3(-0.14, 0.19, -0.05)], 0.014, veinMat);
  addTube(vcGroup, [new THREE.Vector3(-0.04, 0.24, -0.03), new THREE.Vector3(0.14, 0.24, -0.05)], 0.014, veinMat);
  addTube(vcGroup, [new THREE.Vector3(-0.035, -0.09, -0.025), new THREE.Vector3(-0.11, -0.28, 0.0), new THREE.Vector3(-0.18, -0.52, 0.02), new THREE.Vector3(-0.2, -0.82, 0.01)], 0.019, veinMat);
  addTube(vcGroup, [new THREE.Vector3(-0.035, -0.09, -0.025), new THREE.Vector3(0.11, -0.28, 0.0), new THREE.Vector3(0.18, -0.52, 0.02), new THREE.Vector3(0.2, -0.82, 0.01)], 0.019, veinMat);
  registerOrgan('vena-cava', vcGroup, [veinMat]);

  // =========================================================
  // E. ABDOMINAL ORGANS — WEBSITE SCULPTED ORGAN BUILDERS
  // =========================================================
  // 14 & 15. Sculpted Liver + Gallbladder & Bile Ducts
  const liverBuilt = buildSculptedLiver({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(liverBuilt.textures);
  liverBuilt.group.position.set(-0.1, 0.425, 0.07);
  liverBuilt.group.scale.set(0.195, 0.19, 0.19);
  bodyGroup.add(liverBuilt.group);

  const liverParenchymaWrap = new THREE.Group();
  const gallbladderWrap = new THREE.Group();
  liverBuilt.parts.forEach((p) => {
    if (p.structureId === 'gallbladder' || p.structureId === 'bile-ducts') {
      gallbladderWrap.add(p.mesh);
    } else {
      liverParenchymaWrap.add(p.mesh);
    }
  });
  liverBuilt.motionGroup.add(liverParenchymaWrap, gallbladderWrap);
  registerOrgan('liver', liverParenchymaWrap);
  registerOrgan('gallbladder', gallbladderWrap);

  // 16. Sculpted Stomach (Cardia, Fundus, Body, Pylorus, Duodenal Cap & Gastroepiploic Vessels)
  const stomachBuilt = buildSculptedStomach({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(stomachBuilt.textures);
  stomachBuilt.group.position.set(0.135, 0.365, 0.072);
  stomachBuilt.group.scale.setScalar(0.148);
  stomachBuilt.group.rotation.set(0.04, 0.12, -0.05);
  registerOrgan('stomach', stomachBuilt.group, stomachBuilt.materials);

  // 17. Sculpted Pancreas (Lobulated Head, Uncinate, Neck, Body, Tail & Wirsung/Santorini Ducts)
  const pancreasBuilt = buildSculptedPancreas({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(pancreasBuilt.textures);
  pancreasBuilt.parts.forEach((p) => {
    // Hide standalone surrounding duodenum/gallbladder context since full body renders the real organs
    if (p.structureId === 'surrounding-structures') {
      p.mesh.visible = false;
    }
  });
  pancreasBuilt.group.position.set(0.065, 0.25, 0.01);
  pancreasBuilt.group.scale.setScalar(0.15);
  registerOrgan('pancreas', pancreasBuilt.group, pancreasBuilt.materials);

  // 18. Sculpted Spleen (Notched Visceral Surfaces & Splenic Vessels)
  const spleenBuilt = buildSculptedSpleen({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(spleenBuilt.textures);
  spleenBuilt.parts.forEach((p) => {
    if (p.structureId === 'visceral-context') {
      p.mesh.visible = false;
    }
  });
  spleenBuilt.group.position.set(0.275, 0.36, -0.025);
  spleenBuilt.group.scale.setScalar(0.088);
  spleenBuilt.group.rotation.set(0.1, -0.35, -0.22);
  registerOrgan('spleen', spleenBuilt.group, spleenBuilt.materials);

  // 19 & 20. Sculpted Right & Left Kidneys + Ureters
  const kidneysBuilt = buildSculptedKidneys({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(kidneysBuilt.textures);
  kidneysBuilt.cutawayGroup.visible = false;
  kidneysBuilt.nephronGroup.visible = false;
  kidneysBuilt.group.position.set(0, 0.175, -0.055);
  kidneysBuilt.group.scale.setScalar(0.22);
  bodyGroup.add(kidneysBuilt.group);

  const rightKidneyWrap = new THREE.Group();
  const leftKidneyWrap = new THREE.Group();
  const kidneyPairPart = kidneysBuilt.parts.find((p) => p.structureId === 'kidneys-capsule');
  const kidneyVesselsPart = kidneysBuilt.parts.find((p) => p.structureId === 'renal-vessels');
  const kidneyUreterPart = kidneysBuilt.parts.find((p) => p.structureId === 'ureters');

  if (kidneyPairPart) {
    const kChildren = [...kidneyPairPart.mesh.children];
    if (kChildren[0]) rightKidneyWrap.add(kChildren[0]);
    if (kChildren[1]) leftKidneyWrap.add(kChildren[1]);
    kidneyPairPart.mesh.visible = false;
  }
  if (kidneyVesselsPart) {
    const vChildren = [...kidneyVesselsPart.mesh.children];
    // Hide standalone aorta/IVC vertical stubs so systemic aorta/IVC aren't duplicated
    if (vChildren[0]) vChildren[0].visible = false;
    if (vChildren[1]) vChildren[1].visible = false;
    // Right renal vessels -> rightKidneyWrap, Left -> leftKidneyWrap
    vChildren.slice(2).forEach((ch, idx) => {
      if (idx === 0 || idx === 1 || idx === 2 || idx === 6) rightKidneyWrap.add(ch);
      else leftKidneyWrap.add(ch);
    });
    kidneyVesselsPart.mesh.visible = false;
  }
  if (kidneyUreterPart) {
    const uChildren = [...kidneyUreterPart.mesh.children];
    if (uChildren[0]) rightKidneyWrap.add(uChildren[0]);
    if (uChildren[1]) leftKidneyWrap.add(uChildren[1]);
    kidneyUreterPart.mesh.visible = false;
  }
  // Hide built-in adrenal caps inside kidneysBuilt so sculpted adrenalBuilt glands sit cleanly atop poles
  kidneysBuilt.parts.forEach((p) => {
    if (p.structureId === 'adrenal-glands') p.mesh.visible = false;
    else if (p.structureId === 'cortex-medulla' || p.structureId === 'calyces-pelvis') {
      // Attach internal calyces/pyramids cleanly to respective kidney side
      if (p.mesh.position.x < 0) rightKidneyWrap.add(p.mesh);
      else leftKidneyWrap.add(p.mesh);
    }
  });

  kidneysBuilt.systemGroup.add(rightKidneyWrap, leftKidneyWrap);
  registerOrgan('right-kidney', rightKidneyWrap);
  registerOrgan('left-kidney', leftKidneyWrap);

  // 21 & 22. Sculpted Asymmetric Right (Pyramidal) & Left (Semilunar) Adrenal Glands
  const adrenalBuilt = buildSculptedAdrenal({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(adrenalBuilt.textures);
  adrenalBuilt.cutawayGroup.visible = false;
  adrenalBuilt.group.position.set(0, 0.19, -0.052);
  adrenalBuilt.group.scale.setScalar(0.22);
  bodyGroup.add(adrenalBuilt.group);

  let rightAdrenalRef: THREE.Object3D | null = null;
  let leftAdrenalRef: THREE.Object3D | null = null;
  adrenalBuilt.parts.forEach((p) => {
    if (p.structureId === 'right-adrenal-gland') {
      p.mesh.position.y = -0.04;
      rightAdrenalRef = p.mesh;
    } else if (p.structureId === 'left-adrenal-gland') {
      p.mesh.position.y = -0.02;
      leftAdrenalRef = p.mesh;
    } else {
      p.mesh.visible = false;
    }
  });
  if (rightAdrenalRef) registerOrgan('right-adrenal', rightAdrenalRef);
  if (leftAdrenalRef) registerOrgan('left-adrenal', leftAdrenalRef);

  // 23, 24 & 25. Sculpted Small Intestine, Haustrated Colon & Vermiform Appendix
  const intestinesBuilt = buildSculptedIntestines({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(intestinesBuilt.textures);
  intestinesBuilt.crossSectionGroup.visible = false;
  intestinesBuilt.group.position.set(0, -0.025, 0.068);
  intestinesBuilt.group.scale.set(0.2, 0.2, 0.19);
  bodyGroup.add(intestinesBuilt.group);

  // Extract the sculpted vermiform appendix mesh (index 3 in largeGroup) so it toggles/clicks as 'appendix'
  const appendixWrap = new THREE.Group();
  const appMeshCandidate = intestinesBuilt.largeGroup.children[3];
  if (appMeshCandidate) {
    appendixWrap.add(appMeshCandidate);
  }
  intestinesBuilt.group.add(appendixWrap);

  registerOrgan('small-intestine', intestinesBuilt.smallGroup);
  registerOrgan('large-intestine', intestinesBuilt.largeGroup);
  registerOrgan('appendix', appendixWrap);

  // =========================================================
  // F. PELVIC & SYSTEMIC STRUCTURES
  // =========================================================
  // 26. Sculpted Urinary Bladder & Pelvic Floor Sling
  const bladderBuilt = buildSculptedBladder({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(bladderBuilt.textures);
  bladderBuilt.group.position.set(0, -0.285, 0.105);
  bladderBuilt.group.scale.setScalar(0.088);
  registerOrgan('bladder', bladderBuilt.group, bladderBuilt.materials);

  // 27. Systemic Lymphatic Vessels & Nodes
  const lymphGroup = new THREE.Group();
  const lymphMat = new THREE.MeshPhysicalMaterial({
    color: 0x34d399,
    emissive: 0x059669,
    emissiveIntensity: 0.32,
    roughness: 0.25,
    transparent: true,
    opacity: 0.78,
  });
  addTube(
    lymphGroup,
    [
      new THREE.Vector3(0.01, 0.12, -0.02),
      new THREE.Vector3(0.02, 0.45, -0.03),
      new THREE.Vector3(0.05, 0.82, 0.01),
      new THREE.Vector3(0.09, 0.96, 0.04),
    ],
    0.01,
    lymphMat,
  );
  [-1, 1].forEach((side) => {
    addTube(
      lymphGroup,
      [
        new THREE.Vector3(side * 0.45, 0.6, 0.02),
        new THREE.Vector3(side * 0.31, 0.8, 0.03),
        new THREE.Vector3(side * 0.12, 0.96, 0.04),
      ],
      0.007,
      lymphMat,
    );
    addTube(
      lymphGroup,
      [
        new THREE.Vector3(side * 0.18, -0.68, 0.05),
        new THREE.Vector3(side * 0.15, -0.35, 0.06),
        new THREE.Vector3(side * 0.08, -0.06, 0.01),
        new THREE.Vector3(0.01, 0.12, -0.02),
      ],
      0.0075,
      lymphMat,
    );
    [
      [side * 0.09, 1.24, 0.03],
      [side * 0.095, 1.14, 0.03],
      [side * 0.3, 0.8, 0.03],
      [side * 0.33, 0.75, 0.02],
      [side * 0.11, -0.22, 0.03],
      [side * 0.15, -0.36, 0.065],
      [side * 0.16, -0.41, 0.06],
    ].forEach(([nx, ny, nz]) => {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), lymphMat);
      node.scale.set(0.85, 1.25, 0.72);
      node.position.set(nx, ny, nz);
      lymphGroup.add(node);
    });
  });
  registerOrgan('lymphatic-system', lymphGroup, [lymphMat]);

  // 28. Sculpted Male / Female Reproductive Anatomy
  const reproBuilt = buildSculptedReproductive({ highDetail, maxAnisotropy: maxAniso });
  trackTextures(reproBuilt.textures);
  reproBuilt.group.position.set(0, -0.355, 0.068);
  reproBuilt.group.scale.setScalar(0.095);
  registerOrgan('reproductive', reproBuilt.group, reproBuilt.materials);

  // =========================================================
  // G. LIVING PHYSIOLOGICAL ANIMATION & SELECTION HIGHLIGHTS
  // =========================================================
  const animate: BuiltFullHumanAnatomy['animate'] = (
    elapsed,
    delta,
    { sex, shellOpacity, activeFilter, hiddenIds, highlightedId },
  ) => {
    const targetChestX = sex === 'female' ? 0.93 : 1.04;
    const targetPelvisScale = sex === 'female' ? 1.08 : 0.98;
    outerTorso.scale.x = THREE.MathUtils.damp(outerTorso.scale.x, targetChestX, 6, delta);
    outerTorso.scale.z = THREE.MathUtils.damp(outerTorso.scale.z, targetPelvisScale, 6, delta);
    armCaps.forEach((m, i) => {
      const side = i < 2 ? -1 : 1;
      const baseX = i % 2 === 0 ? 0.44 : 0.49;
      m.position.x = THREE.MathUtils.damp(m.position.x, side * baseX * targetChestX, 6, delta);
    });

    shellMat.opacity = THREE.MathUtils.damp(shellMat.opacity, shellOpacity, 8, delta);

    // Run each website organ builder's native living physiological animation
    brainBuilt.animate(elapsed, 'external', false);
    const gx = Math.sin(elapsed * 0.85) * 0.25;
    const gy = Math.cos(elapsed * 0.6) * 0.14;
    rightEyeBuilt.animate(elapsed, gx, gy);
    leftEyeBuilt.animate(elapsed, gx, gy);
    thyroidBuilt.animate(elapsed, 'gland', false);
    throatBuilt.animate(elapsed, 'full', false);
    spineBuilt.animate(elapsed, 'full', true);
    lungsBuilt.animate(elapsed);
    heartBuilt.animate(elapsed);
    liverBuilt.animate(elapsed, false);
    stomachBuilt.animate(elapsed, 0, 0);
    pancreasBuilt.animate(elapsed, false);
    spleenBuilt.animate(elapsed, 'external', false);
    kidneysBuilt.animate(elapsed, 'system', false);
    adrenalBuilt.animate(elapsed, 'system', false);
    intestinesBuilt.animate(elapsed, 'all', false);
    intestinesBuilt.crossSectionGroup.visible = false;
    bladderBuilt.animate(elapsed, 'external', false);
    reproBuilt.animate(elapsed, sex, false);

    // Organ visibility controls + non-destructive luminous highlight preserving original tissue emissives
    BODY_ANATOMY_REGISTRY.forEach((spec) => {
      const grp = organGroups.get(spec.id);
      const mats = organMaterials.get(spec.id);
      if (!grp || !mats) return;

      const isHidden = hiddenIds.includes(spec.id);
      const matchesFilter =
        activeFilter === 'all' ||
        spec.systemKey === activeFilter ||
        spec.secondarySystemKey === activeFilter;

      grp.visible = !isHidden && matchesFilter;

      const isHighlighted = highlightedId === spec.id || highlightedId === spec.slug;
      mats.forEach((m) => {
        if (spec.id === 'skeletal') {
          m.opacity = THREE.MathUtils.damp(
            m.opacity,
            activeFilter === 'skeletal' ? 0.92 : 0.34,
            8,
            delta,
          );
        }
        const baseHex = typeof m.userData._origEmissiveHex === 'number' ? m.userData._origEmissiveHex : 0x000000;
        const baseInt = typeof m.userData._origEmissiveInt === 'number' ? m.userData._origEmissiveInt : 0.0;
        if (isHighlighted) {
          m.emissive.set(spec.color);
          m.emissiveIntensity = THREE.MathUtils.damp(
            m.emissiveIntensity,
            0.55 + Math.sin(elapsed * 5) * 0.16,
            8,
            delta,
          );
        } else {
          m.emissive.setHex(baseHex);
          m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, baseInt, 8, delta);
        }
      });
    });
  };

  return {
    bodyGroup,
    shellMat,
    organGroups,
    organMaterials,
    interactiveMeshes,
    textures,
    animate,
  };
}
