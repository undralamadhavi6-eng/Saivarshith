import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Maximize2, Minimize2, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  createContactShadowDisc,
  createMedicalRenderer,
  detectGpuProfile,
  getSafeMaxAnisotropy,
  optimizeSceneForGpuProfile,
  releaseRendererResources,
  scheduleSoftwareFrame,
  setupMedicalStudioRig,
} from './threeUtils';
import {
  AnatomySystemFilter,
  BODY_ANATOMY_REGISTRY,
  BodyOrganSpec,
  buildFullHumanAnatomy,
} from './fullBodyAnatomyBuilder';
import { getContrastTextColor } from '../../lib/colorUtils';

export interface HumanBody3DProps {
  compact?: boolean;
  highlightedSlug?: string | null;
  sex?: 'male' | 'female';
  onSelectOrgan?: (slug: string) => void;
  onNavigateOrgan?: (slug: string) => void;
  onSexChange?: (sex: 'male' | 'female') => void;
}

const _rayMouse = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3(0, 0.36, 0);
const _projVec = new THREE.Vector3();

const SYSTEM_FILTER_OPTIONS: { key: AnatomySystemFilter; label: string; dot: string }[] = [
  { key: 'all', label: 'All Organs', dot: '#00D9FF' },
  { key: 'respiratory', label: 'Respiratory', dot: '#38BDF8' },
  { key: 'cardiovascular', label: 'Cardiovascular', dot: '#F43F5E' },
  { key: 'digestive', label: 'Digestive', dot: '#F97316' },
  { key: 'nervous', label: 'Nervous', dot: '#A855F7' },
  { key: 'urinary', label: 'Urinary', dot: '#10B981' },
  { key: 'lymphatic', label: 'Lymphatic', dot: '#22C55E' },
  { key: 'endocrine', label: 'Endocrine', dot: '#EC4899' },
  { key: 'reproductive', label: 'Reproductive', dot: '#F472B6' },
  { key: 'skeletal', label: 'Skeletal', dot: '#CBD5E1' },
];

