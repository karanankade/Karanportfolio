import { useState, useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { useAudio } from '../../context/AudioManager';

const BOOT_MODULES = [
  { id: 'nmap', code: '01', label: 'NMAP RECON', threshold: 12 },
  { id: 'wireshark', code: '02', label: 'WIRESHARK', threshold: 28 },
  { id: 'kali', code: '03', label: 'KALI LINUX', threshold: 45 },
  { id: 'burp', code: '04', label: 'BURP SUITE', threshold: 62 },
  { id: 'metasploit', code: '05', label: 'METASPLOIT', threshold: 78 },
  { id: 'zerotrust', code: '06', label: 'ZERO TRUST', threshold: 92 },
];

const CERTS = ['CEH', 'CCNA', 'LINUX', 'WAPT', 'PYTHON'];

const getBootStageText = (val) => {
  if (val >= 88) return 'ZERO-TRUST VERIFIED // ACCESS GRANTED';
  if (val >= 60) return 'LOADING 3D SOC LAB & DEFENSE TOPOLOGY...';
  if (val >= 28) return 'CALIBRATING PACKET SNIFFER & FIREWALL RULES...';
  return 'INIT CRYPTO ENGINE & TLS 1.3 HANDSHAKE...';
};

// Multi-ring light cybersecurity radar + compass + inner shield watermark
const CyberRadarLoader = () => (
  <div className="preloader__ring">
    <div className="preloader__radar-sweep" />
    <svg width="210" height="210" viewBox="0 0 140 140" className="preloader__radar-svg">
      {/* Subtle blueprint hexagonal grid */}
      <polygon
        points="70,8 124,39 124,101 70,132 16,101 16,39"
        fill="rgba(255,255,255,0.55)"
        stroke="rgba(2, 132, 199, 0.22)"
        strokeWidth="0.9"
        strokeDasharray="4 4"
      />
      {/* Outer rotating compass ring */}
      <circle
        cx="70"
        cy="70"
        r="58"
        fill="none"
        stroke="#10b981"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="12 10 3 10"
        className="preloader__spin-cw"
      />
      {/* Inner counter-rotating sky cipher ring */}
      <circle
        cx="70"
        cy="70"
        r="47"
        fill="none"
        stroke="#0284c7"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeDasharray="6 8"
        className="preloader__spin-ccw"
      />
      {/* Inner subtle shield outline framing the percentage */}
      <path
        d="M70 30 L94 39 V66 C94 84 83 98 70 106 C57 98 46 84 46 66 V39 Z"
        fill="rgba(209, 250, 229, 0.28)"
        stroke="rgba(5, 150, 105, 0.34)"
        strokeWidth="1.15"
      />
      {/* Crosshair ticks */}
      <line x1="70" y1="6" x2="70" y2="14" stroke="#059669" strokeWidth="1.4" />
      <line x1="70" y1="126" x2="70" y2="134" stroke="#059669" strokeWidth="1.4" />
      <line x1="6" y1="70" x2="14" y2="70" stroke="#0284c7" strokeWidth="1.4" />
      <line x1="126" y1="70" x2="134" y2="70" stroke="#0284c7" strokeWidth="1.4" />
    </svg>
  </div>
);

// Light schematic background circuit + HUD corner frame
const BlueprintCircuitBackdrop = () => (
  <svg className="preloader__circuit-bg" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="rgba(2, 132, 199, 0.14)" strokeWidth="1.5">
      <path d="M 40 160 H 190 L 235 205 H 360" />
      <path d="M 40 540 H 170 L 220 490 H 335" />
      <path d="M 1160 160 H 1010 L 965 205 H 840" />
      <path d="M 1160 540 H 1030 L 980 490 H 865" />
      <circle cx="360" cy="205" r="4" fill="rgba(16, 185, 129, 0.25)" />
      <circle cx="335" cy="490" r="4" fill="rgba(2, 132, 199, 0.25)" />
      <circle cx="840" cy="205" r="4" fill="rgba(16, 185, 129, 0.25)" />
      <circle cx="865" cy="490" r="4" fill="rgba(2, 132, 199, 0.25)" />
    </g>
    {/* Outer HUD corner framing brackets */}
    <g fill="none" stroke="rgba(5, 150, 105, 0.35)" strokeWidth="2.2">
      <path d="M 22 60 V 22 H 60" />
      <path d="M 1140 22 H 1178 V 60" />
      <path d="M 22 660 V 698 H 60" />
      <path d="M 1140 698 H 1178 V 660" />
    </g>
  </svg>
);

// Shared symmetric content rendered inside both clipped halves for seamless paper split
const PreloaderHalfContent = ({
  textRef,
  stageRef,
  barFillRef,
  moduleRefs,
  initialPercent,
}) => (
  <>
    <BlueprintCircuitBackdrop />

    {/* Top Cybersecurity Engineer Command Identity Header */}
    <header className="preloader__top-header">
      <div className="preloader__eyebrow">
        <span className="preloader__live-dot" />
        <span>SHIELD_OS v4.2 // CYBERSECURITY ENGINEER WORKSTATION</span>
      </div>
      <div className="preloader__identity-row">
        <strong className="preloader__eng-name">KARAN KISHAN ANKADE</strong>
        <div className="preloader__cert-row">
          {CERTS.map((cert) => (
            <span key={cert} className="preloader__cert-pill">{cert}</span>
          ))}
        </div>
      </div>
    </header>

    {/* Flanking Telemetry Cards (visible on wide screens, hidden gracefully on mobile) */}
    <aside className="preloader__telemetry preloader__telemetry--left" aria-hidden="true">
      <div className="preloader__panel-title">SEC_PERIMETER // TELEMETRY</div>
      <div className="preloader__kv"><span>FIREWALL</span><em>ENFORCED</em></div>
      <div className="preloader__kv"><span>CIPHER</span><em>TLS 1.3 AES-256</em></div>
      <div className="preloader__kv"><span>IDS / IPS</span><em>SENSOR ARMED</em></div>
      <div className="preloader__kv"><span>NODE_ID</span><em>PUNE-IN :443</em></div>
      <div className="preloader__eq-bars">
        <span /><span /><span /><span /><span /><span /><span />
      </div>
    </aside>

    <aside className="preloader__telemetry preloader__telemetry--right" aria-hidden="true">
      <div className="preloader__panel-title">PACKET_AUDIT // SHIELD_WAVE</div>
      <svg className="preloader__wave-svg" viewBox="0 0 180 44" preserveAspectRatio="none">
        <path
          d="M0 24 Q 15 10, 30 22 T 60 22 T 90 18 T 120 24 T 150 14 T 180 22"
          fill="none"
          stroke="#0ea5e9"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M0 28 Q 18 36, 36 24 T 72 26 T 108 16 T 144 28 T 180 20"
          fill="none"
          stroke="#10b981"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
      </svg>
      <div className="preloader__audit-badges">
        <span>SPF/DMARC OK</span>
        <span>DNSSEC VALID</span>
        <span>0 THREATS</span>
      </div>
    </aside>

    {/* Center Cyber Radar Hub + Percentage + Boot Stack */}
    <div className="preloader__center-hub">
      <div className="preloader__radar-wrap">
        <CyberRadarLoader />
        <div className="preloader__percentage">
          <span ref={textRef}>{initialPercent}</span>
        </div>
      </div>

      <div className="preloader__boot-stack">
        <div className="preloader__boot-meta">
          [ KARAN.ANKADE // SEC-KERNEL BOOT ]
        </div>
        <div className="preloader__progress-track">
          <div ref={barFillRef} className="preloader__progress-fill" style={{ width: '0%' }} />
        </div>
        <div ref={stageRef} className="preloader__stage-text">
          {getBootStageText(0)}
        </div>
      </div>
    </div>

    {/* Bottom Cybersecurity Tool Checklists */}
    <footer className="preloader__arsenal">
      {BOOT_MODULES.map((mod, idx) => (
        <div
          key={mod.id}
          ref={(el) => {
            moduleRefs.current[idx] = el;
          }}
          className="preloader__mod-pill"
          data-active="false"
        >
          <span className="preloader__mod-code">{mod.code}</span>
          <span className="preloader__mod-label">{mod.label}</span>
          <span className="preloader__mod-dot" />
        </div>
      ))}
    </footer>
  </>
);

const Preloader = ({ onComplete, ready }) => {
  const [isDone, setIsDone] = useState(false);

  // Custom throttled progress state to prevent React 'Maximum update depth exceeded'
  const [realProgress, setRealProgress] = useState(0);
  const [active, setActive] = useState(true);

  useEffect(() => {
    let t = 0;
    const origOnStart = THREE.DefaultLoadingManager.onStart;
    const origOnProgress = THREE.DefaultLoadingManager.onProgress;
    const origOnLoad = THREE.DefaultLoadingManager.onLoad;

    THREE.DefaultLoadingManager.onStart = (url, loaded, total) => {
      setActive(true);
      origOnStart?.(url, loaded, total);
    };

    THREE.DefaultLoadingManager.onProgress = (url, loaded, total) => {
      cancelAnimationFrame(t);
      t = requestAnimationFrame(() => {
        setRealProgress((loaded / total) * 100);
      });
      origOnProgress?.(url, loaded, total);
    };

    THREE.DefaultLoadingManager.onLoad = () => {
      cancelAnimationFrame(t);
      setRealProgress(100);
      setActive(false);
      origOnLoad?.();
    };

    return () => {
      THREE.DefaultLoadingManager.onStart = origOnStart;
      THREE.DefaultLoadingManager.onProgress = origOnProgress;
      THREE.DefaultLoadingManager.onLoad = origOnLoad;
    };
  }, []);

  const { play } = useAudio();
  const pencilSoundRef = useRef(null);

  const loadStartTimeRef = useRef(0);
  useEffect(() => {
    loadStartTimeRef.current = performance.now();
  }, []);

  // Refs for both torn paper halves
  const containerRef = useRef(null);
  const leftHalfRef = useRef(null);
  const rightHalfRef = useRef(null);
  const textLeftRef = useRef(null);
  const textRightRef = useRef(null);
  const stageLeftRef = useRef(null);
  const stageRightRef = useRef(null);
  const barFillLeftRef = useRef(null);
  const barFillRightRef = useRef(null);
  const moduleLeftRefs = useRef([]);
  const moduleRightRefs = useRef([]);

  const [targetProgress, setTargetProgress] = useState(0);
  const displayProgressRef = useRef(0);
  const trackerRef = useRef({ val: 0 });
  const readyRef = useRef(ready);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  // ----------------------------------------
  // GENERATE TEAR PATH
  // ----------------------------------------
  const tearPoints = useMemo(() => {
    const points = [];
    const segments = 12;

    points.push([50, 0]);

    for (let i = 1; i < segments; i++) {
      const y = (i / segments) * 100;
      const unit = ((Math.sin(i * 17.13 + 1.9) * 43758.5453) % 1 + 1) % 1;
      const xOffset = (unit - 0.5) * 6;
      const x = 50 + xOffset;
      points.push([x, y]);
    }

    points.push([50, 100]);
    return points;
  }, []);

  const leftClipPoly = useMemo(() => {
    let poly = '0% 0%, ';
    tearPoints.forEach((p) => {
      poly += `${p[0] + 0.15}% ${p[1]}%, `;
    });
    poly += '0% 100%';
    return `polygon(${poly})`;
  }, [tearPoints]);

  const rightClipPoly = useMemo(() => {
    let poly = '100% 0%, ';
    poly += '100% 100%, ';
    [...tearPoints].reverse().forEach(p => { poly += `${p[0]}% ${p[1]}%, `; });
    return `polygon(${poly.slice(0, -2)})`;
  }, [tearPoints]);

  // ----------------------------------------
  // SMOOTH LOADING LOGIC
  // ----------------------------------------
  const rawTargetProgress = active
    ? (realProgress / 100) * 85
    : (ready ? 100 : 90);
  if (rawTargetProgress > targetProgress) {
    setTargetProgress(rawTargetProgress);
  }

  // ----------------------------------------
  // EXIT SEQUENCE & PROGRESS TRIGGERS
  // ----------------------------------------
  const exitStarted = useRef(false);

  const startExit = () => {
    exitStarted.current = true;

    if (pencilSoundRef.current) {
      pencilSoundRef.current.stop();
      pencilSoundRef.current = null;
    }
    play('tear', { volume: 0.8 });

    const tl = gsap.timeline({
      onComplete: () => {
        setIsDone(true);
        onComplete?.();
      }
    });

    tl.to({}, { duration: 0.1 });

    tl.to(leftHalfRef.current, {
      xPercent: -100,
      rotation: -2,
      duration: 1.8,
      ease: 'power3.inOut',
    }, 'tear');

    tl.to(rightHalfRef.current, {
      xPercent: 100,
      rotation: 2,
      duration: 1.8,
      ease: 'power3.inOut',
    }, 'tear');

    tl.to(containerRef.current, {
      opacity: 0,
      duration: 0.5,
    }, '-=0.5');
  };

  const checkProgressTriggers = (val) => {
    if (val < 99 && !pencilSoundRef.current) {
      pencilSoundRef.current = play('pencil', { loop: true, volume: 0.5 });
    } else if (val >= 99 && pencilSoundRef.current) {
      pencilSoundRef.current.stop();
      pencilSoundRef.current = null;
    }

    if (val >= 99.5 && readyRef.current && !exitStarted.current) {
      exitStarted.current = true;
      startExit();
    }
  };

  useEffect(() => {
    return () => {
      if (pencilSoundRef.current) {
        pencilSoundRef.current.stop();
        pencilSoundRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const distance = targetProgress - displayProgressRef.current;
    let duration = 0.5;

    if (distance > 60) {
      duration = 1.5;
    } else if (distance > 30) {
      duration = 1.0;
    } else if (distance > 10) {
      duration = 0.6;
    } else if (distance > 0) {
      duration = 0.4;
    }

    gsap.to(trackerRef.current, {
      val: targetProgress,
      duration: duration,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: () => {
        const val = trackerRef.current.val;
        displayProgressRef.current = val;

        const safeProgress = Math.min(100, Math.max(0, val));
        const percentageText = `${Math.round(safeProgress)}%`;
        const stageText = getBootStageText(safeProgress);
        const widthPct = `${safeProgress}%`;

        // Direct DOM manipulation - zero 60fps React re-renders
        if (textLeftRef.current) textLeftRef.current.innerText = percentageText;
        if (textRightRef.current) textRightRef.current.innerText = percentageText;
        if (stageLeftRef.current) stageLeftRef.current.innerText = stageText;
        if (stageRightRef.current) stageRightRef.current.innerText = stageText;
        if (barFillLeftRef.current) barFillLeftRef.current.style.width = widthPct;
        if (barFillRightRef.current) barFillRightRef.current.style.width = widthPct;

        BOOT_MODULES.forEach((mod, idx) => {
          const activeFlag = safeProgress >= mod.threshold ? 'true' : 'false';
          if (moduleLeftRefs.current[idx]) moduleLeftRefs.current[idx].dataset.active = activeFlag;
          if (moduleRightRefs.current[idx]) moduleRightRefs.current[idx].dataset.active = activeFlag;
        });

        checkProgressTriggers(val);
      }
    });
  }, [targetProgress]);

  useEffect(() => {
    if (displayProgressRef.current >= 99.5 && ready && !exitStarted.current) {
      exitStarted.current = true;
      startExit();
    }
  }, [ready]);

  if (isDone) return null;

  const initialPercent = '0%';

  return (
    <div className="preloader" ref={containerRef}>
      <div
        className="preloader__half preloader__half--left"
        ref={leftHalfRef}
        style={{ clipPath: leftClipPoly }}
      >
        <PreloaderHalfContent
          textRef={textLeftRef}
          stageRef={stageLeftRef}
          barFillRef={barFillLeftRef}
          moduleRefs={moduleLeftRefs}
          initialPercent={initialPercent}
        />
      </div>

      <div
        className="preloader__half preloader__half--right"
        ref={rightHalfRef}
        style={{ clipPath: rightClipPoly }}
      >
        <PreloaderHalfContent
          textRef={textRightRef}
          stageRef={stageRightRef}
          barFillRef={barFillRightRef}
          moduleRefs={moduleRightRefs}
          initialPercent={initialPercent}
        />
      </div>
    </div>
  );
};

export default Preloader;
