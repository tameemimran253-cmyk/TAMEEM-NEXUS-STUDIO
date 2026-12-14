import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createContactShadowTexture,
  createGlassHUDTexture,
  createInterfaceCardTexture,
  createLaptopScreenTexture,
  createPhoneScreenTexture,
} from './proceduralTextures';
import { buildHeroSmartphone, createRoundedRectShape } from './studioPrimitives';
import {
  buildDesktopMonitor,
  buildFloatingLaptop,
  buildGlassInterfacePanel,
} from './builders/FloatingDevices';
import {
  addStudioLighting,
  applyStudioEnvironment,
  createAfterDrawPacer,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeSceneResources,
  getResponsiveCameraMetrics,
  useViewportWebGLGate,
} from './webglUtils';

export type ActiveServiceKey = 'web-dev' | 'app-dev' | 'automation' | 'ai-solutions';

export interface WorkstationPreviewSelection {
  id: string;
  label: string;
  summary: string;
}

interface ServiceShowcase3DProps {
  activeService: ActiveServiceKey;
  onSelectPreview?: (preview: WorkstationPreviewSelection | null) => void;
}

const _mouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _pulsePoint = new THREE.Vector3();

/**
 * Upgraded Real-Time 3D Service Workstation & Capability Showcase:
 * - Web Development: Floating 3D Workstation with desktop monitor, floating laptop,
 *   browser preview card, and clickable layered design/code panes.
 * - App Development: Multi-device floating 3D smartphones + companion glass UI screens.
 * - Software Automation: Connected 3D workflow blocks & curved animated data conduits.
 * - AI Agent Services: Faceted obsidian core, orbital rings, and floating conversational panels.
 */
