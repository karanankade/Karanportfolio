import { useRef, useEffect } from 'react';
import { useTexture, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SIGN_FONT_URL = '/fonts/CabinSketch-Bold.ttf';

const SignSystem = (props) => {
    const groupRef = useRef();
    const signTexture = useTexture('/textures/entrance/sign.webp');
    const mountTexture = useTexture('/textures/entrance/belka.webp');

    const timeOffsetRef = useRef(0);
    useEffect(() => {
        timeOffsetRef.current = Math.random() * 100;
    }, []);

    useFrame((state) => {
        if (groupRef.current) {
            const time = state.clock.elapsedTime + timeOffsetRef.current;
            const windSway = Math.sin(time * 2) * 0.05;
            groupRef.current.rotation.x = windSway;
            groupRef.current.rotation.y = 0;
        }
    });

    return (
        <group {...props}>
            {/* 1. COMPACT BRACKET BAR FLUSH UNDER ROOF PARAPET COPING */}
            <mesh position={[0, 1.70, 0.34]}>
                <planeGeometry args={[2.15, 0.14]} />
                <meshBasicMaterial color="#e0e0e0" map={mountTexture} transparent={true} side={THREE.DoubleSide} />
            </mesh>

            {/* 2. THE SIGN (SignGroup) hanging cleanly beneath coping */}
            <group ref={groupRef} position={[0, 1.72, 0.42]}>
                <group position={[0, -0.44, 0]}>
                    <mesh>
                        <planeGeometry args={[2.25, 1.05]} />
                        <meshBasicMaterial
                            color="#e8ecea"
                            map={signTexture}
                            transparent={true}
                            side={THREE.DoubleSide}
                            depthWrite={false}
                        />
                    </mesh>

                    {/* PORTFOLIO // SEC_OPS Title */}
                    <Text
                        position={[0, -0.09, 0.02]}
                        fontSize={0.145}
                        font={SIGN_FONT_URL}
                        color="#0f172a"
                        outlineWidth={0.004}
                        outlineColor="#0d9488"
                        anchorX="center"
                        anchorY="middle"
                        letterSpacing={0.03}
                    >
                        PORTFOLIO // SEC_OPS
                    </Text>

                    {/* Subtle Mint-Teal Blueprint Brackets around Sign Edges */}
                    {[
                        [-0.98, 0.14, 0.16, 0.02],
                        [-1.05, 0.07, 0.02, 0.16],
                        [0.98, 0.14, 0.16, 0.02],
                        [1.05, 0.07, 0.02, 0.16],
                        [-0.98, -0.34, 0.16, 0.02],
                        [-1.05, -0.27, 0.02, 0.16],
                        [0.98, -0.34, 0.16, 0.02],
                        [1.05, -0.27, 0.02, 0.16],
                    ].map(([bx, by, bw, bh], i) => (
                        <mesh key={i} position={[bx, by, 0.025]}>
                            <planeGeometry args={[bw, bh]} />
                            <meshBasicMaterial color="#14b8a6" transparent opacity={0.8} toneMapped={false} />
                        </mesh>
                    ))}
                </group>
            </group>
        </group>
    );
};

export default SignSystem;
