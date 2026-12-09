"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { molecules, type El, type MoleculeKey } from "@/lib/molecules";

const RADIUS: Record<El, number> = { C: 0.36, O: 0.4, H: 0.2 };
const FIT = 2.85;

const sphere = new THREE.SphereGeometry(1, 40, 40);
const cylinder = new THREE.CylinderGeometry(0.075, 0.075, 1, 16);
const up = new THREE.Vector3(0, 1, 0);

function Model({ k }: { k: MoleculeKey }) {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(k);
  const scale = useRef(0);

  const mats = useMemo(
    () => ({
      C: new THREE.MeshPhysicalMaterial({ color: "#f4f1ea", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1 }),
      O: new THREE.MeshPhysicalMaterial({ color: "#d90404", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }),
      H: new THREE.MeshPhysicalMaterial({ color: "#f5c62c", metalness: 1, roughness: 0.22 }),
      bond: new THREE.MeshStandardMaterial({ color: "#9a9a9a", metalness: 0.7, roughness: 0.3 }),
    }),
    [],
  );

  const mol = molecules[shown];
  const bonds = useMemo(
    () =>
      mol.bonds.map(([a, b]) => {
        const pa = new THREE.Vector3(...mol.atoms[a].p);
        const pb = new THREE.Vector3(...mol.atoms[b].p);
        const dir = pb.clone().sub(pa);
        const len = dir.length();
        return {
          pos: pa.clone().add(pb).multiplyScalar(0.5),
          quat: new THREE.Quaternion().setFromUnitVectors(up, dir.normalize()),
          len,
        };
      }),
    [mol],
  );

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const target = shown === k ? 1 : 0;
    scale.current = THREE.MathUtils.damp(scale.current, target, shown === k ? 6 : 16, d);
    if (shown !== k && scale.current < 0.08) setShown(k);
    const fit = FIT / Math.max(mol.radius, 1.6);
    if (outer.current) {
      outer.current.scale.setScalar(scale.current * fit);
      outer.current.rotation.x = THREE.MathUtils.damp(outer.current.rotation.x, -state.pointer.y * 0.35, 3, d);
      outer.current.rotation.z = THREE.MathUtils.damp(outer.current.rotation.z, state.pointer.x * 0.15, 3, d);
    }
    if (inner.current) {
      inner.current.rotation.y += d * 0.3 + (1 - scale.current) * d * 1.5;
      inner.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.12;
    }
  });

  return (
    <group ref={outer}>
      <group ref={inner}>
        {mol.atoms.map((a, i) => (
          <mesh key={`a${i}`} geometry={sphere} material={mats[a.el]} position={a.p} scale={RADIUS[a.el]} />
        ))}
        {bonds.map((b, i) => (
          <mesh
            key={`b${i}`}
            geometry={cylinder}
            material={mats.bond}
            position={b.pos}
            quaternion={b.quat}
            scale={[1, b.len, 1]}
          />
        ))}
      </group>
    </group>
  );
}

export default function Molecule({ molecule, className }: { molecule: MoleculeKey; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ioNear = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "60% 0px" });
    const ioVis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    ioNear.observe(el);
    ioVis.observe(el);
    return () => {
      ioNear.disconnect();
      ioVis.disconnect();
    };
  }, []);

  return (
    <div ref={host} className={className}>
      {near && (
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 10], fov: 35 }}
          frameloop={visible ? "always" : "never"}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={0.35} />
          <directionalLight position={[4, 6, 6]} intensity={2.2} />
          <pointLight position={[-5, -3, 3]} color="#d90404" intensity={25} />
          <Environment resolution={128}>
            <Lightformer form="rect" intensity={3} position={[0, 5, -3]} scale={[12, 2, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={2.4} position={[-6, 0, 2]} scale={[2, 9, 1]} color="#f5c62c" />
            <Lightformer form="rect" intensity={1.4} position={[6, -1, 1]} scale={[2, 7, 1]} color="#d90404" />
            <Lightformer form="circle" intensity={1} position={[0, -5, 2]} scale={4} color="#ffffff" />
          </Environment>
          <Model k={molecule} />
        </Canvas>
      )}
    </div>
  );
}
