"use client";

import React, { useMemo, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { easing } from 'maath';
import { AlertTriangle, Users, Flame, Box, CheckCircle, Zap, type LucideIcon } from 'lucide-react';
import { useTelemetryStore } from '../store/useTelemetryStore';
import { FLOOR_HEIGHT_CONST, FLOORS_COUNT, BUILDING_WIDTH, BUILDING_DEPTH } from '../store/useTelemetryStore';
import { FLOOR_LAYOUTS } from '../data/buildingLayout';
import type { BuildingRoom, RoomGlow } from '@/types';
import { createFloorGlowMaterial, updateFloorGlowMaterial, type GlowNode } from '../shaders/floorGlow';
import { AIScanningBadge } from './AIStatus';
import { HeatmapOverlay } from './HeatmapOverlay';

const FH = FLOOR_HEIGHT_CONST;
const NF = FLOORS_COUNT;
const BW = BUILDING_WIDTH;
const BD = BUILDING_DEPTH;

/* ─── Shared Materials ─────────────────────────────────────── */
const titaniumColor = new THREE.Color('#6b7280');

/* ─── Moving Elevators ──────────────────────────────────────── */
function Elevators({ count = 4 }) {
  const elevatorsRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);
  
  useEffect(() => {
    const id = setInterval(() => {
      if (!elevatorsRef.current) return;
      timeRef.current += 0.12;
      const time = timeRef.current;
      elevatorsRef.current.children.forEach((el, i) => {
        const speed = 0.25 + (i * 0.08);
        const offset = i * 1.8;
        const maxH = (FLOORS_COUNT - 1) * FLOOR_HEIGHT_CONST;
        const raw = (Math.sin(time * speed + offset) + 1) / 2;
        const eased = raw * raw * (3 - 2 * raw);
        el.position.y = eased * maxH;
      });
    }, 120);
    return () => clearInterval(id);
  }, []);

  return (
    <group ref={elevatorsRef}>
      {Array.from({ length: count }).map((_, i) => (
        <group key={i} position={[-1.5 + i * 1, 0, -1.5]}>
           {/* Elevator Car */}
           <mesh>
              <boxGeometry args={[0.8, 2, 1.2]} />
              <meshStandardMaterial color="#111316" metalness={0.7} roughness={0.25} emissive="#111316" emissiveIntensity={0.05} />
            </mesh>
           {/* Glow light inside shaft */}
           <pointLight color="#c8ccd0" intensity={0.15} distance={5} />
        </group>
      ))}
    </group>
  );
}

/* ─── Volumetric Floor Fills — Per-Floor Shader Hotspots ─── */
function VolumetricFloorFills() {
  const recommendations = useTelemetryStore(s => s.recommendations);
  const timeRef = useRef(0);
  const frameSkip = useRef(0);
  const matsRef = useRef<Record<number, THREE.ShaderMaterial>>({});
  const glowNodesRef = useRef<GlowNode[]>([]);

  const glowNodes = useMemo((): GlowNode[] => {
    return recommendations
      .filter(r => r.status.type === 'active')
      .map(r => ({
        position: new THREE.Vector3(r.position[0], r.position[1], r.position[2]),
        color: new THREE.Color(r.color || '#00e699'),
        intensity: r.confidence / 100,
      }));
  }, [recommendations]);
  glowNodesRef.current = glowNodes;

  const hotFloors = useMemo(() => {
    const set = new Set<number>();
    for (const node of glowNodes) {
      set.add(Math.round(node.position.y / FH));
    }
    return set;
  }, [glowNodes]);

  useFrame((_, delta) => {
    frameSkip.current = (frameSkip.current + 1) % 3;
    if (frameSkip.current !== 0) return;
    timeRef.current += delta;
    for (const [floorStr, mat] of Object.entries(matsRef.current)) {
      const floor = Number(floorStr);
      mat.uniforms.uMeshY.value = floor * FH + FH / 2;
      updateFloorGlowMaterial(mat, glowNodesRef.current, timeRef.current);
    }
  });

  useEffect(() => {
    return () => {
      for (const mat of Object.values(matsRef.current)) {
        mat.dispose();
      }
      matsRef.current = {};
    };
  }, []);

  const defaultMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#111316',
    transparent: true,
    opacity: 0.06,
    roughness: 0.4,
    metalness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  }), []);

  return (
    <group>
      {Array.from({ length: NF }).map((_, i) => {
        const y = i * FH + FH / 2;
        if (hotFloors.has(i)) {
          if (!matsRef.current[i]) {
            matsRef.current[i] = createFloorGlowMaterial();
          }
          matsRef.current[i].uniforms.uMeshY.value = y;
          return (
            <mesh key={i} position={[0, y, 0]}>
              <boxGeometry args={[BW - 0.5, FH * 0.3, BD - 0.5]} />
              <primitive object={matsRef.current[i]} attach="material" />
            </mesh>
          );
        }
        return (
          <mesh key={i} position={[0, y, 0]}>
            <boxGeometry args={[BW - 0.5, FH * 0.3, BD - 0.5]} />
            <primitive object={defaultMat} attach="material" />
          </mesh>
        );
      })}
    </group>
  );
}

/* ─── Custom Alert Label (Pixel Perfect matching image) ────────────────────────────────────── */
interface FloatingAlertProps {
  position: [number, number, number];
  title: string;
  subtitle: string;
  detail: string;
  detail2?: string;
  color?: string;
  icon?: LucideIcon;
  extra?: string;
  confidence?: number;
}

