'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, Grid } from '@react-three/drei';
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { seededRandom } from '@/lib/utils';

export interface SceneParams {
  nodes: number;
  linkDensity: number;
  spin: number;
  packetSpeed: number;
  bloom: number;
  fog: number;
  particles: number;
  distance: number;
  palette: PaletteName;
  wireframe: boolean;
  grid: boolean;
  dof: boolean;
  autoRotate: boolean;
  quality: number;
  seed: number;
}

export type PaletteName = 'signal' | 'forge' | 'spectrum' | 'blueprint' | 'ember';

export const PALETTES: Record<
  PaletteName,
  {
    label: string;
    clusters: string[];
    edge: string;
    particle: string;
    fog: string;
    key: string;
    rim: string;
    fill: string;
  }
> = {
  signal: {
    label: 'Phosphor signal',
    clusters: ['#22D3EE', '#3B82F6', '#8B5CF6', '#EC4899', '#84CC16'],
    edge: '#0E7490',
    particle: '#67E8F9',
    fog: '#05080C',
    key: '#22D3EE',
    rim: '#EC4899',
    fill: '#3B82F6',
  },
  forge: {
    label: 'Build forge',
    clusters: ['#F59E0B', '#FBBF24', '#EF4444', '#84CC16', '#22D3EE'],
    edge: '#B45309',
    particle: '#FDE68A',
    fog: '#0A0705',
    key: '#F59E0B',
    rim: '#EF4444',
    fill: '#84CC16',
  },
  spectrum: {
    label: 'Full spectrum',
    clusters: ['#22D3EE', '#84CC16', '#F59E0B', '#EF4444', '#EC4899'],
    edge: '#7C3AED',
    particle: '#A78BFA',
    fog: '#07050C',
    key: '#8B5CF6',
    rim: '#22D3EE',
    fill: '#EC4899',
  },
  blueprint: {
    label: 'Blueprint paper',
    clusters: ['#0E7490', '#2563EB', '#7C3AED', '#DB2777', '#65A30D'],
    edge: '#94A3B8',
    particle: '#0E7490',
    fog: '#F5F2EC',
    key: '#0E7490',
    rim: '#DB2777',
    fill: '#2563EB',
  },
  ember: {
    label: 'Ember alert',
    clusters: ['#EF4444', '#F97316', '#F59E0B', '#EC4899', '#22D3EE'],
    edge: '#991B1B',
    particle: '#FCA5A5',
    fog: '#0C0505',
    key: '#EF4444',
    rim: '#F59E0B',
    fill: '#EC4899',
  },
};

export const CLUSTER_NAMES = ['Identity', 'Realtime', 'Commerce', 'Data', 'Interface'];

interface Graph {
  positions: Float32Array;
  colors: Float32Array;
  scales: Float32Array;
  cluster: Uint8Array;
  edges: [number, number][];
  edgePositions: Float32Array;
  edgeColors: Float32Array;
}

