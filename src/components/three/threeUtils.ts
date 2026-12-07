import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface MedicalGpuProfile {
  webglSupported: boolean;
  isWebGL2: boolean;
  isSoftwareGl: boolean;
  isMobileOrTouch: boolean;
  preferReducedLoad: boolean;
  supportsHalfFloatFbo: boolean;
  supportsHighpFloat: boolean;
  maxTextureSize: number;
  maxTextureUnits: number;
  maxVaryingVectors: number;
  maxAnisotropy: number;
  pixelRatio: number;
}

let cachedGpuProfile: MedicalGpuProfile | null = null;

export function isAppleTouchDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const maxTouchPoints = navigator.maxTouchPoints || 0;
  const isIpadOs = maxTouchPoints > 1 && /Macintosh/i.test(ua);
  return /iPhone|iPod|iPad/i.test(ua) || isIpadOs;
}

export function detectGpuProfile(): MedicalGpuProfile {
  if (cachedGpuProfile) return cachedGpuProfile;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
  const appleTouch = isAppleTouchDevice();
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const isMobileOrTouch =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    appleTouch ||
    isCoarsePointer ||
    (maxTouchPoints > 1 && typeof window !== 'undefined' && window.innerWidth < 1280);

  const deviceMem =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      : undefined;
  const isLowRam = typeof deviceMem === 'number' && deviceMem <= 4;

  try {
    const probeCanvas = document.createElement('canvas');
    probeCanvas.width = 1;
    probeCanvas.height = 1;

    // Three.js r187 exclusively initializes a WebGL2 context
    const gl = probeCanvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
    }) as WebGL2RenderingContext | null;

    if (!gl) {
      probeCanvas.width = 0;
      probeCanvas.height = 0;
      cachedGpuProfile = {
        webglSupported: false,
        isWebGL2: false,
        isSoftwareGl: true,
        isMobileOrTouch,
        preferReducedLoad: true,
        supportsHalfFloatFbo: false,
        supportsHighpFloat: false,
        maxTextureSize: 1024,
        maxTextureUnits: 8,
        maxVaryingVectors: 8,
        maxAnisotropy: 1,
        pixelRatio: 1,
      };
      return cachedGpuProfile;
    }

    const isWebGL2 = true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererParam = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpuName = String(gl.getParameter(rendererParam) || '');
    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render|ANGLE.*GDI|Mesa OffScreen/i.test(
        gpuName,
      );
    const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 2048;
    const maxVaryingVectors = Number(gl.getParameter(gl.MAX_VARYING_VECTORS)) || 8;
    const maxTextureUnits = Number(gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)) || 8;

    const highpFmt = gl.getShaderPrecisionFormat?.(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    const supportsHighpFloat = !highpFmt || highpFmt.precision >= 16;

    // WebGL2 requires EXT_color_buffer_float or EXT_color_buffer_half_float to render into HalfFloat PMREM FBOs
    const supportsHalfFloatFbo = Boolean(
      gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'),
    );

    // Avoid WEBGL_lose_context on Apple WebKit so iOS Safari does not trip its lost-context strike limit
    if (!appleTouch) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    probeCanvas.width = 0;
    probeCanvas.height = 0;

    const preferReducedLoad =
      isSoftwareGl ||
      !isWebGL2 ||
      isMobileOrTouch ||
      isLowRam ||
      !supportsHighpFloat ||
      maxTextureSize < 4096 ||
      maxVaryingVectors < 12 ||
      maxTextureUnits < 16;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const pixelRatio = isSoftwareGl
      ? 1
      : appleTouch
        ? Math.min(dpr, 1.25)
        : preferReducedLoad
          ? Math.min(dpr, 1.35)
          : Math.min(dpr, 2);

    cachedGpuProfile = {
      webglSupported: true,
      isWebGL2,
      isSoftwareGl,
      isMobileOrTouch,
      preferReducedLoad,
      supportsHalfFloatFbo,
      supportsHighpFloat,
      maxTextureSize,
      maxTextureUnits,
      maxVaryingVectors,
      maxAnisotropy: preferReducedLoad ? 2 : 4,
      pixelRatio,
    };
    return cachedGpuProfile;
  } catch {
    cachedGpuProfile = {
      webglSupported: false,
      isWebGL2: false,
      isSoftwareGl: true,
      isMobileOrTouch,
      preferReducedLoad: true,
      supportsHalfFloatFbo: false,
      supportsHighpFloat: false,
      maxTextureSize: 2048,
      maxTextureUnits: 8,
      maxVaryingVectors: 8,
      maxAnisotropy: 1,
      pixelRatio: 1,
    };
    return cachedGpuProfile;
  }
}

export function detectSoftwareGl(): boolean {
  return detectGpuProfile().isSoftwareGl;
}

