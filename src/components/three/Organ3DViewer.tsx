import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OrganData } from '../../types/medical';
import { getContrastTextColor } from '../../lib/colorUtils';
import {
  createContactShadowDisc,
  createMedicalRenderer,
  createOrganicTexture,
  detectGpuProfile,
  getSafeMaxAnisotropy,
  optimizeSceneForGpuProfile,
  releaseRendererResources,
  scheduleSoftwareFrame,
  setupMedicalStudioRig,
} from './threeUtils';
import {
  buildSculptedBrain,
  BRAIN_STRUCTURES,
  BrainViewMode,
} from './brainMeshBuilder';
import {
  buildSculptedLymphatic,
  LYMPHATIC_STRUCTURES,
  LymphaticViewMode,
} from './lymphaticMeshBuilder';
import {
  buildSculptedImmune,
  IMMUNE_STRUCTURES,
  ImmuneViewMode,
} from './immuneMeshBuilder';
import {
  buildSculptedAdrenal,
  ADRENAL_STRUCTURES,
  AdrenalViewMode,
} from './adrenalMeshBuilder';
import {
  buildSculptedHeart,
  HEART_STRUCTURES,
  HeartStructureInfo,
} from './heartMeshBuilder';
import { buildSculptedLungs, LUNG_STRUCTURES } from './lungsMeshBuilder';
import { buildSculptedEye, EYE_STRUCTURES } from './eyeMeshBuilder';
import { buildSculptedStomach, STOMACH_STRUCTURES } from './stomachMeshBuilder';
import { buildSculptedLiver, LIVER_STRUCTURES } from './liverMeshBuilder';
import { buildSculptedPancreas, PANCREAS_STRUCTURES } from './pancreasMeshBuilder';
import {
  buildSculptedIntestines,
  INTESTINES_STRUCTURES,
  IntestinesViewMode,
} from './intestinesMeshBuilder';
import { buildSculptedEar, EAR_STRUCTURES } from './earsMeshBuilder';
import { buildSculptedSkin, SKIN_STRUCTURES } from './skinMeshBuilder';
import { buildSculptedKidneys, KIDNEY_STRUCTURES, KidneyViewMode } from './kidneysMeshBuilder';
import { buildSculptedMuscles, MUSCLE_STRUCTURES, MusclesViewMode } from './musclesMeshBuilder';
import { buildSculptedBones, BONE_STRUCTURES, BonesViewMode } from './bonesMeshBuilder';
import { buildSculptedVessels, VESSEL_STRUCTURES, VesselsViewMode } from './vesselsMeshBuilder';
import { buildSculptedSpine, SPINE_STRUCTURES, SpineViewMode } from './spineMeshBuilder';
import { buildSculptedThroat, THROAT_STRUCTURES, ThroatViewMode } from './throatMeshBuilder';
import { buildSculptedNose, NOSE_STRUCTURES, NoseViewMode } from './noseMeshBuilder';
import { buildSculptedBlood, BLOOD_STRUCTURES, BloodViewMode } from './bloodMeshBuilder';
import { buildSculptedThyroid, THYROID_STRUCTURES, ThyroidViewMode } from './thyroidMeshBuilder';
import { buildSculptedSpleen, SPLEEN_STRUCTURES, SpleenViewMode } from './spleenMeshBuilder';
import { buildSculptedBladder, BLADDER_STRUCTURES, BladderViewMode } from './bladderMeshBuilder';
import {
  buildSculptedReproductive,
  FEMALE_REPRODUCTIVE_STRUCTURES,
  MALE_REPRODUCTIVE_STRUCTURES,
  REPRODUCTIVE_STRUCTURES,
  ReproductiveViewMode,
} from './reproductiveMeshBuilder';
import { buildSculptedTeeth, TEETH_STRUCTURES, TeethViewMode } from './teethMeshBuilder';
import {
  buildSculptedGallbladder,
  GALLBLADDER_STRUCTURES,
  GallbladderViewMode,
} from './gallbladderMeshBuilder';

interface Organ3DViewerProps {
  organ: OrganData;
}

type ViewerStructureInfo = HeartStructureInfo & {
  location?: string;
  functions?: string;
  related?: string;
};

const _projVec = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _presetPosVec = new THREE.Vector3();
const _presetTargetVec = new THREE.Vector3();
const _explodeTargetVec = new THREE.Vector3();