function FloatingAlert({ position, title, subtitle, detail, detail2, color = '#8a8f98', icon: Icon, extra, confidence }: FloatingAlertProps) {
  return (
    <group position={position}>
      <Html center distanceFactor={26} style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div style={{
            position: 'absolute', left: '50%', bottom: '-15px', width: '1px', height: '15px',
            background: 'rgba(255,255,255,0.08)', opacity: 0.4
          }} />
          
          <div style={{
            background: 'rgba(11, 12, 14, 0.92)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.03)',
            borderRadius: '6px',
            padding: '12px',
            fontFamily: 'var(--font-sans), system-ui, sans-serif',
            color: '#e8e8e8',
            minWidth: '220px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
              <div style={{ color: '#8a8f98', marginTop: '2px' }}>
                {Icon && <Icon size={16} strokeWidth={1.5} />}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                 <div style={{ fontSize: '11px', color: '#e8e8e8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{title}</div>
                 <div style={{ fontSize: '11px', color: '#8a8f98', fontWeight: 400 }}>{subtitle}</div>
              </div>
            </div>
            
            <div style={{ fontSize: '11px', color: '#e8e8e8', fontWeight: 500, paddingLeft: '24px' }}>{detail}</div>
            {detail2 && <div style={{ fontSize: '11px', color: '#8a8f98', fontWeight: 400, paddingLeft: '24px', marginBottom: '6px' }}>{detail2}</div>}
            
            {extra && <div style={{ fontSize: '11px', color: '#e8e8e8', fontWeight: 600, paddingLeft: '24px', marginTop: '4px', marginBottom: '6px' }}>{extra}</div>}
            
            {confidence && (
              <div style={{
                fontSize: '10px', fontWeight: 500, color: '#8a8f98', paddingLeft: '24px',
                textTransform: 'uppercase', letterSpacing: '0.06em',
                marginTop: '2px',
              }}>
                Confidence {confidence}%
              </div>
            )}
          </div>
        </motion.div>
      </Html>
    </group>
  );
}

/* ─── Room Box — Enterprise ─────────────────── */
const roomMatShared = new THREE.MeshStandardMaterial({
  color: '#111316',
  transparent: true,
  opacity: 0.12,
  roughness: 0.4,
  metalness: 0.1,
  side: THREE.DoubleSide,
});

const cheapMatShared = new THREE.MeshBasicMaterial({
  color: '#0a0b0c',
  transparent: true,
  opacity: 0.03,
});

const edgeMatShared = new THREE.LineBasicMaterial({
  color: '#6b7280',
  transparent: true,
  opacity: 0.25,
});

const edgeMatAlert = new THREE.LineBasicMaterial({
  color: '#ef4444',
  transparent: true,
  opacity: 0.6,
});

const edgeMatOptimized = new THREE.LineBasicMaterial({
  color: '#00ff66',
  transparent: true,
  opacity: 0.6,
});

const edgeMatScanning = new THREE.LineBasicMaterial({
  color: '#8a8f98',
  transparent: true,
  opacity: 0.6,
});

function getEdgeMat(glowState: RoomGlow) {
  if (glowState === 'alert') return edgeMatAlert;
  if (glowState === 'optimized') return edgeMatOptimized;
  if (glowState === 'scanning') return edgeMatScanning;
  return edgeMatShared;
}

const Room = React.memo(function Room({
  position, size,
  phaseOffset = 0,
  onClick,
  lowPowerMode: lpm = false,
  glowState = 'none',
}: {
  position: [number, number, number];
  size: [number, number, number];
  phaseOffset?: number;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  lowPowerMode?: boolean;
  glowState?: RoomGlow;
}) {
  const matRef = useRef<THREE.MeshStandardMaterial>(roomMatShared.clone());
  const edgeMat = getEdgeMat(glowState);

  useEffect(() => {
    const mat = matRef.current;
    mat.color.setHex(glowState === 'alert' ? 0xef4444 : glowState === 'optimized' ? 0x00ff66 : glowState === 'scanning' ? 0x6b7280 : 0x111316);
    mat.opacity = glowState !== 'none' ? 0.25 : 0.12;
    mat.emissive.setHex(glowState === 'alert' ? 0xef4444 : glowState === 'optimized' ? 0x00ff66 : glowState === 'scanning' ? 0x6b7280 : 0x000000);
    mat.emissiveIntensity = glowState !== 'none' ? 0.3 : 0;
  }, [glowState]);

  const geom = useMemo(() => new THREE.BoxGeometry(...size), [size[0], size[1], size[2]]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geom), [geom]);

  useFrame(({ clock }) => {
    if (glowState !== 'none') {
      const pulse = Math.sin(clock.elapsedTime * 2 + (phaseOffset || 0)) * 0.3 + 0.5;
      matRef.current.emissiveIntensity = pulse * 0.4;
    }
  });

  return (
    <group position={position} onClick={(e) => {
      if (onClick) {
        e.stopPropagation();
        onClick(e);
      }
    }}>
      <mesh geometry={geom} material={lpm ? cheapMatShared : matRef.current} />
      <lineSegments geometry={edges} material={edgeMat} />
      {glowState === 'alert' && (
        <pointLight color="#ef4444" intensity={0.3} distance={6} decay={2} />
      )}
      {glowState === 'optimized' && (
        <pointLight color="#00ff66" intensity={0.3} distance={6} decay={2} />
      )}
      {glowState === 'scanning' && (
        <pointLight color="#8a8f98" intensity={0.15} distance={4} decay={2} />
      )}
    </group>
  );
});

/* ─── Elevator Shaft ──────────────────────────────────────── */
const shaftEdgeMatShared = new THREE.LineBasicMaterial({
  color: '#6b7280',
  transparent: true,
  opacity: 0.2,
});

const shaftGeomShared = new THREE.BoxGeometry(3, 1, 3);
const cabGeomShared = new THREE.BoxGeometry(2.4, FH * 0.85, 2.4);

const ElevatorShaft = React.memo(function ElevatorShaft({ lowPowerMode }: { lowPowerMode: boolean }) {
  const cabRef = useRef<THREE.Mesh>(null);
  const cabY = useRef(0);
  const targetFloor = useRef(0);
  const timer = useRef(0);
  const totalH = NF * FH;
  const frameSkip = useRef(0);
  const shaftGeom = useMemo(() => new THREE.BoxGeometry(3, totalH, 3), [totalH]);
  const shaftEdges = useMemo(() => new THREE.EdgesGeometry(shaftGeom), [shaftGeom]);

  const shaftMatRef = useRef(lowPowerMode
    ? new THREE.MeshBasicMaterial({ color: '#0a0b0c', transparent: true, opacity: 0.4, side: THREE.BackSide })
    : new THREE.MeshStandardMaterial({ color: '#0a0b0c', transparent: true, opacity: 0.5, roughness: 0.6, metalness: 0.3, side: THREE.BackSide })
  );

  const cabMatRef = useRef(lowPowerMode
    ? new THREE.MeshBasicMaterial({ color: '#0a0b0c', transparent: true, opacity: 0.5 })
    : new THREE.MeshStandardMaterial({ color: '#111316', transparent: true, opacity: 0.6, roughness: 0.3, metalness: 0.5 })
  );

  useFrame((_, delta) => {
    const skipRate = lowPowerMode ? 6 : 3;
    frameSkip.current = (frameSkip.current + 1) % skipRate;
    timer.current += delta;
    if (frameSkip.current !== 0) return;

    if (delta < 0.03) return;
    if (timer.current > 4) {
      timer.current = 0;
      targetFloor.current = Math.floor(Math.random() * NF);
    }
    const ty = targetFloor.current * FH + FH / 2;
    cabY.current += (ty - cabY.current) * Math.min(delta * 0.8, 1);
    if (cabRef.current) cabRef.current.position.y = cabY.current;
  });

  return (
    <group position={[0, totalH / 2, 0]}>
      <mesh geometry={shaftGeom} material={shaftMatRef.current} />
      <lineSegments geometry={shaftEdges} material={shaftEdgeMatShared} />
      <mesh ref={cabRef} geometry={cabGeomShared} material={cabMatRef.current} position={[0, 0, 0]}>
        <pointLight color="#c8ccd0" intensity={0.1} distance={6} decay={2} />
      </mesh>
    </group>
  );
});

/* ─── HVAC Duct ─────────────────────────────────────────── */
function HvacDuct({ start, end }: { start: [number, number, number]; end: [number, number, number] }) {
  const dx = end[0] - start[0];
  const dz = end[2] - start[2];
  const length = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dx, dz);
  const cx = (start[0] + end[0]) / 2;
  const cy = (start[1] + end[1]) / 2;
  const cz = (start[2] + end[2]) / 2;

  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#2a2c30',
    transparent: true,
    opacity: 0.25,
    roughness: 0.7,
    metalness: 0.4,
  }), []);

  return (
    <mesh position={[cx, cy, cz]} rotation={[0, angle, 0]}
      geometry={useMemo(() => new THREE.BoxGeometry(0.35, 0.35, length), [length])}>
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

/* ─── Air Particles ─────────────────────────────────────── */
function AirParticles({ origin, count = 10 }: { origin: [number, number, number]; count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const frameSkip = useRef(0);
  const [{ phases, speeds, offsets }] = useState(() => ({
    phases: Array.from({ length: count }, () => Math.random() * Math.PI * 2),
    speeds: Array.from({ length: count }, () => 0.2 + Math.random() * 0.4),
    offsets: Array.from({ length: count }, () => [
      (Math.random() - 0.5) * 3,
      Math.random() * 4,
      (Math.random() - 0.5) * 3,
    ] as [number, number, number]),
  }));

  const geom = useMemo(() => new THREE.SphereGeometry(0.04, 4, 4), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#c8ccd0', transparent: true, opacity: 0.1 }), []);

  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const skipRate = lowPowerMode ? 8 : 4;
    frameSkip.current = (frameSkip.current + 1) % skipRate;
    if (frameSkip.current !== 0) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const progress = ((t * speeds[i] + phases[i]) % 1);
      dummy.position.set(
        origin[0] + offsets[i][0] + Math.sin(t * 0.5 + phases[i]) * 0.3,
        origin[1] + progress * 3.5,
        origin[2] + offsets[i][2] + Math.cos(t * 0.5 + phases[i]) * 0.3,
      );
      dummy.scale.setScalar(0.5 + progress * 0.5);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geom, mat, count]} />;
}

/* ─── Floor Slab ────────────────────────── */
const slabMatNormal = new THREE.MeshStandardMaterial({
  color: '#111316',
  transparent: true,
  opacity: 0.15,
  roughness: 0.4,
  metalness: 0.15,
  side: THREE.DoubleSide,
});

const slabMatLPM = new THREE.MeshBasicMaterial({ color: '#0a0b0c', transparent: true, opacity: 0.04, side: THREE.DoubleSide });

const slabLineMat = new THREE.LineBasicMaterial({ color: '#6b7280', transparent: true, opacity: 0.2 });

const slabGeomShared = new THREE.BoxGeometry(BW, 0.1, BD);
const slabEdgesShared = new THREE.EdgesGeometry(slabGeomShared);

const FloorSlab = React.memo(function FloorSlab({ y, lowPowerMode }: { y: number; lowPowerMode: boolean }) {
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={slabGeomShared} material={lowPowerMode ? slabMatLPM : slabMatNormal} />
      <lineSegments geometry={slabEdgesShared} material={slabLineMat} />
    </group>
  );
});

