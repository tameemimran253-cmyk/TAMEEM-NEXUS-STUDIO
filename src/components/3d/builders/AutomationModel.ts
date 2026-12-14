import * as THREE from 'three';
import { createRoundedRectShape } from '../studioPrimitives';

export type AutomationStageId = 'input' | 'processing' | 'routing' | 'output';

export interface AutomationStageSpec {
  id: AutomationStageId;
  step: string;
  title: string;
  label: string;
  description: string;
  capabilities: string[];
  cameraPos: [number, number, number];
  lookTarget: [number, number, number];
}

export const AUTOMATION_STAGES: AutomationStageSpec[] = [
  {
    id: 'input',
    step: '01 · INPUT',
    title: 'Event & Webhook Capture',
    label: 'Structured Intake',
    description:
      'Incoming enquiries, form payloads, CRM webhooks, and app events are captured, schema-validated, and normalized at the edge before entering the workflow.',
    capabilities: ['Webhook & REST Event Ingestion', 'Strict Schema Validation', 'Idempotent Deduplication'],
    cameraPos: [-2.65, 0.9, 4.4],
    lookTarget: [-2.25, 0.12, 0.1],
  },
  {
    id: 'processing',
    step: '02 · PROCESSING',
    title: 'Transformation & AI Enrichment',
    label: 'Logic Engine',
    description:
      'Connected worker blocks enrich records, classify intent, query databases, and execute deterministic business logic without manual spreadsheets or copy-pasting.',
    capabilities: ['Node.js & Python Workers', 'Structured LLM Classification', 'Database Hydration & Joins'],
    cameraPos: [-0.35, 1.35, 4.2],
    lookTarget: [-0.25, 0.65, 0.0],
  },
  {
    id: 'routing',
    step: '03 · ROUTING',
    title: 'Multi-App Synchronization',
    label: 'Connected Systems',
    description:
      'Data branches safely across connected tools—updating client portals, triggering notifications, and persisting audit trails in parallel.',
    capabilities: ['Conditional Branching Rules', 'Retry & Dead-Letter Queues', 'Cross-Platform Sync'],
    cameraPos: [0.3, -0.45, 4.4],
    lookTarget: [0.15, -0.78, 0.25],
  },
  {
    id: 'output',
    step: '04 · OUTPUT',
    title: 'Automated Delivery & Insights',
    label: 'Live Execution',
    description:
      'Verified outputs arrive in dashboards, email/messaging alerts, and live client interfaces—giving teams measurable time savings and reliable operational visibility.',
    capabilities: ['Real-Time Dashboard Sync', 'Automated Alerts & Summaries', 'Deterministic Audit Logging'],
    cameraPos: [2.6, 0.85, 4.4],
    lookTarget: [2.25, 0.08, 0.1],
  },
];

export interface AutomationModelHandle {
  group: THREE.Group;
  hitTargets: THREE.Object3D[];
  update: (
    elapsed: number,
    delta: number,
    motionScale: number,
    activeStage: AutomationStageId | null,
    hoveredStage: AutomationStageId | null
  ) => void;
}

/**
 * Builds a spatial 3D Software Automation workflow environment showing
 * Input → Processing & Routing → Output with floating process blocks,
 * connected app tiles, rotating data torus structures, and animated data particles.
 */
