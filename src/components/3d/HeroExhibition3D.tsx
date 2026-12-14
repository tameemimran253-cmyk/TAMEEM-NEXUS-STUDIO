import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ExhibitionCardSpec, exhibitionCardsData } from '../../data/studioData';
import {
  createContactShadowTexture,
  createInterfaceCardTexture,
  createPhoneScreenTexture,
} from './proceduralTextures';
import {
  buildFloatingInterfaceCard,
  buildGeometricAccents,
  buildHeroSmartphone,
  FloatingCardHandle,
} from './studioPrimitives';

interface HeroExhibition3DProps {
  selectedCardId: string | null;
  onSelectCard: (card: ExhibitionCardSpec | null) => void;
  onHoverCard?: (card: ExhibitionCardSpec | null) => void;
  scrollProgressRef: React.MutableRefObject<number>;
}

// Reusable scratch math objects (zero GC allocations inside render loop)
const _mouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _targetPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const HeroExhibition3D: React.FC<HeroExhibition3DProps> = ({
  selectedCardId,
  onSelectCard,
  onHoverCard,
  scrollProgressRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedIdRef = useRef<string | null>(selectedCardId);
  const onSelectRef = useRef(onSelectCard);
  const onHoverRef = useRef(onHoverCard);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    selectedIdRef.current = selectedCardId;
  }, [selectedCardId]);

  useEffect(() => {
    onSelectRef.current = onSelectCard;
    onHoverRef.current = onHoverCard;
  }, [onSelectCard, onHoverCard]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();
    const isNarrowViewport = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isNarrowViewport ? 1.5 : 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // Scene & Matched Warm Ivory Gallery Atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f1e9);
    scene.fog = new THREE.FogExp2(0xf5f1e9, 0.026);

    // Camera
    const aspect = (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 60);
    camera.position.set(0, 0.15, isNarrowViewport ? 10.6 : 8.4);

    // Mandatory Procedural Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 3-Point Warm Gallery Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd8cbb8, 1.05);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.85);
    keyLight.position.set(5.5, 7.5, 6.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 24;
      const d = 6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf1d2b6, 0.95);
    rimLight.position.set(-5.5, 3.2, -4.5);
    scene.add(rimLight);

    // Studio Softboxes (skip on software WebGL)
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxLeft = new THREE.RectAreaLight(0xfff8ee, 2.2, 4, 6);
      softboxLeft.position.set(-4.5, 2.2, 3.5);
      softboxLeft.lookAt(0, 0, 0);
      scene.add(softboxLeft);

      const softboxRight = new THREE.RectAreaLight(0xfde8dc, 1.6, 3.5, 5);
      softboxRight.position.set(4.8, -0.5, 3.2);
      softboxRight.lookAt(0, 0, 0);
      scene.add(softboxRight);
    }

    // Root Exhibition Stage (shifts gently with scroll & desktop layout offset)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Contact Shadow Grounding Plane
    const contactShadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 3.6),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -2.32, 0);
    stageGroup.add(shadowPlane);

    // Central Floating 3D Smartphone
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const phoneScreenTex = createPhoneScreenTexture(maxAnisotropy);
    const smartphone = buildHeroSmartphone(phoneScreenTex, isSoftwareGl);
    smartphone.position.set(0, 0.05, 0.2);
    stageGroup.add(smartphone);

    // 6 Surrounding Floating 3D Technology Interface Cards at staggered spatial depths
    const cardLayout: {
      pos: [number, number, number];
      rot: [number, number, number];
      size: [number, number];
    }[] = [
      { pos: [-2.45, 1.05, -0.35], rot: [0.06, 0.28, -0.04], size: [1.92, 1.28] }, // Web
      { pos: [2.42, 0.96, 0.15], rot: [0.05, -0.26, 0.03], size: [1.82, 1.22] },   // App
      { pos: [-2.55, -0.82, 0.45], rot: [-0.06, 0.24, 0.04], size: [1.86, 1.24] }, // AI
      { pos: [2.52, -0.88, -0.25], rot: [-0.05, -0.24, -0.03], size: [1.88, 1.25] }, // Automation
      { pos: [-1.42, -1.78, -1.35], rot: [-0.08, 0.16, 0.02], size: [1.62, 1.08] }, // Code
      { pos: [1.46, 1.72, -1.45], rot: [0.08, -0.18, -0.02], size: [1.62, 1.08] },  // UI Deck
    ];

    const cardTextures: THREE.Texture[] = [];
    const cardHandles: FloatingCardHandle[] = [];
    const hitTargets: THREE.Object3D[] = [];

    exhibitionCardsData.forEach((spec, idx) => {
      const cfg = cardLayout[idx % cardLayout.length];
      const tex = createInterfaceCardTexture(spec.id, maxAnisotropy);
      cardTextures.push(tex);
      const handle = buildFloatingInterfaceCard(
        spec.id,
        tex,
        cfg.size[0],
        cfg.size[1],
        cfg.pos,
        cfg.rot,
        spec.theme,
        idx + 1,
        isSoftwareGl
      );
      stageGroup.add(handle.group);
      cardHandles.push(handle);
      hitTargets.push(handle.hitMesh);
    });

    // Abstract Geometric Technology Sculptures
    const geometricAccents = buildGeometricAccents(isSoftwareGl);
    stageGroup.add(geometricAccents.group);

    // Pre-warm shaders once on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting Setup (restricted strictly to layer 1 proxy collision meshes)
    _raycaster.layers.set(1);

    // Pointer, Hover & Visibility State
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    let hoveredCardId: string | null = null;
    let lastRaycastTime = 0;
    let isSceneVisible = true;
    let isDisposed = false;
    let frameId = 0;

    const updateMouseCoords = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerTarget.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.y = Math.max(-1, Math.min(1, ny));
      _mouse.set(pointerTarget.x, pointerTarget.y);
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateMouseCoords(e.clientX, e.clientY);
      const now = performance.now();
      if (now - lastRaycastTime < 45) return;
      lastRaycastTime = now;

      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObjects(hitTargets, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.cardId as string) : null;

      if (hitId !== hoveredCardId) {
        hoveredCardId = hitId;
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'default';
        const matched = hitId ? exhibitionCardsData.find((c) => c.id === hitId) || null : null;
        onHoverRef.current?.(matched);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      updateMouseCoords(e.clientX, e.clientY);
      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.cardId as string;
        const matched = exhibitionCardsData.find((c) => c.id === hitId) || null;
        if (matched) {
          onSelectRef.current(selectedIdRef.current === hitId ? null : matched);
        }
      } else if (selectedIdRef.current) {
        onSelectRef.current(null);
      }
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
      if (hoveredCardId) {
        hoveredCardId = null;
        renderer.domElement.style.cursor = 'default';
        onHoverRef.current?.(null);
      }
    };

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const narrow = w < 768;
      camera.aspect = w / h;
      camera.position.z = narrow ? 10.8 : w < 1100 ? 9.4 : 8.4;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };

    const handleContextRestored = () => {
      if (!isDisposed) tick();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isSceneVisible = entry.isIntersecting;
        if (isSceneVisible && !isDisposed && !frameId) {
          tick();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);
    window.addEventListener('resize', handleResize);

    // Software WebGL safe pacing via fenceSync (never setTimeout right after render)
    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 100);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const clock = new THREE.Clock();

    function tick() {
      if (isDisposed) return;
      if (!isSceneVisible || document.visibilityState === 'hidden') {
        frameId = 0;
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const motionScale = prefersReducedMotion ? 0.12 : 1.0;
      const scrollP = Math.max(0, Math.min(1, scrollProgressRef.current));
      const activeId = selectedIdRef.current;

      // Exponential damping for pointer parallax
      pointerSmooth.x = THREE.MathUtils.damp(pointerSmooth.x, pointerTarget.x, 5.5, delta);
      pointerSmooth.y = THREE.MathUtils.damp(pointerSmooth.y, pointerTarget.y, 5.5, delta);

      // Camera subtle depth drift & desktop right-leaning gallery balance
      const isDesktopWide = (container?.clientWidth || window.innerWidth) >= 1024;
      const targetStageX = isDesktopWide ? (activeId ? 0.35 : 0.95 - scrollP * 0.95) : 0;
      stageGroup.position.x = THREE.MathUtils.damp(stageGroup.position.x, targetStageX, 4.5, delta);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerSmooth.x * 0.38, 4.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.15 + pointerSmooth.y * 0.24 - scrollP * 0.35, 4.0, delta);
      camera.lookAt(stageGroup.position.x * 0.25, -scrollP * 0.15, 0);

      // Central 3D Smartphone choreography (scroll transition + mouse responsiveness + slow float)
      const phoneTargetZ = activeId ? -1.45 : 0.25 - scrollP * 0.35;
      const phoneTargetY = 0.08 + Math.sin(elapsed * 0.85) * 0.08 * motionScale - scrollP * 0.22;
      const phoneTargetRotY =
        (activeId ? -0.45 : Math.sin(elapsed * 0.38) * 0.22 * motionScale) +
        pointerSmooth.x * 0.28 +
        scrollP * 0.85;
      const phoneTargetRotX =
        (activeId ? 0.05 : Math.cos(elapsed * 0.42) * 0.06 * motionScale) -
        pointerSmooth.y * 0.18 +
        scrollP * 0.12;
      const phoneTargetRotZ = -0.04 + pointerSmooth.x * -0.05 - scrollP * 0.14;

      smartphone.position.z = THREE.MathUtils.damp(smartphone.position.z, phoneTargetZ, 5.0, delta);
      smartphone.position.y = THREE.MathUtils.damp(smartphone.position.y, phoneTargetY, 5.0, delta);
      smartphone.rotation.y = THREE.MathUtils.damp(smartphone.rotation.y, phoneTargetRotY, 5.0, delta);
      smartphone.rotation.x = THREE.MathUtils.damp(smartphone.rotation.x, phoneTargetRotX, 5.0, delta);
      smartphone.rotation.z = THREE.MathUtils.damp(smartphone.rotation.z, phoneTargetRotZ, 5.0, delta);

      // Update contact shadow softly with phone depth
      shadowPlane.scale.setScalar(1 + Math.sin(elapsed * 0.85) * 0.03 * motionScale);

      // Floating 3D Interface Cards independent parallax, hover reaction & click focus
      const spreadFactor = 1 + scrollP * 0.28;
      for (let i = 0; i < cardHandles.length; i++) {
        const card = cardHandles[i];
        const isSelected = activeId === card.id;
        const isHovered = hoveredCardId === card.id;

        if (isSelected) {
          // Bring clicked card smoothly forward to gallery center-front
          _targetPos.set(isDesktopWide ? -0.25 : 0, 0.22, 3.05);
          card.group.position.x = THREE.MathUtils.damp(card.group.position.x, _targetPos.x, 6.5, delta);
          card.group.position.y = THREE.MathUtils.damp(card.group.position.y, _targetPos.y, 6.5, delta);
          card.group.position.z = THREE.MathUtils.damp(card.group.position.z, _targetPos.z, 6.5, delta);

          card.group.rotation.x = THREE.MathUtils.damp(card.group.rotation.x, -pointerSmooth.y * 0.08, 6.5, delta);
          card.group.rotation.y = THREE.MathUtils.damp(card.group.rotation.y, pointerSmooth.x * 0.12, 6.5, delta);
          card.group.rotation.z = THREE.MathUtils.damp(card.group.rotation.z, 0, 6.5, delta);
          const s = THREE.MathUtils.damp(card.group.scale.x, 1.18, 6.5, delta);
          card.group.scale.setScalar(s);
        } else {
          const hoverPush = isHovered ? 0.42 : 0;
          const recedeZ = activeId ? -1.4 : 0;
          const bobY = Math.sin(elapsed * card.floatSpeed + card.floatPhase) * card.floatAmp * motionScale;
          const driftX = Math.cos(elapsed * card.floatSpeed * 0.7 + card.floatPhase) * 0.05 * motionScale;

          // Subtle cursor proximity response
          const targetX = card.basePos.x * spreadFactor + driftX + pointerSmooth.x * card.depthFactor * 0.45;
          const targetY = card.basePos.y * (1 + scrollP * 0.14) + bobY + pointerSmooth.y * card.depthFactor * 0.3;
          const targetZ = card.basePos.z + hoverPush + recedeZ;

          card.group.position.x = THREE.MathUtils.damp(card.group.position.x, targetX, 5.2, delta);
          card.group.position.y = THREE.MathUtils.damp(card.group.position.y, targetY, 5.2, delta);
          card.group.position.z = THREE.MathUtils.damp(card.group.position.z, targetZ, 5.2, delta);

          const rotY = card.baseRot.y + pointerSmooth.x * 0.16 + (isHovered ? -card.baseRot.y * 0.45 : 0);
          const rotX = card.baseRot.x - pointerSmooth.y * 0.12;
          card.group.rotation.x = THREE.MathUtils.damp(card.group.rotation.x, rotX, 5.5, delta);
          card.group.rotation.y = THREE.MathUtils.damp(card.group.rotation.y, rotY, 5.5, delta);
          card.group.rotation.z = THREE.MathUtils.damp(card.group.rotation.z, card.baseRot.z, 5.5, delta);

          const targetScale = isHovered ? 1.07 : activeId ? 0.88 : 1.0;
          const s = THREE.MathUtils.damp(card.group.scale.x, targetScale, 6.0, delta);
          card.group.scale.setScalar(s);
        }

        // Smooth emissive highlight on top accent strip
        const targetGlow = isSelected ? 1.2 : isHovered ? 0.85 : 0.0;
        card.accentBarMat.emissiveIntensity = THREE.MathUtils.damp(
          card.accentBarMat.emissiveIntensity,
          targetGlow,
          8.0,
          delta
        );
      }

      // Orbiting Abstract Geometric Sculptures
      for (let i = 0; i < geometricAccents.orbiters.length; i++) {
        const orb = geometricAccents.orbiters[i];
        orb.mesh.position.y = orb.basePos.y + Math.sin(elapsed * orb.speed + orb.phase) * 0.14 * motionScale;
        orb.mesh.rotation.x = elapsed * 0.22 * motionScale + orb.phase;
        orb.mesh.rotation.y = elapsed * 0.34 * motionScale;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isSceneVisible && !isDisposed && !frameId) {
        clock.getDelta();
        tick();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      // Dispose textures, geometries & materials cleanly
      phoneScreenTex.dispose();
      contactShadowTex.dispose();
      cardTextures.forEach((t) => t.dispose());
      envRT.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
      renderer.dispose();
    };
  }, [scrollProgressRef]);

  if (webglUnavailable) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#F5F1E9] p-8">
        <div className="max-w-md text-center space-y-3 border border-[#171717]/15 bg-[#FAF7F2] p-8 rounded-2xl">
          <p className="font-editorial text-2xl text-[#171717]">Tameem Nexus Studio</p>
          <p className="text-sm text-[#57524A]">
            Interactive 3D exhibition preview requires WebGL. All studio services, concepts, and project enquiry tools remain fully accessible below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full select-none touch-pan-y"
      aria-label="Interactive 3D exhibition featuring a central floating smartphone surrounded by clickable studio interface cards"
      role="img"
    />
  );
};