/* Heatmap removed — was the #1 GPU bottleneck (15 AdditiveBlending overlays) */

/* ─── Detailed Room from Layout ──────────────────────────── */
const DetailedRoom = React.memo(function DetailedRoom({ room, isHighlighted, isDimmed }: { room: BuildingRoom; isHighlighted: boolean; isDimmed: boolean }) {
  const [hovered, setHovered] = useState(false);
  const glowState = useTelemetryStore(s => s.roomGlowMap[room.id]) || 'none';

  const matRef = useRef<THREE.MeshStandardMaterial>(new THREE.MeshStandardMaterial({
    color: '#111316',
    transparent: true,
    opacity: 0.1,
    roughness: 0.4,
    metalness: 0.1,
    side: THREE.DoubleSide,
  }));

  useEffect(() => {
    const mat = matRef.current;
    mat.color.setHex(glowState === 'alert' ? 0xef4444 : glowState === 'optimized' ? 0x00ff66 : 0x111316);
    mat.opacity = glowState !== 'none' ? 0.3 : (isDimmed ? 0.02 : 0.1);
    mat.emissive.setHex(glowState === 'alert' ? 0xef4444 : glowState === 'optimized' ? 0x00ff66 : glowState === 'scanning' ? 0x6b7280 : 0x000000);
    mat.emissiveIntensity = glowState !== 'none' ? 0.3 : 0;
  }, [glowState, isDimmed]);

  const edgeMatRef = useRef<THREE.LineBasicMaterial>(new THREE.LineBasicMaterial({
    color: '#6b7280',
    transparent: true,
    opacity: 0.2,
  }));

  useEffect(() => {
    const mat = edgeMatRef.current;
    mat.color.setHex(glowState === 'alert' ? 0xef4444 : glowState === 'optimized' ? 0x00ff66 : glowState === 'scanning' ? 0x8a8f98 : 0x6b7280);
    mat.opacity = glowState !== 'none' ? 0.7 : (isHighlighted ? 0.5 : 0.2);
  }, [glowState, isHighlighted]);

  const geom = useMemo(() => new THREE.BoxGeometry(room.size[0], room.size[1], room.size[2]), room.size);
  const edges = useMemo(() => new THREE.EdgesGeometry(geom), [geom]);

  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);

  return (
    <group>
      <mesh
        geometry={geom}
        material={lowPowerMode ? cheapMatShared : matRef.current}
        position={room.position}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      />
      <lineSegments
        geometry={edges}
        material={edgeMatRef.current}
        position={room.position}
      />
      {hovered && !lowPowerMode && (
        <Html center position={[room.position[0], room.position[1] + 1.5, room.position[2]]} distanceFactor={20} zIndexRange={[100, 0]}>
          <div className="bg-[rgba(11,12,14,0.95)] text-white text-[12px] px-3 py-1.5 border border-[rgba(255,255,255,0.03)] whitespace-nowrap font-sans" style={{ borderRadius: '4px', letterSpacing: '0.05em' }}>
            {room.name}
            {room.occupancy !== undefined && ` · ${room.occupancy}/${room.capacity}`}
          </div>
        </Html>
      )}
      {glowState === 'alert' && (
        <pointLight position={[room.position[0], room.position[1], room.position[2]]}
          color="#ef4444" intensity={0.2} distance={5} decay={2} />
      )}
      {glowState === 'optimized' && (
        <pointLight position={[room.position[0], room.position[1], room.position[2]]}
          color="#00ff66" intensity={0.2} distance={5} decay={2} />
      )}
      {glowState === 'scanning' && (
        <pointLight position={[room.position[0], room.position[1], room.position[2]]}
          color="#8a8f98" intensity={0.1} distance={3} decay={2} />
      )}
    </group>
  );
});

