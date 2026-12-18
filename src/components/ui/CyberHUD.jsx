import { useState, useEffect, useRef, useCallback } from 'react';
import { CYBER_PROFILE } from '../../data/cyberPortfolioData';
import { useScene } from '../../context/SceneContext';
import { useAudio } from '../../context/AudioManager';
import { usePerformance } from '../../context/PerformanceContext';
import CyberTerminal from './CyberTerminal';
import SecurityLabModal from './SecurityLabModal';
import ResumeDossierModal from './ResumeDossierModal';

const MATRIX_GLYPHS = '01SYNACKHTTPSTLSSECIPNMAP';

const AmbientMatrixCanvas = ({ enabled }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!enabled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let rafId = 0;
        let lastDraw = 0;
        const fontSize = 13;
        let columns = 0;
        let drops = [];

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            columns = Math.max(1, Math.floor(canvas.width / 28));
            drops = Array.from({ length: columns }, (_, i) => ((i * 7) % 30));
        };

        resize();
        window.addEventListener('resize', resize);

        const draw = (ts) => {
            rafId = requestAnimationFrame(draw);
            if (ts - lastDraw < 70) return;
            lastDraw = ts;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;

            for (let i = 0; i < drops.length; i++) {
                const x = i * 28;
                const y = drops[i] * fontSize;
                const glyph = MATRIX_GLYPHS[(i + Math.floor(drops[i])) % MATRIX_GLYPHS.length];
                ctx.fillStyle = i % 4 === 0 ? 'rgba(2, 132, 199, 0.22)' : 'rgba(5, 150, 105, 0.24)';
                ctx.fillText(glyph, x, y);

                if (y > canvas.height && Math.random() > 0.94) {
                    drops[i] = 0;
                } else {
                    drops[i] += 1;
                }
            }
        };

        rafId = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
        };
    }, [enabled]);

    if (!enabled) return null;
    return <canvas ref={canvasRef} className="cyber-matrix-canvas" aria-hidden="true" />;
};