export const Organ3DViewer: React.FC<Organ3DViewerProps> = ({ organ }) => {
  const viewerContainerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const [playing, setPlaying] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [internalView, setInternalView] = useState(false);
  const [brainView, setBrainView] = useState<BrainViewMode>('external');
  const [lymphaticView, setLymphaticView] = useState<LymphaticViewMode>('system');
  const [immuneView, setImmuneView] = useState<ImmuneViewMode>('microscopic');
  const [adrenalView, setAdrenalView] = useState<AdrenalViewMode>('system');
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [intestinesView, setIntestinesView] = useState<IntestinesViewMode>('all');
  const [kidneyView, setKidneyView] = useState<KidneyViewMode>('system');
  const [musclesView, setMusclesView] = useState<MusclesViewMode>('system');
  const [bonesView, setBonesView] = useState<BonesViewMode>('skeleton');
  const [vesselsView, setVesselsView] = useState<VesselsViewMode>('system');
  const [spineView, setSpineView] = useState<SpineViewMode>('full');
  const [throatView, setThroatView] = useState<ThroatViewMode>('full');
  const [noseView, setNoseView] = useState<NoseViewMode>('anatomy');
  const [bloodView, setBloodView] = useState<BloodViewMode>('stream');
  const [thyroidView, setThyroidView] = useState<ThyroidViewMode>('gland');
  const [spleenView, setSpleenView] = useState<SpleenViewMode>('external');
  const [bladderView, setBladderView] = useState<BladderViewMode>('external');
  const [reproductiveView, setReproductiveView] = useState<ReproductiveViewMode>('female');
  const [teethView, setTeethView] = useState<TeethViewMode>('arches');
  const [gallbladderView, setGallbladderView] = useState<GallbladderViewMode>('external');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedStructure, setSelectedStructure] = useState<ViewerStructureInfo | null>(null);
  const [explode, setExplode] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [activeRegion, setActiveRegion] = useState<string>('');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [renderEpoch, setRenderEpoch] = useState(0);

  const activeStructures: ViewerStructureInfo[] =
    organ.slug === 'brain'
      ? BRAIN_STRUCTURES
      : organ.slug === 'lymphatic'
        ? lymphaticView === 'node-section'
          ? LYMPHATIC_STRUCTURES.filter((s) => s.id.startsWith('node-'))
          : LYMPHATIC_STRUCTURES.filter((s) => !s.id.startsWith('node-'))
        : organ.slug === 'immune'
          ? IMMUNE_STRUCTURES.filter((s) => s.mode === immuneView)
          : organ.slug === 'adrenal-glands'
            ? adrenalView === 'cutaway' || adrenalView === 'cortex-only' || adrenalView === 'medulla-only'
              ? ADRENAL_STRUCTURES.filter((s) => s.mode === 'cutaway')
              : ADRENAL_STRUCTURES.filter((s) => s.mode === 'system')
            : organ.slug === 'throat'
              ? THROAT_STRUCTURES
              : organ.slug === 'nose'
                ? NOSE_STRUCTURES
                : organ.slug === 'blood'
                  ? BLOOD_STRUCTURES
                  : organ.slug === 'thyroid'
                    ? THYROID_STRUCTURES
                    : organ.slug === 'spleen'
                      ? SPLEEN_STRUCTURES
                      : organ.slug === 'bladder'
                        ? BLADDER_STRUCTURES
                        : organ.slug === 'reproductive'
                          ? reproductiveView === 'male'
                            ? MALE_REPRODUCTIVE_STRUCTURES
                            : FEMALE_REPRODUCTIVE_STRUCTURES
                          : organ.slug === 'teeth'
                            ? TEETH_STRUCTURES
                            : organ.slug === 'gallbladder'
                              ? GALLBLADDER_STRUCTURES
                              : organ.modelType === 'heart'
                              ? HEART_STRUCTURES
                              : organ.modelType === 'lungs'
                                ? LUNG_STRUCTURES
                                : organ.modelType === 'eyes'
                                  ? EYE_STRUCTURES
                                  : organ.modelType === 'stomach'
                                    ? STOMACH_STRUCTURES
                                    : organ.modelType === 'liver'
                                      ? LIVER_STRUCTURES
                                      : organ.modelType === 'pancreas'
                                        ? PANCREAS_STRUCTURES
                                        : organ.modelType === 'intestines'
                                          ? INTESTINES_STRUCTURES
                                          : organ.modelType === 'ears'
                                            ? EAR_STRUCTURES
                                            : organ.modelType === 'skin'
                                              ? SKIN_STRUCTURES
                                              : organ.modelType === 'kidneys'
                                                ? KIDNEY_STRUCTURES
                                                : organ.modelType === 'muscles'
                                                  ? MUSCLE_STRUCTURES
                                                  : organ.modelType === 'bones'
                                                    ? BONE_STRUCTURES
                                                    : organ.modelType === 'vessels'
                                                      ? VESSEL_STRUCTURES
                                                      : organ.modelType === 'spine'
                                                        ? SPINE_STRUCTURES
                                                        : [];

  const supportsInternalView =
    organ.slug === 'brain' ||
    organ.slug === 'lymphatic' ||
    organ.slug === 'immune' ||
    organ.slug === 'adrenal-glands' ||
    organ.slug === 'throat' ||
    organ.slug === 'nose' ||
    organ.slug === 'blood' ||
    organ.slug === 'thyroid' ||
    organ.slug === 'spleen' ||
    organ.slug === 'bladder' ||
    organ.slug === 'gallbladder' ||
    organ.slug === 'reproductive' ||
    organ.slug === 'teeth' ||
    organ.modelType === 'liver' ||
    organ.modelType === 'pancreas' ||
    organ.modelType === 'intestines' ||
    organ.modelType === 'ears' ||
    organ.modelType === 'skin' ||
    organ.modelType === 'kidneys' ||
    organ.modelType === 'muscles' ||
    organ.modelType === 'bones' ||
    organ.modelType === 'vessels' ||
    organ.modelType === 'spine';

  const defaultCamDist =
    organ.modelType === 'lungs' || organ.slug === 'lymphatic'
      ? 4.15
      : organ.modelType === 'eyes'
        ? 3.25
        : organ.modelType === 'skin' || organ.slug === 'gallbladder'
          ? 3.45
          : organ.slug === 'blood' || organ.slug === 'teeth' || organ.slug === 'immune'
            ? 3.95
            : 3.8;

  const zoomTargetDistRef = useRef<number | null>(null);
  const cameraDistRef = useRef<number>(defaultCamDist);
  const resetCamTriggerRef = useRef(false);
  const camAxisPresetRef = useRef<{ active: boolean; pos: [number, number, number] }>({
    active: false,
    pos: [0, 0.4, defaultCamDist],
  });
  const pointerGazeRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const playingRef = useRef(playing);
  playingRef.current = playing;
  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;
  const internalViewRef = useRef(internalView);
  internalViewRef.current = internalView;
  const brainViewRef = useRef(brainView);
  brainViewRef.current = brainView;
  const lymphaticViewRef = useRef(lymphaticView);
  lymphaticViewRef.current = lymphaticView;
  const immuneViewRef = useRef(immuneView);
  immuneViewRef.current = immuneView;
  const adrenalViewRef = useRef(adrenalView);
  adrenalViewRef.current = adrenalView;
  const hiddenIdsRef = useRef(hiddenIds);
  hiddenIdsRef.current = hiddenIds;
  const intestinesViewRef = useRef(intestinesView);
  intestinesViewRef.current = intestinesView;
  const kidneyViewRef = useRef(kidneyView);
  kidneyViewRef.current = kidneyView;
  const musclesViewRef = useRef(musclesView);
  musclesViewRef.current = musclesView;
  const bonesViewRef = useRef(bonesView);
  bonesViewRef.current = bonesView;
  const vesselsViewRef = useRef(vesselsView);
  vesselsViewRef.current = vesselsView;
  const spineViewRef = useRef(spineView);
  spineViewRef.current = spineView;
  const throatViewRef = useRef(throatView);
  throatViewRef.current = throatView;
  const noseViewRef = useRef(noseView);
  noseViewRef.current = noseView;
  const bloodViewRef = useRef(bloodView);
  bloodViewRef.current = bloodView;
  const thyroidViewRef = useRef(thyroidView);
  thyroidViewRef.current = thyroidView;
  const spleenViewRef = useRef(spleenView);
  spleenViewRef.current = spleenView;
  const bladderViewRef = useRef(bladderView);
  bladderViewRef.current = bladderView;
  const reproductiveViewRef = useRef(reproductiveView);
  reproductiveViewRef.current = reproductiveView;
  const teethViewRef = useRef(teethView);
  teethViewRef.current = teethView;
  const gallbladderViewRef = useRef(gallbladderView);
  gallbladderViewRef.current = gallbladderView;
  const selectedStructureRef = useRef(selectedStructure);
  selectedStructureRef.current = selectedStructure;
  const explodeRef = useRef(explode);
  explodeRef.current = explode;
  const wireframeRef = useRef(wireframe);
  wireframeRef.current = wireframe;

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!contextLost) return;
    const timer = window.setTimeout(() => {
      setContextLost(false);
      setRenderEpoch((epoch) => epoch + 1);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [contextLost]);

  useEffect(() => {
    setSelectedStructure(null);
    setActiveRegion('');
    setInternalView(false);
    setBrainView('external');
    setLymphaticView('system');
    setImmuneView('microscopic');
    setAdrenalView('system');
    setHiddenIds([]);
    setIntestinesView('all');
    setKidneyView('system');
    setMusclesView('system');
    setBonesView('skeleton');
    setVesselsView('system');
    setSpineView('full');
    setThroatView('full');
    setNoseView('anatomy');
    setBloodView('stream');
    setThyroidView('gland');
    setSpleenView('external');
    setBladderView('external');
    setReproductiveView('female');
    setTeethView('arches');
    setGallbladderView('external');
    setModelLoading(true);
    setWebglError(false);
    setContextLost(false);
    zoomTargetDistRef.current = null;
    resetCamTriggerRef.current = false;
    camAxisPresetRef.current.active = false;
    const container = mountRef.current;
    if (!container) return;

    const gpuProfile = detectGpuProfile();
    if (!gpuProfile.webglSupported) {
      setWebglError(true);
      setModelLoading(false);
      return;
    }

    const isSoftwareGl = gpuProfile.isSoftwareGl;
    const useHighDetail = !gpuProfile.preferReducedLoad;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createMedicalRenderer(gpuProfile, { alpha: false });
    } catch {
      setWebglError(true);
      setModelLoading(false);
      return;
    }

    const w = container.clientWidth > 16 ? container.clientWidth : 560;
    const h = container.clientHeight > 16 ? container.clientHeight : 400;
    let lastSyncedW = w;
    let lastSyncedH = h;
    renderer.setSize(w, h, false);
    renderer.setClearColor(0x030307, 1);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030307, 0.05);

    const defY =
      organ.modelType === 'lungs'
        ? 0.2
        : organ.modelType === 'eyes'
          ? 0.12
          : organ.slug === 'gallbladder'
            ? 0.1
            : organ.modelType === 'skin'
              ? 0.48
              : 0.4;
    const defZ = defaultCamDist;
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, defY, defZ);

    let envTex: THREE.Texture | null = null;
    let controls: OrbitControls | null = null;
    let tissueTex: THREE.Texture | null = null;
    const extraTextures: THREE.Texture[] = [];
    let disposed = false;
    let contextIsLost = false;
    let frameId = 0;
    let initResizeRaf = 0;
    const swTimer = { id: 0 };

    const disposeMaterial = (mat: THREE.Material) => {
      const texMat = mat as THREE.MeshStandardMaterial & { map?: THREE.Texture | null };
      for (const key of [
        'map',
        'normalMap',
        'roughnessMap',
        'metalnessMap',
        'bumpMap',
        'emissiveMap',
        'alphaMap',
        'aoMap',
      ] as const) {
        const tex = texMat[key];
        if (tex && typeof tex.dispose === 'function') {
          tex.dispose();
        }
      }
      mat.dispose();
    };

    let detachDomListeners: () => void = () => {};

    const disposeSceneResources = () => {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(initResizeRaf);
      clearTimeout(swTimer.id);
      detachDomListeners();
      controls?.dispose();
      envTex?.dispose();
      tissueTex?.dispose();
      extraTextures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
          const m = (obj as THREE.Mesh).material;
          if (Array.isArray(m)) m.forEach(disposeMaterial);
          else disposeMaterial(m);
        }
      });
      releaseRendererResources(renderer, container);
    };

    try {
      envTex = setupMedicalStudioRig(renderer, scene, gpuProfile);
      scene.add(createContactShadowDisc(1.25, -1.35));

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !gpuProfile.preferReducedLoad;
      controls.dampingFactor = 0.06;
      controls.enablePan = true;
      controls.minDistance = 1.4;
      controls.maxDistance = 7.5;
      controls.addEventListener('start', () => {
        zoomTargetDistRef.current = null;
        resetCamTriggerRef.current = false;
        camAxisPresetRef.current.active = false;
      });
    } catch (err) {
      console.error(`3D ${organ.name} studio setup failed:`, err);
      disposeSceneResources();
      setWebglError(true);
      setModelLoading(false);
      return;
    }

    const activeControls = controls;
    const maxAniso = getSafeMaxAnisotropy(renderer, gpuProfile);
    tissueTex = createOrganicTexture(organ.theme.primary, organ.theme.secondary, maxAniso);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const subParts: { mesh: THREE.Object3D; offsetDir: THREE.Vector3; label: string; structureId?: string }[] = [];
    const flowParticles: { mesh: THREE.Mesh; curve: THREE.Curve<THREE.Vector3>; offset: number; speed: number }[] = [];
    const animatedHooks: ((t: number, dt: number) => void)[] = [];

    const primaryColor = new THREE.Color(organ.theme.primary);
    const secondaryColor = new THREE.Color(organ.theme.secondary);

    const makeMat = (color: THREE.ColorRepresentation, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.35,
        metalness: 0.06,
        clearcoat: 0.55,
        clearcoatRoughness: 0.25,
        map: tissueTex,
        ...opts,
      });

    const addPart = (mesh: THREE.Object3D, label: string, offsetDir: THREE.Vector3) => {
      mesh.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.userData.regionLabel = label;
          c.layers.enable(1);
        }
      });
      subParts.push({ mesh, offsetDir, label });
      rootGroup.add(mesh);
    };

    const addFlowLoop = (pts: THREE.Vector3[], particleColor: number, count = 14, speed = 0.25) => {
      const curve = new THREE.CatmullRomCurve3(pts, true);
      const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.024, 8, true);
      const tubeMat = new THREE.MeshPhysicalMaterial({
        color: particleColor,
        transparent: true,
        opacity: 0.25,
        roughness: 0.2,
      });
      rootGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      const pGeo = new THREE.SphereGeometry(0.042, 8, 8);
      const pMat = new THREE.MeshStandardMaterial({
        color: particleColor,
        emissive: particleColor,
        emissiveIntensity: 0.9,
      });
      for (let i = 0; i < count; i++) {
        const pm = new THREE.Mesh(pGeo, pMat);
        rootGroup.add(pm);
        flowParticles.push({ mesh: pm, curve, offset: i / count, speed });
      }
    };

    // Build organ-specific composite 3D anatomy
    const type = organ.modelType;
    const slug = organ.slug;

    const continuousHooks: ((t: number, dt: number) => void)[] = [];
    let eyeGazeGroup: THREE.Group | null = null;
    let stomachMotionGroup: THREE.Group | null = null;

    try {
    if (slug === 'lymphatic') {
      const builtLymph = buildSculptedLymphatic({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtLymph.textures);
      rootGroup.add(builtLymph.group);

      builtLymph.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtLymph.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        subParts.push({
          mesh: p.mesh,
          offsetDir: p.offsetDir,
          label: p.label,
          structureId: p.structureId,
        });
      });

      continuousHooks.push((t) => {
        builtLymph.animate(t, lymphaticViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'immune') {
      const builtImmune = buildSculptedImmune({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtImmune.textures);
      rootGroup.add(builtImmune.group);

      builtImmune.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtImmune.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        subParts.push({
          mesh: p.mesh,
          offsetDir: p.offsetDir,
          label: p.label,
          structureId: p.structureId,
        });
      });

      continuousHooks.push((t) => {
        builtImmune.animate(t, immuneViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'adrenal-glands') {
      const builtAdrenal = buildSculptedAdrenal({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtAdrenal.textures);
      rootGroup.add(builtAdrenal.group);

      builtAdrenal.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtAdrenal.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        subParts.push({
          mesh: p.mesh,
          offsetDir: p.offsetDir,
          label: p.label,
          structureId: p.structureId,
        });
      });

      continuousHooks.push((t) => {
        builtAdrenal.animate(t, adrenalViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'throat') {
      const builtThroat = buildSculptedThroat({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtThroat.textures);
      rootGroup.add(builtThroat.group);
      rootGroup.rotation.y = -0.25;

      builtThroat.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtThroat.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (p.mesh !== builtThroat.fullGroup && p.mesh !== builtThroat.larynxGroup) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtThroat.animate(t, throatViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'nose') {
      const builtNose = buildSculptedNose({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtNose.textures);
      rootGroup.add(builtNose.group);
      rootGroup.rotation.y = -0.38;

      builtNose.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtNose.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        builtNose.animate(t, noseViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'blood') {
      const builtBlood = buildSculptedBlood({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtBlood.textures);
      rootGroup.add(builtBlood.group);

      builtBlood.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtBlood.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (p.mesh !== builtBlood.streamGroup && p.mesh !== builtBlood.lineupGroup) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtBlood.animate(t, bloodViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'thyroid') {
      const builtThyroid = buildSculptedThyroid({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtThyroid.textures);
      rootGroup.add(builtThyroid.group);

      builtThyroid.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtThyroid.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (p.mesh !== builtThyroid.glandGroup && p.mesh !== builtThyroid.folliclesGroup) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtThyroid.animate(t, thyroidViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'spleen') {
      const builtSpleen = buildSculptedSpleen({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtSpleen.textures);
      rootGroup.add(builtSpleen.group);
      rootGroup.rotation.y = 0.28;

      builtSpleen.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtSpleen.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        builtSpleen.animate(t, spleenViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'bladder') {
      const builtBladder = buildSculptedBladder({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtBladder.textures);
      rootGroup.add(builtBladder.group);

      builtBladder.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtBladder.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        builtBladder.animate(t, bladderViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'gallbladder') {
      const builtGallbladder = buildSculptedGallbladder({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtGallbladder.textures);
      rootGroup.add(builtGallbladder.group);

      builtGallbladder.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtGallbladder.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        subParts.push({
          mesh: p.mesh,
          offsetDir: p.offsetDir,
          label: p.label,
          structureId: p.structureId,
        });
      });

      continuousHooks.push((t) => {
        builtGallbladder.animate(t, gallbladderViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'reproductive') {
      const builtRepro = buildSculptedReproductive({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtRepro.textures);
      rootGroup.add(builtRepro.group);

      builtRepro.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtRepro.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (p.mesh !== builtRepro.femaleGroup && p.mesh !== builtRepro.maleGroup) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtRepro.animate(t, reproductiveViewRef.current, internalViewRef.current);
      });
    } else if (slug === 'teeth') {
      const builtTeeth = buildSculptedTeeth({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtTeeth.textures);
      rootGroup.add(builtTeeth.group);
      rootGroup.rotation.y = -0.35;

      builtTeeth.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtTeeth.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (p.mesh !== builtTeeth.archesGroup && p.mesh !== builtTeeth.cutawayGroup) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtTeeth.animate(t, teethViewRef.current, internalViewRef.current);
      });
    } else if (type === 'heart') {
      const builtHeart = buildSculptedHeart({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtHeart.textures);
      rootGroup.add(builtHeart.group);

      // Register distinct anatomical parts for hover, click popup & explode slider without reparenting out of heartbeat groups
      builtHeart.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
            c.layers.enable(1);
          }
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      // Keep continuous natural lub-dub heartbeat running smoothly at all times
      continuousHooks.push((t) => {
        builtHeart.animate(t);
      });
    } else if (type === 'brain') {
      const builtBrain = buildSculptedBrain({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
        withAmbientNetwork: true,
      });
      extraTextures.push(...builtBrain.textures);
      rootGroup.add(builtBrain.group);
      rootGroup.rotation.y = -Math.PI * 0.42;

      builtBrain.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtBrain.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        subParts.push({
          mesh: p.mesh,
          offsetDir: p.offsetDir,
          label: p.label,
          structureId: p.structureId,
        });
      });

      continuousHooks.push((t) => {
        builtBrain.animate(t, brainViewRef.current, internalViewRef.current);
      });
    } else if (type === 'lungs') {
      const builtLungs = buildSculptedLungs({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtLungs.textures);
      rootGroup.add(builtLungs.group);

      // Register anatomical parts without reparenting them out of breathing animation rigs
      builtLungs.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
            c.layers.enable(1);
          }
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      // Keep smooth physiological inhalation/exhalation running continuously
      continuousHooks.push((t) => {
        builtLungs.animate(t);
      });
    } else if (type === 'kidneys') {
      const builtKidneys = buildSculptedKidneys({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtKidneys.textures);
      rootGroup.add(builtKidneys.group);

      builtKidneys.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtKidneys.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (
          p.mesh !== builtKidneys.systemGroup &&
          p.mesh !== builtKidneys.cutawayGroup &&
          p.mesh !== builtKidneys.nephronGroup
        ) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtKidneys.animate(t, kidneyViewRef.current, internalViewRef.current);
      });
    } else if (type === 'muscles') {
      const builtMuscles = buildSculptedMuscles({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtMuscles.textures);
      rootGroup.add(builtMuscles.group);

      builtMuscles.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtMuscles.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (p.mesh !== builtMuscles.systemGroup && p.mesh !== builtMuscles.microFiberGroup) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtMuscles.animate(t, musclesViewRef.current, internalViewRef.current);
      });
    } else if (type === 'bones') {
      const builtBones = buildSculptedBones({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtBones.textures);
      rootGroup.add(builtBones.group);

      builtBones.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtBones.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (
          p.mesh !== builtBones.skeletonGroup &&
          p.mesh !== builtBones.longBoneGroup &&
          p.mesh !== builtBones.osteonGroup
        ) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtBones.animate(t, bonesViewRef.current, internalViewRef.current);
      });
    } else if (type === 'vessels') {
      const builtVessels = buildSculptedVessels({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtVessels.textures);
      rootGroup.add(builtVessels.group);

      builtVessels.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtVessels.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (
          p.mesh !== builtVessels.systemGroup &&
          p.mesh !== builtVessels.wallGroup &&
          p.mesh !== builtVessels.capillaryGroup
        ) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtVessels.animate(t, vesselsViewRef.current, internalViewRef.current);
      });
    } else if (type === 'spine') {
      const builtSpine = buildSculptedSpine({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtSpine.textures);
      rootGroup.add(builtSpine.group);

      builtSpine.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.enable(1);
      });
      builtSpine.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.userData.regionLabel = p.label;
        });
        if (p.mesh !== builtSpine.fullGroup && p.mesh !== builtSpine.crossGroup) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtSpine.animate(t, spineViewRef.current, internalViewRef.current);
      });
    } else if (type === 'stomach') {
      const builtStomach = buildSculptedStomach({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtStomach.textures);
      rootGroup.add(builtStomach.group);
      stomachMotionGroup = builtStomach.motionGroup;

      // Register anatomical subparts without reparenting out of motionGroup
      builtStomach.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
            c.layers.enable(1);
          }
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        const g = pointerGazeRef.current;
        builtStomach.animate(t, g.active ? g.x : 0, g.active ? g.y : 0);
      });
    } else if (type === 'eyes') {
      const builtEye = buildSculptedEye({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
        isSoftwareGl,
      });
      extraTextures.push(...builtEye.textures);
      rootGroup.add(builtEye.group);
      eyeGazeGroup = builtEye.gazeGroup;
      // Start at a dramatic 3/4 profile showcasing both vascular sclera and blue-gold iris depth
      rootGroup.rotation.y = -0.22;

      builtEye.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
            c.layers.enable(1);
          }
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        const g = pointerGazeRef.current;
        builtEye.animate(t, g.active ? g.x : 0, g.active ? g.y : 0);
      });
    } else if (type === 'liver') {
      const builtLiver = buildSculptedLiver({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtLiver.textures);
      rootGroup.add(builtLiver.group);

      builtLiver.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
            c.layers.enable(1);
          }
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        builtLiver.animate(t, internalViewRef.current);
      });
    } else if (type === 'pancreas') {
      const builtPancreas = buildSculptedPancreas({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtPancreas.textures);
      rootGroup.add(builtPancreas.group);

      builtPancreas.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
            c.layers.enable(1);
          }
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        builtPancreas.animate(t, internalViewRef.current);
      });
    } else if (type === 'intestines') {
      const builtIntestines = buildSculptedIntestines({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtIntestines.textures);
      rootGroup.add(builtIntestines.group);

      // Enable raycasting on all child meshes (including crossSectionGroup) without conflicting with cross-section center lerp
      builtIntestines.group.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.layers.enable(1);
        }
      });
      builtIntestines.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
          }
        });
        if (p.mesh === builtIntestines.smallGroup || p.mesh === builtIntestines.largeGroup) {
          subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
        }
      });

      continuousHooks.push((t) => {
        builtIntestines.animate(t, intestinesViewRef.current, internalViewRef.current);
      });
    } else if (type === 'ears') {
      const builtEar = buildSculptedEar({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtEar.textures);
      rootGroup.add(builtEar.group);
      rootGroup.rotation.y = 0.32;

      builtEar.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
            c.layers.enable(1);
          }
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        builtEar.animate(t, internalViewRef.current);
      });
    } else if (type === 'skin') {
      const builtSkin = buildSculptedSkin({
        highDetail: useHighDetail,
        maxAnisotropy: maxAniso,
      });
      extraTextures.push(...builtSkin.textures);
      rootGroup.add(builtSkin.group);
      // Angle slightly to display two crisp cross-section sides + top epidermal surface
      rootGroup.rotation.y = -0.45;

      builtSkin.parts.forEach((p) => {
        p.mesh.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.userData.regionLabel = p.label;
            c.layers.enable(1);
          }
        });
        subParts.push({ mesh: p.mesh, offsetDir: p.offsetDir, label: p.label });
      });

      continuousHooks.push((t) => {
        builtSkin.animate(t, internalViewRef.current);
      });
    } else {
      // Composite multi-part procedural organ / tissue model tailored to color palette
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65, 3), makeMat(primaryColor));
      core.scale.set(1.15, 0.9, 0.85);
      addPart(core, `${organ.name} Primary Parenchyma`, new THREE.Vector3(0, 0.25, 0));

      const sec = new THREE.Mesh(new THREE.TorusKnotGeometry(0.45, 0.09, 64, 12, 2, 3), makeMat(secondaryColor));
      sec.position.set(0.15, -0.1, 0.1);
      addPart(sec, `${organ.name} Vascular & Ductal Matrix`, new THREE.Vector3(0.5, -0.25, 0.2));

      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(0.88, 22, 22),
        makeMat(primaryColor, { transparent: true, opacity: 0.22 }),
      );
      addPart(shell, `${organ.name} Protective Capsule / Layer`, new THREE.Vector3(-0.45, 0.2, -0.2));

      addFlowLoop(
        [
          new THREE.Vector3(-0.8, 0.2, 0),
          new THREE.Vector3(0, 0.7, 0.35),
          new THREE.Vector3(0.8, -0.1, 0),
          new THREE.Vector3(0, -0.7, -0.35),
        ],
        secondaryColor.getHex(),
        12,
        0.25,
      );
    }
    } catch (err) {
      console.error(`3D ${organ.name} specimen build failed:`, err);
      disposeSceneResources();
      setWebglError(true);
      setModelLoading(false);
      return;
    }

    optimizeSceneForGpuProfile(rootGroup, gpuProfile);

    // Raycast hover/click on subparts
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const mouse = new THREE.Vector2();
    let lastHit = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const pickFirstVisibleHit = (hits: THREE.Intersection[]) => {
      for (let i = 0; i < hits.length; i++) {
        const obj = hits[i].object;
        let cur: THREE.Object3D | null = obj;
        let visible = true;
        while (cur) {
          if (!cur.visible) {
            visible = false;
            break;
          }
          cur = cur.parent;
        }
        if (visible && (obj.userData.regionLabel || obj.userData.structureId)) {
          return obj;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerGazeRef.current = { x: nx, y: ny, active: true };

      const now = performance.now();
      if (now - lastHit < 60) return;
      lastHit = now;
      mouse.x = nx;
      mouse.y = ny;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(rootGroup.children, true);
      const hitObj = pickFirstVisibleHit(hits);
      if (hitObj && hitObj.userData.regionLabel) {
        setActiveRegion(hitObj.userData.regionLabel);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setActiveRegion('');
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerLeave = () => {
      pointerGazeRef.current.active = false;
      setActiveRegion('');
      renderer.domElement.style.cursor = 'grab';
    };

    const structureList: ViewerStructureInfo[] =
      slug === 'brain'
        ? BRAIN_STRUCTURES
        : slug === 'lymphatic'
          ? LYMPHATIC_STRUCTURES
          : slug === 'immune'
            ? IMMUNE_STRUCTURES
            : slug === 'adrenal-glands'
              ? ADRENAL_STRUCTURES
              : slug === 'throat'
                ? THROAT_STRUCTURES
                : slug === 'nose'
                  ? NOSE_STRUCTURES
                  : slug === 'blood'
                    ? BLOOD_STRUCTURES
                    : slug === 'thyroid'
                      ? THYROID_STRUCTURES
                      : slug === 'spleen'
                        ? SPLEEN_STRUCTURES
                        : slug === 'bladder'
                          ? BLADDER_STRUCTURES
                          : slug === 'reproductive'
                            ? REPRODUCTIVE_STRUCTURES
                            : slug === 'teeth'
                              ? TEETH_STRUCTURES
                              : slug === 'gallbladder'
                                ? GALLBLADDER_STRUCTURES
                                : type === 'heart'
                                ? HEART_STRUCTURES
                                : type === 'lungs'
                                  ? LUNG_STRUCTURES
                                  : type === 'eyes'
                                    ? EYE_STRUCTURES
                                    : type === 'stomach'
                                      ? STOMACH_STRUCTURES
                                      : type === 'liver'
                                        ? LIVER_STRUCTURES
                                        : type === 'pancreas'
                                          ? PANCREAS_STRUCTURES
                                          : type === 'intestines'
                                            ? INTESTINES_STRUCTURES
                                            : type === 'ears'
                                              ? EAR_STRUCTURES
                                              : type === 'skin'
                                                ? SKIN_STRUCTURES
                                                : type === 'kidneys'
                                                  ? KIDNEY_STRUCTURES
                                                  : type === 'muscles'
                                                    ? MUSCLE_STRUCTURES
                                                    : type === 'bones'
                                                      ? BONE_STRUCTURES
                                                      : type === 'vessels'
                                                        ? VESSEL_STRUCTURES
                                                        : type === 'spine'
                                                          ? SPINE_STRUCTURES
                                                          : [];

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        pointerGazeRef.current.active = false;
      }
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(rootGroup.children, true);
      const hitObj = pickFirstVisibleHit(hits);
      if (hitObj) {
        const sid = hitObj.userData.structureId as string | undefined;
        if (sid) {
          const found = structureList.find((s) => s.id === sid);
          if (found) setSelectedStructure(found);
        }
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextIsLost = true;
      cancelAnimationFrame(frameId);
      clearTimeout(swTimer.id);
      if (!disposed) setContextLost(true);
    };

    const onContextRestored = () => {
      contextIsLost = false;
      if (!disposed) {
        setContextLost(false);
        setRenderEpoch((epoch) => epoch + 1);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('pointercancel', onPointerLeave);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    detachDomListeners = () => {
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointercancel', onPointerLeave);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
    };

    const onResize = () => {
      if (!container || disposed) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw < 16 || nh < 16) return;
      lastSyncedW = nw;
      lastSyncedH = nh;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);
    initResizeRaf = requestAnimationFrame(onResize);

    // Subtle 3D reticle beacon highlighting whichever structure is selected
    const highlightRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(organ.theme.primary),
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    const highlightRing = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.115, 24), highlightRingMat);
    highlightRing.visible = false;
    highlightRing.renderOrder = 99;
    scene.add(highlightRing);

    const hideableTargets: { obj: THREE.Object3D; structureId: string; userHidden: boolean }[] = [];
    rootGroup.traverse((obj) => {
      const sid = obj.userData?.structureId;
      if (typeof sid === 'string' && sid.length > 0) {
        hideableTargets.push({ obj, structureId: sid, userHidden: false });
      }
    });

    const basePositions = subParts.map((p) => p.mesh.position.clone());
    const clock = new THREE.Clock();
    let firstFrameDone = false;

    const tick = () => {
      if (disposed || contextIsLost) return;
      if (renderer.getContext().isContextLost()) {
        contextIsLost = true;
        if (!disposed) setContextLost(true);
        return;
      }
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw > 16 && ch > 16 && (cw !== lastSyncedW || ch !== lastSyncedH)) {
        lastSyncedW = cw;
        lastSyncedH = ch;
        camera.aspect = cw / ch;
        camera.updateProjectionMatrix();
        renderer.setSize(cw, ch, false);
      }
      const dt = Math.min(clock.getDelta(), 0.1);
      const t = clock.getElapsedTime();
      const hiddenArr = hiddenIdsRef.current;

      // Restore only structures explicitly un-hidden by the user before mode hooks run
      for (let i = 0; i < hideableTargets.length; i++) {
        const ht = hideableTargets[i];
        if (ht.userHidden && !hiddenArr.includes(ht.structureId)) {
          ht.obj.visible = true;
          ht.userHidden = false;
        }
      }

      // Continuous physiological heartbeat / breathing (runs regardless of rotation pause)
      continuousHooks.forEach((fn) => fn(t, dt));

      // Enforce user-hidden structures after mode hooks so multi-view builders stay consistent
      if (hiddenArr.length > 0) {
        for (let i = 0; i < hideableTargets.length; i++) {
          const ht = hideableTargets[i];
          if (hiddenArr.includes(ht.structureId)) {
            ht.obj.visible = false;
            ht.userHidden = true;
          }
        }
      }

      if (playingRef.current) {
        const eyeFollowingCursor = type === 'eyes' && pointerGazeRef.current.active;
        if (!isSoftwareGl && !eyeFollowingCursor) {
          rootGroup.rotation.y += dt * 0.22;
        }
        animatedHooks.forEach((fn) => fn(t, dt));
        flowParticles.forEach((fp) => {
          const u = (fp.offset + t * fp.speed) % 1;
          fp.curve.getPointAt(u, fp.mesh.position);
        });
      }

      // Smooth exploded-view separation
      const exp = explodeRef.current;
      subParts.forEach((part, idx) => {
        _explodeTargetVec.copy(basePositions[idx]).addScaledVector(part.offsetDir, exp);
        part.mesh.position.lerp(_explodeTargetVec, 1 - Math.exp(-8 * dt));
        part.mesh.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const matOrMats = (child as THREE.Mesh).material;
            const mats = Array.isArray(matOrMats) ? matOrMats : [matOrMats];
            for (let mi = 0; mi < mats.length; mi++) {
              const mat = mats[mi] as THREE.MeshStandardMaterial | undefined;
              if (mat && 'wireframe' in mat) mat.wireframe = wireframeRef.current;
            }
          }
        });
      });

      // Position 3D highlight beacon over selected anatomical structure
      const sel = selectedStructureRef.current;
      const refGroupForHighlight = eyeGazeGroup ?? stomachMotionGroup ?? rootGroup;
      if (sel && !hiddenArr.includes(sel.id)) {
        highlightRing.visible = true;
        highlightRing.position.copy(sel.anchorLocal).applyMatrix4(refGroupForHighlight.matrixWorld);
        highlightRing.quaternion.copy(camera.quaternion);
        highlightRing.scale.setScalar(1 + Math.sin(t * 5) * 0.14);
      } else {
        highlightRing.visible = false;
      }

      // Smooth button-driven zoom-in / zoom-out
      if (zoomTargetDistRef.current !== null) {
        const dir = camera.position.clone().sub(activeControls.target);
        const curDist = dir.length() || 1;
        const nextDist = THREE.MathUtils.damp(curDist, zoomTargetDistRef.current, 10, dt);
        dir.normalize().multiplyScalar(nextDist);
        camera.position.copy(activeControls.target).add(dir);
        if (Math.abs(nextDist - zoomTargetDistRef.current) < 0.02) {
          zoomTargetDistRef.current = null;
        }
      }

      // Smooth 6-Axis Camera Preset transition (Front, Back, Left, Right, Top, Bottom)
      if (camAxisPresetRef.current.active) {
        _presetPosVec.set(...camAxisPresetRef.current.pos);
        _presetTargetVec.set(0, 0, 0);
        camera.position.lerp(_presetPosVec, 1 - Math.exp(-8 * dt));
        activeControls.target.lerp(_presetTargetVec, 1 - Math.exp(-8 * dt));
        if (camera.position.distanceTo(_presetPosVec) < 0.03) {
          camAxisPresetRef.current.active = false;
        }
      }

      // Smooth Reset View transition
      if (resetCamTriggerRef.current) {
        _projVec.set(0, defY, defZ);
        camera.position.lerp(_projVec, 1 - Math.exp(-8 * dt));
        _camDir.set(0, 0, 0);
        activeControls.target.lerp(_camDir, 1 - Math.exp(-8 * dt));
        if (camera.position.distanceTo(_projVec) < 0.03 && activeControls.target.length() < 0.02) {
          resetCamTriggerRef.current = false;
        }
      }

      activeControls.update();
      cameraDistRef.current = camera.position.distanceTo(activeControls.target);

      try {
        renderer.render(scene, camera);
      } catch (err) {
        console.error(`3D ${organ.name} render error:`, err);
        if (!disposed) {
          setWebglError(true);
          setModelLoading(false);
        }
        return;
      }

      if (!firstFrameDone) {
        firstFrameDone = true;
        if (!disposed) setModelLoading(false);
      }

      // Project clickable anatomical labels on 3D Heart, Lungs, Eye & Stomach without React state overhead
      if (structureList.length > 0 && showLabelsRef.current) {
        const labelRefObj = eyeGazeGroup ?? stomachMotionGroup ?? rootGroup;
        labelRefObj.updateMatrixWorld(true);
        _camDir.copy(camera.position).sub(activeControls.target).normalize();
        structureList.forEach((st) => {
          const btn = labelElsRef.current[st.id];
          if (!btn) return;
          _projVec.copy(st.anchorLocal).applyMatrix4(labelRefObj.matrixWorld);
          const facing = _projVec.clone().normalize().dot(_camDir);
          _projVec.project(camera);
          const xPct = (_projVec.x * 0.5 + 0.5) * 100;
          const yPct = (-_projVec.y * 0.5 + 0.5) * 100;
          const visible = _projVec.z < 1 && xPct > 5 && xPct < 95 && yPct > 8 && yPct < 88;
          btn.style.left = `${xPct.toFixed(2)}%`;
          btn.style.top = `${yPct.toFixed(2)}%`;
          btn.style.opacity = !visible ? '0' : facing < -0.15 ? '0.45' : '1';
          btn.style.pointerEvents = visible ? 'auto' : 'none';
        });
      }

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, swTimer);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    tick();

    return () => {
      disposed = true;
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      disposeSceneResources();
    };
  }, [organ.slug, renderEpoch]);

  if (webglError) {
    return (
      <div className="w-full h-[380px] sm:h-[420px] md:h-[480px] rounded-2xl bg-[#030307] border border-[#FF1744]/35 flex items-center justify-center p-6 text-center">
        <div className="space-y-3">
          <p className="text-sm font-semibold text-white">{organ.name} 3D Interactive Stage</p>
          <p className="text-xs text-[#CCA9B8] max-w-sm">
            Graphics context is temporarily unavailable or restricted on this device. Retry loading 3D graphics or refer to the anatomical diagrams below.
          </p>
          <button
            type="button"
            onClick={() => {
              setWebglError(false);
              setRenderEpoch((e) => e + 1);
            }}
            className="px-3.5 py-1.5 rounded-lg bg-[#FF1744] hover:bg-[#E50936] text-white font-semibold text-xs transition-colors"
          >
            Retry 3D View
          </button>
        </div>
      </div>
    );
  }

  const adjustZoom = (delta: number) => {
    const baseDist = zoomTargetDistRef.current ?? cameraDistRef.current;
    zoomTargetDistRef.current = THREE.MathUtils.clamp(baseDist + delta, 1.4, 7.5);
  };

  const applyAxisView = (axis: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom') => {
    const d = defaultCamDist;
    setPlaying(false);
    resetCamTriggerRef.current = false;
    zoomTargetDistRef.current = null;
    if (axis === 'front') camAxisPresetRef.current = { active: true, pos: [0, 0.2, d] };
    if (axis === 'back') camAxisPresetRef.current = { active: true, pos: [0, 0.2, -d] };
    if (axis === 'left') camAxisPresetRef.current = { active: true, pos: [-d, 0.2, 0] };
    if (axis === 'right') camAxisPresetRef.current = { active: true, pos: [d, 0.2, 0] };
    if (axis === 'top') camAxisPresetRef.current = { active: true, pos: [0, d, 0.25] };
    if (axis === 'bottom') camAxisPresetRef.current = { active: true, pos: [0, -d, 0.25] };
  };

  const handleResetView = () => {
    zoomTargetDistRef.current = null;
    camAxisPresetRef.current.active = false;
    resetCamTriggerRef.current = true;
    setExplode(0);
    setInternalView(false);
    setWireframe(false);
    setBrainView('external');
    setLymphaticView('system');
    setImmuneView('microscopic');
    setAdrenalView('system');
    setHiddenIds([]);
    setIntestinesView('all');
    setKidneyView('system');
    setMusclesView('system');
    setBonesView('skeleton');
    setVesselsView('system');
    setSpineView('full');
    setThroatView('full');
    setNoseView('anatomy');
    setBloodView('stream');
    setThyroidView('gland');
    setSpleenView('external');
    setBladderView('external');
    setReproductiveView('female');
    setTeethView('arches');
    setGallbladderView('external');
  };

  const toggleHideStructure = (id: string) => {
    setHiddenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleToggleFullscreen = async () => {
    const el = viewerContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API unavailable in restricted iframe contexts
    }
  };

  return (
    <div
      ref={viewerContainerRef}
      className={`relative w-full overflow-hidden bg-[#030307] border border-[#FF1744]/35 ${
        isFullscreen ? 'h-screen rounded-none' : 'h-[380px] sm:h-[420px] md:h-[480px] rounded-2xl'
      }`}
    >
      <div ref={mountRef} className="absolute inset-0 touch-none" />

      {/* Context Lost / Restoring Indicator */}
      {contextLost && !modelLoading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#030307]/92 text-[#F8EFF4] gap-2 p-4 text-center">
          <div
            className="w-8 h-8 rounded-full border-2 border-rose-950 animate-spin"
            style={{ borderTopColor: organ.theme.primary }}
          />
          <p className="text-xs font-medium text-[#CCA9B8]">Restoring 3D graphics context...</p>
          <button
            type="button"
            onClick={() => {
              setContextLost(false);
              setRenderEpoch((epoch) => epoch + 1);
            }}
            className="mt-1 px-3 py-1.5 rounded-lg bg-[#FF1744] hover:bg-[#E50936] text-white font-semibold text-xs transition-colors"
          >
            Reload 3D View
          </button>
        </div>
      )}

      {/* 3D Specimen Loading Animation */}
      {modelLoading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#030307] text-[#F8EFF4] gap-3">
          <div
            className="w-10 h-10 rounded-full border-2 border-rose-950 animate-spin"
            style={{ borderTopColor: organ.theme.primary }}
          />
          <p className="text-xs font-medium text-[#CCA9B8] tracking-wide">
            Preparing 3D {organ.name} Specimen...
          </p>
        </div>
      )}

      {/* Clickable 3D Anatomical Label Pins */}
      {activeStructures.length > 0 && showLabels && !modelLoading && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {activeStructures.map((st) => {
            const isSelected = selectedStructure?.id === st.id;
            const isHidden = hiddenIds.includes(st.id);
            const selectedTextColor = getContrastTextColor(organ.theme.primary);
            return (
              <button
                key={st.id}
                ref={(el) => {
                  labelElsRef.current[st.id] = el;
                }}
                type="button"
                onClick={() => setSelectedStructure(st)}
                style={{
                  left: '50%',
                  top: '50%',
                  opacity: 0,
                  borderColor: isSelected ? organ.theme.primary : undefined,
                  backgroundColor: isSelected ? organ.theme.primary : undefined,
                  color: isSelected ? selectedTextColor : undefined,
                }}
                className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-md border text-[10px] sm:text-[11px] font-medium whitespace-nowrap transition-colors shadow-md flex items-center gap-1.5 ${
                  isSelected
                    ? 'font-semibold z-20'
                    : isHidden
                      ? 'bg-slate-950/75 text-slate-500 border-slate-700/60 line-through'
                      : 'bg-[#14040c]/92 text-slate-100 border-[#FF1744]/35 hover:border-[#FF1744]'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? selectedTextColor : st.color }}
                />
                <span>{st.name.split(' &')[0]}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Top-Left Spec & Active Hover Region Readout */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-col gap-1 max-w-[calc(100%-1.5rem)]">
        <div className="px-3 py-1.5 rounded-lg bg-[#12030c]/94 border border-[#FF1744]/35 text-[11px] sm:text-xs text-[#F8EFF4] truncate">
          <span className="font-semibold" style={{ color: organ.theme.primary }}>
            {organ.name} 3D Model
          </span>
          <span className="hidden sm:inline">
            <span className="mx-2 text-[#CCA9B8]">·</span>
            <span>Drag to rotate · Scroll to zoom</span>
          </span>
        </div>
        {activeRegion && (
          <div className="px-3 py-1 rounded-lg bg-[#12030c]/96 border border-[#FF1744]/40 text-[11px] sm:text-xs text-white font-medium truncate">
            {activeRegion}
          </div>
        )}
      </div>

      {/* Anatomical Structure Information Popup */}
      {selectedStructure && (
        <div
          className="absolute top-3 right-3 z-30 w-[min(calc(100%-1.5rem),18rem)] max-h-[60%] overflow-y-auto rounded-xl bg-[#12030c]/96 border p-3.5 text-xs text-[#F8EFF4] shadow-2xl space-y-1.5 hm-modal-in"
          style={{ borderColor: `${organ.theme.primary}99` }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-white leading-tight">
                {selectedStructure.name}
              </h4>
              <p className="font-mono text-[10px] italic" style={{ color: organ.theme.secondary }}>
                {selectedStructure.latin}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedStructure(null)}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#2a0717] hover:bg-[#450014] text-[#F8EFF4] text-sm shrink-0"
              aria-label="Close structure popup"
            >
              ×
            </button>
          </div>
          <p className="text-[11px] font-semibold" style={{ color: organ.theme.primary }}>
            {selectedStructure.role}
          </p>
          <p className="text-[11px] text-[#E6D5DF] leading-relaxed">
            {selectedStructure.description}
          </p>
          {selectedStructure.location && (
            <p className="text-[10px] text-[#CCA9B8]">
              <span className="text-white font-semibold">Location:</span> {selectedStructure.location}
            </p>
          )}
          {selectedStructure.functions && (
            <p className="text-[10px] text-[#CCA9B8]">
              <span className="text-white font-semibold">Functions:</span> {selectedStructure.functions}
            </p>
          )}
          {selectedStructure.related && (
            <p className="text-[10px] text-[#CCA9B8]">
              <span className="text-white font-semibold">Connected:</span> {selectedStructure.related}
            </p>
          )}
          <div className="pt-1 flex items-center justify-end">
            <button
              type="button"
              onClick={() => toggleHideStructure(selectedStructure.id)}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#2a0717] hover:bg-[#450014] border border-[#FF1744]/35 text-[10px] text-[#F8EFF4]"
            >
              {hiddenIds.includes(selectedStructure.id) ? 'Show Structure' : 'Hide Structure'}
            </button>
          </div>
        </div>
      )}

      <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[calc(100%-1rem)] max-w-[94%] pointer-events-none">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1 min-h-[28px] px-3 py-1 rounded-t-lg bg-[#12030c]/96 border border-b-0 border-[#FF1744]/35 text-[11px] text-[#CCA9B8] hover:text-white whitespace-nowrap"
        >
          {dockCollapsed ? '▴ Show Model Controls' : '▾ Hide Controls'}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 rounded-xl bg-[#12030c]/96 border border-[#FF1744]/35 text-xs text-[#F8EFF4] max-h-[160px] sm:max-h-none overflow-y-auto shadow-xl">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="px-2.5 py-1 rounded-md bg-[#2a0717] hover:bg-[#450014] border border-[#FF1744]/25 font-medium whitespace-nowrap"
            >
              {playing ? 'Pause Rotation' : 'Rotate 360°'}
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => adjustZoom(-0.55)}
                className="px-2.5 py-1 rounded-md bg-[#220612] hover:bg-[#36091c] border border-[#FF1744]/35 text-rose-100 font-semibold transition-colors"
                title="Zoom In"
                aria-label="Zoom In"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(0.55)}
                className="px-2.5 py-1 rounded-md bg-[#220612] hover:bg-[#36091c] border border-[#FF1744]/35 text-rose-100 font-semibold transition-colors"
                title="Zoom Out"
                aria-label="Zoom Out"
              >
                −
              </button>
            </div>

            {activeStructures.length > 0 && (
              <button
                type="button"
                onClick={() => setShowLabels((s) => !s)}
                style={
                  showLabels
                    ? {
                        borderColor: organ.theme.primary,
                        backgroundColor: `${organ.theme.primary}26`,
                        color: '#f8fafc',
                      }
                    : undefined
                }
                className={`px-2.5 py-1 rounded-md border whitespace-nowrap transition-colors ${
                  showLabels ? '' : 'border-[#FF1744]/30 bg-[#14040c] text-rose-200 hover:text-white'
                }`}
              >
                {showLabels ? 'Labels: On' : 'Labels: Off'}
              </button>
            )}

            {supportsInternalView && (
              <button
                type="button"
                onClick={() => setInternalView((v) => !v)}
                className={`px-2.5 py-1 rounded-md border whitespace-nowrap ${
                  internalView
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                {internalView ? 'View: Internal Cutaway' : 'View: External'}
              </button>
            )}

            {organ.modelType === 'intestines' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['all', 'All'],
                    ['small', 'Small'],
                    ['large', 'Large'],
                    ['cross-section', 'Villi Section'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setIntestinesView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      intestinesView === mode
                        ? 'bg-teal-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.modelType === 'kidneys' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['system', 'Renal System'],
                    ['cutaway', 'Coronal Cutaway'],
                    ['nephron', 'Nephron'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setKidneyView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      kidneyView === mode
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.modelType === 'muscles' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['system', 'Muscular Body'],
                    ['micro-fiber', 'Fibers & Sarcomere'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setMusclesView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      musclesView === mode
                        ? 'bg-rose-500 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.modelType === 'bones' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['skeleton', 'Full Skeleton'],
                    ['long-bone', 'Bone Cutaway'],
                    ['osteon', 'Osteon Micro'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setBonesView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      bonesView === mode
                        ? 'bg-sky-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.modelType === 'vessels' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['system', 'Vascular Tree'],
                    ['vessel-wall', 'Vessel Lumen'],
                    ['capillary', 'Capillary Bed'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setVesselsView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      vesselsView === mode
                        ? 'bg-rose-500 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.modelType === 'spine' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['full', 'Spinal Cord & Canal'],
                    ['cross-section', 'Cord Cross-Section'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSpineView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      spineView === mode
                        ? 'bg-indigo-500 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'throat' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['full', 'Airway'],
                    ['sagittal', 'Sagittal Cutaway'],
                    ['larynx', 'Vocal Cords'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setThroatView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      throatView === mode
                        ? 'bg-sky-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'nose' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['anatomy', 'Nasal Cavity'],
                    ['sinuses', 'Sinuses & Olfactory'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setNoseView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      noseView === mode
                        ? 'bg-[#FF1744] text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'blood' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['stream', 'Bloodstream'],
                    ['lineup', 'Cell Types'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setBloodView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      bloodView === mode
                        ? 'bg-rose-500 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'thyroid' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['gland', 'Thyroid & Neck'],
                    ['follicles', 'Follicles (Micro)'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setThyroidView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      thyroidView === mode
                        ? 'bg-sky-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'spleen' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['external', 'External & Vessels'],
                    ['cross-section', 'Red & White Pulp'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSpleenView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      spleenView === mode
                        ? 'bg-pink-500 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'bladder' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['external', 'Detrusor Wall'],
                    ['cutaway', 'Trigone & Lumen'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setBladderView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      bladderView === mode
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'gallbladder' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['external', 'Gallbladder & Biliary Tree'],
                    ['cutaway', 'Internal Mucosa & Valves'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setGallbladderView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      gallbladderView === mode
                        ? 'bg-lime-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'reproductive' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['female', 'Female Anatomy'],
                    ['male', 'Male Anatomy'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setSelectedStructure(null);
                      setReproductiveView(mode);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      reproductiveView === mode
                        ? 'bg-pink-500 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'teeth' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['arches', 'Full Dental Arches'],
                    ['cutaway', 'Tooth Cross-Section'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTeethView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      teethView === mode
                        ? 'bg-sky-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'brain' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['external', 'External Cortex'],
                    ['sagittal', 'Sagittal'],
                    ['coronal', 'Coronal'],
                    ['transverse', 'Transverse'],
                    ['transparent', 'Transparent'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setBrainView(mode)}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      brainView === mode
                        ? 'bg-pink-500 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'lymphatic' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['system', 'Full Network'],
                    ['thoracic-duct', 'Thoracic Duct'],
                    ['node-section', 'Lymph Node Section'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setSelectedStructure(null);
                      setLymphaticView(mode);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      lymphaticView === mode
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'immune' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['microscopic', 'Defense Scene'],
                    ['cells', '15 Immune Cells'],
                    ['organs', 'Immune Organs'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setSelectedStructure(null);
                      setImmuneView(mode);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      immuneView === mode
                        ? 'bg-[#FF1744] text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {organ.slug === 'adrenal-glands' && (
              <div className="flex items-center rounded-md bg-slate-900 p-0.5 border border-slate-700">
                {(
                  [
                    ['system', 'System & Vessels'],
                    ['left-right', 'Left vs Right'],
                    ['cutaway', 'Layer Cutaway'],
                    ['cortex-only', 'Cortex'],
                    ['medulla-only', 'Medulla'],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setSelectedStructure(null);
                      setAdrenalView(mode);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition-colors ${
                      adrenalView === mode
                        ? 'bg-amber-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            {hiddenIds.length > 0 && (
              <button
                type="button"
                onClick={() => setHiddenIds([])}
                className="px-2.5 py-1 rounded-md border border-amber-400/70 bg-amber-500/15 text-amber-200 whitespace-nowrap"
              >
                Show Hidden ({hiddenIds.length})
              </button>
            )}

            <div className="flex items-center rounded-md bg-[#14040c] p-0.5 border border-[#FF1744]/30">
              {(['front', 'back', 'left', 'right', 'top', 'bottom'] as const).map((axis) => (
                <button
                  key={axis}
                  type="button"
                  onClick={() => applyAxisView(axis)}
                  className="px-1.5 py-0.5 rounded text-[10px] capitalize text-rose-200/80 hover:text-white hover:bg-[#33081a] whitespace-nowrap transition-colors"
                  title={`${axis.toUpperCase()} View`}
                >
                  {axis}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-rose-200/75">Explode Layers</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="w-20 sm:w-24 accent-[#FF1744]"
              />
            </label>

            <button
              type="button"
              onClick={() => setWireframe((w) => !w)}
              className={`px-2.5 py-1 rounded-md border whitespace-nowrap transition-colors ${
                wireframe ? 'border-[#FF1744] bg-[#FF1744]/20 text-rose-100' : 'border-[#FF1744]/30 bg-[#14040c] text-rose-200 hover:text-white'
              }`}
            >
              {wireframe ? 'Mesh: Wireframe' : 'Mesh: Solid'}
            </button>

            <button
              type="button"
              onClick={handleResetView}
              className="px-2.5 py-1 rounded-md bg-[#220612] hover:bg-[#36091c] border border-[#FF1744]/35 text-rose-100 whitespace-nowrap transition-colors"
              title="Reset Camera & Layers"
            >
              Reset View
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="px-2.5 py-1 rounded-md bg-[#220612] hover:bg-[#36091c] border border-[#FF1744]/35 text-rose-100 whitespace-nowrap transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
