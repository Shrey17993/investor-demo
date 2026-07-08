"use client";

import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef, useEffect, type ElementRef } from 'react';
import * as THREE from 'three';
import { easing } from 'maath';
import { useTelemetryStore } from '../store/useTelemetryStore';

const DEFAULT_POS: [number, number, number] = [22, 28, 32];
const DEFAULT_TARGET: [number, number, number] = [0, 0, 0];
const IDLE_TIMEOUT = 8000;

export function CameraController() {
  const controlsRef = useRef<ElementRef<typeof OrbitControls>>(null);
  const gl = useThree(s => s.gl);
  const activeCameraTarget = useTelemetryStore(state => state.activeCameraTarget);
  const clearCamera = useTelemetryStore(state => state.clearCamera);
  const lowPowerMode = useTelemetryStore(state => state.lowPowerMode);

  const currentTargetPos = useRef(new THREE.Vector3(...DEFAULT_POS));
  const currentLookAt = useRef(new THREE.Vector3(...DEFAULT_TARGET));
  const isAnimating = useRef(false);
  const lastInteractionTime = useRef(Date.now());
  const idleAngle = useRef(0);

  // Double-click to reset camera
  useEffect(() => {
    const canvas = gl.domElement;
    const handler = () => {
      const s = useTelemetryStore.getState();
      if (!s.demoActive) {
        s.flyTo(DEFAULT_POS, DEFAULT_TARGET);
      }
    };
    canvas.addEventListener('dblclick', handler);
    return () => canvas.removeEventListener('dblclick', handler);
  }, [gl.domElement]);

  useFrame((state, delta) => {
    if (!controlsRef.current) return;

    if (activeCameraTarget) {
      isAnimating.current = true;
      currentTargetPos.current.set(...activeCameraTarget.position);
      currentLookAt.current.set(...activeCameraTarget.target);
    }

    if (isAnimating.current) {
      easing.damp3(state.camera.position, currentTargetPos.current, 0.5, delta);
      easing.damp3(controlsRef.current.target, currentLookAt.current, 0.5, delta);
      controlsRef.current.update();

      if (state.camera.position.distanceTo(currentTargetPos.current) < 0.05) {
        isAnimating.current = false;
      }
    }

    // Idle gentle rotation
    const elapsed = Date.now() - lastInteractionTime.current;
    if (elapsed > IDLE_TIMEOUT && !isAnimating.current && !activeCameraTarget && !lowPowerMode) {
      idleAngle.current += delta * 0.04;
      const r = DEFAULT_POS[2];
      state.camera.position.x = r * Math.sin(idleAngle.current);
      state.camera.position.z = r * Math.cos(idleAngle.current);
      state.camera.lookAt(0, 0, 0);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping={true}
      dampingFactor={lowPowerMode ? 0.15 : 0.06}
      maxPolarAngle={Math.PI / 2 - 0.02}
      minDistance={2}
      maxDistance={120}
      target={DEFAULT_TARGET}
      onStart={() => {
        isAnimating.current = false;
        clearCamera();
        lastInteractionTime.current = Date.now();
        idleAngle.current = Math.atan2(DEFAULT_POS[0], DEFAULT_POS[2]);
      }}
    />
  );
}
