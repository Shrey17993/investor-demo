"use client";

import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, Component, memo, type ErrorInfo, type ReactNode } from "react";
import { EffectComposer, Bloom, SMAA } from "@react-three/postprocessing";
import { Grid, Environment } from "@react-three/drei";
import { FacilityModel } from "../components/FacilityModel";
import { Occupants } from "../components/Occupants";
import { CameraController } from "../components/CameraController";
import { HUD } from "../components/HUD";
import { AIScanOverlay } from "../components/AIScanOverlay";
import { OptimizationSequence } from "../components/OptimizationSequence";
import { DiscoverySequence } from "../components/DiscoverySequence";
import { ReasoningAnimation } from "../components/ReasoningAnimation";
import { PredictionSequence } from "../components/PredictionSequence";
import { VisionEnding } from "../components/VisionEnding";
import { PortfolioView } from "../components/PortfolioView";
import { DemoOverlay } from "../components/DemoOverlay";
import { DemoCTA } from "../components/DemoCTA";
import { MobileFallback } from "../components/MobileFallback";
import { LiveSavingsTick } from "../components/LiveSavingsTick";
import { PrivacyShield } from "../components/PrivacyShield";
import { StressTestControls } from "../components/StressTestControls";
import { PhyLayerTerminal } from "../components/PhyLayerTerminal";
import { useTelemetryStore } from "../store/useTelemetryStore";
import { useDemoSequence } from "../hooks/useDemoSequence";
import { FLOORS_COUNT, FLOOR_HEIGHT_CONST } from "../store/useTelemetryStore";

const TOTAL_H = FLOORS_COUNT * FLOOR_HEIGHT_CONST;

const OverdriveEffects = memo(function OverdriveEffects() {
  const lowPowerMode = useTelemetryStore(state => state.lowPowerMode);

  if (lowPowerMode) return null;

  return (
    <EffectComposer resolutionScale={lowPowerMode ? 0.5 : 0.75} multisampling={0}>
      <SMAA />
      <Bloom
        luminanceThreshold={0.9}
        intensity={0.3}
        mipmapBlur={false}
        levels={2}
      />
    </EffectComposer>
  );
});

const Atmosphere = memo(function Atmosphere() {
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const accentRef = useRef<THREE.DirectionalLight>(null);

  useFrame(({ clock }) => {
    if (!rimRef.current) return;
    const t = clock.elapsedTime * 0.06;
    rimRef.current.position.set(35 * Math.sin(t), 15, 35 * Math.cos(t));
    if (accentRef.current) {
      accentRef.current.position.set(28 * Math.sin(t + Math.PI / 3), 8, 28 * Math.cos(t + Math.PI / 3));
    }
  });

  return (
    <>
      <fog attach="fog" args={['#08090a', 60, 180]} />
      <ambientLight color="#181a1e" intensity={0.5} />
      <hemisphereLight args={['#1e2228', '#08080a', 0.35]} />
      <directionalLight
        position={[20, 40, 15]}
        color="#d0d4d8"
        intensity={0.4}
        castShadow={false}
      />
      <directionalLight ref={rimRef} color="#8a8f98" intensity={0.7} castShadow={false} />
      <directionalLight ref={accentRef} color="#00ff66" intensity={0.15} castShadow={false} />
      <directionalLight position={[-15, 20, -20]} color="#404448" intensity={0.15} />
      <pointLight position={[0, -3, 0]} color="#00ff66" intensity={0.15} distance={25} decay={2} />
    </>
  );
});

class SceneErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('3D Scene crashed:', error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#08090a', color: '#8a8f98', flexDirection: 'column', gap: '12px', zIndex: 0,
        }}>
          <span style={{ color: '#00ff66', fontSize: '20px', fontWeight: 700, letterSpacing: '0.15em' }}>PHASOR</span>
          <span style={{ fontSize: '12px', letterSpacing: '0.1em' }}>3D view unavailable — falling back to overlay</span>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Home() {
  useDemoSequence();
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const buildingOnline = useTelemetryStore(s => s.onboardingPhase) === 'complete';

  const demoAct = useTelemetryStore(s => s.demoAct);
  const demoActive = useTelemetryStore(s => s.demoActive);

  return (
    <MobileFallback><main className="w-screen h-screen relative bg-[#08090a] overflow-hidden">
      <AIScanOverlay />
      <OptimizationSequence />
      <DiscoverySequence />
      {demoActive && demoAct === 3 && <ReasoningAnimation />}
      {demoActive && demoAct === 4 && <PredictionSequence />}
      <VisionEnding />
      <HUD />
      <PortfolioView />
      <DemoOverlay />

      {buildingOnline && !demoActive && <DemoCTA />}
      {buildingOnline && <LiveSavingsTick />}
      {buildingOnline && <StressTestControls />}
      <PrivacyShield />
      <PhyLayerTerminal />

      <SceneErrorBoundary><Canvas
        style={{ position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0 }}
        gl={{
          powerPreference: "high-performance",
          antialias: false,
          depth: true,
          stencil: false,
          alpha: false,
          failIfMajorPerformanceCaveat: false,
          toneMapping: lowPowerMode ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping,
        }}
        dpr={lowPowerMode ? [0.5, 1] : [0.75, 1.5]}
        camera={{ position: [22, 28, 32], fov: 55, near: 0.5, far: 500 }}
        shadows={false}
      >
        <color attach="background" args={["#08090a"]} />
        <Atmosphere />
        <Grid
          args={[200, 200]}
          position={[0, -0.05, 0]}
          cellSize={lowPowerMode ? 10 : 3}
          cellThickness={lowPowerMode ? 0.1 : 0.15}
          cellColor="#1a1c20"
          sectionSize={lowPowerMode ? 40 : 15}
          sectionThickness={lowPowerMode ? 0.2 : 0.4}
          sectionColor="#282a2e"
          fadeDistance={lowPowerMode ? 60 : 80}
          fadeStrength={lowPowerMode ? 1.5 : 1.2}
          infiniteGrid
        />
        {!lowPowerMode && <Environment preset="city" background={false} />}
        <group position={[0, -TOTAL_H / 2, 0]}>
          <FacilityModel />
          {!lowPowerMode && buildingOnline && <Occupants />}
        </group>
        <CameraController />
        <OverdriveEffects />
      </Canvas></SceneErrorBoundary>
    </main></MobileFallback>
  );
}