function buildGraph(params: SceneParams): Graph {
  const rand = seededRandom(params.seed);
  const count = params.nodes;
  const palette = PALETTES[params.palette];
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const cluster = new Uint8Array(count);
  const color = new THREE.Color();

  const centers = CLUSTER_NAMES.map((_, i) => {
    const angle = (i / CLUSTER_NAMES.length) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * 4.1, (rand() - 0.5) * 2.6, Math.sin(angle) * 4.1);
  });

  for (let i = 0; i < count; i += 1) {
    const c = i % CLUSTER_NAMES.length;
    cluster[i] = c;
    const center = centers[c]!;
    const radius = 1.15 + rand() * 1.5;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    positions[i * 3] = center.x + radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = center.y + radius * Math.cos(phi) * 0.72;
    positions[i * 3 + 2] = center.z + radius * Math.sin(phi) * Math.sin(theta);
    color.set(palette.clusters[c]!);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    scales[i] = i % 11 === 0 ? 0.34 : 0.1 + rand() * 0.13;
  }

  const edges: [number, number][] = [];
  const maxDist = 1.5 + params.linkDensity * 2.6;
  for (let i = 0; i < count; i += 1) {
    for (let j = i + 1; j < count; j += 1) {
      const dx = positions[i * 3]! - positions[j * 3]!;
      const dy = positions[i * 3 + 1]! - positions[j * 3 + 1]!;
      const dz = positions[i * 3 + 2]! - positions[j * 3 + 2]!;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const sameCluster = cluster[i] === cluster[j];
      const threshold = sameCluster ? maxDist : maxDist * 0.42;
      if (dist < threshold && (sameCluster || rand() > 0.55)) edges.push([i, j]);
    }
  }

  const edgePositions = new Float32Array(edges.length * 6);
  const edgeColors = new Float32Array(edges.length * 6);
  const edgeColor = new THREE.Color(palette.edge);
  edges.forEach(([a, b], index) => {
    edgePositions.set(positions.subarray(a * 3, a * 3 + 3), index * 6);
    edgePositions.set(positions.subarray(b * 3, b * 3 + 3), index * 6 + 3);
    const ca = new THREE.Color(colors[a * 3]!, colors[a * 3 + 1]!, colors[a * 3 + 2]!);
    const cb = new THREE.Color(colors[b * 3]!, colors[b * 3 + 1]!, colors[b * 3 + 2]!);
    const mixA = ca.clone().lerp(edgeColor, 0.45);
    const mixB = cb.clone().lerp(edgeColor, 0.45);
    edgeColors.set([mixA.r, mixA.g, mixA.b], index * 6);
    edgeColors.set([mixB.r, mixB.g, mixB.b], index * 6 + 3);
  });

  return { positions, colors, scales, cluster, edges, edgePositions, edgeColors };
}

function Nodes({ graph, wireframe, emissive }: { graph: Graph; wireframe: boolean; emissive: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = graph.scales.length;

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const color = new THREE.Color();
    for (let i = 0; i < count; i += 1) {
      dummy.position.set(graph.positions[i * 3]!, graph.positions[i * 3 + 1]!, graph.positions[i * 3 + 2]!);
      dummy.scale.setScalar(graph.scales[i]!);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.setRGB(graph.colors[i * 3]!, graph.colors[i * 3 + 1]!, graph.colors[i * 3 + 2]!);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [graph, count, dummy]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i += 1) {
      const pulse = 1 + Math.sin(t * 1.4 + i * 0.7) * 0.12;
      dummy.position.set(graph.positions[i * 3]!, graph.positions[i * 3 + 1]!, graph.positions[i * 3 + 2]!);
      dummy.scale.setScalar(graph.scales[i]! * pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial
        wireframe={wireframe}
        roughness={0.16}
        metalness={0.88}
        emissive={emissive}
        emissiveIntensity={0.42}
        toneMapped={false}
        envMapIntensity={1.6}
      />
    </instancedMesh>
  );
}

function Edges({ graph }: { graph: Graph }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(graph.edgePositions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(graph.edgeColors, 3));
    return g;
  }, [graph]);

  useLayoutEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <lineSegments geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.42}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </lineSegments>
  );
}

function Packets({ graph, speed, palette }: { graph: Graph; speed: number; palette: PaletteName }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = Math.min(graph.edges.length, 220);
  const offsets = useMemo(() => {
    const rand = seededRandom(99);
    return Array.from({ length: count }, () => rand());
  }, [count]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const color = new THREE.Color(PALETTES[palette].particle);
    for (let i = 0; i < count; i += 1) mesh.setColorAt(i, color);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, palette]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh || count === 0) return;
    const t = clock.elapsedTime * speed * 0.32;
    for (let i = 0; i < count; i += 1) {
      const edge = graph.edges[i % graph.edges.length]!;
      const progress = (t + offsets[i]!) % 1;
      const ax = graph.positions[edge[0] * 3]!;
      const ay = graph.positions[edge[0] * 3 + 1]!;
      const az = graph.positions[edge[0] * 3 + 2]!;
      const bx = graph.positions[edge[1] * 3]!;
      const by = graph.positions[edge[1] * 3 + 1]!;
      const bz = graph.positions[edge[1] * 3 + 2]!;
      dummy.position.set(ax + (bx - ax) * progress, ay + (by - ay) * progress, az + (bz - az) * progress);
      dummy.scale.setScalar(0.055 + Math.sin(progress * Math.PI) * 0.05);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  );
}

