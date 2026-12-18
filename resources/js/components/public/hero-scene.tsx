import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';

function CoreObject() {
    const core = useRef<Mesh>(null);
    const orbit = useRef<Mesh>(null);

    useFrame((_, delta) => {
        if (core.current) {
            core.current.rotation.x += delta * 0.11;
            core.current.rotation.y += delta * 0.17;
        }
        if (orbit.current) {
            orbit.current.rotation.x -= delta * 0.08;
            orbit.current.rotation.z += delta * 0.12;
        }
    });

    return (
        <group>
            <mesh ref={core}>
                <icosahedronGeometry args={[1.1, 1]} />
                <meshStandardMaterial
                    color="#8b5cf6"
                    metalness={0.72}
                    roughness={0.24}
                    emissive="#342064"
                    emissiveIntensity={0.5}
                />
            </mesh>
            <mesh scale={1.035}>
                <icosahedronGeometry args={[1.1, 1]} />
                <meshBasicMaterial
                    color="#67e8f9"
                    wireframe
                    transparent
                    opacity={0.5}
                />
            </mesh>
            <mesh ref={orbit} rotation={[0.7, 0.4, 0.25]}>
                <torusGeometry args={[1.68, 0.012, 12, 180]} />
                <meshBasicMaterial color="#a5f3fc" transparent opacity={0.82} />
            </mesh>
            <mesh rotation={[1.35, 0.12, -0.48]}>
                <torusGeometry args={[1.92, 0.008, 10, 180]} />
                <meshBasicMaterial color="#a78bfa" transparent opacity={0.5} />
            </mesh>
            <mesh position={[1.45, 0.8, 0.2]}>
                <sphereGeometry args={[0.07, 20, 20]} />
                <meshBasicMaterial color="#cffafe" />
            </mesh>
        </group>
    );
}

export default function HeroScene() {
    return (
        <Canvas
            camera={{ position: [0, 0, 5.4], fov: 43 }}
            dpr={[1, 1.5]}
            gl={{ alpha: true, antialias: true }}
            aria-label="An abstract rotating three dimensional geometric form"
        >
            <ambientLight intensity={1.1} />
            <pointLight position={[3, 3, 4]} intensity={25} color="#67e8f9" />
            <pointLight position={[-4, -2, 1]} intensity={18} color="#8b5cf6" />
            <CoreObject />
        </Canvas>
    );
}
