import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ExhibitionCardSpec, exhibitionCardsData } from '../../data/studioData';
import {
  createContactShadowTexture,
  createCPUHeatspreaderTexture,
  createGlassHUDTexture,
  createInterfaceCardTexture,
  createLaptopScreenTexture,
  createPhoneScreenTexture,
} from './proceduralTextures';
import {
  buildFloatingInterfaceCard,
  buildGeometricAccents,
  buildHeroSmartphone,
  FloatingCardHandle,
} from './studioPrimitives';
import {
  buildFloatingDataParticles,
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
} from './webglUtils';

interface Hero3DWorldProps {
  selectedCardId: string | null;
  onSelectCard: (card: ExhibitionCardSpec | null) => void;
  onHoverCard?: (card: ExhibitionCardSpec | null) => void;
  scrollProgressRef: React.MutableRefObject<number>;
}

const _mouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _targetPos = new THREE.Vector3();

/**
 * Massive Real-Time 3D Digital Exhibition for the Hero (Scenes 01 & 02):
 * Central floating smartphone surrounded by an independently floating laptop,
 * clickable 3D browser/app/AI/automation cards, translucent glass interface panels,
 * animated light rings, mini hardware components, and instanced traveling data particles.
 */
export const Hero3DWorld: React.FC<Hero3DWorldProps> = ({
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

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createStudioRenderer(container, isSoftwareGl, true);
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f1e9);
    scene.fog = new THREE.FogExp2(0xf5f1e9, 0.024);

    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    const initMetrics = getResponsiveCameraMetrics(initW);

    const camera = new THREE.PerspectiveCamera(initMetrics.fov, initW / initH, 0.1, 70);
    camera.position.set(0, 0.2, 8.6 * initMetrics.distanceMultiplier);

    const envRT = applyStudioEnvironment(renderer, scene);
    addStudioLighting(scene, 'light', isSoftwareGl);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxL = new THREE.RectAreaLight(0xfff8ee, 2.1, 4.2, 6);
      softboxL.position.set(-4.6, 2.2, 3.6);
      softboxL.lookAt(0, 0, 0);
      scene.add(softboxL);

      const softboxR = new THREE.RectAreaLight(0xfde8dc, 1.5, 3.6, 5);
      softboxR.position.set(4.8, -0.4, 3.2);
      softboxR.lookAt(0, 0, 0);
      scene.add(softboxR);
    }

    const stageGroup = new THREE.Group();
    stageGroup.scale.setScalar(initMetrics.stageScale);
    scene.add(stageGroup);

    // Contact Shadow Grounding Plane
    const contactShadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 4.4),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -2.42, 0);
    stageGroup.add(shadowPlane);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const phoneScreenTex = createPhoneScreenTexture(maxAniso);
    const laptopScreenTex = createLaptopScreenTexture(maxAniso);
    const cpuMiniTex = createCPUHeatspreaderTexture(maxAniso);
    const glassHudTexA = createGlassHUDTexture('Spatial Systems', 'Live WebGL Layer', '#F15A35', maxAniso);
    const glassHudTexB = createGlassHUDTexture('Neural Pipelines', 'Orchestration', '#B69A78', maxAniso);

    const ownedTextures: THREE.Texture[] = [
      contactShadowTex,
      phoneScreenTex,
      laptopScreenTex,
      cpuMiniTex,
      glassHudTexA,
      glassHudTexB,
    ];

    // 1. Central Realistic Floating 3D Smartphone
    const smartphone = buildHeroSmartphone(phoneScreenTex, isSoftwareGl);
    smartphone.position.set(0, 0.08, 0.25);
    stageGroup.add(smartphone);

    // 2. Independently Floating 3D Laptop (orbits right-rear in Scene 01, glides forward in Scene 02)
    const floatingLaptop = buildFloatingLaptop(laptopScreenTex, isSoftwareGl);
    floatingLaptop.scale.setScalar(0.62);
    floatingLaptop.position.set(2.35, -0.78, -1.25);
    floatingLaptop.rotation.set(0.18, -0.52, 0.04);
    stageGroup.add(floatingLaptop);

    // 3. Translucent Glass Interface Panels floating gently in front/rear depths
    const glassPanelLeft = buildGlassInterfacePanel(glassHudTexA, 1.52, 0.98, isSoftwareGl);
    glassPanelLeft.position.set(-2.95, 0.08, 0.85);
    glassPanelLeft.rotation.set(0.04, 0.34, -0.02);
    stageGroup.add(glassPanelLeft);

    const glassPanelRight = buildGlassInterfacePanel(glassHudTexB, 1.44, 0.94, isSoftwareGl);
    glassPanelRight.position.set(2.85, 1.48, -0.65);
    glassPanelRight.rotation.set(-0.04, -0.32, 0.03);
    stageGroup.add(glassPanelRight);

    // 4. Animated Light Rings framing central device
    const lightRingMat = new THREE.MeshStandardMaterial({
      color: 0xb69a78,
      emissive: new THREE.Color(0xf15a35),
      emissiveIntensity: 0.22,
      metalness: 0.9,
      roughness: 0.2,
    });
    const heroHaloRing = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.014, 14, 96), lightRingMat);
    heroHaloRing.rotation.x = Math.PI / 2.25;
    heroHaloRing.position.set(0, -0.35, -0.35);
    stageGroup.add(heroHaloRing);

    const outerOrbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.18, 0.01, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xb69a78, transparent: true, opacity: 0.32 })
    );
    outerOrbitRing.rotation.x = Math.PI / 2.6;
    outerOrbitRing.rotation.y = 0.24;
    outerOrbitRing.position.set(0, 0.1, -0.75);
    stageGroup.add(outerOrbitRing);

    // 5. Small Floating 3D Hardware Processor Artifact (previewing hardware craft)
    const miniCpu = new THREE.Group();
    const miniSub = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.07, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x1e201d, roughness: 0.55, metalness: 0.25 })
    );
    const miniIhs = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.08, 0.44),
      new THREE.MeshPhysicalMaterial({ map: cpuMiniTex, metalness: 0.85, roughness: 0.24 })
    );
    miniIhs.position.y = 0.06;
    miniCpu.add(miniSub, miniIhs);
    miniCpu.position.set(-1.95, 1.82, -0.92);
    miniCpu.rotation.set(0.65, 0.4, 0.25);
    stageGroup.add(miniCpu);

    // 6. 6 Clickable Floating 3D Technology Interface Cards at varied depths
    const cardLayout: {
      pos: [number, number, number];
      rot: [number, number, number];
      size: [number, number];
    }[] = [
      { pos: [-2.42, 1.05, -0.38], rot: [0.06, 0.28, -0.04], size: [1.86, 1.24] },
      { pos: [2.38, 0.92, 0.16], rot: [0.05, -0.26, 0.03], size: [1.78, 1.18] },
      { pos: [-2.46, -0.96, 0.38], rot: [-0.06, 0.24, 0.04], size: [1.82, 1.2] },
      { pos: [2.46, -1.04, 0.32], rot: [-0.05, -0.24, -0.03], size: [1.76, 1.16] },
      { pos: [-1.42, -1.84, -1.35], rot: [-0.08, 0.16, 0.02], size: [1.56, 1.04] },
      { pos: [1.38, 1.78, -1.48], rot: [0.08, -0.18, -0.02], size: [1.56, 1.04] },
    ];

    const cardHandles: FloatingCardHandle[] = [];
    const hitTargets: THREE.Object3D[] = [];

    exhibitionCardsData.forEach((spec, idx) => {
      const cfg = cardLayout[idx % cardLayout.length];
      const tex = createInterfaceCardTexture(spec.id, maxAniso);
      ownedTextures.push(tex);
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

    // 7. Abstract Geometric Technology Sculptures + Instanced Data Particles
    const geometricAccents = buildGeometricAccents(isSoftwareGl);
    stageGroup.add(geometricAccents.group);

    const dataParticles = buildFloatingDataParticles(42, 4.4, 2.5, 2.8);
    stageGroup.add(dataParticles.mesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    _raycaster.layers.set(1);

    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    let hoveredCardId: string | null = null;
    let lastRaycastTime = 0;
    let isSceneVisible = true;
    let isDisposed = false;
    let frameId = 0;

    const updateMouseCoords = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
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

    let currentMetrics = initMetrics;

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      currentMetrics = getResponsiveCameraMetrics(w);
      camera.fov = currentMetrics.fov;
      camera.aspect = w / h;
      camera.position.z = 8.6 * currentMetrics.distanceMultiplier;
      camera.updateProjectionMatrix();
      stageGroup.scale.setScalar(currentMetrics.stageScale);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, currentMetrics.pixelRatioCap)
      );
      renderer.setSize(w, h);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      frameId = 0;
    };

    const handleContextRestored = () => {
      if (!isDisposed) tick();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isSceneVisible = entry.isIntersecting;
        if (isSceneVisible && !isDisposed && !frameId) {
          clock.getDelta();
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

    const afterDraw = createAfterDrawPacer(
      renderer,
      () => isDisposed,
      (id) => {
        frameId = id;
      },
      80
    );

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

      // Scene 01 -> Scene 02 choreography factor (smooth transition as user scrolls past mid-track)
      const scene02Blend = THREE.MathUtils.smoothstep(scrollP, 0.18, 0.92);

      pointerSmooth.x = THREE.MathUtils.damp(pointerSmooth.x, pointerTarget.x, 5.5, delta);
      pointerSmooth.y = THREE.MathUtils.damp(pointerSmooth.y, pointerTarget.y, 5.5, delta);

      const isDesktopWide = (container?.clientWidth || window.innerWidth) >= 1024;
      const targetStageX = isDesktopWide ? (activeId ? 0.25 : 1.08 - scene02Blend * 0.95) : 0;
      const targetStageY = currentMetrics.isCompact ? -0.35 : 0;
      stageGroup.position.x = THREE.MathUtils.damp(stageGroup.position.x, targetStageX, 4.5, delta);
      stageGroup.position.y = THREE.MathUtils.damp(stageGroup.position.y, targetStageY, 4.5, delta);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerSmooth.x * 0.42, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.2 + pointerSmooth.y * 0.24 - scene02Blend * 0.28,
        4.2,
        delta
      );
      camera.lookAt(stageGroup.position.x * 0.25, targetStageY - scene02Blend * 0.1, 0);

      // Central Smartphone: centered hero in Scene 01, slides smoothly aside in Scene 02
      const phoneTargetX = activeId ? -0.45 : -scene02Blend * (isDesktopWide ? 1.55 : 0.85);
      const phoneTargetZ = activeId ? -1.45 : 0.25 - scene02Blend * 0.55;
      const phoneTargetY = 0.08 + Math.sin(elapsed * 0.85) * 0.08 * motionScale - scene02Blend * 0.12;
      const phoneTargetRotY =
        (activeId ? -0.45 : Math.sin(elapsed * 0.38) * 0.22 * motionScale) +
        pointerSmooth.x * 0.28 +
        scene02Blend * 0.55;
      const phoneTargetRotX =
        (activeId ? 0.05 : Math.cos(elapsed * 0.42) * 0.06 * motionScale) - pointerSmooth.y * 0.18;

      smartphone.position.x = THREE.MathUtils.damp(smartphone.position.x, phoneTargetX, 4.8, delta);
      smartphone.position.y = THREE.MathUtils.damp(smartphone.position.y, phoneTargetY, 4.8, delta);
      smartphone.position.z = THREE.MathUtils.damp(smartphone.position.z, phoneTargetZ, 4.8, delta);
      smartphone.rotation.y = THREE.MathUtils.damp(smartphone.rotation.y, phoneTargetRotY, 4.8, delta);
      smartphone.rotation.x = THREE.MathUtils.damp(smartphone.rotation.x, phoneTargetRotX, 4.8, delta);
      smartphone.rotation.z = THREE.MathUtils.damp(
        smartphone.rotation.z,
        -0.04 - pointerSmooth.x * 0.05 - scene02Blend * 0.08,
        4.8,
        delta
      );

      // Floating Laptop: enters boldly toward foreground center-right during Scene 02
      const laptopTargetX = activeId
        ? 2.85
        : (isDesktopWide ? 2.25 : 1.55) - scene02Blend * (isDesktopWide ? 1.15 : 0.9);
      const laptopTargetY =
        -0.82 + scene02Blend * 0.72 + Math.cos(elapsed * 0.72 + 1.1) * 0.09 * motionScale;
      const laptopTargetZ = activeId ? -1.95 : -1.25 + scene02Blend * 1.55;
      const laptopTargetScale = activeId ? 0.52 : 0.6 + scene02Blend * 0.24;

      floatingLaptop.position.x = THREE.MathUtils.damp(floatingLaptop.position.x, laptopTargetX, 4.5, delta);
      floatingLaptop.position.y = THREE.MathUtils.damp(floatingLaptop.position.y, laptopTargetY, 4.5, delta);
      floatingLaptop.position.z = THREE.MathUtils.damp(floatingLaptop.position.z, laptopTargetZ, 4.5, delta);
      floatingLaptop.rotation.y = THREE.MathUtils.damp(
        floatingLaptop.rotation.y,
        -0.52 + scene02Blend * 0.26 + pointerSmooth.x * 0.2,
        4.5,
        delta
      );
      floatingLaptop.rotation.x = THREE.MathUtils.damp(
        floatingLaptop.rotation.x,
        0.18 - pointerSmooth.y * 0.12,
        4.5,
        delta
      );
      const lScale = THREE.MathUtils.damp(floatingLaptop.scale.x, laptopTargetScale, 4.5, delta);
      floatingLaptop.scale.setScalar(lScale);

      // Translucent Glass HUD Panels float independently in opposite directions
      glassPanelLeft.position.y = 0.08 + Math.sin(elapsed * 0.82 + 0.5) * 0.14 * motionScale;
      glassPanelLeft.position.x =
        (isDesktopWide ? -2.95 : -2.15) - scene02Blend * 0.35 + pointerSmooth.x * 0.22;
      glassPanelRight.position.y = 1.48 + Math.cos(elapsed * 0.78 + 2.0) * 0.12 * motionScale;
      glassPanelRight.position.x =
        (isDesktopWide ? 2.85 : 2.15) + scene02Blend * 0.25 + pointerSmooth.x * 0.18;

      // Halo Light Rings & Mini CPU
      heroHaloRing.rotation.z = elapsed * 0.32 * motionScale;
      outerOrbitRing.rotation.z = -elapsed * 0.18 * motionScale;
      miniCpu.position.y = 1.82 + Math.sin(elapsed * 0.95 + 1.4) * 0.1 * motionScale;
      miniCpu.rotation.y = elapsed * 0.35 * motionScale;

      shadowPlane.scale.setScalar(1 + Math.sin(elapsed * 0.85) * 0.03 * motionScale);

      // Orbiting Clickable 3D Cards
      const spreadX = (currentMetrics.isCompact ? 0.74 : 1.0) * (1 + scene02Blend * 0.24);
      const spreadY = (currentMetrics.isCompact ? 0.88 : 1.0) * (1 + scene02Blend * 0.12);

      for (let i = 0; i < cardHandles.length; i++) {
        const card = cardHandles[i];
        const isSelected = activeId === card.id;
        const isHovered = hoveredCardId === card.id;

        if (isSelected) {
          _targetPos.set(isDesktopWide ? -0.25 : 0, 0.25, 3.05);
          card.group.position.x = THREE.MathUtils.damp(card.group.position.x, _targetPos.x, 6.5, delta);
          card.group.position.y = THREE.MathUtils.damp(card.group.position.y, _targetPos.y, 6.5, delta);
          card.group.position.z = THREE.MathUtils.damp(card.group.position.z, _targetPos.z, 6.5, delta);
          card.group.rotation.x = THREE.MathUtils.damp(card.group.rotation.x, -pointerSmooth.y * 0.08, 6.5, delta);
          card.group.rotation.y = THREE.MathUtils.damp(card.group.rotation.y, pointerSmooth.x * 0.12, 6.5, delta);
          card.group.rotation.z = THREE.MathUtils.damp(card.group.rotation.z, 0, 6.5, delta);
          const s = THREE.MathUtils.damp(card.group.scale.x, 1.15, 6.5, delta);
          card.group.scale.setScalar(s);
        } else {
          const hoverPush = isHovered ? 0.42 : 0;
          const recedeZ = activeId ? -1.4 : 0;
          const orbitAngle = elapsed * 0.14 * motionScale + card.floatPhase;
          const bobY = Math.sin(elapsed * card.floatSpeed + card.floatPhase) * card.floatAmp * motionScale;
          const driftX = Math.cos(orbitAngle) * 0.09 * motionScale;

          const targetX = card.basePos.x * spreadX + driftX + pointerSmooth.x * card.depthFactor * 0.42;
          const targetY = card.basePos.y * spreadY + bobY + pointerSmooth.y * card.depthFactor * 0.28;
          const targetZ = card.basePos.z + hoverPush + recedeZ;

          card.group.position.x = THREE.MathUtils.damp(card.group.position.x, targetX, 5.2, delta);
          card.group.position.y = THREE.MathUtils.damp(card.group.position.y, targetY, 5.2, delta);
          card.group.position.z = THREE.MathUtils.damp(card.group.position.z, targetZ, 5.2, delta);

          const rotY = card.baseRot.y + pointerSmooth.x * 0.16 + (isHovered ? -card.baseRot.y * 0.45 : 0);
          const rotX = card.baseRot.x - pointerSmooth.y * 0.12;
          card.group.rotation.x = THREE.MathUtils.damp(card.group.rotation.x, rotX, 5.5, delta);
          card.group.rotation.y = THREE.MathUtils.damp(card.group.rotation.y, rotY, 5.5, delta);
          card.group.rotation.z = THREE.MathUtils.damp(card.group.rotation.z, card.baseRot.z, 5.5, delta);

          const targetScale = isHovered ? 1.07 : activeId ? 0.86 : currentMetrics.isCompact ? 0.86 : 1.0;
          const s = THREE.MathUtils.damp(card.group.scale.x, targetScale, 6.0, delta);
          card.group.scale.setScalar(s);
        }

        const targetGlow = isSelected ? 1.25 : isHovered ? 0.85 : 0.0;
        card.accentBarMat.emissiveIntensity = THREE.MathUtils.damp(
          card.accentBarMat.emissiveIntensity,
          targetGlow,
          8.0,
          delta
        );
      }

      // Geometric Accents & Instanced Data Particles
      for (let i = 0; i < geometricAccents.orbiters.length; i++) {
        const orb = geometricAccents.orbiters[i];
        orb.mesh.position.y = orb.basePos.y + Math.sin(elapsed * orb.speed + orb.phase) * 0.14 * motionScale;
        orb.mesh.rotation.x = elapsed * 0.22 * motionScale + orb.phase;
        orb.mesh.rotation.y = elapsed * 0.34 * motionScale;
      }
      dataParticles.update(elapsed, motionScale);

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
      disposeSceneResources(scene, ownedTextures, envRT);
      renderer.dispose();
    };
  }, [scrollProgressRef]);

  if (webglUnavailable) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#F5F1E9] p-8">
        <div className="max-w-md text-center space-y-3 border border-[#171717]/15 bg-[#FAF7F2] p-8 rounded-2xl">
          <p className="font-editorial text-2xl text-[#171717]">Tameem Nexus Studio</p>
          <p className="text-sm text-[#57524A]">
            Real-time 3D exhibition requires WebGL. All studio capabilities, portfolio concepts, and enquiry tools remain accessible below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full select-none touch-pan-y"
      aria-label="Interactive 3D digital exhibition featuring a central floating smartphone, floating laptop, glass UI panels, and clickable studio interface cards"
      role="img"
    />
  );
};
