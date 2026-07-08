"use client";

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTelemetryStore } from '../store/useTelemetryStore';
import { FLOOR_HEIGHT_CONST } from '../store/useTelemetryStore';

const FH = FLOOR_HEIGHT_CONST;
const COUNT = 50;
const dummy = new THREE.Object3D();
const target = new THREE.Vector3();
const HIDDEN_POS = new THREE.Vector3(0, -100, 0);

const bodyMat = new THREE.MeshStandardMaterial({
  color: '#78909c',
  emissive: '#b0bec5',
  emissiveIntensity: 1.2,
  transparent: true,
  opacity: 0.75,
  roughness: 0.4,
  metalness: 0.1,
});

const headMat = new THREE.MeshStandardMaterial({
  color: '#90a4ae',
  emissive: '#cfd8dc',
  emissiveIntensity: 1.5,
  transparent: true,
  opacity: 0.85,
  roughness: 0.3,
});

const overdriveBodyMat = new THREE.MeshStandardMaterial({
  color: '#cc2200',
  emissive: '#ff3300',
  emissiveIntensity: 2.0,
  transparent: true,
  opacity: 0.85,
});

export function Occupants() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const occupants = useTelemetryStore(s => s.occupants);
  const updateOccupantTargets = useTelemetryStore(s => s.updateOccupantTargets);
  const isOverdrive = useTelemetryStore(s => s.isOverdrive);
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const liveSimOccupancy = useTelemetryStore(s => s.liveSimOccupancy);
  const massExitActive = useTelemetryStore(s => s.massExitActive);
  const frameSkipRef = useRef(0);
  const hoverdriveRef = useRef(isOverdrive);
  hoverdriveRef.current = isOverdrive;

  useEffect(() => {
    if (lowPowerMode || massExitActive) return;
    const id = setInterval(updateOccupantTargets, 4000);
    return () => clearInterval(id);
  }, [updateOccupantTargets, lowPowerMode, massExitActive]);

  const currentPos = useMemo(() =>
    occupants.map(o => new THREE.Vector3(...o.currentPosition)), []);

  const bodyGeom = useMemo(() => new THREE.CapsuleGeometry(0.13, 0.38, 4, 6), []);
  const headGeom = useMemo(() => new THREE.SphereGeometry(0.1, 6, 6), []);

  const visibleCount = Math.max(5, Math.min(COUNT, Math.round((liveSimOccupancy / 51) * COUNT)));

  useFrame(({ clock }, delta) => {
    if (lowPowerMode || !meshRef.current || !headRef.current) return;

    const skipRate = 2;
    frameSkipRef.current = (frameSkipRef.current + 1) % skipRate;
    if (frameSkipRef.current !== 0) return;

    const t = clock.elapsedTime;

    let anyMoved = false;

    for (let i = 0; i < visibleCount; i++) {
      const occ = occupants[i];
      const cur = currentPos[i];
      target.set(...occ.targetPosition);

      const prevX = cur.x, prevZ = cur.z;
      const lerpFactor = occ.state === 'walking'
        ? Math.min(delta * occ.speed, 1)
        : Math.min(delta * 0.3, 1);
      cur.lerp(target, lerpFactor);

      if (Math.abs(cur.x - prevX) < 0.001 && Math.abs(cur.z - prevZ) < 0.001) continue;
      anyMoved = true;

      const bob = occ.state === 'sitting'
        ? Math.sin(t * 1.2 + occ.phaseOffset) * 0.02
        : Math.sin(t * 2.0 + occ.phaseOffset) * 0.05;

      dummy.position.set(cur.x, cur.y + 0.25 + bob, cur.z);
      dummy.rotation.y = occ.state === 'walking'
        ? Math.atan2(target.x - cur.x, target.z - cur.z)
        : occ.phaseOffset;
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cur.x, cur.y + 0.58 + bob, cur.z);
      dummy.updateMatrix();
      headRef.current.setMatrixAt(i, dummy.matrix);
    }

    for (let i = visibleCount; i < COUNT; i++) {
      dummy.position.copy(HIDDEN_POS);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      headRef.current.setMatrixAt(i, dummy.matrix);
    }

    if (anyMoved) {
      meshRef.current.instanceMatrix.needsUpdate = true;
      headRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  useEffect(() => {
    if (meshRef.current) meshRef.current.material = isOverdrive ? overdriveBodyMat : bodyMat;
    if (headRef.current) headRef.current.material = isOverdrive ? overdriveBodyMat : headMat;
  }, [isOverdrive]);

  if (lowPowerMode) return null;

  return (
    <group>
      <instancedMesh ref={meshRef} args={[bodyGeom, bodyMat, COUNT]} />
      <instancedMesh ref={headRef} args={[headGeom, headMat, COUNT]} />
    </group>
  );
}
