import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MessageSquare, ArrowUpRight, X, Check } from 'lucide-react';
import { buildNeuralNetworkModel } from './builders/NeuralNetworkModel';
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

interface NeuralNetworkSceneProps {
  onLaunchNexusAI: () => void;
  onExploreAIServices: () => void;
}

const _mouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

/**
 * SCENE 04 — ARTIFICIAL INTELLIGENCE: Interactive 3D Neural Network Experience
 * Visual sculpture representing NEXUS AI with glowing connected nodes, floating glass spheres,
 * animated data streams, rotating rings, and a clickable central AI core that reveals
 * an introduction panel linked directly to the working NEXUS AI Assistant.
 */
export const NeuralNetworkScene: React.FC<NeuralNetworkSceneProps> = ({
  onLaunchNexusAI,
  onExploreAIServices,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const shouldMountWebGL = useViewportWebGLGate(sectionRef, '420px 0px');

  const [panelOpen, setPanelOpen] = useState(false);
  const [coreHovered, setCoreHovered] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const panelOpenRef = useRef(false);
  const coreHoveredRef = useRef(false);

  useEffect(() => {
    panelOpenRef.current = panelOpen;
  }, [panelOpen]);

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
    scene.background = new THREE.Color(0x0d0d0c);
    scene.fog = new THREE.FogExp2(0x0d0d0c, 0.048);

    const w0 = container.clientWidth || window.innerWidth;
    const h0 = container.clientHeight || 540;
    let metrics = getResponsiveCameraMetrics(w0);

    const camera = new THREE.PerspectiveCamera(metrics.fov, w0 / h0, 0.1, 60);
    camera.position.set(0, 0.25, 7.6 * metrics.distanceMultiplier);

    const envRT = applyStudioEnvironment(renderer, scene);
    addStudioLighting(scene, 'dark', isSoftwareGl);

    const neuralModel = buildNeuralNetworkModel(isSoftwareGl);
    neuralModel.group.scale.setScalar(metrics.stageScale);
    scene.add(neuralModel.group);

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
      const hits = _raycaster.intersectObject(neuralModel.coreHitMesh, false);
      const isHit = hits.length > 0;
      if (isHit !== coreHoveredRef.current) {
        coreHoveredRef.current = isHit;
        setCoreHovered(isHit);
        renderer.domElement.style.cursor = isHit ? 'pointer' : 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      updateMouse(e.clientX, e.clientY);
      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObject(neuralModel.coreHitMesh, false);
      if (hits.length > 0) {
        setPanelOpen((prev) => !prev);
      }
    };

    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      if (coreHoveredRef.current) {
        coreHoveredRef.current = false;
        setCoreHovered(false);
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
      neuralModel.group.scale.setScalar(metrics.stageScale);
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

      pointer.sx = THREE.MathUtils.damp(pointer.sx, pointer.tx, 5.0, dt);
      pointer.sy = THREE.MathUtils.damp(pointer.sy, pointer.ty, 5.0, dt);

      const isOpen = panelOpenRef.current;
      const targetCamZ = (isOpen ? 6.1 : 7.6) * metrics.distanceMultiplier;
      const targetCamX = (isOpen && !metrics.isCompact ? 1.15 : 0) + pointer.sx * 0.72;
      const targetCamY = 0.2 + pointer.sy * 0.42;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 4.4, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 4.4, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 4.4, dt);
      camera.lookAt(0, 0, 0);

      neuralModel.group.rotation.y = THREE.MathUtils.damp(
        neuralModel.group.rotation.y,
        elapsed * 0.12 * motion + pointer.sx * 0.32,
        4.0,
        dt
      );
      neuralModel.group.rotation.x = THREE.MathUtils.damp(
        neuralModel.group.rotation.x,
        -pointer.sy * 0.2,
        4.0,
        dt
      );

      neuralModel.update(elapsed, dt, motion, coreHoveredRef.current, isOpen);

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
      disposeSceneResources(scene, [], envRT);
      renderer.dispose();
    };
  }, [shouldMountWebGL]);

  return (
    <section
      id="neural-ai-3d"
      ref={sectionRef}
      data-scene-chapter="SCENE 04 — ARTIFICIAL INTELLIGENCE"
      className="relative py-20 md:py-28 px-4 sm:px-6 md:px-12 bg-[#0B0B0B] text-[#F5F1E9] border-t border-[#F5F1E9]/10"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Editorial Chapter Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#F5F1E9]/12">
          <div className="lg:col-span-7 space-y-3 gsap-reveal">
            <p className="text-xs font-mono-code tracking-[0.22em] uppercase text-[#F15A35]">
              Scene 04 · Artificial Intelligence
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#F5F1E9] leading-[1.04] tracking-tight">
              NEXUS AI — Sculpted Spatial Intelligence.
            </h2>
          </div>
          <div className="lg:col-span-5 gsap-reveal">
            <p className="text-sm sm:text-base text-[#CFC6B8] leading-relaxed">
              An interactive 3D representation of our conversational AI engineering. Click the central AI core to open the NEXUS AI overview and launch our live studio assistant.
            </p>
          </div>
        </div>

        {/* Interactive 3D Neural Network Stage */}
        <div className="relative rounded-2xl overflow-hidden border border-[#F5F1E9]/12 bg-[#0D0D0C]">
          <div className="relative h-[460px] sm:h-[540px] lg:h-[600px] w-full">
            {webglUnavailable ? (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <p className="text-sm text-[#CFC6B8]">
                  Real-time 3D Neural Network preview requires WebGL. You can still launch the live NEXUS AI Assistant below.
                </p>
              </div>
            ) : (
              <div
                ref={canvasHostRef}
                className="w-full h-full select-none touch-pan-y cursor-grab active:cursor-grabbing"
                aria-label="Interactive 3D neural network structure representing NEXUS AI with a clickable central core"
                role="img"
              />
            )}

            {/* Desktop Floating NEXUS AI Introduction Panel (opens when central core is clicked) */}
            {panelOpen && (
              <div
                role="dialog"
                aria-label="NEXUS AI Introduction"
                className="hidden md:block absolute right-6 top-1/2 -translate-y-1/2 z-20 w-[380px] rounded-2xl bg-[#171717] border border-[#B69A78]/35 p-6 shadow-2xl space-y-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#F15A35]">
                      Studio AI Assistant · Interactive Preview
                    </p>
                    <h3 className="font-editorial text-3xl text-[#F5F1E9] mt-1">
                      NEXUS AI
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPanelOpen(false)}
                    aria-label="Close NEXUS AI overview"
                    className="p-1.5 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] hover:bg-[#F5F1E9]/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-[#CFC6B8] leading-relaxed">
                  NEXUS AI is our live studio assistant backed by our server-side Gemini endpoint and structured studio knowledge. This 3D neural sculpture is an interactive visual representation—launch the live assistant below to chat in real time.
                </p>

                <div className="space-y-2 pt-2 border-t border-[#F5F1E9]/12">
                  {[
                    'Answers questions on studio services, scope, and workflow',
                    'Connected to our preserved live /api/nexus/chat backend',
                    'Demonstrates the custom AI agents we build for clients',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2 text-xs text-[#EAE3D8]">
                      <Check className="w-3.5 h-3.5 text-[#F15A35] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPanelOpen(false);
                      onLaunchNexusAI();
                    }}
                    className="w-full py-3 px-4 rounded-lg bg-[#F15A35] text-[#FFFFFF] hover:bg-[#d94d2b] text-xs font-medium tracking-wider uppercase transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Launch Live NEXUS AI Assistant</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPanelOpen(false);
                      onExploreAIServices();
                    }}
                    className="w-full py-2.5 px-4 rounded-lg border border-[#F5F1E9]/20 text-[#EAE3D8] hover:border-[#F5F1E9] text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Explore AI Agent Services</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Clean Bottom Control Dock */}
            <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 z-20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPanelOpen((prev) => !prev)}
                  className={`px-4 py-2.5 min-h-[44px] rounded-lg text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer ${
                    panelOpen || coreHovered
                      ? 'bg-[#F15A35] text-[#FFFFFF]'
                      : 'bg-[#F5F1E9] text-[#171717] hover:bg-[#EAE3D8]'
                  }`}
                >
                  {panelOpen ? 'Hide Core Details' : 'Inspect Central AI Core'}
                </button>
                <button
                  type="button"
                  onClick={onLaunchNexusAI}
                  className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#F5F1E9]/22 bg-[#141312]/90 text-[#F5F1E9] hover:border-[#F15A35] hover:text-[#F15A35] text-xs font-medium tracking-wider uppercase transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Open NEXUS AI</span>
                </button>
              </div>

              <span className="hidden lg:inline text-xs font-mono-code text-[#A69D8F]">
                Visual 3D representation · Click central core to inspect
              </span>
            </div>
          </div>

          {/* Mobile Details Panel */}
          {panelOpen && (
            <div className="md:hidden p-5 bg-[#171717] border-t border-[#F5F1E9]/12 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#F15A35]">
                    Studio AI Assistant
                  </p>
                  <h3 className="font-editorial text-2xl text-[#F5F1E9] mt-0.5">NEXUS AI</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="p-2 text-[#B69A78]"
                  aria-label="Close panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#CFC6B8] leading-relaxed">
                This interactive 3D network visually represents NEXUS AI. Launch the live assistant to chat via our connected backend.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPanelOpen(false);
                  onLaunchNexusAI();
                }}
                className="w-full py-3 px-4 rounded-lg bg-[#F15A35] text-[#FFFFFF] text-xs font-medium tracking-wider uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Launch Live NEXUS AI Assistant</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
