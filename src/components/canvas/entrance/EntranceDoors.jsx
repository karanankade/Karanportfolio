import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import '../shaders/RevealMaterial'; // Registers alpha-discard reveal shader
import { playBackgroundMusic } from '../../../utils/audioManager';
import { useAchievements } from '../../../context/AchievementsContext';
import { isTouchDevice } from '../../../utils/deviceDetect';

// Use same font as App.jsx preload (Inter) - works reliably
const FONT_URL = '/fonts/CabinSketch-Bold.ttf';

const ENTRANCE_CYBER_CHARACTERS = [
    {
        id: 'sentinel-bot',
        texturePath: '/textures/entrance/sec_bot.webp',
        position: [1.82, 0.98, 0.48],
        mobilePosition: [1.35, 1.12, 0.55],
        size: [0.92, 0.92],
        bubbleOffset: [0.15, 0.68, 0.12],
        animMode: 'patrol',
        quotes: [
            '[SCAN] Ports 22, 80, 443 & 1337 audited!',
            'Sentinel Drone online — Botanical Lab monitored.',
            'Click # DOSSIER or [ BOTANICAL_LAB ] for live tools!',
        ],
    },
];

const PETAL_COLORS = ['#fbcfe8', '#f9a8d4', '#fce7f3'];

const PETAL_SEEDS = Array.from({ length: 28 }, (_, i) => ({
    x0: -4.5 + ((i * 0.23) % 3.8) + ((i % 3) - 1) * 0.18,
    y0: -1.4 + ((i * 0.41) % 3.6),
    z: 1.08 + (i % 7) * 0.18,
    groundY: -1.73 + (i % 4) * 0.006,
    speed: 0.22 + (i % 6) * 0.045,
    swayAmp: 0.16 + (i % 4) * 0.05,
    swayFreq: 0.75 + (i % 3) * 0.22,
    driftX: 0.07 + (i % 4) * 0.02,
    phase: i * 1.17,
    scale: 0.085 + (i % 4) * 0.022,
    restDuration: 3.2 + (i % 4) * 0.7,
    color: PETAL_COLORS[i % PETAL_COLORS.length],
}));

const SETTLED_PETALS = Array.from({ length: 22 }, (_, i) => ({
    x: -4.35 + ((i * 0.31) % 3.9) + ((i % 3) - 1) * 0.15,
    z: 1.05 + ((i * 0.47) % 1.95),
    rotZ: (i * 1.37) % (Math.PI * 2),
    scale: 0.075 + (i % 3) * 0.018,
    color: PETAL_COLORS[i % PETAL_COLORS.length],
}));

const createGrassFloorTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Base soft watercolor meadow green
    const baseGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    baseGrad.addColorStop(0, '#c6dca8');
    baseGrad.addColorStop(0.45, '#b7d396');
    baseGrad.addColorStop(1, '#a9c986');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle sunlit sage-warm wash leading up to the center doorway
    const pathGrad = ctx.createRadialGradient(
        canvas.width * 0.5, canvas.height * 0.22, 20,
        canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.28
    );
    pathGrad.addColorStop(0, 'rgba(232, 234, 198, 0.52)');
    pathGrad.addColorStop(0.55, 'rgba(212, 224, 174, 0.28)');
    pathGrad.addColorStop(1, 'rgba(183, 211, 150, 0)');
    ctx.fillStyle = pathGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Soft watercolor blotches for organic lawn variation
    for (let i = 0; i < 90; i++) {
        const x = ((i * 173) % 1024);
        const y = ((i * 97) % 512);
        const r = 35 + (i % 5) * 22;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        const tint = i % 3 === 0
            ? 'rgba(136, 176, 102, 0.16)'
            : i % 3 === 1
                ? 'rgba(208, 226, 166, 0.18)'
                : 'rgba(116, 158, 86, 0.12)';
        g.addColorStop(0, tint);
        g.addColorStop(1, 'rgba(183, 211, 150, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    // Hand-drawn ink-sketch grass tufts scattered across the courtyard
    ctx.lineCap = 'round';
    for (let i = 0; i < 240; i++) {
        const x = (i * 197 + (i % 7) * 29) % 1004 + 10;
        const y = (i * 131 + (i % 5) * 23) % 492 + 10;
        const blades = 3 + (i % 3);
        const h = 6 + (i % 5) * 2.2;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(63, 92, 45, 0.42)' : 'rgba(84, 118, 58, 0.36)';
        ctx.lineWidth = 1.1;

        for (let b = 0; b < blades; b++) {
            const offset = (b - (blades - 1) / 2) * 3.2;
            const lean = offset * 1.4 + ((i % 3) - 1) * 1.5;
            ctx.beginPath();
            ctx.moveTo(x + offset * 0.5, y);
            ctx.quadraticCurveTo(x + offset, y - h * 0.6, x + lean, y - h);
            ctx.stroke();
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
};

const GardenPetals = ({ texture, floorY }) => {
    const refs = useRef([]);
    const matRefs = useRef([]);
    const stateRef = useRef(
        PETAL_SEEDS.map((s) => ({
            phaseState: 'falling',
            restTimer: 0,
            landX: s.x0,
            landRotZ: 0,
        }))
    );

    useFrame(({ clock }, delta) => {
        const dt = Math.min(delta, 0.05);
        const t = clock.elapsedTime;
        for (let i = 0; i < PETAL_SEEDS.length; i++) {
            const mesh = refs.current[i];
            const mat = matRefs.current[i];
            if (!mesh || !mat) continue;

            const s = PETAL_SEEDS[i];
            const st = stateRef.current[i];

            if (st.phaseState === 'falling') {
                mesh.position.y -= s.speed * dt;
                const fallProgress = (2.2 - mesh.position.y) * s.driftX;
                mesh.position.x = s.x0 + fallProgress + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp;
                mesh.rotation.x = Math.sin(t * 1.8 + s.phase) * 0.45;
                mesh.rotation.y = Math.cos(t * 1.3 + s.phase) * 0.5;
                mesh.rotation.z = Math.sin(t * 1.4 + s.phase) * 0.65;
                mat.opacity = 0.96;

                if (mesh.position.y <= s.groundY) {
                    mesh.position.y = s.groundY;
                    st.phaseState = 'settled';
                    st.restTimer = s.restDuration;
                    st.landX = mesh.position.x;
                    st.landRotZ = mesh.rotation.z;
                }
            } else {
                // Settle flat onto the grass, then gently fade before respawning from the canopy
                st.restTimer -= dt;
                mesh.position.x = st.landX;
                mesh.position.y = s.groundY;
                mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, -Math.PI / 2, 0.16);
                mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, 0, 0.16);
                mesh.rotation.z = st.landRotZ;

                if (st.restTimer < 0.85) {
                    mat.opacity = Math.max(0, st.restTimer / 0.85) * 0.96;
                }

                if (st.restTimer <= 0) {
                    st.phaseState = 'falling';
                    mesh.position.y = 1.95 + (i % 4) * 0.2;
                    mesh.position.x = s.x0;
                    mat.opacity = 0.96;
                }
            }
        }
    });

    return (
        <group>
            {/* Settled cherry petals resting on the grassy lawn */}
            {SETTLED_PETALS.map((p, i) => (
                <mesh
                    key={`settled-${i}`}
                    position={[p.x, floorY + 0.004 + (i % 3) * 0.002, p.z]}
                    rotation={[-Math.PI / 2, 0, p.rotZ]}
                >
                    <planeGeometry args={[p.scale, p.scale * 0.62]} />
                    <meshBasicMaterial
                        color={p.color}
                        map={texture}
                        transparent={true}
                        alphaTest={0.05}
                        depthWrite={false}
                        opacity={0.92}
                    />
                </mesh>
            ))}

            {/* Falling petals that flutter down and settle on the grass */}
            {PETAL_SEEDS.map((s, i) => (
                <mesh
                    key={i}
                    ref={(el) => { refs.current[i] = el; }}
                    position={[s.x0, s.y0, s.z]}
                >
                    <planeGeometry args={[s.scale, s.scale * 0.62]} />
                    <meshBasicMaterial
                        ref={(el) => { matRefs.current[i] = el; }}
                        color={s.color}
                        map={texture}
                        transparent={true}
                        alphaTest={0.05}
                        depthWrite={false}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            ))}
        </group>
    );
};

const CyberEntranceCharacter = ({ config, speechBubbleTexture, isMobile }) => {
    const groupRef = useRef();
    const spriteRef = useRef();
    const bubbleRef = useRef();
    const hideTimerRef = useRef(null);

    const texture = useTexture(config.texturePath);
    const [hovered, setHovered] = useState(false);
    const [speaking, setSpeaking] = useState(false);
    const [quoteIdx, setQuoteIdx] = useState(0);

    const basePos = isMobile ? config.mobilePosition : config.position;

    useEffect(() => {
        return () => {
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        };
    }, []);

    useFrame(({ clock }) => {
        if (!groupRef.current || !spriteRef.current) return;
        const t = clock.elapsedTime;

        if (config.animMode === 'patrol') {
            groupRef.current.position.x = basePos[0] + Math.sin(t * 1.1) * 0.22;
            groupRef.current.position.y = basePos[1] + Math.sin(t * 2.2) * 0.14;
            spriteRef.current.rotation.z = Math.sin(t * 1.4) * 0.08;
        } else if (config.animMode === 'owl') {
            groupRef.current.position.x = basePos[0];
            groupRef.current.position.y = basePos[1] + Math.abs(Math.sin(t * 1.6)) * 0.04;
            spriteRef.current.rotation.z = Math.sin(t * 1.2) * 0.06;
        } else {
            groupRef.current.position.x = basePos[0];
            groupRef.current.position.y = basePos[1] + Math.sin(t * 1.5) * 0.03;
            spriteRef.current.rotation.z = Math.sin(t * 0.9) * 0.025;
        }

        const targetScale = hovered ? 1.07 : 1.0;
        const s = THREE.MathUtils.lerp(spriteRef.current.scale.x, targetScale, 0.12);
        spriteRef.current.scale.set(s, s, 1);
    });

    const handleClick = (e) => {
        e.stopPropagation();
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);

        setQuoteIdx((prev) => (prev + 1) % config.quotes.length);
        setSpeaking(true);

        if (spriteRef.current) {
            gsap.fromTo(
                spriteRef.current.position,
                { y: 0 },
                { y: 0.16, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }
            );
        }

        if (bubbleRef.current) {
            bubbleRef.current.scale.set(0, 0, 0);
            gsap.to(bubbleRef.current.scale, {
                x: 1,
                y: 1,
                z: 1,
                duration: 0.28,
                ease: 'back.out(1.7)',
            });
        }

        hideTimerRef.current = setTimeout(() => {
            if (bubbleRef.current) {
                gsap.to(bubbleRef.current.scale, {
                    x: 0,
                    y: 0,
                    z: 0,
                    duration: 0.2,
                    ease: 'power2.in',
                    onComplete: () => setSpeaking(false),
                });
            } else {
                setSpeaking(false);
            }
        }, 3200);
    };

    const activeQuote = config.quotes[quoteIdx] || config.quotes[0];

    return (
        <group ref={groupRef} position={basePos}>
            <mesh
                ref={spriteRef}
                onClick={handleClick}
                onPointerEnter={(e) => {
                    e.stopPropagation();
                    setHovered(true);
                    document.body.style.cursor = 'pointer';
                }}
                onPointerLeave={() => {
                    setHovered(false);
                    document.body.style.cursor = 'auto';
                }}
            >
                <planeGeometry args={config.size} />
                <meshBasicMaterial
                    color="#f4f8f6"
                    map={texture}
                    transparent={true}
                    alphaTest={0.05}
                    depthWrite={false}
                />
            </mesh>

            <group ref={bubbleRef} position={config.bubbleOffset} scale={[0, 0, 0]}>
                <mesh>
                    <planeGeometry args={[1.65, 0.96]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={speechBubbleTexture}
                        transparent={true}
                        alphaTest={0.01}
                        depthWrite={false}
                    />
                </mesh>
                <Text
                    position={[0, 0.08, 0.01]}
                    fontSize={0.068}
                    color="#047857"
                    anchorX="center"
                    anchorY="middle"
                    font={FONT_URL}
                    maxWidth={1.32}
                    textAlign="center"
                    visible={speaking}
                >
                    {activeQuote}
                </Text>
            </group>
        </group>
    );
};



const triggerHudModal = (modalName) => {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cyberhud:openModal', { detail: modalName }));
    }
};

const SecOpsCCTV = ({ texture, position, rotation = [0, 0, 0], size = [0.6, 0.48], flipX = false, phase = 0 }) => {
    const pivotRef = useRef();

    useFrame(({ clock }) => {
        if (!pivotRef.current) return;
        pivotRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.65 + phase) * 0.085;
    });

    return (
        <group position={position} rotation={rotation}>
            <mesh ref={pivotRef} scale={[flipX ? -1 : 1, 1, 1]}>
                <planeGeometry args={size} />
                <meshBasicMaterial
                    color="#f4f8f6"
                    map={texture}
                    transparent={true}
                    alphaTest={0.05}
                    depthWrite={false}
                />
            </mesh>
        </group>
    );
};

/**
 * EntranceDoors Component - 3D Entrance to the Corridor
 * 
 * Doors that open and camera flies through.
 * EmptyCorridor provides the surrounding corridor context.
 */