export const ServiceShowcase3D: React.FC<ServiceShowcase3DProps> = ({
  activeService,
  onSelectPreview,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const shouldMountWebGL = useViewportWebGLGate(wrapperRef, '420px 0px');

  const activeServiceRef = useRef<ActiveServiceKey>(activeService);
  const onSelectPreviewRef = useRef(onSelectPreview);
  const focusedPreviewIdRef = useRef<string | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    activeServiceRef.current = activeService;
    focusedPreviewIdRef.current = null;
    onSelectPreviewRef.current?.(null);
  }, [activeService]);

  useEffect(() => {
    onSelectPreviewRef.current = onSelectPreview;
  }, [onSelectPreview]);

  useEffect(() => {
    if (!shouldMountWebGL) return;
    const container = canvasHostRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(container, isSoftwareGl, true);
    } catch {
      setFallbackMode(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeae3d8);
    scene.fog = new THREE.FogExp2(0xeae3d8, 0.03);

    const w0 = container.clientWidth || 640;
    const h0 = container.clientHeight || 420;
    let metrics = getResponsiveCameraMetrics(w0);

    const camera = new THREE.PerspectiveCamera(metrics.fov, w0 / h0, 0.1, 55);
    camera.position.set(0, 0.25, 7.1 * metrics.distanceMultiplier);

    const envRT = applyStudioEnvironment(renderer, scene);
    addStudioLighting(scene, 'light', isSoftwareGl);

    const shadowTex = createContactShadowTexture();
    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 3.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.set(0, -1.9, 0);
    scene.add(shadowFloor);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const texWeb = createInterfaceCardTexture('card-web', maxAniso);
    const texCode = createInterfaceCardTexture('card-code', maxAniso);
    const texUI = createInterfaceCardTexture('card-ui', maxAniso);
    const texAI = createInterfaceCardTexture('card-ai', maxAniso);
    const texPhone = createPhoneScreenTexture(maxAniso);
    const texLaptop = createLaptopScreenTexture(maxAniso);
    const texGlassHud = createGlassHUDTexture('Design Tokens', 'Original Demo UI', '#F15A35', maxAniso);

    const ownedTextures = [shadowTex, texWeb, texCode, texUI, texAI, texPhone, texLaptop, texGlassHud];

    const charcoalMetal = new THREE.MeshPhysicalMaterial({
      color: 0x1b1a18,
      metalness: 0.85,
      roughness: 0.26,
      clearcoat: 0.4,
    });
    const bronzeMetal = new THREE.MeshPhysicalMaterial({
      color: 0xb69a78,
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.75,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: 0xf5f1e9,
      roughness: 0.48,
      metalness: 0.08,
    });
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf15a35,
      emissive: new THREE.Color(0xf15a35),
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.35,
    });

    const stageRoot = new THREE.Group();
    stageRoot.scale.setScalar(metrics.stageScale);
    scene.add(stageRoot);

    const clickablePreviews: {
      id: string;
      service: ActiveServiceKey;
      obj: THREE.Object3D;
      basePos: THREE.Vector3;
      meta: WorkstationPreviewSelection;
    }[] = [];
    const hitTargets: THREE.Object3D[] = [];
    const invisibleMat = new THREE.MeshBasicMaterial({ visible: false });

    const registerPreview = (
      id: string,
      service: ActiveServiceKey,
      obj: THREE.Object3D,
      hitSize: [number, number, number],
      meta: WorkstationPreviewSelection
    ) => {
      const hit = new THREE.Mesh(new THREE.BoxGeometry(...hitSize), invisibleMat);
      hit.layers.set(1);
      hit.userData.previewId = id;
      hit.userData.serviceKey = service;
      obj.add(hit);
      hitTargets.push(hit);
      clickablePreviews.push({ id, service, obj, basePos: obj.position.clone(), meta });
    };

    // =========================================================================
    // 1. WEB DEVELOPMENT — Floating 3D Workstation (Monitor + Laptop + Clickable Previews)
    // =========================================================================
    const webGroup = new THREE.Group();
    const monitor = buildDesktopMonitor(texWeb, isSoftwareGl);
    monitor.scale.setScalar(0.86);
    monitor.position.set(-0.22, 0.08, -0.22);
    webGroup.add(monitor);
    registerPreview('web-monitor', 'web-dev', monitor, [3.1, 2.1, 0.45], {
      id: 'web-monitor',
      label: 'Desktop Browser Concept',
      summary: 'Original responsive editorial web concept engineered for clarity, speed, and 3D depth.',
    });

    const miniLaptop = buildFloatingLaptop(texLaptop, isSoftwareGl);
    miniLaptop.scale.setScalar(0.56);
    miniLaptop.position.set(1.68, -0.78, 0.52);
    miniLaptop.rotation.set(0.16, -0.42, 0.02);
    webGroup.add(miniLaptop);
    registerPreview('web-laptop', 'web-dev', miniLaptop, [2.6, 1.8, 1.6], {
      id: 'web-laptop',
      label: 'Full-Stack Engineering Workspace',
      summary: 'TypeScript frontend architecture paired with Express backend APIs and live deployment workflows.',
    });

    const webGlassCard = buildGlassInterfacePanel(texGlassHud, 1.48, 0.96, isSoftwareGl);
    webGlassCard.position.set(-1.72, 0.95, 0.65);
    webGlassCard.rotation.y = 0.28;
    webGroup.add(webGlassCard);
    registerPreview('web-tokens', 'web-dev', webGlassCard, [1.55, 1.05, 0.25], {
      id: 'web-tokens',
      label: 'Design System & UI Components',
      summary: 'Modular typography, color hierarchy, and accessible interaction components built for scale.',
    });

    stageRoot.add(webGroup);

    // =========================================================================
    // 2. APP DEVELOPMENT — Three Staggered Smartphones + Companion Floating Screen
    // =========================================================================
    const appGroup = new THREE.Group();
    const mainPhone = buildHeroSmartphone(texPhone, isSoftwareGl);
    mainPhone.scale.setScalar(0.82);
    mainPhone.position.set(0, 0.04, 0.35);
    appGroup.add(mainPhone);
    registerPreview('app-primary', 'app-dev', mainPhone, [1.7, 3.4, 0.4], {
      id: 'app-primary',
      label: 'Flagship Mobile App Screen',
      summary: 'Original mobile product concept demonstrating dark OLED contrast and fluid gesture hierarchy.',
    });

    const leftPhone = buildHeroSmartphone(texPhone, isSoftwareGl);
    leftPhone.scale.setScalar(0.66);
    leftPhone.position.set(-1.62, -0.14, -0.42);
    leftPhone.rotation.set(0.06, 0.36, 0.07);
    appGroup.add(leftPhone);
    registerPreview('app-secondary', 'app-dev', leftPhone, [1.7, 3.4, 0.4], {
      id: 'app-secondary',
      label: 'Cross-Platform iOS & Android Views',
      summary: 'Shared component contracts across iOS and Android with offline-resilient cloud sync.',
    });

    const rightPhone = buildHeroSmartphone(texPhone, isSoftwareGl);
    rightPhone.scale.setScalar(0.66);
    rightPhone.position.set(1.62, 0.16, -0.34);
    rightPhone.rotation.set(-0.05, -0.34, -0.06);
    appGroup.add(rightPhone);

    stageRoot.add(appGroup);

    // =========================================================================
    // 3. SOFTWARE AUTOMATION — Connected Workflow Nodes & Animated Data Pathways
    // =========================================================================
    const autoGroup = new THREE.Group();
    const nodePositions = [
      new THREE.Vector3(-1.85, 0.45, 0.2),
      new THREE.Vector3(-0.25, 0.95, -0.2),
      new THREE.Vector3(-0.1, -0.78, 0.45),
      new THREE.Vector3(1.78, 0.08, 0.1),
    ];
    const nodeMaterials = [charcoalMetal, ivoryMat, bronzeMetal, charcoalMetal];
    const nodeGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.82, 0.62, 0.12), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
    }).center();

    const nodeMeshes: THREE.Group[] = [];
    nodePositions.forEach((pos, idx) => {
      const nodeWrap = new THREE.Group();
      const body = new THREE.Mesh(nodeGeo, nodeMaterials[idx]);
      body.castShadow = !isSoftwareGl;
      nodeWrap.add(body);
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.04, 0.04),
        idx === 0 || idx === 3 ? orangeMat : bronzeMetal
      );
      strip.position.set(0, 0.22, 0.15);
      nodeWrap.add(strip);
      nodeWrap.position.copy(pos);
      autoGroup.add(nodeWrap);
      nodeMeshes.push(nodeWrap);
    });

    const conduitDefs: [number, number][] = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ];
    const curves: THREE.CatmullRomCurve3[] = [];
    const pulses: { mesh: THREE.Mesh; curveIndex: number; offset: number; speed: number }[] = [];
    const pulseGeo = new THREE.SphereGeometry(0.068, 16, 16);

    conduitDefs.forEach(([fromIdx, toIdx], cIdx) => {
      const a = nodePositions[fromIdx];
      const b = nodePositions[toIdx];
      const mid = new THREE.Vector3().lerpVectors(a, b, 0.5);
      mid.z += cIdx % 2 === 0 ? 0.42 : -0.35;
      mid.y += cIdx % 2 === 0 ? 0.18 : -0.18;
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      curves.push(curve);
      autoGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.024, 10, false), bronzeMetal));
      const pulseMesh = new THREE.Mesh(pulseGeo, orangeMat);
      autoGroup.add(pulseMesh);
      pulses.push({ mesh: pulseMesh, curveIndex: cIdx, offset: cIdx * 0.27, speed: 0.42 + cIdx * 0.05 });
    });

    stageRoot.add(autoGroup);

    // =========================================================================
    // 4. AI AGENT SERVICES — Faceted Core + Floating Conversational Panels
    // =========================================================================
    const aiGroup = new THREE.Group();
    const aiCoreGroup = new THREE.Group();
    const innerOct = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), charcoalMetal);
    const outerCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.76, 1),
      new THREE.MeshBasicMaterial({ color: 0xb69a78, wireframe: true, transparent: true, opacity: 0.55 })
    );
    const orbitalRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.022, 16, 72), bronzeMetal);
    orbitalRing.rotation.x = Math.PI / 2.6;
    const accentOrb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), orangeMat);
    accentOrb.position.set(1.18, 0, 0);
    orbitalRing.add(accentOrb);
    aiCoreGroup.add(innerOct, outerCage, orbitalRing);
    aiGroup.add(aiCoreGroup);

    const aiMainPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 1.24, 0.045),
      [
        bronzeMetal,
        bronzeMetal,
        bronzeMetal,
        bronzeMetal,
        new THREE.MeshStandardMaterial({
          map: texAI,
          roughness: 0.22,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: texAI,
          emissiveIntensity: 0.24,
        }),
        charcoalMetal,
      ]
    );
    aiMainPanel.position.set(1.22, 0.42, 0.72);
    aiMainPanel.rotation.y = -0.28;
    aiGroup.add(aiMainPanel);

    const aiSidePanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.92, 0.04),
      [
        bronzeMetal,
        bronzeMetal,
        bronzeMetal,
        bronzeMetal,
        new THREE.MeshStandardMaterial({ map: texCode, roughness: 0.24 }),
        charcoalMetal,
      ]
    );
    aiSidePanel.position.set(-1.35, -0.46, 0.58);
    aiSidePanel.rotation.y = 0.28;
    aiGroup.add(aiSidePanel);

    stageRoot.add(aiGroup);

    const groupsMap: Record<ActiveServiceKey, THREE.Group> = {
      'web-dev': webGroup,
      'app-dev': appGroup,
      automation: autoGroup,
      'ai-solutions': aiGroup,
    };

    (Object.keys(groupsMap) as ActiveServiceKey[]).forEach((k) => {
      const isInit = k === activeServiceRef.current;
      groupsMap[k].visible = isInit;
      groupsMap[k].scale.setScalar(isInit ? 1 : 0.001);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    _raycaster.layers.set(1);

    const pointer = { tx: 0, ty: 0, sx: 0, sy: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.ty = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _mouse.set(pointer.tx, pointer.ty);
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      _mouse.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      _raycaster.setFromCamera(_mouse, camera);
      const activeHits = hitTargets.filter(
        (h) => h.userData.serviceKey === activeServiceRef.current
      );
      const hits = _raycaster.intersectObjects(activeHits, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.previewId as string;
        const nextId = focusedPreviewIdRef.current === hitId ? null : hitId;
        focusedPreviewIdRef.current = nextId;
        const found = clickablePreviews.find((p) => p.id === nextId);
        onSelectPreviewRef.current?.(found ? found.meta : null);
      } else if (focusedPreviewIdRef.current) {
        focusedPreviewIdRef.current = null;
        onSelectPreviewRef.current?.(null);
      }
    };

    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };

    const onResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      metrics = getResponsiveCameraMetrics(w);
      camera.fov = metrics.fov;
      camera.aspect = w / h;
      camera.position.z = 7.1 * metrics.distanceMultiplier;
      camera.updateProjectionMatrix();
      stageRoot.scale.setScalar(metrics.stageScale);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, metrics.pixelRatioCap)
      );
      renderer.setSize(w, h);
    };

    let isVisible = true;
    let isDisposed = false;
    let frameId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !isDisposed && !frameId) {
          clock.getDelta();
          tick();
        }
      },
      { threshold: 0.04 }
    );
    observer.observe(container);

    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    const afterDraw = createAfterDrawPacer(
      renderer,
      () => isDisposed,
      (id) => {
        frameId = id;
      },
      85
    );

    const clock = new THREE.Clock();

    function tick() {
      if (isDisposed) return;
      if (!isVisible || document.visibilityState === 'hidden') {
        frameId = 0;
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const motion = prefersReducedMotion ? 0.1 : 1.0;

      pointer.sx = THREE.MathUtils.damp(pointer.sx, pointer.tx, 5.5, dt);
      pointer.sy = THREE.MathUtils.damp(pointer.sy, pointer.ty, 5.5, dt);

      const currentKey = activeServiceRef.current;
      (Object.keys(groupsMap) as ActiveServiceKey[]).forEach((k) => {
        const g = groupsMap[k];
        const targetScale = k === currentKey ? 1 : 0.001;
        const nextScale = THREE.MathUtils.damp(g.scale.x, targetScale, 7.5, dt);
        g.scale.setScalar(nextScale);
        g.visible = nextScale > 0.015;

        if (g.visible) {
          g.rotation.y = THREE.MathUtils.damp(
            g.rotation.y,
            pointer.sx * 0.34 + Math.sin(t * 0.45) * 0.14 * motion,
            5.0,
            dt
          );
          g.rotation.x = THREE.MathUtils.damp(
            g.rotation.x,
            -pointer.sy * 0.2 + Math.cos(t * 0.4) * 0.04 * motion,
            5.0,
            dt
          );
          g.position.y = Math.sin(t * 0.85) * 0.08 * motion;
        }
      });

      // Bring clicked workstation preview forward smoothly
      const focusedId = focusedPreviewIdRef.current;
      for (let i = 0; i < clickablePreviews.length; i++) {
        const cp = clickablePreviews[i];
        if (cp.service !== currentKey) continue;
        const isFocused = cp.id === focusedId;
        const targetZ = isFocused ? cp.basePos.z + 1.05 : cp.basePos.z;
        const bobY =
          cp.basePos.y +
          (isFocused ? 0.12 : Math.sin(t * 1.05 + i * 1.3) * 0.06 * motion);
        cp.obj.position.z = THREE.MathUtils.damp(cp.obj.position.z, targetZ, 6.2, dt);
        cp.obj.position.y = THREE.MathUtils.damp(cp.obj.position.y, bobY, 6.2, dt);
      }

      if (autoGroup.visible) {
        nodeMeshes.forEach((n, idx) => {
          n.position.y = nodePositions[idx].y + Math.sin(t * 1.1 + idx * 1.3) * 0.05 * motion;
        });
        pulses.forEach((p) => {
          const u = (t * p.speed * motion + p.offset) % 1;
          curves[p.curveIndex].getPointAt(u, _pulsePoint);
          p.mesh.position.copy(_pulsePoint);
        });
      }

      if (aiGroup.visible) {
        innerOct.rotation.y = t * 0.4 * motion;
        outerCage.rotation.x = -t * 0.25 * motion;
        outerCage.rotation.y = -t * 0.32 * motion;
        orbitalRing.rotation.z = t * 0.65 * motion;
        aiMainPanel.position.y = 0.42 + Math.sin(t * 0.9) * 0.07 * motion;
        aiSidePanel.position.y = -0.46 + Math.cos(t * 1.05) * 0.07 * motion;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && isVisible && !isDisposed && !frameId) {
        clock.getDelta();
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      disposeSceneResources(scene, ownedTextures, envRT);
      renderer.dispose();
    };
  }, [shouldMountWebGL]);

  if (fallbackMode) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#EAE3D8] p-8 text-center">
        <p className="text-sm text-[#57524A]">Interactive 3D service preview unavailable on this device.</p>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="w-full h-full">
      <div
        ref={canvasHostRef}
        className="w-full h-full cursor-grab active:cursor-grabbing select-none touch-pan-y"
        aria-label={`Interactive 3D workstation visualization for ${activeService}`}
        role="img"
      />
    </div>
  );
};
