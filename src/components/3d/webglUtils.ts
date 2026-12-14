import { useEffect, useState, RefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let cachedSoftwareGl: boolean | null = null;

/**
 * Probes WebGL2 renderer string once to detect software rasterizers (SwiftShader/llvmpipe).
 * Used strictly for rendering cost adaptations (pixelRatio, shadows, anti-aliasing, frame pacing),
 * never to hide or replace 3D objects.
 */
export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export interface ResponsiveCameraMetrics {
  fov: number;
  distanceMultiplier: number;
  stageScale: number;
  isCompact: boolean;
  isTablet: boolean;
  pixelRatioCap: number;
}

/**
 * Computes responsive 3D camera & framing metrics so full live 3D remains clear and centered
 * across 320px, 360px, 375px, 390px, 414px, 430px, 768px, and desktop viewports.
 */
export function getResponsiveCameraMetrics(width: number): ResponsiveCameraMetrics {
  if (width <= 375) {
    return {
      fov: 44,
      distanceMultiplier: 1.42,
      stageScale: 0.78,
      isCompact: true,
      isTablet: false,
      pixelRatioCap: 1.35,
    };
  }
  if (width < 640) {
    return {
      fov: 42,
      distanceMultiplier: 1.32,
      stageScale: 0.84,
      isCompact: true,
      isTablet: false,
      pixelRatioCap: 1.5,
    };
  }
  if (width < 1024) {
    return {
      fov: 38,
      distanceMultiplier: 1.16,
      stageScale: 0.92,
      isCompact: false,
      isTablet: true,
      pixelRatioCap: 1.75,
    };
  }
  return {
    fov: 35,
    distanceMultiplier: 1.0,
    stageScale: 1.0,
    isCompact: false,
    isTablet: false,
    pixelRatioCap: 2.0,
  };
}

/**
 * Creates a tone-mapped studio WebGLRenderer with software-WebGL safety and mobile DPR cap.
 */
export function createStudioRenderer(
  container: HTMLElement,
  isSoftwareGl: boolean,
  alpha = true
): THREE.WebGLRenderer {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || 480;
  const metrics = getResponsiveCameraMetrics(width);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha,
    powerPreference: 'high-performance',
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, metrics.pixelRatioCap)
  );
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(width, height);

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  return renderer;
}

/**
 * Generates procedural RoomEnvironment reflections for realistic metals & glass.
 */
export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();
  return envRT;
}

/**
 * Standard 3-point gallery lighting tailored for either warm ivory or dark charcoal stages.
 */
export function addStudioLighting(
  scene: THREE.Scene,
  variant: 'light' | 'dark',
  isSoftwareGl: boolean
): void {
  if (variant === 'light') {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8cbb8, 1.05);
    hemi.position.set(0, 12, 0);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff5e6, 1.85);
    key.position.set(5.5, 7.5, 6.2);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 26;
      const d = 6.5;
      key.shadow.camera.left = -d;
      key.shadow.camera.right = d;
      key.shadow.camera.top = d;
      key.shadow.camera.bottom = -d;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xf1d2b6, 0.95);
    rim.position.set(-5.5, 3.2, -4.5);
    scene.add(rim);
  } else {
    const hemi = new THREE.HemisphereLight(0xf5f1e9, 0x26211c, 0.72);
    hemi.position.set(0, 12, 0);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1dc, 2.05);
    key.position.set(5.2, 7.0, 5.5);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const bronzeFill = new THREE.DirectionalLight(0xb69a78, 1.05);
    bronzeFill.position.set(-5.0, 2.8, 3.2);
    scene.add(bronzeFill);

    const accentRim = new THREE.DirectionalLight(0xf15a35, 0.95);
    accentRim.position.set(-3.5, 3.5, -5.2);
    scene.add(accentRim);
  }
}

/**
 * Fence-synced frame scheduler for software WebGL so SwiftShader never stalls UI interaction.
 */
export function createAfterDrawPacer(
  renderer: THREE.WebGLRenderer,
  isDisposedFn: () => boolean,
  setTimerId: (id: number) => void,
  delayMs = 80
): (cb: () => void) => void {
  return (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      setTimerId(window.setTimeout(cb, Math.max(90, delayMs)));
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (isDisposedFn()) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        setTimerId(window.setTimeout(poll, 6));
      } else {
        if (sync) gl.deleteSync(sync);
        setTimerId(window.setTimeout(cb, delayMs));
      }
    };
    setTimerId(window.setTimeout(poll, 6));
  };
}

/**
 * Safely disposes all geometries, materials, and textures owned by a Three.js scene.
 */
export function disposeSceneResources(
  scene: THREE.Scene,
  extraTextures: THREE.Texture[] = [],
  envRT?: THREE.WebGLRenderTarget | null
): void {
  extraTextures.forEach((t) => t.dispose());
  if (envRT) envRT.dispose();

  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();

  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
      mesh.geometry.dispose();
      disposedGeos.add(mesh.geometry);
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => {
        if (m && !disposedMats.has(m)) {
          m.dispose();
          disposedMats.add(m);
        }
      });
    } else if (mat && !disposedMats.has(mat)) {
      mat.dispose();
      disposedMats.add(mat);
    }
  });
}

/**
 * Viewport proximity gate so below-the-fold WebGL scenes mount seamlessly as the user approaches
 * and release their WebGL context when scrolled far away (prevents mobile WebGL context exhaustion).
 */
export function useViewportWebGLGate(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '420px 0px'
): boolean {
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShouldMount(entry.isIntersecting);
      },
      { rootMargin, threshold: 0.01 }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return shouldMount;
}