/* ─── Single Floor Interior ──────────────────────────────── */
const deskMatShared = new THREE.MeshBasicMaterial({ color: '#1a1c20', transparent: true, opacity: 0.25 });
const deskMatDimmed = new THREE.MeshBasicMaterial({ color: '#1a1c20', transparent: true, opacity: 0.05 });
const partitionGeomShared = new THREE.BoxGeometry(1.8, 1.0, 0.08);

interface FloorInteriorProps {
  floorIndex: number;
  isDimmed: boolean;
  isHighlighted: boolean;
}

const FloorInterior = React.memo(function FloorInterior({ floorIndex, isDimmed, isHighlighted }: FloorInteriorProps) {
  const y0 = floorIndex * FH;
  const roomH = FH - 0.3;
  const isLobby = floorIndex === 0;
  const isServer = floorIndex === 1;
  const setSelectedRoom = useTelemetryStore(s => s.setSelectedRoom);
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);

  const confIdLeft = `conf-${floorIndex}-A`;
  const confIdRight = `conf-${floorIndex}-B`;
  const confGlowLeft = useTelemetryStore(s => s.roomGlowMap[confIdLeft]) || 'none';
  const confGlowRight = useTelemetryStore(s => s.roomGlowMap[confIdRight]) || 'none';

  const deskMat = isDimmed ? deskMatDimmed : deskMatShared;

  const layout = FLOOR_LAYOUTS.find(l => l.floor === floorIndex);

  return (
    <group position={[0, y0, 0]} visible={!isDimmed || isHighlighted || floorIndex % 2 === 0}>
      {/* Detailed rooms from building layout */}
      {layout?.rooms.map(room => (
        <DetailedRoom
          key={room.id}
          room={room}
          isHighlighted={isHighlighted}
          isDimmed={isDimmed}
        />
      ))}

      {/* If dimmed and not highlighted, we can just render less or make it transparent. Group visibility helps performance during AI demo. */}
      {/* Conference room LEFT */}
      <Room
        position={[-9.5, roomH / 2, -7]}
        size={[6.5, roomH, 5]}
        phaseOffset={floorIndex * 0.7}
        lowPowerMode={lowPowerMode}
        glowState={confGlowLeft}
        onClick={() => {
          setSelectedRoom({
            floor: floorIndex,
            name: `Conference Room A`,
            position: [-9.5, y0 + roomH + 1, -7],
            occupancy: '8 / 12',
            utilization: '67% (today)',
            co2: '842 ppm',
            temp: '23.4°C',
            energyCost: '₹340 / hr',
            issue: 'Booked but empty 2.1 hrs',
            waste: '₹714 today'
          });
        }}
      />
      {/* Conference room RIGHT */}
      <Room
        position={[9.5, roomH / 2, -7]}
        size={[6.5, roomH, 5]}
        phaseOffset={floorIndex * 0.9 + 1.2}
        lowPowerMode={lowPowerMode}
        glowState={confGlowRight}
        onClick={() => {
          setSelectedRoom({
            floor: floorIndex,
            name: `Conference Room B`,
            position: [9.5, y0 + roomH + 1, -7],
            occupancy: '2 / 10',
            utilization: '40% (today)',
            co2: '600 ppm',
            temp: '22.0°C',
            energyCost: '₹280 / hr'
          });
        }}
      />

      {/* Private offices BACK */}
      {[-7, -3, 1, 5, 9].map((x, i) => (
        <Room key={i} position={[x, roomH / 2, 8.5]} size={[3.5, roomH, 3.5]}
          phaseOffset={i * 0.5} lowPowerMode={lowPowerMode} />
      ))}

      {/* Desk partitions — open office area */}
      {isLobby ? null : (
        <>
          {[-6, -3, 0, 3, 6].map((x) =>
            [-3, 0, 3].map((z) => (
              <mesh key={`${x}-${z}`} geometry={partitionGeomShared} material={deskMat}
                position={[x, 0.5, z]} />
            ))
          )}
        </>
      )}

      {/* Server room special */}
      {isServer && (
        <Room position={[10, roomH / 2, 7]} size={[4, roomH, 5]} lowPowerMode={lowPowerMode} />
      )}

      {/* Lobby — open + taller ceiling feel */}
      {isLobby && (
        <>
          <Room position={[0, roomH / 2, 0]} size={[8, roomH, 8]} lowPowerMode={lowPowerMode} />
          {!lowPowerMode && <pointLight position={[0, roomH, 0]} color="#c8ccd0" intensity={0.2} distance={12} decay={2} />}
        </>
      )}

      {/* HVAC ducts along ceiling */}
      {!lowPowerMode && <HvacDuct start={[-11, FH - 0.3, 0]} end={[11, FH - 0.3, 0]} />}
      {!lowPowerMode && <HvacDuct start={[0, FH - 0.3, -10]} end={[0, FH - 0.3, 10]} />}

      {/* Air particles near vent */}
      {!lowPowerMode && floorIndex >= 2 && floorIndex <= 12 && floorIndex % 4 === 0 && (
        <AirParticles origin={[8, 0.1, 3]} count={10} />
      )}
    </group>
  );
});