export function buildAutomationModel(isSoftwareGl: boolean): AutomationModelHandle {
  const group = new THREE.Group();
  group.name = 'SpatialAutomationSystem';

  const charcoalMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b1a18,
    metalness: 0.84,
    roughness: 0.26,
    clearcoat: 0.4,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xf5f1e9,
    roughness: 0.45,
    metalness: 0.08,
  });
  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xb69a78,
    metalness: 0.92,
    roughness: 0.22,
    anisotropy: 0.75,
  });

  const makeStageGlow = () =>
    new THREE.MeshStandardMaterial({
      color: 0xf15a35,
      emissive: new THREE.Color(0xf15a35),
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.4,
    });

  const stageMaterials: Record<AutomationStageId, THREE.MeshStandardMaterial> = {
    input: makeStageGlow(),
    processing: makeStageGlow(),
    routing: makeStageGlow(),
    output: makeStageGlow(),
  };

  // Spatial positions progressing left (Input) -> center top/bottom (Processing / Routing) -> right (Output)
  const stageCoords: Record<AutomationStageId, THREE.Vector3> = {
    input: new THREE.Vector3(-2.35, 0.14, 0.12),
    processing: new THREE.Vector3(-0.22, 0.82, -0.18),
    routing: new THREE.Vector3(0.18, -0.84, 0.32),
    output: new THREE.Vector3(2.35, 0.08, 0.12),
  };

  const blockGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.06, 0.76, 0.14), {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 3,
  }).center();

  const portGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.12, 16);
  portGeo.rotateZ(Math.PI / 2);

  const stageNodes: {
    id: AutomationStageId;
    node: THREE.Group;
    basePos: THREE.Vector3;
    ring: THREE.Mesh;
  }[] = [];
  const hitTargets: THREE.Object3D[] = [];
  const invisibleMat = new THREE.MeshBasicMaterial({ visible: false });

  (Object.keys(stageCoords) as AutomationStageId[]).forEach((id, idx) => {
    const pos = stageCoords[id];
    const node = new THREE.Group();
    node.position.copy(pos);

    const bodyMat = idx === 0 || idx === 3 ? charcoalMat : idx === 1 ? ivoryMat : bronzeMat;
    const body = new THREE.Mesh(blockGeo, bodyMat);
    body.castShadow = !isSoftwareGl;
    body.receiveShadow = !isSoftwareGl;
    node.add(body);

    // Front recessed architectural inlay plate
    const inlay = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.42, 0.04),
      idx === 1 ? charcoalMat : ivoryMat
    );
    inlay.position.set(0, -0.02, 0.19);
    node.add(inlay);

    // Glowing top signal status bar
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.055), stageMaterials[id]);
    ledBar.position.set(0, 0.27, 0.19);
    node.add(ledBar);

    // Precision side conduit ports
    const portL = new THREE.Mesh(portGeo, bronzeMat);
    portL.position.set(-0.56, 0, 0);
    const portR = new THREE.Mesh(portGeo, bronzeMat);
    portR.position.set(0.56, 0, 0);
    node.add(portL, portR);

    // Orbiting geometric data ring around each workflow block
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.014, 12, 48), bronzeMat);
    ring.rotation.x = Math.PI / 2.2;
    ring.position.z = -0.06;
    node.add(ring);

    // Layer-1 clickable proxy
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.96, 0.56), invisibleMat);
    hit.layers.set(1);
    hit.userData.stageId = id;
    node.add(hit);
    hitTargets.push(hit);

    group.add(node);
    stageNodes.push({ id, node, basePos: pos.clone(), ring });
  });

  // Floating Connected Application Icon Tiles orbiting Input & Output
  const appTiles: { mesh: THREE.Group; basePos: THREE.Vector3; phase: number }[] = [];
  const tileCoords: [number, number, number][] = [
    [-3.15, 0.96, -0.45],
    [-3.05, -0.78, 0.55],
    [3.12, 0.92, -0.35],
    [3.08, -0.82, 0.48],
  ];
  const tileGeo = new THREE.BoxGeometry(0.42, 0.42, 0.08);
  tileCoords.forEach((tc, i) => {
    const tGroup = new THREE.Group();
    const base = new THREE.Mesh(tileGeo, i % 2 === 0 ? ivoryMat : charcoalMat);
    const glyph = new THREE.Mesh(
      i % 2 === 0 ? new THREE.OctahedronGeometry(0.11, 0) : new THREE.TorusGeometry(0.1, 0.025, 10, 24),
      i === 0 || i === 3 ? stageMaterials.input : bronzeMat
    );
    glyph.position.z = 0.08;
    tGroup.add(base, glyph);
    tGroup.position.set(...tc);
    group.add(tGroup);
    appTiles.push({ mesh: tGroup, basePos: tGroup.position.clone(), phase: i * 1.4 });
  });

  // Curved 3D Conduits + Moving Data Particles (Input -> Processing/Routing -> Output + feedback loop)
  const connections: [AutomationStageId, AutomationStageId, number][] = [
    ['input', 'processing', 0.45],
    ['input', 'routing', -0.35],
    ['processing', 'routing', 0.3],
    ['processing', 'output', 0.42],
    ['routing', 'output', -0.38],
  ];

  const curves: THREE.CatmullRomCurve3[] = [];
  const particleOrbs: { mesh: THREE.Mesh; curveIdx: number; offset: number; speed: number }[] = [];
  const orbGeo = new THREE.SphereGeometry(0.068, 16, 16);
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xf15a35,
    emissive: new THREE.Color(0xf15a35),
    emissiveIntensity: 1.15,
    roughness: 0.2,
    metalness: 0.35,
  });

  connections.forEach(([fromKey, toKey, arcZ], cIdx) => {
    const a = stageCoords[fromKey];
    const b = stageCoords[toKey];
    const mid = new THREE.Vector3().lerpVectors(a, b, 0.5);
    mid.z += arcZ;
    mid.y += cIdx % 2 === 0 ? 0.16 : -0.16;

    const curve = new THREE.CatmullRomCurve3([a.clone(), mid, b.clone()]);
    curves.push(curve);

    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.024, 10, false), bronzeMat);
    group.add(tube);

    // 2 particles per conduit for continuous visible flow
    for (let k = 0; k < 2; k++) {
      const orb = new THREE.Mesh(orbGeo, orbMat);
      group.add(orb);
      particleOrbs.push({
        mesh: orb,
        curveIdx: cIdx,
        offset: (cIdx * 0.17 + k * 0.5) % 1,
        speed: 0.36 + (cIdx % 3) * 0.05,
      });
    }
  });

  // Central Rotating Architectural Data Torus framing the system
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.012, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xb69a78, transparent: true, opacity: 0.35 })
  );
  outerRing.rotation.x = Math.PI / 2.3;
  outerRing.position.z = -0.35;
  group.add(outerRing);

  const _pt = new THREE.Vector3();

  const update = (
    elapsed: number,
    delta: number,
    motionScale: number,
    activeStage: AutomationStageId | null,
    hoveredStage: AutomationStageId | null
  ) => {
    for (let i = 0; i < stageNodes.length; i++) {
      const sn = stageNodes[i];
      const isSelected = activeStage === sn.id;
      const isHovered = hoveredStage === sn.id;

      sn.node.position.y = sn.basePos.y + Math.sin(elapsed * 1.05 + i * 1.35) * 0.07 * motionScale;
      sn.ring.rotation.z += delta * (isSelected ? 1.4 : 0.48) * motionScale;

      const targetScale = isSelected ? 1.12 : isHovered ? 1.06 : 1.0;
      const s = THREE.MathUtils.damp(sn.node.scale.x, targetScale, 6.5, delta);
      sn.node.scale.setScalar(s);

      const targetGlow = isSelected ? 1.5 : isHovered ? 0.95 : 0.35;
      stageMaterials[sn.id].emissiveIntensity = THREE.MathUtils.damp(
        stageMaterials[sn.id].emissiveIntensity,
        targetGlow,
        7.0,
        delta
      );
    }

    for (let i = 0; i < appTiles.length; i++) {
      const tile = appTiles[i];
      tile.mesh.position.y = tile.basePos.y + Math.cos(elapsed * 0.95 + tile.phase) * 0.09 * motionScale;
      tile.mesh.rotation.y = Math.sin(elapsed * 0.55 + tile.phase) * 0.32 * motionScale;
    }

    outerRing.rotation.z = elapsed * 0.16 * motionScale;

    for (let i = 0; i < particleOrbs.length; i++) {
      const p = particleOrbs[i];
      const u = (elapsed * p.speed * motionScale + p.offset) % 1;
      curves[p.curveIdx].getPointAt(u, _pt);
      p.mesh.position.copy(_pt);
    }
  };

  return {
    group,
    hitTargets,
    update,
  };
}
