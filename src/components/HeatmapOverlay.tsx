'use client';

import { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useTelemetryStore } from '@/store/useTelemetryStore';
import { FLOOR_LAYOUTS } from '@/data/buildingLayout';

const FH = 3.5;
const CELL_W = 2.5;

function heatColor(t: number): THREE.Color {
  if (t <= 0) return new THREE.Color(0x0d1b2a);
  if (t < 0.25) return new THREE.Color(0x0d1b2a).lerp(new THREE.Color(0x1a6b8a), t / 0.25);
  if (t < 0.5) return new THREE.Color(0x1a6b8a).lerp(new THREE.Color(0x2e8b57), (t - 0.25) / 0.25);
  if (t < 0.75) return new THREE.Color(0x2e8b57).lerp(new THREE.Color(0xd4a017), (t - 0.5) / 0.25);
  return new THREE.Color(0xd4a017).lerp(new THREE.Color(0xdc143c), (t - 0.75) / 0.25);
}

function computeHeatValue(
  cx: number, cz: number, floor: number,
  recommendations: { position: [number, number, number]; savings: number }[],
  maxSavings: number
): number {
  if (maxSavings === 0) return 0;
  let total = 0;
  for (const r of recommendations) {
    if (Math.abs(r.position[1] / FH - floor) > 2) continue;
    const dx = cx - r.position[0];
    const dz = cz - r.position[2];
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist > 12) continue;
    total += (r.savings / maxSavings) * Math.exp(-dist * dist * 0.06);
  }
  return Math.min(total, 1);
}

const heatDummy = new THREE.Object3D();

export function HeatmapOverlay() {
  const showHeatmap = useTelemetryStore(s => s.showHeatmap);
  const recommendations = useTelemetryStore(s => s.recommendations);
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geom = useMemo(() => new THREE.PlaneGeometry(CELL_W * 0.85, CELL_W * 0.85), []);

  const cells = useMemo(() => {
    if (!showHeatmap || lowPowerMode) return [];
    const maxSavings = Math.max(...recommendations.map(r => r.savings), 1);

    const result: { x: number; y: number; z: number; value: number }[] = [];
    for (const layout of FLOOR_LAYOUTS) {
      const f = layout.floor;
      if (f > 12) continue;
      const y = f * FH + FH / 2;
      for (const room of layout.rooms) {
        const cx = room.position[0];
        const cz = room.position[2];
        const value = computeHeatValue(cx, cz, f, recommendations, maxSavings);
        result.push({ x: cx, y, z: cz, value });
      }
    }
    return result;
  }, [showHeatmap, lowPowerMode, recommendations]);

  useEffect(() => {
    if (!meshRef.current || cells.length === 0) return;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      heatDummy.position.set(cell.x, cell.y, cell.z);
      heatDummy.scale.setScalar(1);
      heatDummy.updateMatrix();
      meshRef.current.setMatrixAt(i, heatDummy.matrix);
      meshRef.current.setColorAt(i, heatColor(cell.value));
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [cells]);

  if (!showHeatmap || lowPowerMode || cells.length === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[geom, undefined, cells.length]}>
      <meshBasicMaterial
        transparent
        opacity={0.35}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}
