"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

const SKIN = "#f2c6a0";
const SKIN_SHADE = "#e0ab7f";
const COAT = "#ffffff";
const COAT_SHADE = "#e6e0d2";
const APRON = "#d94f2b";
const HAIR = "#3b2a20";
const PETIS = "#7a4a24";
const EYE = "#241a14";
const STEEL = "#c3cad1";

interface Palette {
  wall: string;
  floor: string;
  counter: string;
  counterTop: string;
  metal: string;
  accent: string;
}

const palettes: Record<"light" | "dark", Palette> = {
  light: {
    wall: "#e9dcc0",
    floor: "#d8c9a6",
    counter: "#b5764a",
    counterTop: "#f6f0e2",
    metal: "#a9b1b9",
    accent: "#ece8af",
  },
  dark: {
    wall: "#1a2620",
    floor: "#131c18",
    counter: "#7a4f31",
    counterTop: "#2c3a33",
    metal: "#6b737b",
    accent: "#ece8af",
  },
};

function Steam({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current?.children.forEach((child, i) => {
      const phase = (t * 0.55 + i * 0.33) % 1;
      child.position.y = phase * 0.85;
      child.position.x = Math.sin((phase + i) * Math.PI * 2) * 0.08;
      const mesh = child as THREE.Mesh;
      const material = mesh.material as THREE.MeshStandardMaterial;
      material.opacity = Math.sin(phase * Math.PI) * 0.32;
      child.scale.setScalar(0.5 + phase * 0.9);
    });
  });

  return (
    <group ref={group} position={position}>
      {[0, 1, 2].map((i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.085, 12, 12]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Kitchen({ palette }: { palette: Palette }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color={palette.floor} roughness={0.95} />
      </mesh>

      <mesh position={[0, 3, -2.8]} receiveShadow>
        <planeGeometry args={[18, 6]} />
        <meshStandardMaterial color={palette.wall} roughness={1} />
      </mesh>

      {/* window */}
      <group position={[1.75, 2.4, -2.76]}>
        <mesh>
          <boxGeometry args={[1.5, 1.1, 0.06]} />
          <meshStandardMaterial color={palette.counterTop} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.32, 0.94]} />
          <meshStandardMaterial
            color={palette.accent}
            emissive={palette.accent}
            emissiveIntensity={0.35}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[0.05, 0.94, 0.02]} />
          <meshStandardMaterial color={palette.counterTop} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[1.32, 0.05, 0.02]} />
          <meshStandardMaterial color={palette.counterTop} />
        </mesh>
      </group>

      {/* shelf + jars */}
      <group position={[-1.6, 2.2, -2.55]}>
        <mesh castShadow>
          <boxGeometry args={[1.9, 0.07, 0.36]} />
          <meshStandardMaterial color={palette.counter} roughness={0.8} />
        </mesh>
        {[-0.6, -0.15, 0.35, 0.72].map((x, i) => (
          <mesh key={x} position={[x, 0.19, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.3 - i * 0.03, 16]} />
            <meshStandardMaterial color={i % 2 === 0 ? PETIS : palette.accent} roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* counter — sits in front of the chef so he cooks while facing us */}
      <group position={[0, 0, 0.35]}>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 0.8, 0.78]} />
          <meshStandardMaterial color={palette.counter} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.845, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.0, 0.09, 0.9]} />
          <meshStandardMaterial color={palette.counterTop} roughness={0.45} />
        </mesh>
        {/* front panel detail */}
        <mesh position={[0, 0.41, 0.4]}>
          <boxGeometry args={[3.5, 0.58, 0.03]} />
          <meshStandardMaterial color={palette.counter} roughness={0.9} />
        </mesh>
        {[-1.2, 0, 1.2].map((x) => (
          <mesh key={x} position={[x, 0.41, 0.42]}>
            <boxGeometry args={[0.03, 0.58, 0.02]} />
            <meshStandardMaterial color={palette.counterTop} roughness={0.7} />
          </mesh>
        ))}

        {/* stove plate */}
        <mesh position={[-0.5, 0.895, -0.2]}>
          <boxGeometry args={[0.95, 0.03, 0.62]} />
          <meshStandardMaterial color={palette.metal} metalness={0.6} roughness={0.35} />
        </mesh>

        {/* pan */}
        <group position={[-0.5, 0.91, -0.2]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.24, 0.13, 28]} />
            <meshStandardMaterial color={palette.metal} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.3, 0.018, 8, 28]} />
            <meshStandardMaterial color={palette.metal} metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.27, 28]} />
            <meshStandardMaterial color={PETIS} roughness={0.35} />
          </mesh>
          <mesh position={[0.34, 0.09, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.3, 10]} />
            <meshStandardMaterial color="#2b2b2b" roughness={0.6} />
          </mesh>
          <Steam position={[0, 0.16, 0]} />
        </group>

        {/* cutting board + ingredients */}
        <mesh position={[0.85, 0.9, 0.02]} castShadow>
          <boxGeometry args={[0.78, 0.05, 0.46]} />
          <meshStandardMaterial color="#d8b48a" roughness={0.9} />
        </mesh>
        {[
          [0.68, 0.96, 0.0],
          [0.88, 0.96, 0.09],
          [1.02, 0.96, -0.06],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <sphereGeometry args={[0.072, 12, 12]} />
            <meshStandardMaterial color={i === 1 ? "#e8c98a" : "#f5e6c8"} roughness={0.8} />
          </mesh>
        ))}

        {/* plates stack */}
        <group position={[1.55, 0.89, -0.05]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, i * 0.045, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.2, 0.035, 24]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
          ))}
        </group>

        {/* small bowl of garnish */}
        <group position={[-1.45, 0.89, 0.05]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.16, 0.11, 0.11, 20]} />
            <meshStandardMaterial color="#ffffff" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color="#4a943e" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* hanging lamp, offset left so it frames the chef instead of hiding him */}
      <group position={[-1.15, 2.3, 0.15]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.1, 6]} />
          <meshStandardMaterial color="#2b2b2b" />
        </mesh>
        <mesh position={[0, 0, 0]} castShadow>
          <coneGeometry args={[0.34, 0.3, 24, 1, true]} />
          <meshStandardMaterial color={APRON} side={THREE.DoubleSide} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial
            color="#fff6d8"
            emissive="#ffd98a"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function Chef({ wave }: { wave: number }) {
  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const waveArm = useRef<THREE.Group>(null);
  const stirArm = useRef<THREE.Group>(null);
  const waveStart = useRef(-10);
  const prevWave = useRef(wave);
  const { pointer } = useThree();

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (wave !== prevWave.current) {
      prevWave.current = wave;
      waveStart.current = t;
    }
    const since = t - waveStart.current;
    const waving = since < 2.4;

    if (root.current) {
      root.current.position.y = Math.sin(t * 1.2) * 0.018;
      root.current.rotation.y = THREE.MathUtils.lerp(
        root.current.rotation.y,
        pointer.x * 0.22,
        0.05,
      );
    }
    if (torso.current) {
      torso.current.scale.y = 1 + Math.sin(t * 1.6) * 0.012;
    }
    if (head.current) {
      head.current.rotation.z = Math.sin(t * 0.9) * 0.04;
      head.current.rotation.x = THREE.MathUtils.lerp(
        head.current.rotation.x,
        -pointer.y * 0.12,
        0.05,
      );
      head.current.rotation.y = THREE.MathUtils.lerp(
        head.current.rotation.y,
        pointer.x * 0.18,
        0.05,
      );
    }
    if (eyes.current) {
      const blink = Math.max(0, Math.sin(t * 1.7)) ** 24;
      eyes.current.scale.y = 1 - blink * 0.85;
    }
    if (waveArm.current) {
      const target = waving ? -2.2 + Math.sin(since * 11) * 0.3 : -0.1;
      waveArm.current.rotation.z = THREE.MathUtils.lerp(waveArm.current.rotation.z, target, 0.16);
    }
    if (stirArm.current) {
      stirArm.current.rotation.z = -0.2 + Math.sin(t * 2.1) * 0.08;
      stirArm.current.rotation.x = -0.42 + Math.cos(t * 2.1) * 0.05;
    }
  });

  return (
    <group ref={root} position={[0, 0, -0.45]}>
      {/* legs */}
      {[-0.15, 0.15].map((x) => (
        <mesh key={x} position={[x, 0.3, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.34, 6, 12]} />
          <meshStandardMaterial color="#3a3a44" roughness={0.9} />
        </mesh>
      ))}

      <group ref={torso}>
        {/* torso */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <capsuleGeometry args={[0.36, 0.54, 10, 24]} />
          <meshStandardMaterial color={COAT} roughness={0.75} />
        </mesh>

        {/* collar */}
        <mesh position={[0, 1.36, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.17, 0.045, 10, 24]} />
          <meshStandardMaterial color={COAT_SHADE} roughness={0.8} />
        </mesh>

        {/* double-breasted buttons */}
        {[1.22, 1.08, 0.94].map((y) =>
          [-0.09, 0.09].map((x) => (
            <mesh key={`${x}-${y}`} position={[x, y, 0.335]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshStandardMaterial color={APRON} roughness={0.6} />
            </mesh>
          )),
        )}

        {/* apron */}
        <mesh position={[0, 0.82, 0.3]} castShadow>
          <boxGeometry args={[0.46, 0.6, 0.07]} />
          <meshStandardMaterial color={APRON} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.14, 0.31]}>
          <boxGeometry args={[0.14, 0.09, 0.05]} />
          <meshStandardMaterial color={APRON} roughness={0.8} />
        </mesh>

        {/* shoulders */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.34, 1.32, 0]} castShadow>
            <sphereGeometry args={[0.13, 18, 18]} />
            <meshStandardMaterial color={COAT} roughness={0.75} />
          </mesh>
        ))}

        {/* left arm — stirs the pan */}
        <group ref={stirArm} position={[-0.4, 1.34, 0]} rotation={[-0.42, 0, -0.2]}>
          <mesh position={[0, -0.16, 0]} castShadow>
            <capsuleGeometry args={[0.082, 0.24, 6, 14]} />
            <meshStandardMaterial color={COAT} roughness={0.75} />
          </mesh>
          <group position={[0, -0.32, 0]} rotation={[-0.85, 0, 0]}>
            <mesh position={[0, -0.15, 0]} castShadow>
              <capsuleGeometry args={[0.075, 0.22, 6, 14]} />
              <meshStandardMaterial color={COAT} roughness={0.75} />
            </mesh>
            <mesh position={[0, -0.3, 0]} castShadow>
              <sphereGeometry args={[0.088, 18, 18]} />
              <meshStandardMaterial color={SKIN} roughness={0.7} />
            </mesh>
            {/* ladle */}
            <group position={[0, -0.3, 0]} rotation={[1.15, 0, 0.25]}>
              <mesh position={[0, -0.17, 0]}>
                <cylinderGeometry args={[0.013, 0.013, 0.36, 8]} />
                <meshStandardMaterial color={STEEL} metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.36, 0]} rotation={[Math.PI, 0, 0]}>
                <sphereGeometry args={[0.072, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial
                  color={STEEL}
                  metalness={0.7}
                  roughness={0.3}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          </group>
        </group>

        {/* right arm — waves */}
        <group ref={waveArm} position={[0.4, 1.34, 0]} rotation={[0, 0, -0.1]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.082, 0.26, 6, 14]} />
            <meshStandardMaterial color={COAT} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.36, 0]} castShadow>
            <sphereGeometry args={[0.09, 18, 18]} />
            <meshStandardMaterial color={SKIN} roughness={0.7} />
          </mesh>
        </group>

        {/* neck */}
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.14, 16]} />
          <meshStandardMaterial color={SKIN_SHADE} roughness={0.7} />
        </mesh>

        {/* head */}
        <group ref={head} position={[0, 1.72, 0]}>
          <mesh castShadow scale={[1, 1.06, 0.96]}>
            <sphereGeometry args={[0.3, 32, 32]} />
            <meshStandardMaterial color={SKIN} roughness={0.65} />
          </mesh>

          {/* ears */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.29, -0.01, 0]} scale={[0.5, 1, 0.8]}>
              <sphereGeometry args={[0.075, 16, 16]} />
              <meshStandardMaterial color={SKIN_SHADE} roughness={0.7} />
            </mesh>
          ))}

          {/* sideburns */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.255, 0.06, 0.06]} scale={[0.55, 1.1, 0.9]}>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshStandardMaterial color={HAIR} roughness={0.9} />
            </mesh>
          ))}

          {/* eyes */}
          <group ref={eyes}>
            {[-0.11, 0.11].map((x) => (
              <group key={x} position={[x, 0.03, 0.268]}>
                <mesh>
                  <sphereGeometry args={[0.038, 16, 16]} />
                  <meshStandardMaterial color={EYE} roughness={0.3} />
                </mesh>
                <mesh position={[0.012, 0.012, 0.026]}>
                  <sphereGeometry args={[0.012, 10, 10]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.2} />
                </mesh>
              </group>
            ))}
          </group>

          {/* brows */}
          {[-0.11, 0.11].map((x) => (
            <mesh key={x} position={[x, 0.115, 0.258]} rotation={[0, 0, x > 0 ? -0.16 : 0.16]}>
              <boxGeometry args={[0.095, 0.022, 0.02]} />
              <meshStandardMaterial color={HAIR} />
            </mesh>
          ))}

          {/* nose */}
          <mesh position={[0, -0.035, 0.29]} scale={[0.85, 1, 1]}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshStandardMaterial color={SKIN_SHADE} roughness={0.7} />
          </mesh>

          {/* mustache */}
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[s * 0.07, -0.095, 0.272]}
              rotation={[0, 0, s * 0.4]}
              scale={[1, 0.5, 0.6]}
            >
              <sphereGeometry args={[0.072, 16, 16]} />
              <meshStandardMaterial color={HAIR} roughness={0.9} />
            </mesh>
          ))}

          {/* smile */}
          <mesh position={[0, -0.155, 0.262]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.07, 0.015, 8, 20, Math.PI]} />
            <meshStandardMaterial color="#8a4a3a" roughness={0.6} />
          </mesh>

          {/* chef hat */}
          <group position={[0, 0.28, 0]}>
            <mesh position={[0, 0.02, 0]} castShadow>
              <cylinderGeometry args={[0.255, 0.275, 0.15, 28]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 0.035, 28]} />
              <meshStandardMaterial color={APRON} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.19, 0]} scale={[1, 0.82, 1]} castShadow>
              <sphereGeometry args={[0.3, 28, 28]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
            {[
              [-0.16, 0.24, 0.05],
              [0.16, 0.24, 0.05],
              [0, 0.26, -0.14],
            ].map((p, i) => (
              <mesh key={i} position={p as [number, number, number]} scale={[1, 0.85, 1]}>
                <sphereGeometry args={[0.15, 20, 20]} />
                <meshStandardMaterial color="#ffffff" roughness={0.85} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

export default function ChefScene({ dark, wave }: { dark: boolean; wave: number }) {
  const palette = palettes[dark ? "dark" : "light"];

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [0, 1.55, 3.5], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, 1.42, 0.1)}
    >
      <color attach="background" args={[dark ? "#14100e" : "#fdfaf5"]} />
      <fog attach="fog" args={[dark ? "#14100e" : "#fdfaf5", 6.5, 14]} />

      <ambientLight intensity={dark ? 0.35 : 0.75} />
      <hemisphereLight args={[dark ? "#4a3a30" : "#ffffff", palette.floor, dark ? 0.4 : 0.6]} />
      <directionalLight
        position={[3.5, 5.5, 4]}
        intensity={dark ? 1.1 : 1.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <pointLight position={[-1.15, 2.15, 0.15]} intensity={dark ? 6 : 3} color="#ffd98a" distance={6} />
      <pointLight position={[-2.5, 2, 2]} intensity={dark ? 2 : 1} color={palette.accent} distance={8} />

      <Kitchen palette={palette} />
      <Chef wave={wave} />

      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={dark ? 0.5 : 0.32}
        scale={7}
        blur={2.6}
        far={3}
        resolution={512}
        color="#000000"
      />
    </Canvas>
  );
}
