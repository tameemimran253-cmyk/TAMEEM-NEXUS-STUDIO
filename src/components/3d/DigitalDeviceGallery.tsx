import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import {
  buildAllGalleryObjects,
  GALLERY_OBJECTS_SPEC,
  GalleryObjectKey,
} from './builders/GalleryObjects';
import {
  createContactShadowTexture,
  createCPUHeatspreaderTexture,
  createGlassHUDTexture,
  createLaptopScreenTexture,
  createPhoneScreenTexture,
} from './proceduralTextures';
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

/**
 * PREMIUM 3D OBJECT GALLERY (Objects A through H):
 * Independent real-time Three.js artifacts with drag-to-orbit rotation,
 * smooth damped transitions, realistic RoomEnvironment reflections, and mobile touch support.
 */
export const DigitalDeviceGallery: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const shouldMountWebGL = useViewportWebGLGate(sectionRef, '420px 0px');

  const [activeKey, setActiveKey] = useState<GalleryObjectKey>('chrome-sphere');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const activeKeyRef = useRef<GalleryObjectKey>('chrome-sphere');
  const dragRotationRef = useRef({ rx: 0, ry: 0, targetRx: 0, targetRy: 0 });

  useEffect(() => {
    activeKeyRef.current = activeKey;
    dragRotationRef.current.targetRx = 0;
    dragRotationRef.current.targetRy = 0;
  }, [activeKey]);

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
      setWebglUnavailable(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeae3d8);
    scene.fog = new THREE.FogExp2(0xeae3d8, 0.03);

    const w0 = container.clientWidth || window.innerWidth;
    const h0 = container.clientHeight || 480;
    let metrics = getResponsiveCameraMetrics(w0);

    const camera = new THREE.PerspectiveCamera(metrics.fov, w0 / h0, 0.1, 60);
    camera.position.set(0, 0.25, 6.2 * metrics.distanceMultiplier);

    const envRT = applyStudioEnvironment(renderer, scene);
    addStudioLighting(scene, 'light', isSoftwareGl);

    const shadowTex = createContactShadowTexture();
    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 3.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.set(0, -1.92, 0);
    scene.add(shadowFloor);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const phoneTex = createPhoneScreenTexture(maxAniso);
    const laptopTex = createLaptopScreenTexture(maxAniso);
    const cpuTex = createCPUHeatspreaderTexture(maxAniso);
    const hudTex1 = createGlassHUDTexture('Spatial UI Deck', 'Gallery Artifact H', '#F15A35', maxAniso);
    const hudTex2 = createGlassHUDTexture('Glass Telemetry', 'Layer 02', '#B69A78', maxAniso);
    const hudTex3 = createGlassHUDTexture('Modular System', 'Layer 03', '#F5F1E9', maxAniso);

    const ownedTextures = [shadowTex, phoneTex, laptopTex, cpuTex, hudTex1, hudTex2, hudTex3];

    const stageRoot = new THREE.Group();
    stageRoot.scale.setScalar(metrics.stageScale);
    scene.add(stageRoot);

    const objectsMap = buildAllGalleryObjects(
      { phoneTex, laptopTex, cpuTex, hudTex1, hudTex2, hudTex3 },
      isSoftwareGl
    );

    const keys = Object.keys(objectsMap) as GalleryObjectKey[];
    keys.forEach((k) => {
      const entry = objectsMap[k];
      const isInit = k === activeKeyRef.current;
      entry.group.visible = isInit;
      entry.group.scale.setScalar(isInit ? 1 : 0.001);
      stageRoot.add(entry.group);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Drag-to-orbit + subtle cursor parallax (supports both mouse and touch)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    const hoverPtr = { tx: 0, ty: 0, sx: 0, sy: 0 };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width && rect.height) {
        hoverPtr.tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        hoverPtr.ty = Math.max(-1, Math.min(1, -((e.clientY - rect.top) / rect.height) * 2 + 1));
      }
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragRotationRef.current.targetRy += dx * 0.011;
      dragRotationRef.current.targetRx = Math.max(
        -0.85,
        Math.min(0.85, dragRotationRef.current.targetRx + dy * 0.009)
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoverPtr.tx = 0;
      hoverPtr.ty = 0;
    };

    const onResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 480;
      metrics = getResponsiveCameraMetrics(w);
      camera.fov = metrics.fov;
      camera.aspect = w / h;
      camera.position.z = 6.2 * metrics.distanceMultiplier;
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

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      frameId = 0;
    };
    const onContextRestored = () => {
      if (!isDisposed) tick();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !isDisposed && !frameId) {
          clock.getDelta();
          tick();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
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
      const elapsed = clock.getElapsedTime();
      const motion = prefersReducedMotion ? 0.12 : 1.0;

      hoverPtr.sx = THREE.MathUtils.damp(hoverPtr.sx, hoverPtr.tx, 5.0, dt);
      hoverPtr.sy = THREE.MathUtils.damp(hoverPtr.sy, hoverPtr.ty, 5.0, dt);

      const dr = dragRotationRef.current;
      dr.rx = THREE.MathUtils.damp(dr.rx, dr.targetRx, 6.5, dt);
      dr.ry = THREE.MathUtils.damp(dr.ry, dr.targetRy, 6.5, dt);

      stageRoot.rotation.y = dr.ry + hoverPtr.sx * 0.25;
      stageRoot.rotation.x = dr.rx - hoverPtr.sy * 0.16;
      stageRoot.position.y = Math.sin(elapsed * 0.85) * 0.07 * motion;

      const current = activeKeyRef.current;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const entry = objectsMap[k];
        const targetScale = k === current ? 1 : 0.001;
        const nextScale = THREE.MathUtils.damp(entry.group.scale.x, targetScale, 7.5, dt);
        entry.group.scale.setScalar(nextScale);
        entry.group.visible = nextScale > 0.015;
        if (entry.group.visible) {
          entry.animate(elapsed, dt, motion);
        }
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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeSceneResources(scene, ownedTextures, envRT);
      renderer.dispose();
    };
  }, [shouldMountWebGL]);

  const activeSpec =
    GALLERY_OBJECTS_SPEC.find((item) => item.id === activeKey) || GALLERY_OBJECTS_SPEC[0];

  const handleResetRotation = () => {
    dragRotationRef.current.targetRx = 0;
    dragRotationRef.current.targetRy = 0;
  };

  return (
    <section
      id="object-gallery-3d"
      ref={sectionRef}
      className="relative py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#EAE3D8] text-[#171717] border-t border-[#171717]/10"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#171717]/12">
          <div className="lg:col-span-7 space-y-3 gsap-reveal">
            <p className="text-xs font-mono-code tracking-[0.22em] uppercase text-[#8A6F50]">
              Interactive Artifact Exhibition · Objects A – H
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#171717] leading-[1.04] tracking-tight">
              Premium 3D Material &amp; Object Gallery.
            </h2>
          </div>
          <div className="lg:col-span-5 gsap-reveal">
            <p className="text-sm sm:text-base text-[#4A453E] leading-relaxed">
              Inspect eight independent real-time Three.js studies—from mirror-chrome reflections and refractive glass to hardware processors and floating glass interfaces. Drag directly on the canvas to rotate.
            </p>
          </div>
        </div>

        {/* Main Gallery Grid: 3D Stage + Artifact Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive 3D Canvas Stage */}
          <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[#171717]/12 bg-[#EAE3D8]">
            <div className="relative h-[400px] sm:h-[470px] lg:h-[520px] w-full">
              {webglUnavailable ? (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <p className="text-sm text-[#57524A]">
                    Interactive 3D Object Gallery requires WebGL.
                  </p>
                </div>
              ) : (
                <div
                  ref={canvasHostRef}
                  className="w-full h-full select-none touch-none cursor-grab active:cursor-grabbing"
                  aria-label={`Interactive 3D artifact ${activeSpec.letter}: ${activeSpec.title}`}
                  role="img"
                />
              )}

              {/* Top-right subtle reset rotation button */}
              <button
                type="button"
                onClick={handleResetRotation}
                aria-label="Reset 3D object orientation"
                className="absolute top-4 right-4 z-10 p-2.5 min-w-[44px] min-h-[44px] rounded-lg bg-[#FAF7F2]/92 border border-[#171717]/14 text-[#171717] hover:border-[#F15A35] hover:text-[#F15A35] transition-colors flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Clean bottom artifact label */}
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between pointer-events-none text-xs font-mono-code text-[#57524A]">
                <span>
                  OBJECT {activeSpec.letter} · {activeSpec.title.toUpperCase()}
                </span>
                <span className="hidden sm:inline">Drag to orbit 360°</span>
              </div>
            </div>
          </div>

          {/* Right Column: Active Artifact Editorial Spec + 8-Item Selector Grid */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-5 rounded-2xl bg-[#F5F1E9] border border-[#171717]/12 p-6 sm:p-7">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-mono-code uppercase tracking-wider text-[#F15A35]">
                  Artifact {activeSpec.letter} of H
                </span>
                <span className="text-[11px] font-mono-code text-[#8A6F50]">
                  Real-Time WebGL
                </span>
              </div>

              <h3 className="font-editorial text-3xl text-[#171717] leading-tight">
                {activeSpec.title}
              </h3>

              <p className="text-xs font-mono-code text-[#6E675E] pb-3 border-b border-[#171717]/10">
                {activeSpec.materialNote}
              </p>

              <p className="text-sm text-[#4A453E] leading-relaxed">
                {activeSpec.description}
              </p>
            </div>

            {/* 8-Object Selector Matrix (A-H) */}
            <div className="space-y-2.5 pt-2">
              <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#756C60]">
                Select 3D Artifact
              </p>
              <div className="grid grid-cols-2 gap-2">
                {GALLERY_OBJECTS_SPEC.map((item) => {
                  const isSel = item.id === activeKey;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveKey(item.id)}
                      className={`text-left px-3 py-2.5 min-h-[44px] rounded-xl border text-xs transition-colors cursor-pointer flex items-center gap-2 ${
                        isSel
                          ? 'bg-[#171717] text-[#F5F1E9] border-[#171717] font-medium'
                          : 'bg-[#FAF7F2] text-[#35322D] border-[#171717]/10 hover:border-[#B69A78]'
                      }`}
                    >
                      <span
                        className={`font-mono-code text-[11px] shrink-0 ${
                          isSel ? 'text-[#F15A35]' : 'text-[#8A6F50]'
                        }`}
                      >
                        {item.letter}
                      </span>
                      <span className="truncate">{item.title.replace('Floating ', '').replace('Interactive ', '')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