const EntranceDoors = ({
    position = [0, 0, 22],
    onComplete,
    corridorHeight: _corridorHeight = 8, // Height prop kept for caller compatibility
    corridorWidth = 15 // Wider wall
}) => {
    const leftDoorRef = useRef();
    const rightDoorRef = useRef();
    const leftHandleRef = useRef();
    const rightHandleRef = useRef();
    const rightDoorMaterialRef = useRef(); // GSAP shader control
    const leftDoorMaterialRef = useRef(); // Left door reveal control
    const leftHandleMaterialRef = useRef(); // Left handle reveal control
    const rightHandleMaterialRef = useRef(); // Right handle reveal control
    const leftHandlePaintedRef = useRef(); // Painted handle mesh visibility
    const rightHandlePaintedRef = useRef(); // Painted handle mesh visibility
    const groupRef = useRef();
    const [isOpen, setIsOpen] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const windowAvatarRef = useRef();
    const { camera, gl } = useThree();
    const { unlockAchievement } = useAchievements();

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        setIsMobile(isTouchDevice() || window.innerWidth < 1000);
    }, []);

    // Dla hooków tekstur musimy obliczyć to raz na starcie
    const isMobileDevice = typeof window !== 'undefined' && (isTouchDevice() || window.innerWidth < 1000);
    const dummyTex = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    const frameTexture = useTexture('/textures/doors/frame_sketch.webp');
    const doorLeftTexture = useTexture('/textures/doors/door_left_sketch.webp');
    const doorRightTexture = useTexture('/textures/doors/door_right_sketch.webp');

    // Mobile optimization: Don't load painted textures or handles on phones
    const doorRightPaintedTexture = useTexture(isMobileDevice ? dummyTex : '/textures/doors/door_right_painted.webp');
    const doorLeftPaintedTexture = useTexture(isMobileDevice ? dummyTex : '/textures/doors/door_left_painted.webp');
    const handleLeftTexture = useTexture('/textures/doors/handle_left_sketch.webp');
    const handleLeftPaintedTexture = useTexture(isMobileDevice ? dummyTex : '/textures/doors/handle_left_painted.webp');
    const handleRightTexture = useTexture('/textures/doors/handle_right_sketch.webp');
    const handleRightPaintedTexture = useTexture(isMobileDevice ? dummyTex : '/textures/doors/handle_right_painted.webp');

    // Dynamic textures for mobile
    const doorBackTexture = useTexture(isMobileDevice ? '/textures/doors/door_back.webp' : '/textures/doors/door_back_left_sketch.webp');
    const edgeTexture = useTexture(isMobileDevice ? '/textures/doors/pien_sketch.webp' : '/textures/doors/pien.webp');

    const bricksTexture = useTexture('/textures/entrance/secops_front_bricks.webp');
    const avatarWindowTexture = useTexture('/textures/entrance/avatar_window.webp');
    const treeTexture = useTexture('/textures/entrance/garden_blossom_tree.webp');
    const petalTexture = useTexture('/textures/entrance/garden_petal.webp');
    const grassFloorTexture = useMemo(() => createGrassFloorTexture(), []);
    const bugTexture = useTexture('/textures/entrance/bug_sketch.webp');
    const inkSplashTexture = useTexture('/images/ink-splash.webp');
    const speechBubbleTexture = useTexture('/textures/entrance/speech_bubble.webp');
    const secOpsRooftopTexture = useTexture('/textures/entrance/secops_rooftop.webp');
    const sideBrickBaseTexture = useTexture('/textures/entrance/secops_side_bricks.webp');
    const secOpsCctvTexture = useTexture('/textures/entrance/secops_cctv.webp');
    const secOpsOpenWindowTexture = useTexture('/textures/entrance/garden_open_window.webp');
    const secOpsSirenTexture = useTexture('/textures/entrance/secops_siren.webp');
    const gardenHoseReelTexture = useTexture('/textures/entrance/garden_hose_reel.webp');
    const gardenSignVinesTexture = useTexture('/textures/entrance/garden_sign_vines.webp');
    const gardenWisteriaTexture = useTexture('/textures/entrance/garden_wisteria_vine.webp');
    const gardenTrellisTexture = useTexture('/textures/entrance/garden_trellis.webp');
    const gardenPotLeftTexture = useTexture('/textures/entrance/garden_pot_left.webp');
    const gardenPotRightTexture = useTexture('/textures/entrance/garden_pot_right.webp');
    const gardenPotTulipsTexture = useTexture('/textures/entrance/garden_pot_tulips.webp');
    const gardenPotIvyTexture = useTexture('/textures/entrance/garden_pot_ivy.webp');
    const gardenPotSucculentsTexture = useTexture('/textures/entrance/garden_pot_succulents.webp');
    const gardenPotDaisiesTexture = useTexture('/textures/entrance/garden_pot_daisies.webp');
    const gardenSleepingCatTexture = useTexture('/textures/entrance/garden_sleeping_cat.webp');

    const sideBrickTileTexture = useMemo(() => {
        if (!sideBrickBaseTexture) return null;
        const cloned = sideBrickBaseTexture.clone();
        cloned.wrapS = THREE.RepeatWrapping;
        cloned.wrapT = THREE.RepeatWrapping;
        cloned.repeat.set(0.95, 0.58);
        cloned.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
        cloned.needsUpdate = true;
        return cloned;
    }, [sideBrickBaseTexture, gl]);

    useEffect(() => {
        return () => {
            sideBrickTileTexture?.dispose();
        };
    }, [sideBrickTileTexture]);

    const bugRef = useRef();

    // Bug Click Animation State
    const [isBugClicked, setIsBugClicked] = useState(false);
    const [clipProgress, setClipProgress] = useState(0); // 0-1 for pencil drawing reveal
    const inkSplashRef = useRef();
    const handleHideDelayRef = useRef(); // Track pending gsap.delayedCall for handle visibility
    const bugFixedTextRef = useRef();
    const bugClickPos = useRef({ x: 0, y: 0 }); // Store click position

    // Duck Speech Bubble State (Rubber Duck Debugging)
    const [isDuckSpeaking, setIsDuckSpeaking] = useState(false);
    const [duckQuote, setDuckQuote] = useState('');
    const speechBubbleRef = useRef();

    // Rubber Duck Debugging & Security Quotes
    const duckQuotes = [
        "Did you check the firewall rules?",
        "Have you inspected the PCAP in Wireshark?",
        "Always verify SPF, DKIM, and DMARC!",
        "Run an Nmap scan before guessing ports!",
        "Check file permissions & systemd logs!",
        "Have you checked the ACLs and NAT table?",
        "It works in Packet Tracer! 🚀",
        "Did you clear the DNS cache?",
    ];

    // Bug Click Handler
    const handleBugClick = (e) => {
        e.stopPropagation();
        if (isBugClicked) return; // Already clicked

        // Store bug position at click time
        if (bugRef.current) {
            bugClickPos.current = {
                x: bugRef.current.position.x,
                y: bugRef.current.position.y
            };
        }

        setIsBugClicked(true);
        document.body.style.cursor = "auto";

        // Animate ink splash scale up
        if (inkSplashRef.current) {
            // Position ink splash at bug's last position
            inkSplashRef.current.position.x = bugClickPos.current.x;
            inkSplashRef.current.position.y = bugClickPos.current.y;
            inkSplashRef.current.scale.set(0, 0, 0);
            inkSplashRef.current.material.opacity = 1;

            gsap.to(inkSplashRef.current.scale, {
                x: 0.8,
                y: 0.8,
                z: 1,
                duration: 0.4,
                ease: 'back.out(1.7)'
            });
        }

        // Pencil drawing effect - smooth reveal from left to right
        setClipProgress(0);

        if (bugFixedTextRef.current) {
            bugFixedTextRef.current.position.x = bugClickPos.current.x;
            bugFixedTextRef.current.position.y = bugClickPos.current.y;
        }

        // Animate clip progress from 0 to 1 (reveals text like pencil drawing)
        gsap.to({ progress: 0 }, {
            progress: 1,
            duration: 0.8,
            ease: 'power1.inOut',
            onUpdate: function () {
                setClipProgress(this.targets()[0].progress);
            },
            onComplete: () => {
                // Fade out after a delay
                setTimeout(() => {
                    if (inkSplashRef.current) {
                        gsap.to(inkSplashRef.current.material, {
                            opacity: 0,
                            duration: 1,
                            ease: 'power2.out'
                        });
                    }
                }, 1500);
            }
        });
    };

    // Duck Click Handler (Rubber Duck Debugging)
    const handleDuckClick = (e) => {
        e.stopPropagation();
        if (isDuckSpeaking) return; // Already speaking

        // Pick random quote
        const randomQuote = duckQuotes[Math.floor(Math.random() * duckQuotes.length)];
        setDuckQuote(randomQuote);
        setIsDuckSpeaking(true);

        // Scale in animation for speech bubble
        if (speechBubbleRef.current) {
            speechBubbleRef.current.scale.set(0, 0, 0);
            gsap.to(speechBubbleRef.current.scale, {
                x: 1,
                y: 1,
                z: 1,
                duration: 0.3,
                ease: 'back.out(1.7)'
            });
        }

        // Hide after 3 seconds
        setTimeout(() => {
            if (speechBubbleRef.current) {
                gsap.to(speechBubbleRef.current.scale, {
                    x: 0,
                    y: 0,
                    z: 0,
                    duration: 0.2,
                    ease: 'power2.in',
                    onComplete: () => setIsDuckSpeaking(false)
                });
            } else {
                setIsDuckSpeaking(false);
            }
        }, 3000);
    };

    // ... (lines omitted)



    // Door dimensions - calculated from texture proportions (332x848 = 1:2.55)
    // Door dimensions - calculated from texture proportions (332x848 = 1:2.55)
    const doorWidth = 0.94;
    const doorHeight = 2.4;
    const doorOpeningWidth = doorWidth * 2; // Both doors together
    const wallThickness = 0.07;

    // Frame dimensions from texture (718x877 = 1:1.22)
    const frameWidth = doorOpeningWidth + 0.16; // Extra for frame borders
    const frameHeight = frameWidth * (877 / 718); // Maintain texture aspect ratio

    // Floor Y must remain at standard level (-1.75) regardless of wall height
    const floorY = -1.75;
    const doorBottomY = floorY;
    const doorCenterY = doorBottomY + doorHeight / 2;
    const frontWallHeight = 3.42;
    const wallCenterY = floorY + frontWallHeight / 2;
    const topWallHeight = frontWallHeight - doorHeight;
    const topWallCenterY = doorBottomY + doorHeight + topWallHeight / 2;
    const courtyardWidth = Math.min(corridorWidth, 9.10);
    const sideWallWidth = (courtyardWidth - doorOpeningWidth) / 2;



    // Cat Interaction State


    // Handle click (also callable from 2D entrance HUD via cyberhud:enterPortfolio)
    const handleClick = (e) => {
        e?.stopPropagation?.();
        if (isOpen || isAnimating) return;

        // Reset cursor immediately on transition start
        document.body.style.cursor = "auto";

        setIsOpen(true);
        setIsAnimating(true);
        playBackgroundMusic();
        unlockAchievement('corridor_enter');

        const tl = gsap.timeline({
            onComplete: () => {
                onComplete?.();
            }
        });

        // Press handles down fully (like really opening)
        if (leftHandleRef.current) {
            tl.to(leftHandleRef.current.rotation, {
                z: 0.4,
                duration: 0.15,
                ease: 'power2.out'
            }, 0);
        }
        if (rightHandleRef.current) {
            tl.to(rightHandleRef.current.rotation, {
                z: -0.4,
                duration: 0.15,
                ease: 'power2.out'
            }, 0);
        }

        // Open doors - smoother angle (matches SegmentDoors)
        tl.to(leftDoorRef.current.rotation, {
            y: -Math.PI * 0.55,
            duration: 0.9,
            ease: 'power2.out'
        }, 0.1);

        tl.to(rightDoorRef.current.rotation, {
            y: Math.PI * 0.55,
            duration: 0.9,
            ease: 'power2.out'
        }, 0.1);

        // Camera flies through - STOP CLOSER to avatar/ITOM
        tl.to(camera.position, {
            z: 11,  // Closer stop point (was 11)
            y: 0.2, // Match hook's base Y position
            duration: 1.8,
            ease: 'power2.inOut'
        }, 0.3);
    };

    const handleClickRef = useRef(handleClick);
    handleClickRef.current = handleClick;

    useEffect(() => {
        const onEnterRequest = () => handleClickRef.current();
        window.addEventListener('cyberhud:enterPortfolio', onEnterRequest);
        return () => window.removeEventListener('cyberhud:enterPortfolio', onEnterRequest);
    }, []);

    // Handle hover - doors slightly open to indicate interactivity
    const handlePointerEnter = () => {
        if (isOpen || isAnimating || isMobile) return;
        document.body.style.cursor = "pointer";

        // Slightly open doors on hover
        gsap.to(leftDoorRef.current.rotation, {
            y: -0.08,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: true
        });
        gsap.to(rightDoorRef.current.rotation, {
            y: 0.08,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: true
        });

        // Rotate handles down slightly (hint effect)
        if (leftHandleRef.current) {
            gsap.to(leftHandleRef.current.rotation, {
                z: 0.1,
                duration: 0.2,
                ease: 'power2.out',
                overwrite: true
            });
        }
        if (rightHandleRef.current) {
            gsap.to(rightHandleRef.current.rotation, {
                z: -0.1,
                duration: 0.2,
                ease: 'power2.out',
                overwrite: true
            });
        }

        // Brush-stroke reveal: discard sketch pixels to show painted door beneath
        if (rightDoorMaterialRef.current) {
            gsap.to(rightDoorMaterialRef.current, {
                uProgress: 1.0,
                duration: 0.8,
                ease: 'power2.out',
                overwrite: true
            });
        }
        if (leftDoorMaterialRef.current) {
            gsap.to(leftDoorMaterialRef.current, {
                uProgress: 1.0,
                duration: 0.8,
                ease: 'power2.out',
                overwrite: true
            });
        }
        if (leftHandleMaterialRef.current) {
            gsap.to(leftHandleMaterialRef.current, {
                uProgress: 1.0,
                duration: 0.8,
                ease: 'power2.out',
                overwrite: true
            });
        }
        if (rightHandleMaterialRef.current) {
            gsap.to(rightHandleMaterialRef.current, {
                uProgress: 1.0,
                duration: 0.8,
                ease: 'power2.out',
                overwrite: true
            });
        }
        // Show painted handles (kill any pending hide from previous leave)
        if (handleHideDelayRef.current) handleHideDelayRef.current.kill();
        if (leftHandlePaintedRef.current) leftHandlePaintedRef.current.visible = true;
        if (rightHandlePaintedRef.current) rightHandlePaintedRef.current.visible = true;
    };

    const handlePointerLeave = () => {
        if (isOpen || isAnimating || isMobile) return;
        document.body.style.cursor = "auto";

        // Close doors back
        gsap.to(leftDoorRef.current.rotation, {
            y: 0,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: true
        });
        gsap.to(rightDoorRef.current.rotation, {
            y: 0,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: true
        });

        // Reset handles
        if (leftHandleRef.current) {
            gsap.to(leftHandleRef.current.rotation, {
                z: 0,
                duration: 0.2,
                ease: 'power2.out',
                overwrite: true
            });
        }
        if (rightHandleRef.current) {
            gsap.to(rightHandleRef.current.rotation, {
                z: 0,
                duration: 0.2,
                ease: 'power2.out',
                overwrite: true
            });
        }

        // Reverse brush-stroke reveal
        if (rightDoorMaterialRef.current) {
            gsap.to(rightDoorMaterialRef.current, {
                uProgress: 0.0,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true
            });
        }
        if (leftDoorMaterialRef.current) {
            gsap.to(leftDoorMaterialRef.current, {
                uProgress: 0.0,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true
            });
        }
        if (leftHandleMaterialRef.current) {
            gsap.to(leftHandleMaterialRef.current, {
                uProgress: 0.0,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true
            });
        }
        if (rightHandleMaterialRef.current) {
            gsap.to(rightHandleMaterialRef.current, {
                uProgress: 0.0,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true
            });
        }

        // Hide painted handles after reverse animation completes
        handleHideDelayRef.current = gsap.delayedCall(0.55, () => {
            if (leftHandlePaintedRef.current) leftHandlePaintedRef.current.visible = false;
            if (rightHandlePaintedRef.current) rightHandlePaintedRef.current.visible = false;
        });
    };



    // --- Scene Animations ---
    useFrame(({ clock }) => {
        // --- Bug Animation ---
        if (bugRef.current) {
            const time = clock.elapsedTime;
            // Wandering logic: slightly complex sine waves for "random" walking felt
            // Initial Pos: [2.5, floorY + 3.0, 0.16] (Above window)
            // Range: +/- 0.3 in X, +/- 0.3 in Y

            const xOffset = Math.sin(time * 0.8) * 0.3 + Math.sin(time * 1.5) * 0.1;
            const yOffset = Math.cos(time * 0.6) * 0.2 + Math.cos(time * 1.1) * 0.1;

            bugRef.current.position.x = 3 + xOffset;
            bugRef.current.position.y = (floorY + 3.8) + yOffset;

            // Random rotation jitter
            bugRef.current.rotation.z = Math.sin(time * 5) * 0.1 + Math.atan2(yOffset, xOffset) * 0.2;
        }
    });



    // Helper for window hover
    const handleWindowEnter = (e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";

        if (windowAvatarRef.current) {
            gsap.to(windowAvatarRef.current.position, {
                x: 2.49,
                duration: 0.5,
                ease: 'back.out(1.7)',
                overwrite: true
            });
            gsap.to(windowAvatarRef.current.rotation, {
                z: 0.1,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true
            });
        }
    };

    const handleWindowLeave = (e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";

        if (windowAvatarRef.current) {
            gsap.to(windowAvatarRef.current.position, {
                x: 3.86,
                duration: 0.4,
                ease: 'power2.in',
                overwrite: true
            });
            gsap.to(windowAvatarRef.current.rotation, {
                z: 0,
                duration: 0.4,
                ease: 'power2.in',
                overwrite: true
            });
        }
    };

    // Frame center Y - aligned with doors
    const frameCenterY = doorBottomY + frameHeight / 2;

    return (
        <group ref={groupRef} position={[position[0], 0, position[2]]}>

            {/* LEFT WALL PANEL */}
            <mesh position={[-(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0]}>
                <boxGeometry args={[sideWallWidth, frontWallHeight, wallThickness]} />
                <meshBasicMaterial color="#e0e0e0" roughness={0.95} />
            </mesh>

            {/* RIGHT WALL PANEL */}
            <mesh position={[(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0]}>
                <boxGeometry args={[sideWallWidth, frontWallHeight, wallThickness]} />
                <meshBasicMaterial color="#e0e0e0" roughness={0.95} />
            </mesh>

            {/* TOP WALL PANEL */}
            <mesh position={[0, topWallCenterY, 0]}>
                <boxGeometry args={[doorOpeningWidth, topWallHeight, wallThickness]} />
                <meshBasicMaterial color="#e0e0e0" roughness={0.95} />
            </mesh>

            {/* === BRICK FACADE (Pre-cropped to courtyard [-4.55..4.55] and below parapet coping 1.67) === */}
            <mesh position={[0, -0.04, 0.15]}>
                <planeGeometry args={[courtyardWidth, frontWallHeight]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={bricksTexture}
                    transparent={true}
                    alphaTest={0.01}
                    roughness={0.9}
                />
            </mesh>

            {/* === TEXTURED FRAME === */}
            <mesh position={[0, frameCenterY, 0.12]}>
                <planeGeometry args={[frameWidth, frameHeight]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={frameTexture}
                    transparent={true}
                    alphaTest={0.1}
                    roughness={0.9}
                    depthWrite={false}
                />
            </mesh>

            {/* LEFT DOOR */}
            <group ref={leftDoorRef} position={[-doorWidth, doorCenterY, 0]}>
                {/* Solid 3D Door Body with edge texture */}
                <mesh
                    position={[doorWidth / 2, 0, 0.06]}
                    onClick={handleClick}
                    onPointerEnter={handlePointerEnter}
                    onPointerLeave={handlePointerLeave}
                >
                    <boxGeometry args={[doorWidth, doorHeight, 0.04]} />
                    <meshBasicMaterial color="#e0e0e0" map={edgeTexture} roughness={0.9} />
                </mesh>

                {/* Painted layer (behind sketch) - left door */}
                {!isMobile && (
                    <mesh position={[doorWidth / 2, 0, 0.088]}>
                        <planeGeometry args={[doorWidth, doorHeight]} />
                        <meshBasicMaterial color="#e0e0e0"
                            map={doorLeftPaintedTexture}
                            transparent={true}
                            alphaTest={0.5}
                            roughness={0.8}
                        />
                    </mesh>
                )}

                {/* Sketch overlay (front) - left door brush-stroke reveal */}
                <mesh position={[doorWidth / 2, 0, 0.09]}>
                    <planeGeometry args={[doorWidth, doorHeight]} />
                    <revealMaterial color="#e0e0e0"
                        ref={leftDoorMaterialRef}
                        map={doorLeftTexture}
                        transparent={true}
                        alphaTest={0.5}
                        roughness={0.8}
                        depthWrite={false}
                        uProgress={0.0}
                    />
                </mesh>

                {/* Back Texture Face (mirrored) */}
                <mesh position={[doorWidth / 2, 0, 0.03]} rotation={[0, Math.PI, 0]} scale={[-1, 1, 1]}>
                    <planeGeometry args={[doorWidth, doorHeight]} />
                    <meshBasicMaterial color="#e0e0e0"
                        map={doorBackTexture}
                        transparent={true}
                        alphaTest={0.5}
                        roughness={0.8}
                        side={2}
                    />
                </mesh>

                {/* Handle Layer (animated) - pivot at screw center (292,459 on 332x848 texture) */}
                <group ref={leftHandleRef} position={[doorWidth / 2 + 0.357, -0.099, 0.10]}>
                    {/* Painted handle (behind) - hidden until hover */}
                    {!isMobile && (
                        <mesh ref={leftHandlePaintedRef} position={[-0.357, 0.09, -0.001]} visible={false}>
                            <planeGeometry args={[doorWidth, doorHeight]} />
                            <meshBasicMaterial color="#e0e0e0"
                                map={handleLeftPaintedTexture}
                                transparent={true}
                                alphaTest={0.5}
                                depthWrite={false}
                            />
                        </mesh>
                    )}
                    {/* Sketch handle overlay (front) */}
                    <mesh position={[-0.357, 0.099, 0]}>
                        <planeGeometry args={[doorWidth, doorHeight]} />
                        <revealMaterial color="#e0e0e0"
                            ref={leftHandleMaterialRef}
                            map={handleLeftTexture}
                            transparent={true}
                            alphaTest={0.5}
                            depthWrite={false}
                            uProgress={0.0}
                        />
                    </mesh>
                </group>
            </group>

            {/* RIGHT DOOR */}
            <group ref={rightDoorRef} position={[doorWidth, doorCenterY, 0]}>
                {/* Solid 3D Door Body with edge texture */}
                <mesh
                    position={[-doorWidth / 2, 0, 0.06]}
                    onClick={handleClick}
                    onPointerEnter={handlePointerEnter}
                    onPointerLeave={handlePointerLeave}
                >
                    <boxGeometry args={[doorWidth, doorHeight, 0.04]} />
                    <meshBasicMaterial color="#e0e0e0" map={edgeTexture} roughness={0.9} />
                </mesh>

                {/* Painted layer (behind sketch) - revealed when sketch fades out on hover */}
                {!isMobile && (
                    <mesh position={[-doorWidth / 2, 0, 0.088]}>
                        <planeGeometry args={[doorWidth, doorHeight]} />
                        <meshBasicMaterial color="#e0e0e0"
                            map={doorRightPaintedTexture}
                            transparent={true}
                            alphaTest={0.5}
                            roughness={0.8}
                        />
                    </mesh>
                )}

                {/* Sketch overlay (front) - brush-stroke discard reveals painted beneath */}
                <mesh position={[-doorWidth / 2, 0, 0.09]}>
                    <planeGeometry args={[doorWidth, doorHeight]} />
                    <revealMaterial color="#e0e0e0"
                        ref={rightDoorMaterialRef}
                        map={doorRightTexture}
                        transparent={true}
                        alphaTest={0.5}
                        roughness={0.8}
                        depthWrite={false}
                        uProgress={0.0}
                    />
                </mesh>

                {/* Back Texture Face */}
                <mesh position={[-doorWidth / 2, 0, 0.03]} rotation={[0, Math.PI, 0]}>
                    <planeGeometry args={[doorWidth, doorHeight]} />
                    <meshBasicMaterial color="#e0e0e0"
                        map={doorBackTexture}
                        transparent={true}
                        alphaTest={0.5}
                        roughness={0.8}
                    />
                </mesh>

                {/* Handle Layer (animated) - pivot at screw center (40,459 on 332x848 texture) */}
                <group ref={rightHandleRef} position={[-doorWidth / 2 - 0.357, -0.099, 0.10]}>
                    {/* Painted handle (behind) - hidden until hover */}
                    {!isMobile && (
                        <mesh ref={rightHandlePaintedRef} position={[0.357, 0.09, -0.001]} visible={false}>
                            <planeGeometry args={[doorWidth, doorHeight]} />
                            <meshBasicMaterial color="#e0e0e0"
                                map={handleRightPaintedTexture}
                                transparent={true}
                                alphaTest={0.5}
                                depthWrite={false}
                            />
                        </mesh>
                    )}
                    {/* Sketch handle overlay (front) */}
                    <mesh position={[0.357, 0.099, 0]}>
                        <planeGeometry args={[doorWidth, doorHeight]} />
                        <revealMaterial color="#e0e0e0"
                            ref={rightHandleMaterialRef}
                            map={handleRightTexture}
                            transparent={true}
                            alphaTest={0.5}
                            depthWrite={false}
                            uProgress={0.0}
                        />
                    </mesh>
                </group>
            </group>

            {/* Warm lighting - WYLACZONE */}
            {/* Sunlit Interior Wall Backing aligned cleanly with Window Cutout [1.797..3.188, -0.711..0.750] */}
            <mesh position={[2.49, 0.02, 0.038]}>
                <planeGeometry args={[1.44, 1.48]} />
                <meshBasicMaterial color="#f6faf9" />
            </mesh>
            {/* AVATAR - separate from window group, hidden behind right brick wall until hover */}
            <mesh
                ref={windowAvatarRef}
                position={[3.86, -0.02, 0.055]}
                rotation={[0, 0, 0]}
            >
                <planeGeometry args={[1.30, 1.30]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={avatarWindowTexture}
                    transparent={true}
                />
            </mesh>

            {/* OPEN 3D CASEMENT WINDOW - frame trimmed cleanly over right brick window opening */}
            <group
                position={[2.49, 0.02, 0.12]}
                onPointerEnter={handleWindowEnter}
                onPointerLeave={handleWindowLeave}
            >
                {/* Open Casement Frame + Swung Shutters + Potted Plants */}
                <mesh position={[0, 0, 0.12]}>
                    <planeGeometry args={[2.08, 1.56]} />
                    <meshBasicMaterial color="#f4f8f6"
                        map={secOpsOpenWindowTexture}
                        transparent={true}
                        alphaTest={0.05}
                        depthWrite={false}
                    />
                </mesh>
            </group>

            {/* RUBBER DUCK SPEECH BUBBLE (Right Side - Under Open Window) */}
            <group position={[3.30, floorY + 0.82, 0.44]}>
                <group
                    ref={speechBubbleRef}
                    position={[0.9, 0.8, 0.1]}
                    scale={[0, 0, 0]}
                >
                    <mesh>
                        <planeGeometry args={[1.8, 1.2]} />
                        <meshBasicMaterial color="#e0e0e0"
                            map={speechBubbleTexture}
                            transparent={true}
                            alphaTest={0.01}
                            depthWrite={false}
                        />
                    </mesh>

                    {/* Quote Text */}
                    {/* ROZMIAR TEKSTU: fontSize - mniejsza = mniejszy tekst */}
                    {/* ZAWIJANIE: maxWidth - mniejsza = wcześniejsze zawijanie */}
                    <Text
                        position={[0, 0.1, 0.01]}
                        fontSize={0.07}
                        color="#1a1a1a"
                        anchorX="center"
                        anchorY="middle"
                        font={FONT_URL}
                        maxWidth={1.4}
                        textAlign="center"
                        visible={isDuckSpeaking} // Toggle visibility instead of mounting/unmounting
                    >
                        {duckQuote || " "}
                    </Text>
                </group>
            </group>

            {/* ANIMATED BUG (Right Side - Above Window) */}
            {!isBugClicked && (
                <mesh
                    ref={bugRef}
                    position={[2.5, floorY + 2.8, 0.16]}
                    onClick={handleBugClick}
                    onPointerEnter={() => { document.body.style.cursor = "pointer"; }}
                    onPointerLeave={() => { document.body.style.cursor = "auto"; }}
                >
                    <planeGeometry args={[0.4, 0.4]} />
                    <meshBasicMaterial color="#e0e0e0"
                        map={bugTexture}
                        transparent={true}
                        alphaTest={0.01}
                        depthWrite={false}
                    />
                </mesh>
            )}

            {/* INK SPLASH - always mounted to preload texture/shader */}
            <mesh
                ref={inkSplashRef}
                position={[2.5, floorY + 2.8, 0.17]}
                scale={[0, 0, 0]}
            // Removed conditional 'visible' to ensure GPU upload
            >
                <planeGeometry args={[2, 2]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={inkSplashTexture}
                    transparent={true}
                    alphaTest={0.01}
                    depthWrite={false}
                />
            </mesh>

            {/* BUG FIXED! Text - always mounted to preload font */}
            <Text
                ref={bugFixedTextRef}
                position={[2.5, floorY + 2.8, 0.35]} // Default pos, updated on click
                fontSize={0.25} // Increased size slightly for CabinSketch
                color="#1a1a1a"
                anchorX="center"
                anchorY="middle"
                font="/fonts/CabinSketch-Bold.ttf"
                outlineWidth={0.015}
                outlineColor="#ffffff"
                clipRect={[-1, -0.5, -1 + (clipProgress * 2.5), 0.5]}
            >
                BUG FIXED!
            </Text>





            {/* CHERRY BLOSSOM TREE WITH HANGING MOUSE (Left Courtyard — clean floor grounding) */}
            <mesh position={[-2.86, floorY + 1.81, 1.05]}>
                <planeGeometry args={[3.88, 3.68]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={treeTexture}
                    transparent={true}
                    alphaTest={0.02}
                    depthWrite={false}
                />
            </mesh>
            <GardenPetals texture={petalTexture} floorY={floorY} />

            {/* SLEEPING TABBY CAT CURLED UP BY THE CHERRY BLOSSOM TREE */}
            <mesh position={[-2.74, floorY + 0.22, 1.24]} renderOrder={5}>
                <planeGeometry args={[0.76, 0.48]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={gardenSleepingCatTexture}
                    transparent={true}
                    alphaTest={0.04}
                    depthWrite={false}
                />
            </mesh>

            {/* FLOWER POTS FLANKING THE COURTYARD DOORWAY */}
            <mesh position={[-1.34, floorY + 0.42, 0.56]} renderOrder={4}>
                <planeGeometry args={[0.88, 0.88]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={gardenPotLeftTexture}
                    transparent={true}
                    alphaTest={0.04}
                    depthWrite={false}
                />
            </mesh>
            <mesh position={[1.38, floorY + 0.42, 0.56]} renderOrder={4}>
                <planeGeometry args={[0.88, 0.88]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={gardenPotRightTexture}
                    transparent={true}
                    alphaTest={0.04}
                    depthWrite={false}
                />
            </mesh>
            <mesh position={[-2.02, floorY + 0.39, 0.72]} renderOrder={4}>
                <planeGeometry args={[0.80, 0.80]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={gardenPotTulipsTexture}
                    transparent={true}
                    alphaTest={0.04}
                    depthWrite={false}
                />
            </mesh>
            <mesh position={[-1.56, floorY + 0.30, 1.08]} renderOrder={4}>
                <planeGeometry args={[0.68, 0.68]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={gardenPotSucculentsTexture}
                    transparent={true}
                    alphaTest={0.04}
                    depthWrite={false}
                />
            </mesh>
            <mesh position={[2.22, floorY + 0.39, 0.62]} renderOrder={4}>
                <planeGeometry args={[0.80, 0.80]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={gardenPotDaisiesTexture}
                    transparent={true}
                    alphaTest={0.04}
                    depthWrite={false}
                />
            </mesh>
            <mesh position={[3.02, floorY + 0.37, 1.02]} renderOrder={4}>
                <planeGeometry args={[0.76, 0.76]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={gardenPotIvyTexture}
                    transparent={true}
                    alphaTest={0.04}
                    depthWrite={false}
                />
            </mesh>

            {/* CYBERSECURITY ENTRANCE CHARACTERS (Guardian, Sentinel Bot, Watch Owl) */}
            {ENTRANCE_CYBER_CHARACTERS.map((charConfig) => (
                <CyberEntranceCharacter
                    key={charConfig.id}
                    config={charConfig}
                    speechBubbleTexture={speechBubbleTexture}
                    isMobile={isMobile}
                />
            ))}

            {/* === COURTYARD FLOOR SLAB & 3D SPLAYED RETURN SIDE WALLS === */}
            <mesh position={[0, floorY - 0.02, 2.35]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[13.0, 4.8]} />
                <meshBasicMaterial color="#ffffff" map={grassFloorTexture} />
            </mesh>
            {/* Front Wall Floor-to-Wall Architectural Seam */}
            <mesh position={[0, floorY + 0.01, 0.24]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[9.10, 0.16]} />
                <meshBasicMaterial color="#94a3b8" transparent opacity={0.14} depthWrite={false} />
            </mesh>

            {/* Left & Right 3D Courtyard Return Side Walls with Coping Parapet & Sky Above */}
            {[-1, 1].map((sideSign) => {
                const frontCornerX = 4.55;
                const sideLen = 4.80;
                const halfLen = sideLen / 2;
                const sideAngle = Math.PI * 0.425; // 76.5 deg splayed wing for crisp 3D depth without grazing blur
                const sideRotY = sideSign === -1 ? sideAngle : -sideAngle;
                const sideCenterX = (frontCornerX + halfLen * Math.cos(sideAngle)) * sideSign;
                const sideCenterZ = 0.16 + halfLen * Math.sin(sideAngle);
                const cornerX = frontCornerX * sideSign;

                return (
                    <group key={sideSign}>
                        {/* Rotated Local Coordinate Frame for flush 3D Side Wall & Coping Alignment */}
                        <group position={[sideCenterX, 0, sideCenterZ]} rotation={[0, sideRotY, 0]}>
                            {/* 3D Side Return Brick Wall (Floor -1.78 to Coping Bottom +1.67) */}
                            <mesh position={[0, -0.055, 0]}>
                                <planeGeometry args={[sideLen, 3.45]} />
                                <meshBasicMaterial
                                    color="#dde5e9"
                                    map={sideBrickTileTexture}
                                />
                            </mesh>

                            {/* 3D Baseboard Plinth & Dark Ink Rail along Side Floor */}
                            <mesh position={[0, floorY + 0.055, 0.03]}>
                                <boxGeometry args={[sideLen, 0.11, 0.06]} />
                                <meshBasicMaterial color="#dbe4e6" />
                            </mesh>
                            <mesh position={[0, floorY + 0.11, 0.062]}>
                                <planeGeometry args={[sideLen, 0.022]} />
                                <meshBasicMaterial color="#334155" />
                            </mesh>

                            {/* 3D Concrete Side Parapet Coping Ledge (Recedes diagonally into 3D perspective against bright sky) */}
                            <mesh position={[0, 1.78, 0.06]}>
                                <boxGeometry args={[sideLen, 0.22, 0.16]} />
                                <meshBasicMaterial color="#e4ecee" />
                            </mesh>
                            <mesh position={[0, 1.89, 0.142]}>
                                <planeGeometry args={[sideLen, 0.026]} />
                                <meshBasicMaterial color="#334155" />
                            </mesh>
                            <mesh position={[0, 1.67, 0.142]}>
                                <planeGeometry args={[sideLen, 0.026]} />
                                <meshBasicMaterial color="#334155" />
                            </mesh>
                            <mesh position={[0, 1.62, 0.008]}>
                                <planeGeometry args={[sideLen, 0.10]} />
                                <meshBasicMaterial color="#94a3b8" transparent opacity={0.16} depthWrite={false} />
                            </mesh>

                            {/* Clean Daylight Sky Plane directly above 3D Side Parapet */}
                            <mesh position={[0, 3.98, -0.01]}>
                                <planeGeometry args={[sideLen, 4.2]} />
                                <meshBasicMaterial color="#f1f7f9" />
                            </mesh>
                        </group>

                        {/* 3D Vertical Corner Pilaster Column joining Front & Side Masonry */}
                        <mesh position={[cornerX, -0.04, 0.18]}>
                            <boxGeometry args={[0.16, 3.46, 0.16]} />
                            <meshBasicMaterial color="#e2eaec" />
                        </mesh>
                        <mesh position={[cornerX - 0.075 * sideSign, -0.04, 0.262]}>
                            <planeGeometry args={[0.022, 3.46]} />
                            <meshBasicMaterial color="#334155" />
                        </mesh>
                        <mesh position={[cornerX + 0.075 * sideSign, -0.04, 0.262]}>
                            <planeGeometry args={[0.022, 3.46]} />
                            <meshBasicMaterial color="#334155" />
                        </mesh>
                    </group>
                );
            })}

            {/* === OPEN DAYLIGHT SKY ABOVE ROOF PARAPET === */}
            <mesh position={[0, 3.98, 0.14]}>
                <planeGeometry args={[22, 4.2]} />
                <meshBasicMaterial color="#f1f7f9" />
            </mesh>
            {/* Protruding 3D Concrete Parapet Coping Ledge across Top of Front Brick Facade */}
            <mesh position={[0, 1.78, 0.17]}>
                <boxGeometry args={[9.18, 0.22, 0.14]} />
                <meshBasicMaterial color="#e8eeef" />
            </mesh>
            <mesh position={[0, 1.89, 0.242]}>
                <planeGeometry args={[9.18, 0.026]} />
                <meshBasicMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 1.67, 0.242]}>
                <planeGeometry args={[9.18, 0.026]} />
                <meshBasicMaterial color="#334155" />
            </mesh>
            {/* Horizontal Coping Underside Soffit Shadow */}
            <mesh position={[0, 1.62, 0.16]}>
                <planeGeometry args={[9.10, 0.10]} />
                <meshBasicMaterial color="#94a3b8" transparent opacity={0.18} depthWrite={false} />
            </mesh>

            {/* === SEC_OPS ROOFTOP COMMS PARAPET & ANTENNA ARRAY (Antennas, Dishes & Solar ONLY — NO HVAC) === */}
            <mesh position={[1.45, 2.48, 0.24]}>
                <planeGeometry args={[4.25, 2.20]} />
                <meshBasicMaterial
                    color="#f4f8f6"
                    map={secOpsRooftopTexture}
                    transparent={true}
                    alphaTest={0.05}
                    depthWrite={false}
                />
            </mesh>

            {/* Twin Scanning Door Cameras + Bordered Access LED Indicator */}
            <SecOpsCCTV texture={secOpsCctvTexture} position={[-0.86, 0.85, 0.25]} size={[0.40, 0.32]} phase={0.0} />
            <SecOpsCCTV texture={secOpsCctvTexture} position={[0.86, 0.85, 0.25]} size={[0.40, 0.32]} flipX={true} phase={1.7} />
            <group position={[0, 0.85, 0.22]}>
                <mesh position={[0, 0, 0]}>
                    <planeGeometry args={[0.24, 0.075]} />
                    <meshBasicMaterial color="#475569" />
                </mesh>
                <mesh position={[0, 0, 0.005]}>
                    <planeGeometry args={[0.18, 0.04]} />
                    <meshBasicMaterial color="#34d399" toneMapped={false} />
                </mesh>
            </group>

            {/* Green Strobe Alarm Siren on Right Door Pillar */}
            <mesh position={[1.22, 0.14, 0.24]}>
                <planeGeometry args={[0.26, 0.26]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={secOpsSirenTexture}
                    transparent={true}
                    alphaTest={0.05}
                    depthWrite={false}
                />
            </mesh>

            {/* Courtyard Lawn Wings flanking Central Stone Walkway */}
            <mesh position={[-3.35, floorY + 0.008, 2.05]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[4.8, 3.8]} />
                <meshBasicMaterial color="#dcfce7" transparent opacity={0.48} depthWrite={false} />
            </mesh>
            <mesh position={[3.35, floorY + 0.008, 2.05]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[4.8, 3.8]} />
                <meshBasicMaterial color="#dcfce7" transparent opacity={0.48} depthWrite={false} />
            </mesh>

            {/* Lush Botanical Garden Landscape, Vine Arches, Trellis, Bench, Pots & Micro-Tags */}
            {!isMobile && (
                <>
                    {/* High-Left 3D Return Wall CCTV & Left Hanging Flower Basket */}
                    <SecOpsCCTV
                        texture={secOpsCctvTexture}
                        position={[-4.65, 1.36, 0.86]}
                        rotation={[0, Math.PI * 0.425, 0]}
                        size={[0.58, 0.46]}
                        phase={0.9}
                    />
                    {/* Climbing Rose Arch Vines framing PORTFOLIO // SEC_OPS Sign & Doors */}
                    <mesh position={[0, 1.38, 0.46]}>
                        <planeGeometry args={[2.65, 1.32]} />
                        <meshBasicMaterial color="#f8fbf9" map={gardenSignVinesTexture} transparent alphaTest={0.05} depthWrite={false} />
                    </mesh>

                    {/* Right Wall Climbing Rose Trellis + Trailing Wisteria Parapet Vines */}
                    <mesh position={[3.92, floorY + 0.92, 0.22]}>
                        <planeGeometry args={[0.78, 1.82]} />
                        <meshBasicMaterial color="#f8fbf9" map={gardenTrellisTexture} transparent alphaTest={0.05} depthWrite={false} />
                    </mesh>
                    <mesh position={[3.52, 1.50, 0.30]}>
                        <planeGeometry args={[2.00, 0.72]} />
                        <meshBasicMaterial color="#f8fbf9" map={gardenWisteriaTexture} transparent alphaTest={0.05} depthWrite={false} />
                    </mesh>
                    <mesh position={[4.68, 1.50, 1.05]} rotation={[0, -Math.PI * 0.425, 0]}>
                        <planeGeometry args={[1.80, 0.64]} />
                        <meshBasicMaterial color="#f8fbf9" map={gardenWisteriaTexture} transparent alphaTest={0.05} depthWrite={false} />
                    </mesh>

                    {/* Right 3D Wall Garden Hose Reel */}
                    <mesh position={[4.64, -0.84, 1.14]} rotation={[0, -Math.PI * 0.425, 0]}>
                        <planeGeometry args={[0.52, 0.67]} />
                        <meshBasicMaterial color="#f8fbf9" map={gardenHoseReelTexture} transparent alphaTest={0.05} depthWrite={false} />
                    </mesh>
                </>
            )}

        </group>
    );
};

export default EntranceDoors;