/* ─── Building Outline ───────────────────────────────────── */
function BuildingOutline() {
  const totalH = NF * FH;
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);

  const outlineGeom = useMemo(() => {
    const geom = new THREE.BoxGeometry(BW, totalH, BD);
    return new THREE.EdgesGeometry(geom);
  }, [totalH]);

  const mat = useMemo(() => new THREE.LineBasicMaterial({
    color: titaniumColor,
    transparent: true,
    opacity: 0.35,
  }), []);

  return (
    <lineSegments geometry={outlineGeom} position={[0, totalH / 2, 0]}>
      <primitive object={mat} attach="material" />
    </lineSegments>
  );
}

/* ─── Building Shell — Obsidian Glass Enclosure ──────────── */
function BuildingShell() {
  const totalH = NF * FH;
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const geom = useMemo(() => new THREE.BoxGeometry(BW + 0.4, totalH + 0.4, BD + 0.4), [totalH]);
  return (
    <mesh geometry={geom} position={[0, totalH / 2, 0]}>
      {lowPowerMode ? (
        <meshBasicMaterial color="#0a0b0c" transparent opacity={0.06} depthWrite={false} side={THREE.DoubleSide} />
      ) : (
        <meshPhysicalMaterial
          color="#0a0b0c"
          transparent
          opacity={0.12}
          roughness={0.35}
          metalness={0.2}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
          transmission={0.2}
          thickness={0.5}
          envMapIntensity={0.6}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      )}
    </mesh>
  );
}

/* ─── Kinetic Data Streams ────────────────────────────────── */
function DataStreams() {
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const totalH = NF * FH;
  const hw = BW / 2;
  const hd = BD / 2;
  const PARTICLE_COUNT = 1200;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const paths = useMemo(() => {
    const p: THREE.Vector3[][] = [];
    p.push([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, totalH, 0)]);
    p.push([new THREE.Vector3(-hw, 0, -hd), new THREE.Vector3(-hw, totalH, -hd)]);
    p.push([new THREE.Vector3(-hw, 0, hd), new THREE.Vector3(-hw, totalH, hd)]);
    p.push([new THREE.Vector3(hw, 0, -hd), new THREE.Vector3(hw, totalH, -hd)]);
    p.push([new THREE.Vector3(hw, 0, hd), new THREE.Vector3(hw, totalH, hd)]);
    for (let i = 0; i < NF; i += 3) {
      const y = i * FH + FH / 2;
      p.push([new THREE.Vector3(-hw, y, 0), new THREE.Vector3(hw, y, 0)]);
      p.push([new THREE.Vector3(0, y, -hd), new THREE.Vector3(0, y, hd)]);
    }
    return p;
  }, [totalH, hw, hd]);

  const pathColors = useMemo(() => {
    return paths.map((_, i) => {
      if (i === 0) return new THREE.Color('#00ff66');
      if (i < 5) return new THREE.Color('#6366f1');
      return new THREE.Color('#f5f5f5');
    });
  }, [paths]);

  const particleState = useMemo(() => {
    const phases = new Float32Array(PARTICLE_COUNT);
    const speeds = new Float32Array(PARTICLE_COUNT);
    const pathIdx = new Uint16Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pathIdx[i] = Math.floor(Math.random() * paths.length);
      phases[i] = Math.random();
      speeds[i] = 0.4 + Math.random() * 0.6;
    }
    return { phases, speeds, pathIdx };
  }, [paths]);

  useEffect(() => {
    if (!meshRef.current) return;
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const c = pathColors[particleState.pathIdx[i]];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    meshRef.current.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
  }, [pathColors, particleState]);

  const geom = useMemo(() => new THREE.BoxGeometry(0.06, 0.06, 0.06), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5 }), []);

  const vecA = useMemo(() => new THREE.Vector3(), []);
  const vecB = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (lowPowerMode || !meshRef.current) return;
    const { phases, speeds, pathIdx } = particleState;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      phases[i] += delta * speeds[i] * 0.15;
      if (phases[i] >= 1) phases[i] -= 1;
      const idx = Math.floor(phases[i] * (paths[pathIdx[i]].length - 1));
      const frac = phases[i] * (paths[pathIdx[i]].length - 1) - idx;
      const a = paths[pathIdx[i]][idx];
      const b = paths[pathIdx[i]][Math.min(idx + 1, paths[pathIdx[i]].length - 1)];
      vecA.copy(a);
      vecB.copy(b);
      dummy.position.lerpVectors(vecA, vecB, frac);
      dummy.scale.setScalar(0.5 + frac * 0.5);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (lowPowerMode) return null;

  return <instancedMesh ref={meshRef} args={[geom, mat, PARTICLE_COUNT]} />;
}

