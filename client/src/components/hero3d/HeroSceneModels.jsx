/**
 * HeroSceneModels - High-contrast, lighter architectural 3D models:
 * - Steel grey electricity tower with wider tapering base, thicker bracing,
 *   3 cross arms, ribbed insulators, and sagging power lines.
 * - Off-white/concrete municipal water tower with 6 splayed braced columns,
 *   one clean riser pipe, ladder, railed walkway, panel-seamed domed tank,
 *   and a curved glass window showing rippling aqua water.
 * - Modern two-storey house (warm off-white walls, pitched roof, chimney,
 *   balcony, framed deep-glowing windows, front door).
 * - Solid smart meter offset in front so it doesn't cover the house.
 * - Thick amber cable & aqua pipe with neat collar joints.
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Html } from '@react-three/drei';
import * as THREE from 'three';

function Beam({ start, end, radius = 0.075, color = '#94A3B8', metalness = 0.55, roughness = 0.35 }) {
  const { mid, len, quat } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(b, a);
    const l = dir.length();
    const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { mid: m, len: l, quat: q };
  }, [start, end]);

  return (
    <mesh position={mid} quaternion={quat} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, len, 10]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

/* ── 1. Steel Lattice Electricity Tower (Left) ── */
export function HeroElectricityTower({ position = [-4.6, 0, -0.4], tierRefs }) {
  // Wider tapering base (1.35 -> 0.24)
  const tiers = [
    { y0: 0.14, y1: 2.0, r0: 1.32, r1: 0.94 },
    { y0: 2.0, y1: 3.9, r0: 0.94, r1: 0.65 },
    { y0: 3.9, y1: 5.7, r0: 0.65, r1: 0.42 },
    { y0: 5.7, y1: 7.3, r0: 0.42, r1: 0.24 },
  ];

  const crossArms = [
    { y: 4.85, span: 1.55 },
    { y: 5.9, span: 1.9 },
    { y: 6.9, span: 1.3 },
  ];

  const corners = (r, y) => [
    [-r, y, -r],
    [r, y, -r],
    [r, y, r],
    [-r, y, r],
  ];

  // Sagging catenary power lines between cross-arm ends on each side
  const saggingLines = useMemo(() => {
    const curves = [];
    [-1, 1].forEach((side) => {
      for (let i = 0; i < crossArms.length - 1; i++) {
        const a = crossArms[i];
        const b = crossArms[i + 1];
        const p1 = new THREE.Vector3(side * (a.span - 0.16), a.y - 0.44, 0);
        const p3 = new THREE.Vector3(side * (b.span - 0.16), b.y - 0.44, 0);
        const mid = new THREE.Vector3().addVectors(p1, p3).multiplyScalar(0.5);
        mid.y -= 0.35;
        mid.z += side * 0.18;
        curves.push(new THREE.CatmullRomCurve3([p1, mid, p3]));
      }
    });
    return curves;
  }, []);

  return (
    <group position={position}>
      {/* Concrete footings */}
      {[[-1.32, -1.32], [1.32, -1.32], [1.32, 1.32], [-1.32, 1.32]].map(([cx, cz], i) => (
        <RoundedBox key={i} args={[0.46, 0.26, 0.46]} radius={0.04} position={[cx, 0.13, cz]} castShadow receiveShadow>
          <meshStandardMaterial color="#94A3B8" roughness={0.7} />
        </RoundedBox>
      ))}

      {/* 4 Lattice Tiers */}
      {tiers.map((t, ti) => {
        const b = corners(t.r0, t.y0);
        const top = corners(t.r1, t.y1);
        return (
          <group
            key={ti}
            ref={(el) => {
              if (tierRefs?.current) tierRefs.current[ti] = el;
            }}
          >
            {[0, 1, 2, 3].map((i) => (
              <Beam
                key={`l-${i}`}
                start={b[i]}
                end={top[i]}
                radius={0.105 - ti * 0.012}
                color="#B8C4D4"
                metalness={0.65}
                roughness={0.3}
              />
            ))}
            {[0, 1, 2, 3].map((i) => {
              const j = (i + 1) % 4;
              return (
                <group key={`f-${i}`}>
                  <Beam start={top[i]} end={top[j]} radius={0.06} color="#94A3B8" metalness={0.6} roughness={0.35} />
                  <Beam start={b[i]} end={top[j]} radius={0.048} color="#7C8BA1" metalness={0.55} roughness={0.38} />
                  <Beam start={b[j]} end={top[i]} radius={0.048} color="#7C8BA1" metalness={0.55} roughness={0.38} />
                </group>
              );
            })}
          </group>
        );
      })}

      {/* Peak Spire */}
      <mesh position={[0, 7.68, 0]} castShadow>
        <coneGeometry args={[0.18, 0.75, 4]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.28} />
      </mesh>

      {/* 3 Cross Arms + Ribbed Insulators */}
      {crossArms.map((arm, ai) => (
        <group key={ai} position={[0, arm.y, 0]}>
          <RoundedBox args={[arm.span * 2, 0.16, 0.24]} radius={0.03} castShadow>
            <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.3} />
          </RoundedBox>
          {[-arm.span + 0.16, arm.span - 0.16].map((ix, side) => (
            <group key={side} position={[ix, -0.14, 0]}>
              {/* Ribbed insulator stack (3 ceramic discs) */}
              {[0, -0.11, -0.22].map((ry, ri) => (
                <mesh key={ri} position={[0, ry, 0]} castShadow>
                  <cylinderGeometry args={[0.11, 0.11, 0.065, 14]} />
                  <meshStandardMaterial color="#F59E0B" emissive="#FF9500" emissiveIntensity={0.35} roughness={0.25} />
                </mesh>
              ))}
              <mesh position={[0, -0.31, 0]}>
                <sphereGeometry args={[0.075, 10, 10]} />
                <meshStandardMaterial color="#FDE68A" emissive="#FF9500" emissiveIntensity={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Sagging Power Lines */}
      {saggingLines.map((curve, idx) => (
        <mesh key={idx} castShadow>
          <tubeGeometry args={[curve, 20, 0.032, 8, false]} />
          <meshStandardMaterial color="#FBBF24" emissive="#FF9500" emissiveIntensity={0.45} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/* ── 2. Huge Municipal Water Tower (Right) ── */
export function HeroWaterTower({
  position = [4.6, 0, -0.4],
  fillLevel = 0.72,
  columnsRef,
  tankRef,
  waterRef,
  reducedMotion = false,
}) {
  // 6 thick splayed concrete columns
  const numCols = 6;
  const botR = 1.45;
  const topR = 1.05;
  const colTopY = 4.65;

  const colPairs = useMemo(() => {
    return Array.from({ length: numCols }).map((_, i) => {
      const a = (i / numCols) * Math.PI * 2 + Math.PI / 6;
      return {
        bot: [Math.cos(a) * botR, 0.12, Math.sin(a) * botR],
        top: [Math.cos(a) * topR, colTopY, Math.sin(a) * topR],
      };
    });
  }, []);

  const waterHeight = Math.max(0.3, Math.min(1.55, fillLevel * 1.55));
  const surfaceRef = useRef();

  useFrame((state) => {
    if (!surfaceRef.current || reducedMotion) return;
    surfaceRef.current.position.y = 4.86 + waterHeight + Math.sin(state.clock.elapsedTime * 2.4) * 0.02;
    surfaceRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.6) * 0.025;
  });

  return (
    <group position={position}>
      {/* 6 Splayed Columns, Ring Bracing, One Clean Riser Pipe & Ladder */}
      <group ref={columnsRef}>
        {colPairs.map((c, i) => (
          <group key={i}>
            <RoundedBox args={[0.38, 0.24, 0.38]} radius={0.04} position={c.bot} castShadow receiveShadow>
              <meshStandardMaterial color="#CBD5E1" roughness={0.75} />
            </RoundedBox>
            <Beam start={c.bot} end={c.top} radius={0.13} color="#CBD5E1" metalness={0.08} roughness={0.72} />
          </group>
        ))}

        {/* Ring & Diagonal Cross Bracing */}
        {[1.65, 3.25].map((ry, ri) => {
          const frac = ry / colTopY;
          const r = botR + (topR - botR) * frac;
          const pts = Array.from({ length: numCols }).map((_, i) => {
            const a = (i / numCols) * Math.PI * 2 + Math.PI / 6;
            return [Math.cos(a) * r, ry, Math.sin(a) * r];
          });
          return pts.map((p, pi) => (
            <group key={`${ri}-${pi}`}>
              <Beam start={p} end={pts[(pi + 1) % numCols]} radius={0.075} color="#94A3B8" metalness={0.1} roughness={0.75} />
              <Beam
                start={p}
                end={colPairs[(pi + 1) % numCols].top}
                radius={0.042}
                color="#94A3B8"
                metalness={0.1}
                roughness={0.75}
              />
            </group>
          ));
        })}

        {/* One Clean Central Riser Pipe */}
        <mesh position={[0, 2.38, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.22, 0.24, 4.75, 18]} />
          <meshStandardMaterial color="#38BDF8" metalness={0.4} roughness={0.3} />
        </mesh>
        {/* Riser base flange */}
        <mesh position={[0, 0.14, 0]} receiveShadow>
          <cylinderGeometry args={[0.38, 0.42, 0.28, 18]} />
          <meshStandardMaterial color="#64748B" roughness={0.6} />
        </mesh>

        {/* Access Ladder */}
        <group position={[-1.08, 2.35, 0.85]} rotation={[0, -0.45, 0]}>
          <mesh position={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.045, 4.65, 0.045]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.045, 4.65, 0.045]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.35} />
          </mesh>
          {Array.from({ length: 12 }).map((_, li) => (
            <mesh key={li} position={[0, -2.05 + li * 0.38, 0]}>
              <boxGeometry args={[0.28, 0.038, 0.038]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Rounded One-Piece Tank + Panel Seams + Railed Walkway + Curved Glass Window */}
      <group ref={tankRef}>
        {/* Walkway Deck */}
        <mesh position={[0, 4.74, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.95, 1.82, 0.18, 32]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.65} />
        </mesh>

        {/* Proper Double-Rail Walkway */}
        {[5.02, 5.24].map((hy, hi) => (
          <mesh key={hi} position={[0, hy, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.88, 0.028, 8, 36]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.65} roughness={0.3} />
          </mesh>
        ))}
        {Array.from({ length: 14 }).map((_, si) => {
          const ang = (si / 14) * Math.PI * 2;
          return (
            <mesh key={si} position={[Math.cos(ang) * 1.88, 5.04, Math.sin(ang) * 1.88]}>
              <cylinderGeometry args={[0.025, 0.025, 0.44, 6]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.6} roughness={0.35} />
            </mesh>
          );
        })}

        {/* One-piece off-white rounded tank shell with front curved window opening */}
        <mesh position={[0, 5.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.48, 1.48, 1.8, 36, 1, false, Math.PI * 0.34, Math.PI * 1.56]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.45} metalness={0.15} side={THREE.DoubleSide} />
        </mesh>
        {/* Tank bottom plate */}
        <mesh position={[0, 4.84, 0]} receiveShadow>
          <cylinderGeometry args={[1.46, 1.46, 0.08, 32]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.6} />
        </mesh>

        {/* Panel Seam Rings */}
        {[5.25, 5.72, 6.2].map((sy, si) => (
          <mesh key={si} position={[0, sy, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.49, 0.018, 6, 36]} />
            <meshStandardMaterial color="#64748B" roughness={0.5} />
          </mesh>
        ))}

        {/* Water Core inside Tank */}
        <group ref={waterRef} position={[0, 4.86, 0]}>
          <mesh position={[0, waterHeight / 2, 0]}>
            <cylinderGeometry args={[1.38, 1.38, waterHeight, 32]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#0284C7"
              emissiveIntensity={0.45}
              roughness={0.15}
              metalness={0.1}
            />
          </mesh>
        </group>

        {/* Rippling Water Surface Disc */}
        <mesh ref={surfaceRef} position={[0, 4.86 + waterHeight, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.39, 32]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={0.55} roughness={0.1} />
        </mesh>

        {/* Curved Glass Window following the tank surface */}
        <mesh position={[0, 5.72, 0]}>
          <cylinderGeometry args={[1.49, 1.49, 1.56, 24, 1, true, -Math.PI * 0.1, Math.PI * 0.44]} />
          <meshPhysicalMaterial
            color="#BAE6FD"
            transparent
            opacity={0.28}
            roughness={0.08}
            metalness={0.1}
            transmission={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Domed Cap */}
        <mesh position={[0, 6.62, 0]} castShadow>
          <sphereGeometry args={[1.5, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 8.15, 0]}>
          <cylinderGeometry args={[0.06, 0.15, 0.34, 12]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.45} />
        </mesh>
      </group>
    </group>
  );
}

/* ── 3. Recognisable Modern Two-Storey House + Offset Smart Meter ── */
function FramedWindow({ position, size = [0.75, 0.52], windowsLit = true }) {
  const [w, h] = size;
  return (
    <group position={position}>
      {/* Outer dark frame */}
      <RoundedBox args={[w + 0.12, h + 0.12, 0.12]} radius={0.02} castShadow>
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </RoundedBox>
      {/* Recessed glowing interior */}
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[w, h, 0.07]} />
        <meshStandardMaterial
          color="#FEF3C7"
          emissive={windowsLit ? '#FF9500' : '#1E293B'}
          emissiveIntensity={windowsLit ? 1.1 : 0}
          roughness={0.15}
        />
      </mesh>
      {/* Center mullion */}
      <mesh position={[0, 0, 0.07]}>
        <boxGeometry args={[0.04, h, 0.03]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
    </group>
  );
}

export function HeroHouseAndMeter({
  housePos = [-0.2, 0, -0.45],
  meterPos = [1.85, 0, 1.85],
  houseRef,
  meterRef,
  windowsLit = true,
  kwh = 620,
  liters = 8450,
}) {
  return (
    <group>
      {/* Modern Two-Storey House */}
      <group ref={houseRef} position={housePos}>
        {/* Plinth */}
        <RoundedBox args={[3.5, 0.22, 2.55]} radius={0.05} position={[0, 0.11, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#64748B" roughness={0.8} />
        </RoundedBox>

        {/* Ground Floor — Warm Off-White */}
        <RoundedBox args={[3.2, 1.25, 2.25]} radius={0.06} position={[0, 0.84, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#EAE6DF" roughness={0.7} />
        </RoundedBox>
        {/* Front Door & Step */}
        <RoundedBox args={[0.56, 0.92, 0.12]} radius={0.02} position={[-0.82, 0.68, 1.12]} castShadow>
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </RoundedBox>
        <FramedWindow position={[0.45, 0.88, 1.12]} size={[1.1, 0.56]} windowsLit={windowsLit} />

        {/* Upper Floor */}
        <RoundedBox args={[3.35, 0.14, 2.4]} radius={0.04} position={[0, 1.52, 0.06]} castShadow>
          <meshStandardMaterial color="#94A3B8" roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[2.95, 1.15, 2.05]} radius={0.06} position={[0, 2.16, -0.06]} castShadow receiveShadow>
          <meshStandardMaterial color="#F1EDE6" roughness={0.68} />
        </RoundedBox>
        <FramedWindow position={[-0.65, 2.18, 0.96]} size={[0.8, 0.52]} windowsLit={windowsLit} />
        <FramedWindow position={[0.65, 2.18, 0.96]} size={[0.8, 0.52]} windowsLit={windowsLit} />

        {/* Upper Balcony + Railing */}
        <RoundedBox args={[1.6, 0.1, 0.55]} radius={0.03} position={[0.65, 1.58, 1.22]} castShadow>
          <meshStandardMaterial color="#94A3B8" roughness={0.6} />
        </RoundedBox>
        <mesh position={[0.65, 1.88, 1.46]}>
          <boxGeometry args={[1.56, 0.04, 0.04]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
        </mesh>
        {[-0.1, 0.4, 0.9, 1.4].map((bx, bi) => (
          <mesh key={bi} position={[bx, 1.74, 1.46]}>
            <boxGeometry args={[0.035, 0.28, 0.035]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}

        {/* Pitched Roof (Gable Prism) */}
        <mesh position={[0, 3.22, -0.04]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.45, 1.05, 4]} />
          <meshStandardMaterial color="#334155" roughness={0.55} metalness={0.2} />
        </mesh>

        {/* Chimney */}
        <RoundedBox args={[0.36, 0.72, 0.36]} radius={0.03} position={[-0.95, 3.35, -0.45]} castShadow>
          <meshStandardMaterial color="#64748B" roughness={0.75} />
        </RoundedBox>
      </group>

      {/* Large Smart Meter — Offset in front-right so it doesn't cover the house */}
      <group ref={meterRef} position={meterPos} rotation={[0, -0.25, 0]}>
        <RoundedBox args={[0.95, 0.24, 0.52]} radius={0.04} position={[0, 0.12, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#475569" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[1.28, 1.12, 0.46]} radius={0.08} position={[0, 0.8, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1E2530" roughness={0.35} metalness={0.4} />
        </RoundedBox>
        <RoundedBox args={[1.04, 0.66, 0.06]} radius={0.03} position={[0, 0.88, 0.22]}>
          <meshStandardMaterial color="#090D10" roughness={0.2} />
        </RoundedBox>

        {/* Status Lights */}
        <mesh position={[-0.36, 0.42, 0.24]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#FF9500" emissive="#FF9500" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0.42, 0.24]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#00E87A" emissive="#00E87A" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0.36, 0.42, 0.24]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
        </mesh>

        <Html position={[0, 0.88, 0.26]} center distanceFactor={7.6} transform>
          <div className="px-3 py-2 rounded bg-[#060A08] border border-[#00E87A]/40 text-center select-none pointer-events-none w-[138px]">
            <div className="text-[12px] font-mono font-bold text-[#FF9500] leading-tight">
              {kwh} kWh
            </div>
            <div className="text-[12px] font-mono font-bold text-[#38BDF8] leading-tight mt-0.5">
              {liters.toLocaleString('en-IN')} L
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}

/* ── 4. Thick Cable & Pipe with Neat Joints + Pulses ── */
function ConduitPulse({ curve, color, offset = 0, speed = 0.28, reducedMotion }) {
  const ref = useRef();
  const tRef = useRef(offset);

  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return;
    tRef.current = (tRef.current + delta * speed) % 1;
    const pos = curve.getPointAt(tRef.current);
    ref.current.position.copy(pos);
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.13, 12, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.7} />
    </mesh>
  );
}

export function HeroConduits({
  elecPoints,
  waterPoints,
  cableRef,
  pipeRef,
  pulsesActive = true,
  reducedMotion = false,
}) {
  const elecCurve = useMemo(
    () => new THREE.CatmullRomCurve3(elecPoints.map((p) => new THREE.Vector3(...p))),
    [elecPoints]
  );
  const waterCurve = useMemo(
    () => new THREE.CatmullRomCurve3(waterPoints.map((p) => new THREE.Vector3(...p))),
    [waterPoints]
  );

  // Neat collar joints at meter entry and house entry
  const jointPositions = useMemo(() => {
    return [
      elecPoints[3],
      elecPoints[4],
      waterPoints[3],
      waterPoints[4],
    ];
  }, [elecPoints, waterPoints]);

  return (
    <group>
      <mesh ref={cableRef} castShadow>
        <tubeGeometry args={[elecCurve, 44, 0.085, 12, false]} />
        <meshStandardMaterial color="#FF9500" emissive="#FF9500" emissiveIntensity={0.4} roughness={0.3} />
      </mesh>
      <mesh ref={pipeRef} castShadow>
        <tubeGeometry args={[waterCurve, 44, 0.095, 12, false]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.4} roughness={0.28} />
      </mesh>

      {jointPositions.map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.18, 14]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.3} />
        </mesh>
      ))}

      {pulsesActive && (
        <>
          <ConduitPulse curve={elecCurve} color="#FBBF24" offset={0} reducedMotion={reducedMotion} />
          <ConduitPulse curve={elecCurve} color="#FBBF24" offset={0.5} reducedMotion={reducedMotion} />
          <ConduitPulse curve={waterCurve} color="#7DD3FC" offset={0.25} reducedMotion={reducedMotion} />
          <ConduitPulse curve={waterCurve} color="#7DD3FC" offset={0.75} reducedMotion={reducedMotion} />
        </>
      )}
    </group>
  );
}
