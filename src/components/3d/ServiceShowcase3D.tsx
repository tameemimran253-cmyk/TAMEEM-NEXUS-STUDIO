import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createContactShadowTexture,
  createInterfaceCardTexture,
  createPhoneScreenTexture,
} from './proceduralTextures';
import { buildHeroSmartphone, createRoundedRectShape } from './studioPrimitives';

export type ActiveServiceKey = 'web-dev' | 'app-dev' | 'automation' | 'ai-solutions';

interface ServiceShowcase3DProps {
  activeService: ActiveServiceKey;
}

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

export const ServiceShowcase3D: React.FC<ServiceShowcase3DProps> = ({ activeService }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeServiceRef = useRef<ActiveServiceKey>(activeService);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    activeServiceRef.current = activeService;
  }, [activeService]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 480);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeae3d8);
    scene.fog = new THREE.FogExp2(0xeae3d8, 0.032);

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 640) / (container.clientHeight || 480),
      0.1,
      50
    );
    camera.position.set(0, 0.25, 6.8);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Gallery 3-point lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcabca8, 1.05);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e4, 1.8);
    key.position.set(4.5, 6.2, 5.2);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xf15a35, 0.55);
    rim.position.set(-4.5, 2.5, -4.0);
    scene.add(rim);

    // Ground contact shadow
    const shadowTex = createContactShadowTexture();
    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 3.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.set(0, -1.85, 0);
    scene.add(shadowFloor);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const texWeb = createInterfaceCardTexture('card-web', maxAniso);
    const texCode = createInterfaceCardTexture('card-code', maxAniso);
    const texUI = createInterfaceCardTexture('card-ui', maxAniso);
    const texAI = createInterfaceCardTexture('card-ai', maxAniso);
    const texPhone = createPhoneScreenTexture(maxAniso);

    // Shared PBR Materials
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
      anisotropy: 0.7,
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

    // =========================================================================
    // 1. WEB DEVELOPMENT — Floating Desktop Browser + Layered UI Panes
    // =========================================================================
    const webGroup = new THREE.Group();
    const browserShape = createRoundedRectShape(3.45, 2.25, 0.14);
    const browserChassis = new THREE.Mesh(
      new THREE.ExtrudeGeometry(browserShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 3,
      }).center(),
      charcoalMetal
    );
    browserChassis.castShadow = !isSoftwareGl;
    webGroup.add(browserChassis);

    const browserScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(3.26, 2.06),
      new THREE.MeshStandardMaterial({
        map: texWeb,
        roughness: 0.22,
        metalness: 0.04,
      })
    );
    browserScreen.position.z = 0.068;
    webGroup.add(browserScreen);

    // Floating layered front UI code slab
    const webSubPanel1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.95, 0.045),
      [
        bronzeMetal,
        bronzeMetal,
        bronzeMetal,
        bronzeMetal,
        new THREE.MeshStandardMaterial({ map: texCode, roughness: 0.25 }),
        charcoalMetal,
      ]
    );
    webSubPanel1.position.set(1.42, -0.78, 0.58);
    webSubPanel1.rotation.y = -0.22;
    webGroup.add(webSubPanel1);

    // Floating top-left typography token card
    const webSubPanel2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.28, 0.84, 0.04),
      [
        bronzeMetal,
        bronzeMetal,
        bronzeMetal,
        bronzeMetal,
        new THREE.MeshStandardMaterial({ map: texUI, roughness: 0.28 }),
        ivoryMat,
      ]
    );
    webSubPanel2.position.set(-1.45, 0.85, 0.45);
    webSubPanel2.rotation.y = 0.2;
    webGroup.add(webSubPanel2);

    scene.add(webGroup);

    // =========================================================================
    // 2. APP DEVELOPMENT — Three Staggered Floating 3D Smartphone Screens
    // =========================================================================
    const appGroup = new THREE.Group();
    const mainPhone = buildHeroSmartphone(texPhone, isSoftwareGl);
    mainPhone.scale.setScalar(0.84);
    mainPhone.position.set(0, 0.05, 0.35);
    appGroup.add(mainPhone);

    const leftPhone = buildHeroSmartphone(texPhone, isSoftwareGl);
    leftPhone.scale.setScalar(0.68);
    leftPhone.position.set(-1.55, -0.15, -0.45);
    leftPhone.rotation.set(0.06, 0.36, 0.07);
    appGroup.add(leftPhone);

    const rightPhone = buildHeroSmartphone(texPhone, isSoftwareGl);
    rightPhone.scale.setScalar(0.68);
    rightPhone.position.set(1.55, 0.18, -0.35);
    rightPhone.rotation.set(-0.05, -0.34, -0.06);
    appGroup.add(rightPhone);

    scene.add(appGroup);

    // =========================================================================
    // 3. SOFTWARE AUTOMATION — Connected 3D Workflow Nodes & Animated Data Pathways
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

      // Machined status indicator strip on top of each node
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.04, 0.04),
        idx === 0 || idx === 3 ? orangeMat : bronzeMetal
      );
      strip.position.set(0, 0.22, 0.15);
      nodeWrap.add(strip);

      // Side connector ports
      const portGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.08, 16);
      portGeo.rotateZ(Math.PI / 2);
      const portL = new THREE.Mesh(portGeo, bronzeMetal);
      portL.position.set(-0.44, 0, 0);
      const portR = new THREE.Mesh(portGeo, bronzeMetal);
      portR.position.set(0.44, 0, 0);
      nodeWrap.add(portL, portR);

      nodeWrap.position.copy(pos);
      autoGroup.add(nodeWrap);
      nodeMeshes.push(nodeWrap);
    });

    // Curved data conduits (TubeGeometry) + animated traveling pulses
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

      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.024, 10, false),
        bronzeMetal
      );
      autoGroup.add(tube);

      const pulseMesh = new THREE.Mesh(pulseGeo, orangeMat);
      autoGroup.add(pulseMesh);
      pulses.push({ mesh: pulseMesh, curveIndex: cIdx, offset: cIdx * 0.27, speed: 0.42 + cIdx * 0.05 });
    });

    scene.add(autoGroup);

    // =========================================================================
    // 4. AI AGENT SERVICES — Faceted Core + Floating Conversational Panels
    // =========================================================================
    const aiGroup = new THREE.Group();

    const aiCoreGroup = new THREE.Group();
    const innerOct = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), charcoalMetal);
    const outerCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.76, 1),
      new THREE.MeshBasicMaterial({
        color: 0xb69a78,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      })
    );
    const orbitalRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.022, 16, 72), bronzeMetal);
    orbitalRing.rotation.x = Math.PI / 2.6;
    const accentOrb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), orangeMat);
    accentOrb.position.set(1.18, 0, 0);
    orbitalRing.add(accentOrb);
    aiCoreGroup.add(innerOct, outerCage, orbitalRing);
    aiGroup.add(aiCoreGroup);

    // Floating conversational panels orbiting AI core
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

    scene.add(aiGroup);

    const groupsMap: Record<ActiveServiceKey, THREE.Group> = {
      'web-dev': webGroup,
      'app-dev': appGroup,
      automation: autoGroup,
      'ai-solutions': aiGroup,
    };

    (Object.keys(groupsMap) as ActiveServiceKey[]).forEach((k) => {
      const isInitial = k === activeServiceRef.current;
      groupsMap[k].visible = isInitial;
      groupsMap[k].scale.setScalar(isInitial ? 1 : 0.001);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer interaction
    const pointer = { tx: 0, ty: 0, sx: 0, sy: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.ty = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    const onResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    let isVisible = false;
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
      { threshold: 0.05 }
    );
    observer.observe(container);

    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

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
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const clock = new THREE.Clock();
    const _pulsePoint = new THREE.Vector3();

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

      // Specific subtle motion per sculpture
      if (webGroup.visible) {
        webSubPanel1.position.y = -0.78 + Math.sin(t * 1.1) * 0.06 * motion;
        webSubPanel2.position.y = 0.85 + Math.cos(t * 0.95) * 0.06 * motion;
      }

      if (appGroup.visible) {
        leftPhone.position.y = -0.15 + Math.sin(t * 0.9 + 1.0) * 0.09 * motion;
        rightPhone.position.y = 0.18 + Math.cos(t * 0.95 + 2.1) * 0.09 * motion;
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

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      [shadowTex, texWeb, texCode, texUI, texAI, texPhone].forEach((t) => t.dispose());
      envRT.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((item) => item.dispose());
        else if (m) m.dispose();
      });
      renderer.dispose();
    };
  }, []);

  if (fallbackMode) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#EAE3D8] p-8 text-center">
        <p className="text-sm text-[#57524A]">Interactive 3D service preview unavailable on this device.</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      aria-label={`Interactive 3D visualization for ${activeService}`}
      role="img"
    />
  );
};
