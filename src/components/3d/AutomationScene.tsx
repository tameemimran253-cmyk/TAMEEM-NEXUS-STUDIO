import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, Check, X, ArrowUpRight } from 'lucide-react';
import {
  AUTOMATION_STAGES,
  AutomationStageId,
  buildAutomationModel,
} from './builders/AutomationModel';
import { createContactShadowTexture } from './proceduralTextures';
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

interface AutomationSceneProps {
  onStartAutomationEnquiry: () => void;
}

const _mouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _lookCurr = new THREE.Vector3();

/**
 * SCENE 05 — AUTOMATION: Spatial Software Automation 3D Showcase
 * Interactive 3D pipeline progressing Input → Processing → Routing → Output
 * with floating workflow nodes, connected application tiles, rotating data rings,
 * and animated data particles traveling along curved conduits.
 */
export const AutomationScene: React.FC<AutomationSceneProps> = ({ onStartAutomationEnquiry }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const shouldMountWebGL = useViewportWebGLGate(sectionRef, '420px 0px');

  const [selectedStage, setSelectedStage] = useState<AutomationStageId | null>(null);
  const [hoveredStage, setHoveredStage] = useState<AutomationStageId | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const selectedRef = useRef<AutomationStageId | null>(null);
  const hoveredRef = useRef<AutomationStageId | null>(null);

  useEffect(() => {
    selectedRef.current = selectedStage;
  }, [selectedStage]);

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
    scene.background = new THREE.Color(0xf5f1e9);
    scene.fog = new THREE.FogExp2(0xf5f1e9, 0.032);

    const w0 = container.clientWidth || window.innerWidth;
    const h0 = container.clientHeight || 520;
    let metrics = getResponsiveCameraMetrics(w0);

    const camera = new THREE.PerspectiveCamera(metrics.fov, w0 / h0, 0.1, 60);
    camera.position.set(0, 0.65, 7.6 * metrics.distanceMultiplier);
    _lookCurr.set(0, 0, 0);

    const envRT = applyStudioEnvironment(renderer, scene);
    addStudioLighting(scene, 'light', isSoftwareGl);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 3.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.95, 0);
    scene.add(shadowPlane);

    const autoModel = buildAutomationModel(isSoftwareGl);
    autoModel.group.scale.setScalar(metrics.stageScale);
    scene.add(autoModel.group);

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
      const hits = _raycaster.intersectObjects(autoModel.hitTargets, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.stageId as AutomationStageId) : null;
      if (hitId !== hoveredRef.current) {
        hoveredRef.current = hitId;
        setHoveredStage(hitId);
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      updateMouse(e.clientX, e.clientY);
      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObjects(autoModel.hitTargets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.stageId as AutomationStageId;
        setSelectedStage((prev) => (prev === hitId ? null : hitId));
      }
    };

    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      if (hoveredRef.current) {
        hoveredRef.current = null;
        setHoveredStage(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 520;
      metrics = getResponsiveCameraMetrics(w);
      camera.fov = metrics.fov;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      autoModel.group.scale.setScalar(metrics.stageScale);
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
      const spec = sel ? AUTOMATION_STAGES.find((s) => s.id === sel) : null;

      if (spec) {
        const mult = metrics.isCompact ? 1.25 : 1.0;
        _camGoal.set(
          spec.cameraPos[0] * metrics.stageScale + pointer.sx * 0.28,
          spec.cameraPos[1] + pointer.sy * 0.2,
          spec.cameraPos[2] * mult
        );
        _lookGoal.set(
          spec.lookTarget[0] * metrics.stageScale,
          spec.lookTarget[1] * metrics.stageScale,
          spec.lookTarget[2]
        );
      } else {
        _camGoal.set(
          pointer.sx * 0.72,
          0.55 + pointer.sy * 0.32,
          7.6 * metrics.distanceMultiplier
        );
        _lookGoal.set(0, 0, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.5, dt);

      _lookCurr.x = THREE.MathUtils.damp(_lookCurr.x, _lookGoal.x, 4.8, dt);
      _lookCurr.y = THREE.MathUtils.damp(_lookCurr.y, _lookGoal.y, 4.8, dt);
      _lookCurr.z = THREE.MathUtils.damp(_lookCurr.z, _lookGoal.z, 4.8, dt);
      camera.lookAt(_lookCurr);

      autoModel.group.rotation.y = THREE.MathUtils.damp(
        autoModel.group.rotation.y,
        sel ? 0 : Math.sin(elapsed * 0.35) * 0.1 * motion + pointer.sx * 0.14,
        4.2,
        dt
      );

      autoModel.update(elapsed, dt, motion, sel, hoveredRef.current);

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
      disposeSceneResources(scene, [shadowTex], envRT);
      renderer.dispose();
    };
  }, [shouldMountWebGL]);

  const activeSpec = selectedStage
    ? AUTOMATION_STAGES.find((s) => s.id === selectedStage) || null
    : null;

  return (
    <section
      id="automation-3d"
      ref={sectionRef}
      data-scene-chapter="SCENE 05 — AUTOMATION"
      className="relative py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#F5F1E9] text-[#171717] border-t border-[#171717]/10"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#171717]/12">
          <div className="lg:col-span-7 space-y-3 gsap-reveal">
            <p className="text-xs font-mono-code tracking-[0.22em] uppercase text-[#8A6F50]">
              Scene 05 · Software Automation
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#171717] leading-[1.04] tracking-tight">
              Connected Workflows From Input to Output.
            </h2>
          </div>
          <div className="lg:col-span-5 gsap-reveal">
            <p className="text-sm sm:text-base text-[#4A453E] leading-relaxed">
              Explore how automated software systems ingest live events, enrich data through processing nodes, route across connected apps, and deliver reliable outcomes.
            </p>
          </div>
        </div>

        {/* 3D Automation Stage */}
        <div className="relative rounded-2xl overflow-hidden border border-[#171717]/12 bg-[#F5F1E9]">
          <div className="relative h-[430px] sm:h-[500px] lg:h-[560px] w-full">
            {webglUnavailable ? (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <p className="text-sm text-[#57524A]">
                  Interactive 3D Automation workflow requires WebGL. Use the stages below to review our pipeline architecture.
                </p>
              </div>
            ) : (
              <div
                ref={canvasHostRef}
                className="w-full h-full select-none touch-pan-y cursor-grab active:cursor-grabbing"
                aria-label="Interactive 3D software automation workflow showing Input, Processing, Routing, and Output nodes with animated data particles"
                role="img"
              />
            )}

            {activeSpec && (
              <div className="absolute top-4 right-4 z-20">
                <button
                  type="button"
                  onClick={() => setSelectedStage(null)}
                  className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] text-xs font-medium tracking-wider uppercase transition-colors inline-flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Full Pipeline View</span>
                </button>
              </div>
            )}

            {/* Desktop Stage Inspection Card */}
            {activeSpec && (
              <div
                role="dialog"
                aria-label={`${activeSpec.title} details`}
                className="hidden md:block absolute right-6 bottom-20 z-20 w-[370px] rounded-2xl bg-[#171717] text-[#F5F1E9] border border-[#B69A78]/35 p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#F15A35]">
                      {activeSpec.step}
                    </p>
                    <h3 className="font-editorial text-2xl text-[#F5F1E9] mt-1">
                      {activeSpec.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStage(null)}
                    aria-label="Close stage details"
                    className="p-1.5 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] hover:bg-[#F5F1E9]/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-[#CFC6B8] leading-relaxed">{activeSpec.description}</p>

                <div className="space-y-2 pt-2 border-t border-[#F5F1E9]/12">
                  {activeSpec.capabilities.map((cap) => (
                    <div key={cap} className="flex items-start gap-2 text-xs text-[#EAE3D8]">
                      <Check className="w-3.5 h-3.5 text-[#F15A35] shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onStartAutomationEnquiry}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#F15A35] text-[#FFFFFF] hover:bg-[#d94d2b] text-xs font-medium tracking-wider uppercase transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Automate Your Workflow</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Bottom Stage Dock */}
            <div className="absolute bottom-4 left-3 right-3 sm:left-5 sm:right-5 z-20 flex items-center justify-between gap-2">
              <div className="w-full sm:w-auto flex items-center gap-1.5 overflow-x-auto rounded-xl bg-[#FAF7F2]/95 border border-[#171717]/14 p-1.5 shadow-md">
                {AUTOMATION_STAGES.map((st) => {
                  const isSel = selectedStage === st.id;
                  const isHov = hoveredStage === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStage(isSel ? null : st.id)}
                      className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSel
                          ? 'bg-[#F15A35] text-[#FFFFFF] font-medium'
                          : isHov
                          ? 'bg-[#171717] text-[#F5F1E9]'
                          : 'text-[#3D3933] hover:bg-[#EAE3D8]'
                      }`}
                    >
                      {st.step}
                    </button>
                  );
                })}
              </div>

              <span className="hidden lg:inline text-xs font-mono-code text-[#6E675E] whitespace-nowrap shrink-0">
                Click any 3D workflow block to focus
              </span>
            </div>
          </div>

          {/* Mobile Details Drawer */}
          {activeSpec && (
            <div className="md:hidden p-5 bg-[#171717] text-[#F5F1E9] border-t border-[#171717]/15 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#F15A35]">
                    {activeSpec.step}
                  </p>
                  <h3 className="font-editorial text-2xl mt-1">{activeSpec.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStage(null)}
                  className="px-3 py-1.5 rounded-lg border border-[#F5F1E9]/20 text-xs text-[#EAE3D8] cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <p className="text-sm text-[#CFC6B8] leading-relaxed">{activeSpec.description}</p>
              <button
                type="button"
                onClick={onStartAutomationEnquiry}
                className="w-full py-3 px-4 rounded-lg bg-[#F15A35] text-[#FFFFFF] text-xs font-medium tracking-wider uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Automate Your Workflow</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
