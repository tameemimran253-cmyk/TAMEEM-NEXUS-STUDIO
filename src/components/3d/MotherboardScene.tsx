import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, Check, X } from 'lucide-react';
import {
  buildMotherboardModel,
  MOTHERBOARD_COMPONENTS,
  MotherboardComponentId,
} from './builders/MotherboardModel';
import {
  createCPUHeatspreaderTexture,
  createMotherboardPCBTexture,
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

const _mouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _lookCurrent = new THREE.Vector3();

/**
 * SCENE 03 — HARDWARE TECHNOLOGY: Interactive 3D Motherboard Experience
 * Visitors can click/tap CPU, GPU, RAM, VRM Cooling, or Circuit Pathways directly in 3D
 * (or via the bottom hotspot dock) to smoothly zoom the camera in, trigger animated circuit pulses,
 * inspect component specifications, and return to the full motherboard view.
 */
export const MotherboardScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const shouldMountWebGL = useViewportWebGLGate(sectionRef, '420px 0px');

  const [selectedId, setSelectedId] = useState<MotherboardComponentId | null>(null);
  const [hoveredId, setHoveredId] = useState<MotherboardComponentId | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const selectedRef = useRef<MotherboardComponentId | null>(null);
  const hoveredRef = useRef<MotherboardComponentId | null>(null);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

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
    scene.background = new THREE.Color(0x141312);
    scene.fog = new THREE.FogExp2(0x141312, 0.045);

    const w0 = container.clientWidth || window.innerWidth;
    const h0 = container.clientHeight || 540;
    let metrics = getResponsiveCameraMetrics(w0);

    const camera = new THREE.PerspectiveCamera(metrics.fov, w0 / h0, 0.1, 60);
    camera.position.set(0, 3.6 * metrics.distanceMultiplier, 5.4 * metrics.distanceMultiplier);
    _lookCurrent.set(0, 0, 0);

    const envRT = applyStudioEnvironment(renderer, scene);
    addStudioLighting(scene, 'dark', isSoftwareGl);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const pcbTextures = createMotherboardPCBTexture(maxAniso);
    const cpuTexture = createCPUHeatspreaderTexture(maxAniso);
    const motherboard = buildMotherboardModel(pcbTextures, cpuTexture, isSoftwareGl);
    motherboard.group.scale.setScalar(metrics.stageScale);
    scene.add(motherboard.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    _raycaster.layers.set(1);

    const pointer = { tx: 0, ty: 0, sx: 0, sy: 0 };
    let lastRay = 0;
    let isVisible = true;
    let isDisposed = false;
    let frameId = 0;

    const updateMouse = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      pointer.ty = Math.max(-1, Math.min(1, -((clientY - rect.top) / rect.height) * 2 + 1));
      _mouse.set(pointer.tx, pointer.ty);
    };

    const onPointerMove = (e: PointerEvent) => {
      updateMouse(e.clientX, e.clientY);
      const now = performance.now();
      if (now - lastRay < 45) return;
      lastRay = now;

      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObjects(motherboard.hitTargets, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.componentId as MotherboardComponentId) : null;
      if (hitId !== hoveredRef.current) {
        hoveredRef.current = hitId;
        setHoveredId(hitId);
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      updateMouse(e.clientX, e.clientY);
      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObjects(motherboard.hitTargets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.componentId as MotherboardComponentId;
        setSelectedId((prev) => (prev === hitId ? null : hitId));
      }
    };

    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      if (hoveredRef.current) {
        hoveredRef.current = null;
        setHoveredId(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 540;
      metrics = getResponsiveCameraMetrics(w);
      camera.fov = metrics.fov;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      motherboard.group.scale.setScalar(metrics.stageScale);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, metrics.pixelRatioCap)
      );
      renderer.setSize(w, h);
    };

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

    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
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

      pointer.sx = THREE.MathUtils.damp(pointer.sx, pointer.tx, 5.2, dt);
      pointer.sy = THREE.MathUtils.damp(pointer.sy, pointer.ty, 5.2, dt);

      const sel = selectedRef.current;
      const spec = sel ? MOTHERBOARD_COMPONENTS.find((c) => c.id === sel) : null;

      if (spec) {
        const zoomScale = metrics.isCompact ? 1.24 : 1.0;
        _camGoal.set(
          spec.cameraPos[0] * zoomScale + pointer.sx * 0.28,
          spec.cameraPos[1] * zoomScale + pointer.sy * 0.2,
          spec.cameraPos[2] * zoomScale
        );
        _lookGoal.set(
          spec.lookTarget[0] * metrics.stageScale,
          spec.lookTarget[1] * metrics.stageScale * 0.65,
          spec.lookTarget[2]
        );
      } else {
        _camGoal.set(
          pointer.sx * 0.85,
          3.45 * metrics.distanceMultiplier + pointer.sy * 0.35,
          5.35 * metrics.distanceMultiplier
        );
        _lookGoal.set(0, -0.08, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.6, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.6, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.6, dt);

      _lookCurrent.x = THREE.MathUtils.damp(_lookCurrent.x, _lookGoal.x, 5.0, dt);
      _lookCurrent.y = THREE.MathUtils.damp(_lookCurrent.y, _lookGoal.y, 5.0, dt);
      _lookCurrent.z = THREE.MathUtils.damp(_lookCurrent.z, _lookGoal.z, 5.0, dt);
      camera.lookAt(_lookCurrent);

      // Subtle sculptural board float when in overview mode
      const boardRotY = sel
        ? 0.04
        : 0.06 + Math.sin(elapsed * 0.32) * 0.1 * motion + pointer.sx * 0.14;
      const boardRotX = sel ? -0.58 : -0.64 - pointer.sy * 0.08;
      motherboard.group.rotation.y = THREE.MathUtils.damp(motherboard.group.rotation.y, boardRotY, 4.2, dt);
      motherboard.group.rotation.x = THREE.MathUtils.damp(motherboard.group.rotation.x, boardRotX, 4.2, dt);
      motherboard.group.position.y = Math.sin(elapsed * 0.72) * 0.05 * motion;

      motherboard.update(elapsed, dt, motion, sel, hoveredRef.current);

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
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeSceneResources(scene, [pcbTextures.map, pcbTextures.emissiveMap, cpuTexture], envRT);
      renderer.dispose();
    };
  }, [shouldMountWebGL]);

  const activeSpec = selectedId
    ? MOTHERBOARD_COMPONENTS.find((c) => c.id === selectedId) || null
    : null;

  return (
    <section
      id="hardware-3d"
      ref={sectionRef}
      data-scene-chapter="SCENE 03 — HARDWARE TECHNOLOGY"
      className="relative py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#141312] text-[#F5F1E9] border-t border-[#F5F1E9]/10"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Editorial Chapter Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#F5F1E9]/12">
          <div className="lg:col-span-7 space-y-3 gsap-reveal">
            <p className="text-xs font-mono-code tracking-[0.22em] uppercase text-[#B69A78]">
              Scene 03 · Hardware Technology
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#F5F1E9] leading-[1.04] tracking-tight">
              Precision System Architecture in Real-Time 3D.
            </h2>
          </div>
          <div className="lg:col-span-5 gsap-reveal">
            <p className="text-sm sm:text-base text-[#CFC6B8] leading-relaxed">
              Select the CPU, GPU, RAM modules, VRM cooling array, or circuit pathways directly on the 3D motherboard to inspect how each engineering layer works together.
            </p>
          </div>
        </div>

        {/* Full-Width Interactive 3D Motherboard Stage */}
        <div className="relative rounded-2xl overflow-hidden border border-[#F5F1E9]/12 bg-[#141312]">
          <div className="relative h-[460px] sm:h-[540px] lg:h-[620px] w-full">
            {webglUnavailable ? (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <p className="text-sm text-[#CFC6B8]">
                  Interactive 3D Motherboard preview requires WebGL. Use the component buttons below to explore our system architecture.
                </p>
              </div>
            ) : (
              <div
                ref={canvasHostRef}
                className="w-full h-full select-none touch-pan-y cursor-grab active:cursor-grabbing"
                aria-label="Interactive 3D motherboard with clickable CPU, GPU, RAM, cooling, and circuit hotspots"
                role="img"
              />
            )}

            {/* Top-right Return to Full View button when zoomed into a component */}
            {activeSpec && (
              <div className="absolute top-4 right-4 z-20">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#F5F1E9] text-[#171717] hover:bg-[#F15A35] hover:text-[#FFFFFF] text-xs font-medium tracking-wider uppercase transition-colors inline-flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Full Motherboard View</span>
                </button>
              </div>
            )}

            {/* Floating Component Inspection Panel (positioned bottom-right on desktop, below on narrow screens) */}
            {activeSpec && (
              <div
                role="dialog"
                aria-label={`${activeSpec.title} details`}
                className="hidden md:block absolute right-6 bottom-20 z-20 w-[370px] rounded-2xl bg-[#1D1B19] border border-[#B69A78]/35 p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#F15A35]">
                      {activeSpec.code}
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F5F1E9] mt-1">
                      {activeSpec.title}
                    </h3>
                    <p className="text-xs text-[#B69A78] mt-0.5">{activeSpec.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close component inspection panel"
                    className="p-1.5 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] hover:bg-[#F5F1E9]/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-[#D6CFC4] leading-relaxed">{activeSpec.description}</p>

                <div className="space-y-2 pt-2 border-t border-[#F5F1E9]/12">
                  {activeSpec.specs.map((specLine) => (
                    <div key={specLine} className="flex items-start gap-2 text-xs text-[#EAE3D8]">
                      <Check className="w-3.5 h-3.5 text-[#F15A35] shrink-0 mt-0.5" />
                      <span>{specLine}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Clean Bottom Interactive Hotspot Selector Dock */}
            <div className="absolute bottom-4 left-3 right-3 sm:left-5 sm:right-5 z-20 flex items-center justify-between gap-2">
              <div className="w-full sm:w-auto flex items-center gap-1.5 overflow-x-auto rounded-xl bg-[#0B0B0B]/92 border border-[#F5F1E9]/14 p-1.5">
                {MOTHERBOARD_COMPONENTS.map((comp) => {
                  const isSel = selectedId === comp.id;
                  const isHov = hoveredId === comp.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => setSelectedId(isSel ? null : comp.id)}
                      className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSel
                          ? 'bg-[#F15A35] text-[#FFFFFF] font-medium'
                          : isHov
                          ? 'bg-[#F5F1E9] text-[#171717]'
                          : 'text-[#EAE3D8] hover:bg-[#F5F1E9]/12'
                      }`}
                    >
                      {comp.id.toUpperCase()}
                    </button>
                  );
                })}
              </div>

              <span className="hidden lg:inline text-xs font-mono-code text-[#A69D8F] whitespace-nowrap shrink-0">
                Click any hardware module in 3D to inspect
              </span>
            </div>
          </div>

          {/* Mobile & Small Tablet Details Drawer (keeps 3D stage completely unobstructed on phones) */}
          {activeSpec && (
            <div className="md:hidden p-5 bg-[#1D1B19] border-t border-[#F5F1E9]/12 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#F15A35]">
                    {activeSpec.code}
                  </p>
                  <h3 className="font-editorial text-2xl text-[#F5F1E9] mt-1">
                    {activeSpec.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="px-3 py-1.5 rounded-lg border border-[#F5F1E9]/20 text-xs text-[#EAE3D8] cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <p className="text-sm text-[#D6CFC4] leading-relaxed">{activeSpec.description}</p>
              <div className="space-y-1.5">
                {activeSpec.specs.map((s) => (
                  <div key={s} className="flex items-start gap-2 text-xs text-[#EAE3D8]">
                    <Check className="w-3.5 h-3.5 text-[#F15A35] shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