export const HumanBody3D: React.FC<HumanBody3DProps> = ({
  compact = false,
  highlightedSlug = null,
  sex = 'male',
  onSelectOrgan,
  onNavigateOrgan,
  onSexChange,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const leaderLineRefs = useRef<Record<string, SVGPolylineElement | null>>({});
  const leaderDotRefs = useRef<Record<string, SVGCircleElement | null>>({});

  const [hoveredSpec, setHoveredSpec] = useState<BodyOrganSpec | null>(null);
  const [selectedSpec, setSelectedSpec] = useState<BodyOrganSpec | null>(null);
  const [systemFilter, setSystemFilter] = useState<AnatomySystemFilter>('all');
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [showLabels, setShowLabels] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [viewMode, setViewMode] = useState<'front' | 'back' | 'left' | 'right'>('front');
  const [shellMode, setShellMode] = useState<'smoked' | 'clear'>('smoked');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [renderEpoch, setRenderEpoch] = useState(0);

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

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial on restricted browsers
    }
  };

  const visibleLabelSpecs = useMemo(() => {
    const matching = BODY_ANATOMY_REGISTRY.filter((spec) => {
      if (hiddenIds.includes(spec.id)) return false;
      if (systemFilter !== 'all') {
        return spec.systemKey === systemFilter || spec.secondarySystemKey === systemFilter;
      }
      return Boolean(spec.pinPriority) || selectedSpec?.id === spec.id;
    });
    return matching;
  }, [systemFilter, hiddenIds, selectedSpec]);

  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const highlightedSlugRef = useRef(highlightedSlug);
  highlightedSlugRef.current = highlightedSlug;
  const selectedIdRef = useRef<string | null>(selectedSpec?.id ?? null);
  selectedIdRef.current = selectedSpec?.id ?? null;
  const sexRef = useRef(sex);
  sexRef.current = sex;
  const shellModeRef = useRef(shellMode);
  shellModeRef.current = shellMode;
  const systemFilterRef = useRef(systemFilter);
  systemFilterRef.current = systemFilter;
  const hiddenIdsRef = useRef(hiddenIds);
  hiddenIdsRef.current = hiddenIds;
  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;
  const visibleLabelSpecsRef = useRef(visibleLabelSpecs);
  visibleLabelSpecsRef.current = visibleLabelSpecs;
  const onSelectRef = useRef(onSelectOrgan);
  onSelectRef.current = onSelectOrgan;

  const camPresetTriggerRef = useRef<{ pos: [number, number, number]; active: boolean }>({
    pos: [0, 0.42, compact ? 3.85 : 4.15],
    active: false,
  });
  const resetBodyRotRef = useRef(false);
  const zoomDeltaRef = useRef(0);
  const panDeltaRef = useRef<[number, number]>([0, 0]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    setModelLoading(true);
    setWebglError(false);
    setContextLost(false);

    const gpuProfile = detectGpuProfile();
    if (!gpuProfile.webglSupported) {
      setWebglError(true);
      setModelLoading(false);
      return;
    }

    const isSoftwareGl = gpuProfile.isSoftwareGl;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createMedicalRenderer(gpuProfile);
    } catch {
      setWebglError(true);
      setModelLoading(false);
      return;
    }

    const width = container.clientWidth > 16 ? container.clientWidth : 640;
    const height = container.clientHeight > 16 ? container.clientHeight : 520;
    let lastSyncedW = width;
    let lastSyncedH = height;
    renderer.setSize(width, height, false);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060208, 0.042);

    const defaultZ = compact ? 3.85 : 4.15;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.42, defaultZ);

    let envTex: THREE.Texture | null = null;
    let controls: OrbitControls | null = null;
    let builtAnatomy: ReturnType<typeof buildFullHumanAnatomy> | null = null;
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
      builtAnatomy?.textures.forEach((t) => t.dispose());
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
      const shadowDisc = createContactShadowDisc(1.25, -0.92);
      scene.add(shadowDisc);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !gpuProfile.preferReducedLoad;
      controls.dampingFactor = 0.06;
      controls.enablePan = true;
      controls.minDistance = 1.65;
      controls.maxDistance = 7.5;
      controls.target.set(0, 0.36, 0);

      controls.addEventListener('start', () => {
        camPresetTriggerRef.current.active = false;
        autoRotateRef.current = false;
        setAutoRotate(false);
      });

      builtAnatomy = buildFullHumanAnatomy({
        compact: compact || gpuProfile.preferReducedLoad,
        maxAnisotropy: getSafeMaxAnisotropy(renderer, gpuProfile),
      });
      scene.add(builtAnatomy.bodyGroup);
      optimizeSceneForGpuProfile(builtAnatomy.bodyGroup, gpuProfile);
    } catch (err) {
      console.error('3D Human Anatomy initialization failed:', err);
      disposeSceneResources();
      setWebglError(true);
      setModelLoading(false);
      return;
    }

    const activeBuiltAnatomy = builtAnatomy;
    const activeControls = controls;

    // Subtle luminous selection reticle beacon hovering on selected organ without moving it
    const selectionHaloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    const selectionHalo = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.088, 28), selectionHaloMat);
    selectionHalo.renderOrder = 99;
    selectionHalo.visible = false;
    scene.add(selectionHalo);

    // Raycasting
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updateRayMouse = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickVisibleOrgan = () => {
      const hits = raycaster.intersectObjects(activeBuiltAnatomy.interactiveMeshes, false);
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
        if (visible && obj.userData.organSpec) {
          return obj.userData.organSpec as BodyOrganSpec;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updateRayMouse(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const spec = pickVisibleOrgan();
      setHoveredSpec(spec);
      renderer.domElement.style.cursor = spec ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      updateRayMouse(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const spec = pickVisibleOrgan();
      if (spec) {
        setSelectedSpec(spec);
        setAutoRotate(false);
        onSelectRef.current?.(spec.slug);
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

    const onPointerLeave = () => {
      setHoveredSpec(null);
      renderer.domElement.style.cursor = 'grab';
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
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 16 || h < 16) return;
      lastSyncedW = w;
      lastSyncedH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);
    initResizeRaf = requestAnimationFrame(onResize);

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

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      const activeId = selectedIdRef.current ?? highlightedSlugRef.current;

      activeBuiltAnatomy.animate(elapsed, delta, {
        sex: sexRef.current,
        shellOpacity: shellModeRef.current === 'clear' ? 0.1 : 0.28,
        activeFilter: systemFilterRef.current,
        hiddenIds: hiddenIdsRef.current,
        highlightedId: activeId,
      });

      if (autoRotateRef.current && !isSoftwareGl) {
        activeBuiltAnatomy.bodyGroup.rotation.y =
          THREE.MathUtils.euclideanModulo(
            activeBuiltAnatomy.bodyGroup.rotation.y + delta * 0.28 + Math.PI,
            Math.PI * 2,
          ) - Math.PI;
      }
      if (resetBodyRotRef.current) {
        activeBuiltAnatomy.bodyGroup.rotation.y = THREE.MathUtils.damp(
          activeBuiltAnatomy.bodyGroup.rotation.y,
          0,
          8,
          delta,
        );
        if (Math.abs(activeBuiltAnatomy.bodyGroup.rotation.y) < 0.01) {
          activeBuiltAnatomy.bodyGroup.rotation.y = 0;
          resetBodyRotRef.current = false;
        }
      }

      // Luminous selection halo on active organ
      const activeSpec =
        BODY_ANATOMY_REGISTRY.find((s) => s.id === activeId || s.slug === activeId) ?? null;
      if (activeSpec && !hiddenIdsRef.current.includes(activeSpec.id)) {
        selectionHalo.visible = true;
        selectionHalo.position
          .copy(activeSpec.anchorLocal)
          .applyMatrix4(activeBuiltAnatomy.bodyGroup.matrixWorld);
        selectionHalo.quaternion.copy(camera.quaternion);
        selectionHalo.scale.setScalar(1 + Math.sin(elapsed * 5) * 0.15);
        selectionHaloMat.color.set(activeSpec.color);
      } else {
        selectionHalo.visible = false;
      }

      if (camPresetTriggerRef.current.active) {
        _targetCamPos.set(...camPresetTriggerRef.current.pos);
        camera.position.lerp(_targetCamPos, 1 - Math.exp(-7 * delta));
        activeControls.target.lerp(_targetLook, 1 - Math.exp(-7 * delta));
        if (camera.position.distanceTo(_targetCamPos) < 0.03) {
          camPresetTriggerRef.current.active = false;
        }
      }

      if (zoomDeltaRef.current !== 0) {
        const dir = camera.position.clone().sub(activeControls.target).normalize();
        const nextDist = THREE.MathUtils.clamp(
          camera.position.distanceTo(activeControls.target) + zoomDeltaRef.current,
          1.65,
          7.5,
        );
        camera.position.copy(activeControls.target).add(dir.multiplyScalar(nextDist));
        zoomDeltaRef.current = 0;
      }

      if (panDeltaRef.current[0] !== 0 || panDeltaRef.current[1] !== 0) {
        activeControls.target.x = THREE.MathUtils.clamp(activeControls.target.x + panDeltaRef.current[0], -1.0, 1.0);
        activeControls.target.y = THREE.MathUtils.clamp(activeControls.target.y + panDeltaRef.current[1], -0.8, 1.6);
        camera.position.x += panDeltaRef.current[0];
        camera.position.y += panDeltaRef.current[1];
        panDeltaRef.current = [0, 0];
      }

      activeControls.update();

      try {
        renderer.render(scene, camera);
      } catch (err) {
        console.error('3D Human Anatomy render error:', err);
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

      // Project crisp non-overlapping anatomical labels & SVG leader lines
      if (showLabelsRef.current) {
        activeBuiltAnatomy.bodyGroup.updateMatrixWorld(true);
        const specs = visibleLabelSpecsRef.current;

        const leftItems: { id: string; dotX: number; dotY: number; rawY: number }[] = [];
        const rightItems: { id: string; dotX: number; dotY: number; rawY: number }[] = [];

        specs.forEach((sp) => {
          _projVec.copy(sp.anchorLocal).applyMatrix4(activeBuiltAnatomy.bodyGroup.matrixWorld);
          _projVec.project(camera);
          const xPct = (_projVec.x * 0.5 + 0.5) * 100;
          const yPct = (-_projVec.y * 0.5 + 0.5) * 100;
          if (_projVec.z >= 1 || yPct < 4 || yPct > 90 || xPct < 2 || xPct > 98) {
            const btn = labelBtnRefs.current[sp.id];
            const line = leaderLineRefs.current[sp.id];
            const dot = leaderDotRefs.current[sp.id];
            if (btn) {
              btn.style.opacity = '0';
              btn.style.pointerEvents = 'none';
            }
            if (line) line.style.opacity = '0';
            if (dot) dot.style.opacity = '0';
            return;
          }
          // Assign side dynamically based on current screen position relative to center so leader lines never cross the torso!
          const side: 'left' | 'right' = xPct < 50 ? 'left' : 'right';
          const bucket = side === 'left' ? leftItems : rightItems;
          bucket.push({ id: sp.id, dotX: xPct, dotY: yPct, rawY: yPct });
        });

        const placeSide = (
          items: { id: string; dotX: number; dotY: number; rawY: number }[],
          side: 'left' | 'right',
        ) => {
          items.sort((a, b) => a.rawY - b.rawY);
          const minGap = compact ? 7.6 : 6.4;
          let lastY = 8;
          const placed = items.map((item) => {
            const clampedY = THREE.MathUtils.clamp(Math.max(item.rawY, lastY), 10, 82);
            lastY = clampedY + minGap;
            return { ...item, labelY: clampedY };
          });
          // Back-push upward if bottom labels exceeded 82%
          for (let i = placed.length - 1; i >= 0; i--) {
            if (placed[i].labelY > 82) {
              placed[i].labelY = 82 - (placed.length - 1 - i) * minGap;
            }
          }

          const labelX = side === 'left' ? (compact ? 14 : 11) : compact ? 86 : 89;
          const elbowOffset = side === 'left' ? 7 : -7;

          placed.forEach((p) => {
            const btn = labelBtnRefs.current[p.id];
            const line = leaderLineRefs.current[p.id];
            const dot = leaderDotRefs.current[p.id];
            if (btn) {
              btn.style.left = `${labelX}%`;
              btn.style.top = `${p.labelY.toFixed(2)}%`;
              btn.style.opacity = '1';
              btn.style.pointerEvents = 'auto';
            }
            if (line) {
              const elbowX = THREE.MathUtils.clamp(p.dotX - elbowOffset, 18, 82);
              line.setAttribute(
                'points',
                `${p.dotX.toFixed(1)},${p.dotY.toFixed(1)} ${elbowX.toFixed(1)},${p.labelY.toFixed(1)} ${labelX},${p.labelY.toFixed(1)}`,
              );
              line.style.opacity = '0.85';
            }
            if (dot) {
              dot.setAttribute('cx', p.dotX.toFixed(1));
              dot.setAttribute('cy', p.dotY.toFixed(1));
              dot.style.opacity = '1';
            }
          });
        };

        placeSide(leftItems, 'left');
        placeSide(rightItems, 'right');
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
  }, [compact, renderEpoch]);

  const applyViewPreset = (mode: 'front' | 'back' | 'left' | 'right') => {
    setViewMode(mode);
    setAutoRotate(false);
    resetBodyRotRef.current = true;
    const d = compact ? 3.85 : 4.15;
    if (mode === 'front') camPresetTriggerRef.current = { pos: [0, 0.42, d], active: true };
    if (mode === 'back') camPresetTriggerRef.current = { pos: [0, 0.42, -d], active: true };
    if (mode === 'left') camPresetTriggerRef.current = { pos: [-d, 0.42, 0], active: true };
    if (mode === 'right') camPresetTriggerRef.current = { pos: [d, 0.42, 0], active: true };
  };

  const handleResetView = () => {
    setSelectedSpec(null);
    setSystemFilter('all');
    setHiddenIds([]);
    applyViewPreset('front');
  };

  if (webglError) {
    return (
      <div className="w-full h-full min-h-[380px] flex flex-col items-center justify-center rounded-2xl bg-[#0b0206] border border-[#FF1744]/30 p-6 text-center gap-3">
        <p className="text-sm font-medium text-[#FF85A1]">3D WebGL Renderer Unavailable</p>
        <p className="text-xs text-[#C8AECB] max-w-sm">
          Your device graphics context is temporarily unavailable or restricted. You can retry initializing 3D graphics or explore every organ below.
        </p>
        <button
          type="button"
          onClick={() => {
            setWebglError(false);
            setRenderEpoch((e) => e + 1);
          }}
          className="bv-btn-primary px-4 py-1.5 rounded-lg font-semibold text-xs transition-colors"
        >
          Retry 3D View
        </button>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className="relative w-full h-full min-h-[360px] sm:min-h-[420px] rounded-[1.5rem] overflow-hidden bg-[#030307] border border-[#FF1744]/35 shadow-[inset_0_0_72px_rgba(255,23,68,0.18)]"
    >
      {/* BioVerse Red-Neon Cosmic Radial Glow & Concentric Holographic Base Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(62% 56% at 50% 45%, rgba(255, 23, 68, 0.24) 0%, rgba(255, 0, 110, 0.14) 38%, rgba(22, 139, 255, 0.08) 62%, transparent 80%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 w-[310px] sm:w-[400px] h-[74px] sm:h-[90px] flex items-center justify-center"
      >
        <div className="absolute inset-0 rounded-full border border-[#FF1744]/55 shadow-[0_0_28px_rgba(255,23,68,0.45)]" />
        <div className="absolute inset-x-7 inset-y-2 rounded-full border border-[#FF2D95]/60 shadow-[0_0_22px_rgba(255,45,149,0.42)]" />
        <div
          className="absolute inset-x-14 inset-y-4 rounded-full border border-[#FF1744]/40"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255, 23, 68, 0.24) 0%, rgba(255, 45, 149, 0.08) 55%, rgba(255, 23, 68, 0) 100%)',
          }}
        />
      </div>

      <div ref={mountRef} className="absolute inset-0 z-[1] touch-none" />

      {/* Context Lost / Restoring Indicator */}
      {contextLost && !modelLoading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#030307]/92 text-[#F8EFF4] gap-2 p-4 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-rose-950 border-t-[#FF1744] animate-spin" />
          <p className="text-xs font-medium text-[#F8EFF4]">Restoring 3D graphics context...</p>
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

      {/* Loading Indicator */}
      {modelLoading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#030307] text-[#F8EFF4] gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-rose-950 border-t-[#FF1744] animate-spin" />
          <p className="text-xs font-medium text-[#CCA9B8] tracking-wide">
            Preparing 3D Human Anatomy Model...
          </p>
        </div>
      )}

      {/* Thin Leader-Line Anatomical Pointers & Non-Overlapping Labels */}
      {showLabels && !modelLoading && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            {visibleLabelSpecs.map((sp) => {
              const isSelected = selectedSpec?.id === sp.id;
              return (
                <g key={sp.id}>
                  <polyline
                    ref={(el) => {
                      leaderLineRefs.current[sp.id] = el;
                    }}
                    fill="none"
                    stroke={isSelected ? sp.color : 'rgba(148, 163, 184, 0.55)'}
                    strokeWidth={isSelected ? '0.32' : '0.18'}
                    vectorEffect="non-scaling-stroke"
                    style={{ opacity: 0 }}
                  />
                  <circle
                    ref={(el) => {
                      leaderDotRefs.current[sp.id] = el;
                    }}
                    r={isSelected ? '0.65' : '0.45'}
                    fill={sp.color}
                    style={{ opacity: 0 }}
                  />
                </g>
              );
            })}
          </svg>

          {visibleLabelSpecs.map((sp) => {
            const isSelected = selectedSpec?.id === sp.id;
            const selectedTextColor = getContrastTextColor(sp.color);
            return (
              <button
                key={sp.id}
                ref={(el) => {
                  labelBtnRefs.current[sp.id] = el;
                }}
                type="button"
                onClick={() => {
                  setSelectedSpec(sp);
                  setAutoRotate(false);
                  onSelectRef.current?.(sp.slug);
                }}
                style={{
                  left: '50%',
                  top: '50%',
                  opacity: 0,
                  borderColor: isSelected ? sp.color : undefined,
                  backgroundColor: isSelected ? sp.color : undefined,
                  color: isSelected ? selectedTextColor : undefined,
                }}
                className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full border text-[10px] font-medium whitespace-nowrap transition-colors shadow flex items-center gap-1 ${
                  isSelected
                    ? 'font-semibold z-20'
                    : 'bg-[#14040c]/90 text-[#F8EDFF] border-[#FF1744]/35 hover:border-[#FF1744]'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? selectedTextColor : sp.color }}
                />
                <span>{sp.name.split(' (')[0]}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Top-Left Spec Badge & Live Hover Indicator */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-col gap-1.5 max-w-[calc(100%-9.5rem)]">
        <div className="px-3 py-1.5 rounded-full bg-[#14040c]/94 border border-[#FF1744]/35 text-[11px] sm:text-xs text-[#F8EDFF] truncate">
          <span className="font-semibold text-[#FF85A1]">3D Human Anatomy</span>
          <span className="mx-1.5 text-slate-400">·</span>
          <span className="capitalize">{sex} · 28 Structures</span>
        </div>
        {hoveredSpec && (
          <div className="px-3 py-1 rounded-full bg-[#1a0510]/96 border border-[#FF1744]/60 text-[11px] sm:text-xs truncate shadow-[0_0_16px_rgba(255,23,68,0.28)]">
            <span className="font-semibold text-white">{hoveredSpec.name}</span>
            <span className="mx-1.5 text-slate-400">·</span>
            <span className="text-[#FF85A1]">{hoveredSpec.system}</span>
          </div>
        )}
      </div>

      {/* Top-Right BioVerse Utility Controls (+, -, Reset, Fullscreen) */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            zoomDeltaRef.current = -0.55;
          }}
          className="w-9 h-9 rounded-full bg-[#14040c]/94 border border-[#FF1744]/35 text-[#F8EDFF] hover:border-[#FF1744] hover:text-white inline-flex items-center justify-center transition-colors shadow-lg"
          aria-label="Zoom In"
          title="Zoom In"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            zoomDeltaRef.current = 0.55;
          }}
          className="w-9 h-9 rounded-full bg-[#14040c]/94 border border-[#FF1744]/35 text-[#F8EDFF] hover:border-[#FF1744] hover:text-white inline-flex items-center justify-center transition-colors shadow-lg"
          aria-label="Zoom Out"
          title="Zoom Out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="w-9 h-9 rounded-full bg-[#14040c]/94 border border-[#FF1744]/35 text-[#F8EDFF] hover:border-[#FF1744] hover:text-white inline-flex items-center justify-center transition-colors shadow-lg"
          aria-label="Reset camera and filters"
          title="Reset View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        {!compact && (
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-9 h-9 rounded-full bg-[#14040c]/94 border border-[#FF1744]/35 text-[#F8EDFF] hover:border-[#FF1744] hover:text-white inline-flex items-center justify-center transition-colors shadow-lg"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Left Floating BioVerse System Filter Rail (Desktop Non-Compact) */}
      {!compact && (
        <aside
          aria-label="Filter anatomical systems"
          className="hidden md:flex flex-col gap-1 absolute left-3 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-2xl bg-[#14040c]/94 border border-[#FF1744]/30 shadow-[0_12px_32px_rgba(0,0,0,0.62)]"
        >
          {SYSTEM_FILTER_OPTIONS.map((opt) => {
            const active = systemFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setSystemFilter(opt.key);
                  setSelectedSpec(null);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#FF1744]/85 to-[#FF2D95]/85 text-white shadow-[0_0_16px_rgba(255,23,68,0.45)] border border-[#FF85A1]/50'
                    : 'text-[#C8AECB] hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: opt.dot,
                    boxShadow: active ? `0 0 10px ${opt.dot}` : undefined,
                  }}
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
          {hiddenIds.length > 0 && (
            <button
              type="button"
              onClick={() => setHiddenIds([])}
              className="mt-1 px-2.5 py-1.5 rounded-xl text-[10px] font-semibold bg-amber-500/20 border border-amber-400/60 text-amber-200 whitespace-nowrap"
            >
              Show Hidden ({hiddenIds.length})
            </button>
          )}
        </aside>
      )}

      {/* Subtle Bottom-Left Drag Hint */}
      {!compact && (
        <div className="pointer-events-none hidden lg:flex items-center gap-2 absolute bottom-4 left-4 z-20 px-3 py-1.5 rounded-full bg-[#14040c]/92 border border-[#FF1744]/25 text-[11px] text-[#C8AECB]">
          <RotateCcw className="w-3.5 h-3.5 text-[#FF85A1]" />
          <span>Drag to rotate · Scroll to zoom</span>
        </div>
      )}

      {/* Selected Organ Detailed Information Panel */}
      {selectedSpec && (
        <div
          className="absolute top-14 right-3 z-20 w-[min(calc(100%-1.5rem),18rem)] max-h-[58%] overflow-y-auto rounded-2xl bg-[#14040c]/96 border p-3.5 text-xs text-[#F8EDFF] shadow-2xl space-y-1.5 hm-modal-in"
          style={{
            borderColor: `${selectedSpec.color}99`,
            boxShadow: `0 0 28px ${selectedSpec.color}33`,
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-white leading-tight">
                {selectedSpec.name}
              </h4>
              <p className="font-mono text-[10px] italic text-[#C8AECB]">{selectedSpec.latin}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSpec(null)}
              className="w-7 h-7 inline-flex items-center justify-center rounded-full bg-[#1f0612] border border-[#FF1744]/30 hover:border-[#FF1744] text-[#C8AECB] text-sm shrink-0"
              aria-label="Deselect organ"
              title="Return to full view"
            >
              ×
            </button>
          </div>

          <p className="text-[11px] font-semibold" style={{ color: selectedSpec.color }}>
            {selectedSpec.system}
          </p>
          <p className="text-[11px] text-[#E6D1E9] leading-relaxed">{selectedSpec.basicFunction}</p>
          <p className="text-[10px] text-[#C8AECB]">
            <span className="text-white font-semibold">Position:</span> {selectedSpec.positionDesc}
          </p>
          <p className="text-[10px] text-[#C8AECB]">
            <span className="text-white font-semibold">Connections:</span> {selectedSpec.connections}
          </p>

          <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setHiddenIds((prev) =>
                  prev.includes(selectedSpec.id) ? prev : [...prev, selectedSpec.id],
                );
                setSelectedSpec(null);
              }}
              className="min-h-[32px] px-2.5 py-1 rounded-full bg-[#1f0612] hover:border-[#FF1744] border border-[#FF1744]/30 text-[11px] text-[#F8EDFF] whitespace-nowrap"
            >
              Hide Organ
            </button>
            <button
              type="button"
              onClick={() => setSelectedSpec(null)}
              className="min-h-[32px] px-2.5 py-1 rounded-full bg-[#1f0612] hover:border-[#FF1744] border border-[#FF1744]/30 text-[11px] text-[#F8EDFF] whitespace-nowrap"
            >
              Full Body
            </button>
            {onNavigateOrgan && (
              <button
                type="button"
                onClick={() => onNavigateOrgan(selectedSpec.slug)}
                className="flex-1 min-h-[32px] py-1 px-3 rounded-full bv-btn-primary font-semibold text-[11px] whitespace-nowrap"
              >
                Study Organ →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (BioVerse Glass Capsule) */}
      <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[calc(100%-1rem)] max-w-[96%] pointer-events-none">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1 min-h-[26px] px-3.5 py-0.5 rounded-t-xl bg-[#14040c]/95 border border-b-0 border-[#FF1744]/35 text-[11px] font-medium text-[#C8AECB] hover:text-white whitespace-nowrap"
        >
          {dockCollapsed ? '▴ Show 3D Anatomy Controls' : '▾ Hide Controls'}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-[#14040c]/95 border border-[#FF1744]/35 text-xs max-w-full max-h-[175px] sm:max-h-none overflow-y-auto shadow-[0_12px_36px_rgba(0,0,0,0.68)]">
            {/* System Visibility Controls (visible always on mobile, and compact mode) */}
            <div className={`${compact ? 'flex' : 'flex md:hidden'} flex-wrap items-center justify-center gap-1`}>
              {SYSTEM_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setSystemFilter(opt.key);
                    setSelectedSpec(null);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap transition-colors ${
                    systemFilter === opt.key
                      ? 'bg-[#FF1744] text-white font-semibold'
                      : 'bg-[#1f0612]/90 text-[#C8AECB] hover:text-white border border-[#FF1744]/25'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              {hiddenIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHiddenIds([])}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-amber-500/20 border border-amber-400/70 text-amber-200 whitespace-nowrap"
                >
                  Show Hidden ({hiddenIds.length})
                </button>
              )}
            </div>

            {/* Camera, Rotation, Shell, Labels & Pan Controls */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <div className="flex items-center rounded-full bg-[#1f0612]/90 p-0.5 border border-[#FF1744]/25">
                {(['front', 'back', 'left', 'right'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => applyViewPreset(v)}
                    className={`px-2.5 py-1 rounded-full capitalize whitespace-nowrap transition-colors ${
                      viewMode === v
                        ? 'bg-[#FF1744] text-white font-semibold'
                        : 'text-[#C8AECB] hover:text-white'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>

              {onSexChange && (
                <div className="flex items-center rounded-full bg-[#1f0612]/90 p-0.5 border border-[#FF1744]/25">
                  {(['male', 'female'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onSexChange(s)}
                      className={`px-2.5 py-1 rounded-full capitalize whitespace-nowrap transition-colors ${
                        sex === s
                          ? 'bg-gradient-to-r from-[#FF1744] to-[#FF2D95] text-white font-semibold'
                          : 'text-[#C8AECB] hover:text-white'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShellMode((m) => (m === 'smoked' ? 'clear' : 'smoked'))}
                className="px-2.5 py-1 rounded-full bg-[#1f0612]/90 border border-[#FF1744]/25 text-[#F8EDFF] hover:border-[#FF1744] whitespace-nowrap"
              >
                {shellMode === 'smoked' ? 'Shell: Smoked' : 'Shell: Clear'}
              </button>

              <button
                type="button"
                onClick={() => setShowLabels((l) => !l)}
                className={`px-2.5 py-1 rounded-full border whitespace-nowrap ${
                  showLabels
                    ? 'bg-[#FF1744]/25 border-[#FF1744]/70 text-white'
                    : 'bg-[#1f0612]/90 border-[#FF1744]/25 text-[#C8AECB]'
                }`}
              >
                {showLabels ? 'Labels: On' : 'Labels: Off'}
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                className={`px-2.5 py-1 rounded-full border whitespace-nowrap ${
                  autoRotate
                    ? 'bg-[#FF1744]/25 border-[#FF1744]/70 text-white'
                    : 'bg-[#1f0612]/90 border-[#FF1744]/25 text-[#C8AECB]'
                }`}
              >
                {autoRotate ? 'Auto-Rotate' : 'Paused'}
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    panDeltaRef.current = [0, 0.22];
                  }}
                  className="px-2 py-1 rounded-full bg-[#1f0612]/90 border border-[#FF1744]/25 text-[#F8EDFF] hover:border-[#FF1744]"
                  title="Pan Up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => {
                    panDeltaRef.current = [0, -0.22];
                  }}
                  className="px-2 py-1 rounded-full bg-[#1f0612]/90 border border-[#FF1744]/25 text-[#F8EDFF] hover:border-[#FF1744]"
                  title="Pan Down"
                >
                  ↓
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