const CyberHUD = () => {
    const { currentRoom, hasEntered, isInRoom, isTeleporting, teleportTo, requestExit } = useScene();
    const { isMuted, toggleMute } = useAudio();
    const { tier } = usePerformance();

    const [activeModal, setActiveModal] = useState(null); // 'terminal' | 'lab' | 'dossier' | null
    const [matrixEnabled, setMatrixEnabled] = useState(true);
    const [isEntering, setIsEntering] = useState(false);
    const [clock, setClock] = useState(() => new Date().toTimeString().slice(0, 8));

    useEffect(() => {
        const id = setInterval(() => {
            setClock(new Date().toTimeString().slice(0, 8));
        }, 1000);
        return () => clearInterval(id);
    }, []);

    const openModal = useCallback((name) => {
        setActiveModal((prev) => (prev === name ? null : name));
    }, []);

    useEffect(() => {
        const handleGlobalKeys = (e) => {
            const tag = e.target?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                openModal('terminal');
            } else if (e.key === '`' || e.key === '~') {
                e.preventDefault();
                openModal('terminal');
            }
        };
        window.addEventListener('keydown', handleGlobalKeys);
        return () => window.removeEventListener('keydown', handleGlobalKeys);
    }, [openModal]);

    useEffect(() => {
        const handleHudOpen = (e) => {
            const modalName = e?.detail;
            if (modalName === 'terminal' || modalName === 'lab' || modalName === 'dossier') {
                setActiveModal(modalName);
            }
        };
        window.addEventListener('cyberhud:openModal', handleHudOpen);
        return () => window.removeEventListener('cyberhud:openModal', handleHudOpen);
    }, []);

    const currentSector = CYBER_PROFILE.sectors.find((s) => s.id === (isInRoom ? currentRoom : null))
        || CYBER_PROFILE.sectors[0];

    const handleSectorJump = (sectorId) => {
        if (isTeleporting) return;
        if (sectorId === null) {
            if (isInRoom) requestExit();
            return;
        }
        if (currentRoom === sectorId) return;
        teleportTo(sectorId);
    };

    const handleEnterPortfolio = () => {
        if (hasEntered || isEntering) return;
        setIsEntering(true);
        window.dispatchEvent(new CustomEvent('cyberhud:enterPortfolio'));
    };

    return (
        <div className={`cyber-hud-layer ${hasEntered ? '' : 'cyber-hud-layer--airlock'}`}>
            {/* Ambient Matrix binary stream + subtle HUD corners */}
            <AmbientMatrixCanvas enabled={matrixEnabled} />
            <div className="cyber-scanlines" aria-hidden="true" />
            <div className="hud-corner hud-corner--tl" aria-hidden="true" />
            <div className="hud-corner hud-corner--tr" aria-hidden="true" />
            <div className="hud-corner hud-corner--bl" aria-hidden="true" />
            <div className="hud-corner hud-corner--br" aria-hidden="true" />

            {/* Top-left SOC Telemetry Pill */}
            <aside
                className={`soc-telemetry ${hasEntered && isInRoom ? 'shifted' : ''}`}
                aria-label="Portfolio security telemetry"
            >
                <img src="/images/cyber-emblem.webp" alt="" className="soc-emblem" />
                <div>
                    <div className="soc-row">
                        <span className="cyber-pulse-dot" />
                        <strong className="soc-brand">[ KARAN.ANKADE</strong>
                        <span className="soc-sep">//</span>
                        <span className="soc-sector">
                            {!hasEntered ? 'AIRLOCK_READY ]' : `${currentSector.code} ${currentSector.name} ]`}
                        </span>
                    </div>
                    <div className="soc-subrow">
                        <span>NODE: PUNE-SOC-01</span>
                        <span>{!hasEntered ? 'ECO_SYS: BLOOMING' : `GPU: ${tier}`}</span>
                        <span>{clock} IST</span>
                        <span className="soc-signal" aria-hidden="true">
                            <i /><i /><i /><i />
                        </span>
                    </div>
                </div>
            </aside>

            {/* Top-right Entrance SYS_STATUS Telemetry Card + Audio Toggle */}
            {!hasEntered && (
                <aside className="soc-telemetry soc-telemetry--right" aria-label="System security status">
                    <div className="soc-status-block">
                        <div className="soc-row">
                            <span className="cyber-pulse-dot" />
                            <strong className="soc-brand">SYS_STATUS:</strong>
                            <span className="soc-status-ok">SECURE</span>
                        </div>
                        <div className="soc-subrow">
                            <span>BIO_NODE: ONLINE</span>
                            <span>PORTS: 22, 443, 1337</span>
                        </div>
                    </div>
                    <button
                        type="button"
                        className={`airlock-audio-btn ${isMuted ? 'muted' : ''}`}
                        onClick={toggleMute}
                        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                        title={isMuted ? 'Unmute ambient audio' : 'Mute ambient audio'}
                    >
                        {isMuted ? (
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                                <line x1="23" y1="9" x2="17" y2="15" />
                                <line x1="17" y1="9" x2="23" y2="15" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                                <path d="M15 9a5 5 0 0 1 0 6" />
                                <path d="M18 5a9 9 0 0 1 0 14" />
                            </svg>
                        )}
                    </button>
                </aside>
            )}

            {/* Bottom Cyber Command Dock */}
            <nav className="cyber-dock" aria-label="Cybersecurity quick navigation and tools">
                {!hasEntered && (
                    <div className="cyber-dock-group">
                        <button
                            type="button"
                            className="dock-enter-btn"
                            onClick={handleEnterPortfolio}
                            disabled={isEntering}
                            title="Open the courtyard doors and enter the 3D portfolio"
                        >
                            <span>{isEntering ? 'ENTERING...' : 'ENTER COURTYARD'}</span>
                            <span className="dock-enter-arrow" aria-hidden="true">-&gt;</span>
                        </button>
                    </div>
                )}

                {hasEntered && (
                    <div className="cyber-dock-group">
                        {CYBER_PROFILE.sectors.map((sector) => {
                            const isActive = isInRoom ? currentRoom === sector.id : sector.id === null;
                            return (
                                <button
                                    key={sector.code}
                                    type="button"
                                    className={`dock-btn ${isActive ? 'active' : ''}`}
                                    onClick={() => handleSectorJump(sector.id)}
                                    disabled={isTeleporting}
                                    title={sector.desc}
                                >
                                    <span className="dock-code">{sector.code}</span>
                                    <span className="dock-name">{sector.name}</span>
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="cyber-dock-group cyber-dock-tools">
                    <button
                        type="button"
                        className={`dock-tool-btn ${activeModal === 'terminal' ? 'active' : ''}`}
                        onClick={() => openModal('terminal')}
                        title="Open Security CLI Terminal (~ or Ctrl+K)"
                    >
                        &gt;_ TERMINAL
                    </button>
                    <button
                        type="button"
                        className={`dock-tool-btn ${activeModal === 'lab' ? 'active' : ''}`}
                        onClick={() => openModal('lab')}
                        title="Open Interactive Security Lab (Subnet, Email Forensics, Hashing)"
                    >
                        ◈ SEC-LAB
                    </button>
                    <button
                        type="button"
                        className={`dock-tool-btn ${activeModal === 'dossier' ? 'active' : ''}`}
                        onClick={() => openModal('dossier')}
                        title="Open Candidate Resume & Dossier"
                    >
                        # DOSSIER
                    </button>
                    <button
                        type="button"
                        className="dock-tool-btn"
                        onClick={() => setActiveModal('lab')}
                        title="Open CTF & Recon Workbench"
                    >
                        [$] CTF_RECON
                    </button>
                    <button
                        type="button"
                        className="dock-tool-btn"
                        onClick={() => (hasEntered ? handleSectorJump('contact') : setActiveModal('dossier'))}
                        title={hasEntered ? 'Teleport to Contact Sector' : 'View Contact & Identity Info'}
                    >
                        @ CONTACT
                    </button>
                    {hasEntered && (
                        <button
                            type="button"
                            className={`dock-tool-btn dock-fx-btn ${matrixEnabled ? 'active' : ''}`}
                            onClick={() => setMatrixEnabled((v) => !v)}
                            title="Toggle Ambient Cyber Matrix FX"
                        >
                            {matrixEnabled ? 'TX:0x4F // FX:ON' : 'FX:OFF'}
                        </button>
                    )}
                </div>
            </nav>

            {/* Interactive Feature Modals */}
            <CyberTerminal
                isOpen={activeModal === 'terminal'}
                onClose={() => setActiveModal(null)}
                onOpenLab={() => setActiveModal('lab')}
                onOpenDossier={() => setActiveModal('dossier')}
                matrixEnabled={matrixEnabled}
                onToggleMatrix={() => setMatrixEnabled((v) => !v)}
            />
            <SecurityLabModal
                isOpen={activeModal === 'lab'}
                onClose={() => setActiveModal(null)}
            />
            <ResumeDossierModal
                isOpen={activeModal === 'dossier'}
                onClose={() => setActiveModal(null)}
            />
        </div>
    );
};

export default CyberHUD;