export function getSafeMaxAnisotropy(
  renderer: THREE.WebGLRenderer,
  profile: MedicalGpuProfile,
): number {
  const hwMax = renderer.capabilities.getMaxAnisotropy?.() || 1;
  return Math.max(1, Math.min(hwMax, profile.maxAnisotropy));
}

export function createMedicalRenderer(
  profileOrSoftwareFlag: MedicalGpuProfile | boolean,
  options?: { alpha?: boolean },
): THREE.WebGLRenderer {
  const profile: MedicalGpuProfile =
    typeof profileOrSoftwareFlag === 'boolean'
      ? {
          webglSupported: true,
          isWebGL2: !profileOrSoftwareFlag,
          isSoftwareGl: profileOrSoftwareFlag,
          isMobileOrTouch: false,
          preferReducedLoad: profileOrSoftwareFlag,
          supportsHalfFloatFbo: !profileOrSoftwareFlag,
          supportsHighpFloat: true,
          maxTextureSize: 4096,
          maxTextureUnits: 16,
          maxVaryingVectors: 16,
          maxAnisotropy: profileOrSoftwareFlag ? 1 : 4,
          pixelRatio: profileOrSoftwareFlag ? 1 : Math.min(window.devicePixelRatio || 1, 2),
        }
      : profileOrSoftwareFlag;

  const wantAlpha = options?.alpha ?? true;
  const preferredPrecision: 'highp' | 'mediump' = profile.supportsHighpFloat ? 'highp' : 'mediump';

  const attempts: THREE.WebGLRendererParameters[] = [
    {
      antialias: !profile.preferReducedLoad,
      powerPreference: profile.preferReducedLoad ? 'default' : 'high-performance',
      alpha: wantAlpha,
      stencil: false,
      precision: preferredPrecision,
      failIfMajorPerformanceCaveat: false,
    },
    {
      antialias: false,
      powerPreference: 'default',
      alpha: wantAlpha,
      stencil: false,
      precision: preferredPrecision,
      failIfMajorPerformanceCaveat: false,
    },
    {
      antialias: false,
      powerPreference: 'low-power',
      alpha: false,
      stencil: false,
      precision: 'mediump',
      failIfMajorPerformanceCaveat: false,
    },
  ];

  let renderer: THREE.WebGLRenderer | null = null;
  let lastErr: unknown = null;

  for (const params of attempts) {
    try {
      const candidate = new THREE.WebGLRenderer(params);
      const gl = candidate.getContext();
      if (!gl || gl.isContextLost()) {
        candidate.dispose();
        continue;
      }
      renderer = candidate;
      break;
    } catch (err) {
      lastErr = err;
    }
  }

  if (!renderer) {
    throw lastErr instanceof Error ? lastErr : new Error('Unable to initialize WebGLRenderer');
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(profile.pixelRatio);
  renderer.shadowMap.enabled = !profile.preferReducedLoad;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';

  return renderer;
}

export function setupMedicalStudioRig(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  profileOrSoftwareFlag: MedicalGpuProfile | boolean,
): THREE.Texture | null {
  const profile: Partial<MedicalGpuProfile> =
    typeof profileOrSoftwareFlag === 'boolean'
      ? {
          preferReducedLoad: profileOrSoftwareFlag,
          supportsHalfFloatFbo: !profileOrSoftwareFlag,
        }
      : profileOrSoftwareFlag;

  const preferReducedLoad = Boolean(profile.preferReducedLoad);
  const canUsePmrem = Boolean(profile.supportsHalfFloatFbo) && !preferReducedLoad;

  let envTex: THREE.Texture | null = null;
  let pmremGenerator: THREE.PMREMGenerator | null = null;
  let roomEnv: RoomEnvironment | null = null;

  if (canUsePmrem) {
    try {
      const gl = renderer.getContext();
      while (gl.getError() !== gl.NO_ERROR) {
        // Clear any pre-existing WebGL error flag before probing PMREM output
      }
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      roomEnv = new RoomEnvironment();
      const target = pmremGenerator.fromScene(roomEnv, 0.04);
      if (gl.getError() === gl.NO_ERROR && target?.texture) {
        envTex = target.texture;
        scene.environment = envTex;
      } else {
        target?.dispose();
        scene.environment = null;
      }
    } catch {
      envTex = null;
      scene.environment = null;
    } finally {
      roomEnv?.dispose();
      pmremGenerator?.dispose();
    }
  } else {
    scene.environment = null;
  }

  const hemi = new THREE.HemisphereLight(0xa5f3fc, 0x0f172a, envTex ? 0.78 : 1.32);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5eb, envTex ? 1.8 : 2.25);
  keyLight.position.set(4, 6, 5);
  if (!preferReducedLoad && renderer.shadowMap.enabled) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, envTex ? 1.1 : 1.45);
  rimLight.position.set(-5, 3, -4);
  scene.add(rimLight);

  if (!envTex) {
    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 1.05);
    fillLight.position.set(0, -3, 4);
    scene.add(fillLight);

    const topFill = new THREE.DirectionalLight(0xcffafe, 0.65);
    topFill.position.set(-2, 5, 2);
    scene.add(topFill);
  }

  return envTex;
}