function Dust({ amount, palette }: { amount: number; palette: PaletteName }) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const rand = seededRandom(4242);
    const positions = new Float32Array(amount * 3);
    for (let i = 0; i < amount; i += 1) {
      const r = 9 + rand() * 16;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = (rand() - 0.5) * 20;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [amount]);

  useLayoutEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.012;
  });

  if (amount === 0) return null;

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.055}
        color={PALETTES[palette].particle}
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

function CameraRig({ params }: { params: SceneParams }) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }, delta) => {
    const drift = params.autoRotate ? 0.055 : 0.012;
    const t = clock.elapsedTime * drift;
    target.set(Math.sin(t) * 0.9, Math.sin(t * 0.6) * 0.55, params.distance);
    camera.position.lerp(target, Math.min(delta * 0.55, 1));
  });
  return null;
}

export function Constellation({ params }: { params: SceneParams }) {
  // Rebuild only when the graph's shape changes — not on every animation slider.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const graph = useMemo(
    () => buildGraph(params),
    [params.nodes, params.linkDensity, params.palette, params.seed],
  );
  const palette = PALETTES[params.palette];
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * params.spin * 0.12;
  });

  return (
    <>
      <color attach="background" args={[palette.fog]} />
      <fogExp2 attach="fog" args={[palette.fog, params.fog]} />

      <ambientLight intensity={0.22} />
      <directionalLight position={[6, 8, 5]} intensity={2.1} color={palette.key} />
      <directionalLight position={[-7, -3, -6]} intensity={1.5} color={palette.rim} />
      <pointLight position={[0, 0, 0]} intensity={22} distance={16} color={palette.fill} />

      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.4} position={[0, 4, -6]} scale={[10, 6, 1]} color={palette.key} />
        <Lightformer intensity={1.6} position={[-6, -2, 4]} scale={[8, 4, 1]} color={palette.rim} />
        <Lightformer intensity={1.1} position={[6, 2, 4]} scale={[6, 6, 1]} color={palette.fill} />
      </Environment>

      <group ref={group}>
        <Nodes graph={graph} wireframe={params.wireframe} emissive={palette.clusters[0]!} />
        <Edges graph={graph} />
        <Packets graph={graph} speed={params.packetSpeed} palette={params.palette} />
      </group>

      <Dust amount={params.particles} palette={params.palette} />

      {params.grid ? (
        <Grid
          position={[0, -5.2, 0]}
          args={[40, 40]}
          cellSize={1}
          cellThickness={0.6}
          cellColor={palette.edge}
          sectionSize={5}
          sectionThickness={1.1}
          sectionColor={palette.clusters[0]!}
          fadeDistance={38}
          fadeStrength={1.4}
          followCamera={false}
          infiniteGrid
        />
      ) : null}

      <CameraRig params={params} />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.62}
        zoomSpeed={0.75}
        minDistance={5}
        maxDistance={30}
        enablePan={false}
        autoRotate={false}
      />

      <EffectComposer enableNormalPass={false} multisampling={0}>
        <Bloom
          intensity={params.bloom}
          luminanceThreshold={0.18}
          luminanceSmoothing={0.5}
          mipmapBlur
          radius={0.72}
        />
        {params.dof ? <DepthOfField focusDistance={0.012} focalLength={0.05} bokehScale={3.2} /> : null}
        <Noise opacity={0.028} />
        <Vignette eskil={false} offset={0.22} darkness={0.82} />
      </EffectComposer>
    </>
  );
}
