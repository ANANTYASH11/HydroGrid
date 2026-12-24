/**
 * HeroScene3D - Transparent R3F Canvas for the Landing Page terminal slot
 * Pauses rendering when off-screen or when the browser tab is hidden.
 * Limits pixel ratio and disables shadow maps on phones for smooth 60fps.
 */

import { useMemo, useState, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import {
  HeroElectricityTower,
  HeroWaterTower,
  HeroHouseAndMeter,
  HeroConduits,
} from './HeroSceneModels';

const CLOSEUP_VIEWS = {
  tower: { pos: [-3.0, 4.4, 7.6], target: [-4.5, 3.6, -0.4] },
  water: { pos: [2.8, 4.8, 7.8], target: [4.5, 4.1, -0.4] },
  house: { pos: [2.6, 3.2, 5.4], target: [-0.2, 1.8, -0.45] },
  meter: { pos: [2.8, 1.8, 4.6], target: [1.85, 0.85, 1.85] },
};

function CameraSetup({ closeup, isMobile }) {
  const { camera } = useThree();
  useEffect(() => {
    if (closeup && CLOSEUP_VIEWS[closeup]) {
      camera.position.set(...CLOSEUP_VIEWS[closeup].pos);
    } else if (isMobile) {
      camera.position.set(2.4, 5.4, 15.6);
    } else {
      camera.position.set(5.4, 6.2, 16.6);
    }
    camera.updateProjectionMatrix();
  }, [closeup, isMobile, camera]);

  const target =
    closeup && CLOSEUP_VIEWS[closeup]
      ? CLOSEUP_VIEWS[closeup].target
      : isMobile
      ? [0, 2.3, 0.2]
      : [0.3, 2.8, 0.1];

  return (
    <OrbitControls
      enablePan={false}
      enableZoom={false}
      target={target}
      maxPolarAngle={Math.PI / 2.05}
      minPolarAngle={0.35}
    />
  );
}

export default function HeroScene3D({ reducedMotion = false }) {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );

  const closeup = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('closeup');
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Pause 3D when off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause 3D when tab is hidden
  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const isActive = inView && tabVisible;

  const elecPos = isMobile ? [-2.3, 0, -1.6] : [-4.5, 0, -0.4];
  const waterPos = isMobile ? [2.3, 0, -1.6] : [4.5, 0, -0.4];
  const housePos = isMobile ? [-0.2, 0, 0.7] : [-0.2, 0, -0.45];
  const meterPos = isMobile ? [1.2, 0, 2.5] : [1.85, 0, 1.85];

  const elecPoints = useMemo(() => {
    if (isMobile) {
      return [
        [-1.0, 4.45, -1.6],
        [-0.8, 2.2, -0.4],
        [0.4, 0.45, 1.4],
        [1.1, 0.65, 2.45],
        [0.45, 0.72, 0.8],
      ];
    }
    return [
      [-3.1, 4.45, -0.4],
      [-2.3, 2.0, 0.3],
      [-0.4, 0.45, 1.35],
      [1.35, 0.65, 1.85],
      [0.65, 0.72, 0.45],
    ];
  }, [isMobile]);

  const waterPoints = useMemo(() => {
    if (isMobile) {
      return [
        [2.3, 0.25, -1.6],
        [2.0, 0.35, -0.2],
        [1.6, 0.45, 1.4],
        [1.35, 0.65, 2.45],
        [0.65, 0.72, 0.8],
      ];
    }
    return [
      [4.5, 0.25, -0.4],
      [3.8, 0.35, 0.45],
      [2.85, 0.45, 1.35],
      [2.15, 0.65, 1.85],
      [0.95, 0.72, 0.45],
    ];
  }, [isMobile]);

  return (
    <div ref={containerRef} className="w-full h-full">
      <Canvas
        frameloop={isActive ? 'always' : 'never'}
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        camera={{
          position: isMobile ? [2.4, 5.4, 15.6] : [5.4, 6.2, 16.6],
          fov: 40,
        }}
        gl={{ alpha: true, antialias: !isMobile, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[7, 13, 9]} intensity={2.0} color="#FFFBEB" castShadow={!isMobile} />
        <directionalLight position={[-8, 6, -6]} intensity={1.1} color="#00E87A" />
        <pointLight position={[-5, 5, 4]} intensity={1.4} distance={16} color="#FF9500" />
        <pointLight position={[5, 5, 4]} intensity={1.4} distance={16} color="#38BDF8" />

        <HeroElectricityTower position={elecPos} />
        <HeroWaterTower position={waterPos} fillLevel={0.74} reducedMotion={reducedMotion} />
        <HeroHouseAndMeter
          housePos={housePos}
          meterPos={meterPos}
          windowsLit={true}
          kwh={620}
          liters={8450}
        />
        <HeroConduits
          elecPoints={elecPoints}
          waterPoints={waterPoints}
          pulsesActive={isActive}
          reducedMotion={reducedMotion}
        />

        {!isMobile && (
          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.5}
            scale={22}
            blur={2.0}
            far={8}
            frames={1}
          />
        )}

        <CameraSetup closeup={closeup} isMobile={isMobile} />
      </Canvas>
    </div>
  );
}