/**
 * Adapts procedural materials IN PLACE (preserving builder animation closures)
 * so constrained mobile, iPadOS, WebGL1, and low-varying GPUs compile cleanly
 * without shader limits or texture-unit exhaustion.
 */
export function optimizeSceneForGpuProfile(
  root: THREE.Object3D,
  profile: MedicalGpuProfile,
): void {
  const dropAdvancedPhysical = profile.preferReducedLoad;
  const strictTexUnits = !profile.isWebGL2 || profile.maxTextureUnits <= 8 || profile.maxVaryingVectors <= 8;

  let meshCount = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) meshCount += 1;
  });
  const stripMobileFullBodyTexMaps = profile.isMobileOrTouch && meshCount > 45;

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    const hasVertexColors = Boolean(mesh.geometry?.getAttribute?.('color'));
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

    for (let i = 0; i < mats.length; i++) {
      const m = mats[i] as THREE.MeshPhysicalMaterial;
      if (!m) continue;

      let changed = false;

      if (m.vertexColors && !hasVertexColors) {
        m.vertexColors = false;
        changed = true;
      }

      if (dropAdvancedPhysical) {
        if ('clearcoat' in m && m.clearcoat > 0) {
          m.clearcoat = 0;
          changed = true;
        }
        if ('sheen' in m && m.sheen > 0) {
          m.sheen = 0;
          changed = true;
        }
        if ('iridescence' in m && m.iridescence > 0) {
          m.iridescence = 0;
          changed = true;
        }
        if ('anisotropy' in m && m.anisotropy > 0) {
          m.anisotropy = 0;
          changed = true;
        }
        if ('transmission' in m && m.transmission > 0) {
          m.transmission = 0;
          m.transparent = true;
          if (m.opacity > 0.5) m.opacity = 0.35;
          changed = true;
        }
      }

      if (strictTexUnits || stripMobileFullBodyTexMaps) {
        if ('roughnessMap' in m && m.roughnessMap) {
          m.roughnessMap = null;
          changed = true;
        }
        if (
          'bumpMap' in m &&
          m.bumpMap &&
          (stripMobileFullBodyTexMaps || (profile.maxTextureUnits <= 8 && 'map' in m && m.map))
        ) {
          m.bumpMap = null;
          changed = true;
        }
      }

      if (changed) {
        m.needsUpdate = true;
      }
    }
  });
}

export function releaseRendererResources(
  renderer: THREE.WebGLRenderer,
  container?: HTMLElement | null,
): void {
  try {
    if (renderer.domElement) {
      renderer.domElement.width = 1;
      renderer.domElement.height = 1;
    }
    renderer.dispose();
  } catch {
    // Ignore disposal errors on already-lost contexts
  }
  if (!isAppleTouchDevice()) {
    try {
      renderer.forceContextLoss();
    } catch {
      // Ignore context loss errors if browser already reclaimed context
    }
  }
  if (container) {
    container.innerHTML = '';
  }
}

export function createContactShadowDisc(radius = 1.6, y = -2.1) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(6, 182, 212, 0.25)');
    grad.addColorStop(0.5, 'rgba(2, 6, 23, 0.45)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  return mesh;
}

export function createOrganicTexture(
  baseHex: string,
  veinHex: string,
  maxAnisotropy: number,
) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = veinHex;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.28;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      const startX = (i * 37) % 256;
      const startY = (i * 61) % 256;
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(
        (startX + 45) % 256,
        (startY + 25) % 256,
        (startX + 90) % 256,
        (startY + 70) % 256,
        (startX + 120) % 256,
        (startY + 40) % 256,
      );
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  return tex;
}

export function scheduleSoftwareFrame(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  timerRef: { id: number },
) {
  try {
    const rawGl = renderer.getContext();
    const hasFenceSync =
      typeof WebGL2RenderingContext !== 'undefined' &&
      rawGl &&
      'fenceSync' in rawGl &&
      typeof (rawGl as WebGL2RenderingContext).fenceSync === 'function' &&
      typeof (rawGl as WebGL2RenderingContext).getSyncParameter === 'function';

    if (!hasFenceSync) {
      timerRef.id = window.setTimeout(cb, 80);
      return;
    }

    const gl = rawGl as WebGL2RenderingContext;
    if (gl.isContextLost()) return;

    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      timerRef.id = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    let polls = 0;
    const poll = () => {
      try {
        if (gl.isContextLost()) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && polls < 40) {
          polls += 1;
          timerRef.id = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          timerRef.id = window.setTimeout(cb, 80);
        }
      } catch {
        timerRef.id = window.setTimeout(cb, 80);
      }
    };
    timerRef.id = window.setTimeout(poll, 5);
  } catch {
    timerRef.id = window.setTimeout(cb, 80);
  }
}