/* ─── Optimization Visuals — Building Reacts in Real-Time ── */
function OptimizationVisuals() {
  const isOptimizing = useTelemetryStore(s => s.isOptimizing);
  const optimizationPhase = useTelemetryStore(s => s.optimizationPhase);
  const timeRef = useRef(0);
  const glowRef = useRef<THREE.Mesh>(null);
  const totalH = NF * FH;

  useFrame((_, delta) => {
    timeRef.current += delta;
    if (!glowRef.current || !optimizationPhase) return;

    const step = optimizationPhase.step;
    const progress = optimizationPhase.progress / 100;
    const phase = timeRef.current * 2;
    const pulse = 0.5 + 0.5 * Math.sin(phase);
    const mat = glowRef.current.material as THREE.MeshBasicMaterial;
    const color = new THREE.Color();

    switch (step) {
      case 'detect':
        mat.color.setHex(0xef4444);
        mat.opacity = 0.03 + pulse * 0.04;
        break;
      case 'act_hvac':
        color.lerpColors(new THREE.Color(0xef4444), new THREE.Color(0x00e5ff), progress);
        mat.color.copy(color);
        mat.opacity = 0.03 + pulse * 0.02;
        break;
      case 'act_lighting':
        mat.color.setHex(0x8a8f98);
        mat.opacity = 0.04 + (1 - progress) * 0.03;
        glowRef.current.scale.y = 0.6 + progress * 0.4;
        break;
      case 'impact_energy':
        color.lerpColors(new THREE.Color(0x8a8f98), new THREE.Color(0x22c55e), progress);
        mat.color.copy(color);
        mat.opacity = 0.03 + progress * 0.03;
        break;
      case 'impact_savings':
        color.lerpColors(new THREE.Color(0x22c55e), new THREE.Color(0xf59e0b), progress);
        mat.color.copy(color);
        mat.opacity = 0.04 + pulse * 0.03;
        break;
      case 'complete':
        color.lerpColors(new THREE.Color(0xf59e0b), new THREE.Color(0xffffff), progress);
        mat.color.copy(color);
        mat.opacity = (1 - progress) * 0.08;
        break;
    }
  });

  if (!isOptimizing) return null;

  return (
    <group>
      <mesh ref={glowRef} position={[0, totalH / 2, 0]}>
        <boxGeometry args={[BW + 1.5, totalH + 1.5, BD + 1.5]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Second inner glow for depth */}
      <mesh position={[0, totalH / 2, 0]}>
        <boxGeometry args={[BW + 0.5, totalH + 0.5, BD + 0.5]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.015} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ─── Onboarding Illumination Effect ──────────────────────── */
function OnboardingIllumination() {
  const onboardingPhase = useTelemetryStore(s => s.onboardingPhase);
  const illuminatedFloors = useTelemetryStore(s => s.illuminatedFloors);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geom = useMemo(() => new THREE.PlaneGeometry(BW - 1, BD - 1), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#00ff66',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  }), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetOpacity = onboardingPhase === 'illuminating' || onboardingPhase === 'activating' ? 0.12 : 0;
    mat.opacity += (targetOpacity - mat.opacity) * delta * 3;
    meshRef.current.material = mat;

    const showFrame = onboardingPhase === 'illuminating' || onboardingPhase === 'activating';
    for (let i = 0; i < 15; i++) {
      const isLit = illuminatedFloors.includes(i);
      dummy.position.set(0, i * FH + 0.05, 0);
      dummy.scale.setScalar(showFrame && isLit ? 1 : 0);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geom, mat, 15]} />;
}

/* ─── Main FacilityModel ─────────────────────────────────── */
function AutoAnomalyBadge() {
  const autoAnomalyTarget = useTelemetryStore(s => s.autoAnomalyTarget);
  const recommendations = useTelemetryStore(s => s.recommendations);
  const rec = recommendations.find(r => r.id === autoAnomalyTarget);
  if (!rec) return null;
  return (
    <group position={[rec.position[0], rec.position[1] + FH * 2, rec.position[2]]}>
      <Html center distanceFactor={20} style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)',
            borderRadius: '6px', padding: '8px 14px',
            fontFamily: 'var(--font-sans), system-ui, sans-serif',
            fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
            color: '#ef4444',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}>
            <motion.span
              style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 8px rgba(239,68,68,0.4)' }}
              animate={{ opacity: [1, 0.15, 1] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
            />
            New Anomaly Detected
          </motion.div>
      </Html>
    </group>
  );
}

export function FacilityModel() {
  const dimBuilding = useTelemetryStore(s => s.dimBuilding);
  const highlightFloor = useTelemetryStore(s => s.highlightFloor);
  const selectedRoom = useTelemetryStore(s => s.selectedRoom);
  const setSelectedRoom = useTelemetryStore(s => s.setSelectedRoom);
  const isOptimizing = useTelemetryStore(s => s.isOptimizing);
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const heroSequenceActive = useTelemetryStore(s => s.heroSequenceActive);
  const heroSequenceStep = useTelemetryStore(s => s.heroSequenceStep);
  const autoAnomalyActive = useTelemetryStore(s => s.autoAnomalyActive);
  const massExitActive = useTelemetryStore(s => s.massExitActive);
  const co2SpikeActive = useTelemetryStore(s => s.co2SpikeActive);
  const onboardingPhase = useTelemetryStore(s => s.onboardingPhase);
  const totalH = NF * FH;
  const showAlerts = !dimBuilding && !isOptimizing && !lowPowerMode;
  const buildingFullyOnline = onboardingPhase === 'complete';

  return (
    <group onPointerMissed={() => setSelectedRoom(null)}>
      {!lowPowerMode && <OptimizationVisuals />}

      {/* AI Status Badge */}
      {!lowPowerMode && <AIScanningBadge />}

      {/* Onboarding Illumination */}
      <OnboardingIllumination />

      {/* Hero Sequence Glow */}
      {heroSequenceActive && heroSequenceStep >= 3 && (
        <mesh position={[8, 11 * FH + FH / 2, 0]}>
          <boxGeometry args={[3, FH * 0.8, 3]} />
          <meshBasicMaterial color="#22c55e" transparent opacity={0.15} depthWrite={false} />
        </mesh>
      )}

      {/* Building PBR shell */}
      <BuildingShell />

      {/* Floor slabs */}
      {Array.from({ length: NF }).map((_, i) => (
        <group key={`slab-${i}`} visible={!dimBuilding || highlightFloor === i}>
          <FloorSlab y={i * FH} lowPowerMode={lowPowerMode} />
        </group>
      ))}

      {/* Floor interiors */}
      {Array.from({ length: NF }).map((_, i) => (
        <FloorInterior key={`interior-${i}`} floorIndex={i} isDimmed={dimBuilding && highlightFloor !== i} isHighlighted={highlightFloor === i} />
      ))}

      {/* Elevator shaft (central) */}
      <ElevatorShaft lowPowerMode={lowPowerMode} />

      {/* Elevators in the central core */}
      <Elevators count={lowPowerMode ? 1 : 4} />

      {/* Building outer wireframe */}
      <BuildingOutline />

      {/* Kinetic data streams (only after building online) */}
      {!lowPowerMode && buildingFullyOnline && <DataStreams />}

      {/* Volumetric floor fills */}
      {!isOptimizing && !lowPowerMode && <VolumetricFloorFills />}

      {/* Heatmap overlay */}
      <HeatmapOverlay />

      {/* Floating Alerts — Decision Format */}
      {showAlerts && (
        <>
          <FloatingAlert 
            position={[8, 11 * FH + FH * 1.5, 0]} 
            title="AI Decision: Turn OFF Zone B" subtitle="Floor 11 · ₹58,900/day waste" 
            detail="Meeting cancelled at 9:18" detail2="HVAC cooling empty room" extra="EXECUTE NOW — 97% confident" 
            color="#ef4444" icon={AlertTriangle} confidence={97}
          />
          <FloatingAlert 
            position={[-8, 8 * FH + FH * 1.5, 3]} 
            title="AI Decision: Convert to Hot-Desking" subtitle="4 rooms · ₹48,200/day waste" 
            detail="Booked 24h · Used 42min" extra="₹18,600 cost today"
            color="#f59e0b" icon={Box} confidence={94}
          />
          <FloatingAlert 
            position={[8, 4 * FH + FH * 1.5, 5]} 
            title="AI Decision: Boost Ventilation" subtitle="Conference 3B · ₹32,100/year cost" 
            detail="CO₂ at 1,450 ppm" extra="Ventilation at 50% requirement" 
            color="#f59e0b" icon={Flame} confidence={94}
          />
          <FloatingAlert 
            position={[-2, 1 * FH + FH * 1.5, -6]} 
            title="AI Decision: Skip Cleaning" subtitle="Floor 5 · ₹1,200/day savings" 
            detail="Footfall at 31% of normal" extra="₹7,200/week potential"
            color="#10b981" icon={CheckCircle} confidence={99}
          />
          {!heroSequenceActive && (
            <FloatingAlert 
              position={[5, 2 * FH + FH * 1.5, -4]} 
              title="AI Decision: Dim Floors 2-4" subtitle="After Hours · ₹28,400/day waste" 
              detail="42% lights on with <5% occupancy" extra="No after-hours events" 
              color="#f59e0b" icon={Zap} confidence={96}
            />
          )}
        </>
      )}

      {/* Hero Sequence — Reasoning overlay */}
      {heroSequenceActive && heroSequenceStep >= 1 && heroSequenceStep < 3 && (
        <group position={[8, 11 * FH + FH * 1.5, 0]}>
          <Html center distanceFactor={22} style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
            <div style={{
              background: 'rgba(11, 12, 14, 0.95)',
              border: '1px solid rgba(0, 255, 102, 0.15)',
              borderRadius: '4px',
              padding: '14px',
              minWidth: '260px',
              color: '#e8e8e8',
              fontFamily: 'var(--font-sans), system-ui, sans-serif',
              letterSpacing: '0.05em',
            }}>
              <div style={{ fontSize: '10px', color: '#00ff66', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>AI Reasoning Chain</div>
              {[
                'Badge Access: All 12 left at 9:18',
                'Occupancy: Zero since 9:18',
                'HVAC: AHU-7 still cooling at 100%',
                'Calendar: Meeting was cancelled',
              ].map((step, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  opacity: i <= heroSequenceStep ? 1 : 0.2,
                  transition: 'opacity 0.5s ease',
                  marginBottom: '4px',
                  fontSize: '11px',
                }}>
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#00ff66', flexShrink: 0 }} />
                  {step}
                </div>
              ))}
              {heroSequenceStep >= 2 && (
                <div style={{ marginTop: '8px', padding: '6px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.15)', borderRadius: '4px', fontSize: '12px', fontWeight: 700, textAlign: 'center', color: '#f59e0b' }}>
                  WASTE: ₹58,900 TODAY
                </div>
              )}
            </div>
          </Html>
        </group>
      )}

      {/* Auto Anomaly Flash */}
      {autoAnomalyActive && (
        <mesh position={[0, totalH / 2, 0]}>
          <boxGeometry args={[BW + 1, totalH + 1, BD + 1]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.04} depthWrite={false} />
        </mesh>
      )}

      {/* Auto Anomaly Alert Badge */}
      {autoAnomalyActive && <AutoAnomalyBadge />}

      {/* Stress Test Badges */}
      {massExitActive && (
        <group position={[0, totalH + 6, 0]}>
          <Html center distanceFactor={20} style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.15)',
                borderRadius: '6px', padding: '10px 18px',
                fontFamily: 'var(--font-sans), system-ui, sans-serif',
                fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
                color: '#ef4444',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            >
              <motion.span
                style={{
                  width: '5px', height: '5px', borderRadius: '50%',
                  background: '#ef4444', boxShadow: '0 0 10px rgba(239,68,68,0.5)',
                  flexShrink: 0,
                }}
                animate={{ opacity: [1, 0.15, 1] }}
                transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
              />
              <span>Mass Evacuation</span>
              <span style={{ opacity: 0.4, fontWeight: 400, marginLeft: '2px' }}>·</span>
              <span style={{ fontWeight: 500, opacity: 0.7 }}>All Floors Clearing</span>
            </motion.div>
          </Html>
        </group>
      )}
      {co2SpikeActive && (
        <group position={[8, 11 * FH + FH * 2.5, 0]}>
          <Html center distanceFactor={20} style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                background: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.15)',
                borderRadius: '6px', padding: '10px 18px',
                fontFamily: 'var(--font-sans), system-ui, sans-serif',
                fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
                color: '#f59e0b',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            >
              <motion.span
                style={{
                  width: '5px', height: '5px', borderRadius: '50%',
                  background: '#f59e0b', boxShadow: '0 0 10px rgba(245,158,11,0.5)',
                  flexShrink: 0,
                }}
                animate={{ opacity: [1, 0.15, 1] }}
                transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
              />
              <span>CO₂ Critical</span>
              <span style={{ opacity: 0.4, fontWeight: 400, marginLeft: '2px' }}>·</span>
              <span style={{ fontWeight: 500, opacity: 0.7 }}>Conf Room B · 1,820 ppm</span>
            </motion.div>
          </Html>
        </group>
      )}

      {/* Selected Room Popup */}
      {selectedRoom && (
        <group position={selectedRoom.position}>
          <Html center distanceFactor={25} zIndexRange={[100, 0]}>
            <div className="pointer-events-auto"
              style={{
                background: 'rgba(11, 12, 14, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.03)',
                borderRadius: '4px',
                padding: '16px',
                width: '280px',
                color: '#e8e8e8',
                fontFamily: 'var(--font-sans), system-ui, sans-serif',
                letterSpacing: '0.05em',
              }}
            >
              <div className="flex justify-between items-center mb-3" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', paddingBottom: '8px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Floor {selectedRoom.floor} · {selectedRoom.name}</div>
                <button onClick={() => setSelectedRoom(null)} style={{ color: '#8a8f98', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
              </div>
              
              <div className="space-y-1.5" style={{ fontSize: '12px' }}>
                <div className="flex justify-between"><span style={{ color: '#8a8f98' }}>Occupancy</span><span>{selectedRoom.occupancy}</span></div>
                <div className="flex justify-between"><span style={{ color: '#8a8f98' }}>Utilization</span><span>{selectedRoom.utilization}</span></div>
                <div className="flex justify-between"><span style={{ color: '#8a8f98' }}>CO₂</span><span>{selectedRoom.co2}</span></div>
                <div className="flex justify-between"><span style={{ color: '#8a8f98' }}>Temperature</span><span>{selectedRoom.temp}</span></div>
                <div className="flex justify-between"><span style={{ color: '#8a8f98' }}>Energy Cost</span><span className="font-mono" style={{ color: '#e8e8e8' }}>{selectedRoom.energyCost}</span></div>
              </div>

              {selectedRoom.issue && (
                <div className="mt-3 p-2" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '4px' }}>
                  <div style={{ fontSize: '12px', color: '#e8e8e8', fontWeight: 500, marginBottom: '4px', letterSpacing: '0.05em' }}>
                    {selectedRoom.issue}
                  </div>
                  <div style={{ fontSize: '12px', color: '#8a8f98' }}>Est. waste: <span className="font-mono" style={{ color: '#e8e8e8' }}>{selectedRoom.waste}</span></div>
                </div>
              )}
              
              <div className="mt-3 flex gap-2">
                <button className="glass-button flex-1 py-1.5" style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Optimize</button>
                <button className="glass-button flex-1 py-1.5" style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>History</button>
              </div>
            </div>
          </Html>
        </group>
      )}

      <AmbientDataParticles count={60} radius={18} height={45} />
    </group>
  );
}

