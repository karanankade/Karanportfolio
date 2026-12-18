import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

// Local fonts for sketch-style typography (TTF format required by troika)
const RUBIK_SCRIBBLE_URL = '/fonts/RubikScribble-Regular.ttf';
const CABIN_SKETCH_URL = '/fonts/CabinSketch-Regular.ttf';

/**
 * HeroText Component - Hand-drawn Style with Sketch Fonts
 * 
 * WOW Effects for Awwwards SOTD:
 * - Karan in Rubik Scribble font (splits into letters during scroll)
 * - Creative developer in Cabin Sketch font (also splits)
 * - Floating micro-animations
 * - Parallax split effect
 * - RESPONSIVE: scales down on mobile
 */
const HeroText = ({ position = [0, 0.3, 0] }) => {
    const groupRef = useRef();
    const letterRefs = useRef([]);
    const taglineRefs = useRef([]);
    const starRefs = useRef([]);
    const haloRingRef = useRef();
    const outerRingRef = useRef();
    const { camera } = useThree();

    // Responsive scale based on screen width - FLUID (no breakpoints)
    const [scale, setScale] = useState(1);

    useEffect(() => {
        const updateScale = () => {
            const width = window.innerWidth;
            const minWidth = 320;
            const maxWidth = 1200;
            const minScale = 0.65;
            const maxScale = 1.0;

            const clampedWidth = Math.max(minWidth, Math.min(maxWidth, width));
            const t = (clampedWidth - minWidth) / (maxWidth - minWidth);
            setScale(minScale + t * (maxScale - minScale));
        };

        updateScale();
        window.addEventListener('resize', updateScale);
        return () => window.removeEventListener('resize', updateScale);
    }, []);

    // Split and dodge state
    const splitAmount = useRef(0);
    const targetSplit = useRef(0);
    const floatY = useRef(0);
    // Pre-allocate Vector3 to avoid per-frame garbage collection
    const worldPosVec = useRef(new THREE.Vector3());

    // Letter positions for name split effect
    const letters = useMemo(() => [
        { char: 'K', baseX: -1.15, splitDir: -1.8, delay: 0 },
        { char: 'A', baseX: -0.58, splitDir: -0.9, delay: 0 },
        { char: 'R', baseX: 0, splitDir: 0, delay: 0 },
        { char: 'A', baseX: 0.58, splitDir: 0.9, delay: 0 },
        { char: 'N', baseX: 1.15, splitDir: 1.8, delay: 0 },
    ], []);

    // Tagline words for split effect
    const taglineWords = useMemo(() => [
        { text: '<', baseX: -0.85, splitDir: -1.5, delay: 0 },
        { text: 'cyber', baseX: -0.45, splitDir: -0.8, delay: 0 },
        { text: 'security', baseX: 0.45, splitDir: 0.8, delay: 0 },
        { text: '/>', baseX: 0.85, splitDir: 1.5, delay: 0 },
    ], []);

    // Animation loop
    useFrame((state) => {
        if (!groupRef.current) return;

        const time = state.clock.elapsedTime;

        // === SPLIT LOGIC based on camera distance ===
        groupRef.current.getWorldPosition(worldPosVec.current);
        const distance = camera.position.z - worldPosVec.current.z;

        const SPLIT_START = 3;
        const SPLIT_PEAK = 0;
        const SPLIT_END = -2;
        const SPLIT_AMOUNT = 0.9;

        if (distance > SPLIT_PEAK && distance < SPLIT_START) {
            const t = (SPLIT_START - distance) / (SPLIT_START - SPLIT_PEAK);
            targetSplit.current = SPLIT_AMOUNT * easeOutQuad(t);
        } else if (distance <= SPLIT_PEAK && distance > SPLIT_END) {
            const t = (distance - SPLIT_END) / (SPLIT_PEAK - SPLIT_END);
            targetSplit.current = SPLIT_AMOUNT * easeOutQuad(t);
        } else {
            targetSplit.current = 0;
        }

        splitAmount.current = THREE.MathUtils.lerp(splitAmount.current, targetSplit.current, 0.08);

        // Apply split to each letter of ITOM
        letterRefs.current.forEach((ref, i) => {
            if (ref) {
                // Ensure opacity is 1
                if (ref.material) ref.material.opacity = 1;
                ref.scale.setScalar(1); // Ensure scale is 1, no lingering pop effect

                const letter = letters[i];
                ref.position.x = letter.baseX + letter.splitDir * splitAmount.current;
                ref.position.y = 0.2 + Math.sin(time * 0.7 + i * 0.5) * 0.015;
                ref.rotation.z = Math.sin(time * 0.5 + i) * 0.02 * (1 + splitAmount.current);
            }
        });

        // Apply split to tagline words
        taglineRefs.current.forEach((ref, i) => {
            if (ref) {
                // Ensure opacity is 1
                if (ref.material) ref.material.opacity = 1;

                const word = taglineWords[i];
                ref.position.x = word.baseX + word.splitDir * splitAmount.current * 0.6;
                ref.position.y = -0.45 + Math.sin(time * 0.6 + i * 0.3) * 0.008;
            }
        });

        // === FLOATING ANIMATION & CYBER HALO RINGS ===
        floatY.current = Math.sin(time * 0.5) * 0.02;
        groupRef.current.position.y = position[1] + floatY.current;

        if (haloRingRef.current) {
            haloRingRef.current.rotation.z = time * 0.25;
            const ringScale = 1 + Math.sin(time * 1.4) * 0.035;
            haloRingRef.current.scale.setScalar(ringScale);
        }
        if (outerRingRef.current) {
            outerRingRef.current.rotation.z = -time * 0.18;
        }
        starRefs.current.forEach((star, idx) => {
            if (star) {
                star.rotation.z = time * (idx % 2 === 0 ? 0.65 : -0.65);
                const pulse = 1 + Math.sin(time * 2.2 + idx) * 0.18;
                star.scale.setScalar(star.userData.baseScale * pulse);
            }
        });
    });

    return (
        <group ref={groupRef} position={position} scale={[scale, scale, 1]}>
            {/* KARAN Letters - Rubik Scribble font */}
            {letters.map((letter, i) => (
                <Text
                    key={`${letter.char}-${i}`}
                    ref={(el) => (letterRefs.current[i] = el)}
                    position={[letter.baseX, 0.2, 0]}
                    fontSize={0.85}
                    font={RUBIK_SCRIBBLE_URL}
                    color="#ffffff"
                    outlineWidth={0.012}
                    outlineColor="#1a1a1a"
                    anchorX="center"
                    anchorY="middle"
                    letterSpacing={0}
                >
                    {letter.char}
                </Text>
            ))}

            {/* Tagline words - Cabin Sketch font */}
            {taglineWords.map((word, i) => (
                <Text
                    key={`${word.text}-${i}`}
                    ref={(el) => (taglineRefs.current[i] = el)}
                    position={[word.baseX, -0.55, 0.3]}
                    fontSize={0.14}
                    font={CABIN_SKETCH_URL}
                    color="#047857"
                    anchorX="center"
                    anchorY="middle"
                    letterSpacing={0.04}
                >
                    {word.text}
                </Text>
            ))}

            {/* Animated Cyber Radar Orbital Rings behind center title */}
            <mesh ref={haloRingRef} position={[0, 0.05, -0.35]}>
                <ringGeometry args={[1.18, 1.21, 48]} />
                <meshBasicMaterial color="#10b981" transparent opacity={0.38} side={THREE.DoubleSide} />
            </mesh>
            <mesh ref={outerRingRef} position={[0, 0.05, -0.4]}>
                <ringGeometry args={[1.42, 1.445, 6]} />
                <meshBasicMaterial color="#0ea5e9" transparent opacity={0.3} side={THREE.DoubleSide} />
            </mesh>

            {/* Small animated cyber star accents around title */}
            <SmallStar starRef={(el) => (starRefs.current[0] = el)} position={[-1.2, 0.55, 0]} scale={0.075} color="#059669" />
            <SmallStar starRef={(el) => (starRefs.current[1] = el)} position={[1.25, 0.45, 0]} scale={0.055} color="#0284c7" />
            <SmallStar starRef={(el) => (starRefs.current[2] = el)} position={[-1.0, -0.6, 0]} scale={0.048} color="#0284c7" />
            <SmallStar starRef={(el) => (starRefs.current[3] = el)} position={[1.1, -0.55, 0]} scale={0.042} color="#059669" />
        </group>
    );
};

// Easing function
const easeOutQuad = (t) => t * (2 - t);

/**
 * Animated Cyber Star accent
 */
const SmallStar = ({ position, scale = 0.1, starRef, color = '#059669' }) => {
    return (
        <group
            ref={(el) => {
                if (el) el.userData.baseScale = scale;
                starRef?.(el);
            }}
            position={position}
            scale={scale}
        >
            {[0, 1, 2, 3].map((i) => (
                <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
                    <planeGeometry args={[1, 0.12]} />
                    <meshBasicMaterial color={color} transparent opacity={0.7} side={2} />
                </mesh>
            ))}
        </group>
    );
};

export default HeroText;