/* ─── Ambient Data Particles ─────────────────────────────────── */
function AmbientDataParticles({ count = 60, radius = 18, height = 45 }) {
  const meshRef = useRef<THREE.Points>(null);
  const frameSkip = useRef(0);
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const { geom, offsets, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const offs = new Float32Array(count);
    const spds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = radius * (0.4 + Math.random() * 0.6);
      pos[i * 3] = r * Math.cos(angle);
      pos[i * 3 + 1] = Math.random() * height;
      pos[i * 3 + 2] = r * Math.sin(angle);
      offs[i] = Math.random() * Math.PI * 2;
      spds[i] = 0.2 + Math.random() * 0.3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geom: g, offsets: offs, speeds: spds };
  }, [count, radius, height]);

  useFrame(({ clock }) => {
    if (lowPowerMode || !meshRef.current) return;
    const skipRate = 4;
    frameSkip.current = (frameSkip.current + 1) % skipRate;
    if (frameSkip.current !== 0) return;
    const t = clock.elapsedTime;
    const positions = meshRef.current.geometry.attributes.position;
    const array = positions.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      array[idx + 1] += Math.sin(t * speeds[i] + offsets[i]) * 0.002;
    }
    positions.needsUpdate = true;
  });

  return (
    <points ref={meshRef} geometry={geom}>
      <pointsMaterial
        size={0.08}
        color="#00ff66"
        transparent
        opacity={0.3}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
