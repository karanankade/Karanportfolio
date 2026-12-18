import { useState, useRef, useEffect, useCallback } from 'react';
import { CYBER_PROFILE, SAMPLE_EMAIL_HEADERS } from '../../data/cyberPortfolioData';
import { calculateSubnet, analyzeEmailHeaders } from '../../utils/cyberTools';
import { useAchievements } from '../../context/AchievementsContext';
import { useScene } from '../../context/SceneContext';
import { usePerformance } from '../../context/PerformanceContext';

const QUICK_COMMANDS = [
    'help',
    'whoami',
    'skills',
    'certs',
    'projects',
    'nmap',
    'ipcalc 192.168.10.42/24',
    'analyze-header phish',
    'goto gallery',
];

const INITIAL_LOGS = [
    {
        type: 'banner',
        text: 'KARAN.ANKADE // SEC-OPS SHELL v2.6 [PUNE-IN] — TYPE "help" OR CLICK A COMMAND BELOW.',
    },
];

const CyberTerminal = ({
    isOpen,
    onClose,
    onOpenLab,
    onOpenDossier,
    matrixEnabled,
    onToggleMatrix,
}) => {
    const [logs, setLogs] = useState(INITIAL_LOGS);
    const [input, setInput] = useState('');
    const [history, setHistory] = useState([]);
    const historyIndexRef = useRef(-1);
    const inputRef = useRef(null);
    const outputRef = useRef(null);

    const { unlockAchievement } = useAchievements();
    const { currentRoom, isInRoom, isTeleporting, teleportTo, requestExit } = useScene();
    const { tier } = usePerformance();

    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => inputRef.current?.focus(), 80);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        if (outputRef.current) {
            outputRef.current.scrollTop = outputRef.current.scrollHeight;
        }
    }, [logs]);

    const appendEntries = useCallback((...entries) => {
        setLogs((prev) => [...prev, ...entries]);
    }, []);

    const navigateToSector = useCallback((target) => {
        const normalized = target.toLowerCase();
        if (normalized === 'corridor' || normalized === 'home' || normalized === 'sec-00') {
            if (isInRoom) {
                onClose();
                requestExit();
                return 'Initiating return jump -> SEC-00 // CORRIDOR';
            }
            return 'Already anchored in SEC-00 // CORRIDOR.';
        }

        const sector = CYBER_PROFILE.sectors.find((s) => s.id === normalized || s.code.toLowerCase() === normalized);
        if (!sector || !sector.id) {
            return `Unknown sector "${target}". Valid targets: corridor, about, gallery, studio, contact`;
        }
        if (currentRoom === sector.id || isTeleporting) {
            return `Already inside or transitioning to ${sector.code} // ${sector.name}.`;
        }
        onClose();
        teleportTo(sector.id);
        return `Teleport uplink locked -> ${sector.code} // ${sector.name}`;
    }, [currentRoom, isInRoom, isTeleporting, onClose, requestExit, teleportTo]);

    const executeCommand = useCallback((raw) => {
        const trimmed = raw.trim();
        if (!trimmed) return;

        unlockAchievement('cyber_recon');
        setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
        historyIndexRef.current = -1;

        const [cmdRaw, ...rest] = trimmed.split(/\s+/);
        const cmd = cmdRaw.toLowerCase();
        const argStr = rest.join(' ');
        const cmdLine = { type: 'cmd', text: `karan@sec-ops:~$ ${trimmed}` };

        if (cmd === 'clear' || cmd === 'cls') {
            setLogs(INITIAL_LOGS);
            return;
        }

        let response = '';
        let tone = 'info';

        switch (cmd) {
            case 'help':
                response = [
                    'AVAILABLE COMMANDS:',
                    '  whoami                     - Identity, degree & career brief',
                    '  skills                     - Cybersecurity, networking & dev toolkit',
                    '  certs                      - Certifications, CEH, hackathon & training',
                    '  projects                   - Key portfolio projects & labs',
                    '  contact                    - Direct phone, email & city uplink',
                    '  status                     - Live active sector, GPU tier & ambient FX',
                    '  nmap [target]              - Simulated portfolio port/service scan',
                    '  whois [target]             - Query portfolio network ownership record',
                    '  ipcalc <A.B.C.D/prefix>    - Real IPv4 CIDR subnet breakdown',
                    '  analyze-header <phish|ok>  - Parse sample SMTP SPF/DKIM/DMARC headers',
                    '  goto <sector>              - Teleport (corridor|about|gallery|studio|contact)',
                    '  open <lab|dossier>         - Open interactive Sec-Lab or Resume Dossier',
                    '  matrix                     - Toggle ambient Cyber Grid / Matrix FX',
                    '  clear                      - Clear terminal buffer',
                ].join('\n');
                break;

            case 'whoami':
                response = [
                    `NAME     : ${CYBER_PROFILE.name}`,
                    `DEGREE   : ${CYBER_PROFILE.education[0].degree} (${CYBER_PROFILE.education[0].detail})`,
                    `SCHOOL   : ${CYBER_PROFILE.education[0].institution}`,
                    `TRAINING : ${CYBER_PROFILE.experience[0].role} @ ${CYBER_PROFILE.experience[0].org}`,
                    `INTERN   : ${CYBER_PROFILE.experience[1].role} @ ${CYBER_PROFILE.experience[1].org}`,
                    `LOCATION : ${CYBER_PROFILE.location}`,
                ].join('\n');
                tone = 'success';
                break;

            case 'skills':
                response = CYBER_PROFILE.skillGroups
                    .map((g) => `[${g.group.toUpperCase()}]\n  -> ${g.items.join(' | ')}`)
                    .join('\n');
                tone = 'success';
                break;

            case 'certs':
                response = CYBER_PROFILE.certifications
                    .map((c) => `  [${c.status.toUpperCase()}] ${c.name} — ${c.issuer}`)
                    .join('\n');
                tone = 'success';
                break;

            case 'projects':
                response = CYBER_PROFILE.projects
                    .map((p, idx) => `  0${idx + 1}. ${p.name} (${p.stack})\n      ${p.summary}`)
                    .join('\n');
                tone = 'success';
                break;

            case 'contact':
                response = [
                    `EMAIL    : ${CYBER_PROFILE.email}`,
                    `PHONE    : ${CYBER_PROFILE.phone}`,
                    `LOCATION : ${CYBER_PROFILE.location}`,
                    'TIP      : Run "goto contact" to open the 3D Message Bottle station.',
                ].join('\n');
                break;

            case 'status':
                response = [
                    `SECTOR   : ${currentRoom ? currentRoom.toUpperCase() : 'CORRIDOR'}`,
                    `GPU TIER : ${tier}`,
                    `MATRIX   : ${matrixEnabled ? 'ENABLED' : 'STANDBY'}`,
                ].join('\n');
                break;

            case 'nmap': {
                const target = argStr || 'karan.ankade.local';
                response = [
                    `Starting Nmap 7.95 recon on ${target} ...`,
                    'PORT     STATE   SERVICE          MODULE',
                    '22/tcp   open    ssh-linux-lab    Linux System Administration',
                    '80/tcp   open    http-webbook     Linux Web Book Reference',
                    '443/tcp  open    https-secops     WAPT & Burp Suite Inspection',
                    '587/tcp  open    smtp-forensics   Email Header Analyzer',
                    '179/tcp  open    cisco-routing    CCNA / OSPF / ACL Labs',
                    'Nmap done: 5 verified security modules online.',
                ].join('\n');
                tone = 'success';
                break;
            }

            case 'whois': {
                const target = argStr || 'karan.ankade';
                response = [
                    `QUERY: ${target}`,
                    `Registrant : ${CYBER_PROFILE.name}`,
                    `Org        : SPPU Computer Engineering (Cyber Security Honours)`,
                    `City/State : ${CYBER_PROFILE.location}`,
                    `Abuse/Mail : ${CYBER_PROFILE.email}`,
                    'Status     : ACTIVE // OPEN TO CYBERSECURITY & NETWORKING ROLES',
                ].join('\n');
                break;
            }

            case 'ipcalc': {
                const result = calculateSubnet(argStr || '192.168.10.42/24');
                if (result.error) {
                    response = result.error;
                    tone = 'error';
                } else {
                    response = [
                        `CIDR      : ${result.cidr} (${result.scope})`,
                        `NETWORK   : ${result.network}`,
                        `BROADCAST : ${result.broadcast}`,
                        `NETMASK   : ${result.subnetMask}  |  WILDCARD: ${result.wildcardMask}`,
                        `RANGE     : ${result.firstUsable} -> ${result.lastUsable} (${result.usableHosts.toLocaleString()} usable hosts)`,
                        `BIN IP    : ${result.ipBinary}`,
                    ].join('\n');
                    tone = 'success';
                }
                break;
            }

            case 'analyze-header': {
                const mode = argStr.toLowerCase().startsWith('ok') || argStr.toLowerCase().startsWith('clean')
                    ? 'legitimate'
                    : 'phishing';
                const parsed = analyzeEmailHeaders(SAMPLE_EMAIL_HEADERS[mode]);
                response = [
                    `SAMPLE    : ${mode.toUpperCase()} EMAIL HEADER`,
                    `VERDICT   : ${parsed.verdict} (Risk Score: ${parsed.riskScore}/100)`,
                    `AUTH      : SPF=${parsed.spf.toUpperCase()} | DKIM=${parsed.dkim.toUpperCase()} | DMARC=${parsed.dmarc.toUpperCase()}`,
                    `FROM      : ${parsed.from}`,
                    `REPLY-TO  : ${parsed.replyTo || 'N/A'}`,
                    ...(parsed.findings.length ? ['FINDINGS  :', ...parsed.findings.map((f) => `  ! ${f}`)] : ['FINDINGS  : No spoofing anomalies detected.']),
                ].join('\n');
                tone = parsed.riskScore >= 50 ? 'error' : 'success';
                break;
            }

            case 'goto':
                response = navigateToSector(argStr || 'gallery');
                break;

            case 'open': {
                const target = argStr.toLowerCase();
                if (target === 'lab' || target === 'seclab' || target === 'sec-lab') {
                    onClose();
                    onOpenLab();
                    return;
                }
                if (target === 'dossier' || target === 'resume' || target === 'cv') {
                    onClose();
                    onOpenDossier();
                    return;
                }
                response = 'Specify "open lab" or "open dossier".';
                tone = 'error';
                break;
            }

            case 'matrix':
                onToggleMatrix();
                response = `Ambient Cyber Matrix FX toggled ${!matrixEnabled ? 'ON' : 'OFF'}.`;
                tone = 'success';
                break;

            default:
                response = `Command not recognized: "${cmd}". Type "help" to list valid commands.`;
                tone = 'error';
                break;
        }

        appendEntries(cmdLine, { type: tone, text: response });
    }, [appendEntries, currentRoom, matrixEnabled, navigateToSector, onClose, onOpenDossier, onOpenLab, onToggleMatrix, tier, unlockAchievement]);

    const handleSubmit = (e) => {
        e.preventDefault();
        executeCommand(input);
        setInput('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            onClose();
            return;
        }
        if (e.key === 'ArrowUp' && history.length > 0) {
            e.preventDefault();
            const nextIndex = Math.min(history.length - 1, historyIndexRef.current + 1);
            historyIndexRef.current = nextIndex;
            setInput(history[nextIndex]);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const nextIndex = historyIndexRef.current - 1;
            historyIndexRef.current = nextIndex;
            setInput(nextIndex < 0 ? '' : history[nextIndex]);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="cyber-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Cybersecurity CLI Terminal">
            <div className="cyber-modal cyber-terminal-modal" onClick={(e) => e.stopPropagation()}>
                <div className="cyber-modal-header">
                    <div className="cyber-modal-title-group">
                        <span className="cyber-pulse-dot" />
                        <span>SEC_TERMINAL // KARAN.ANKADE@SOC</span>
                    </div>
                    <button type="button" className="cyber-modal-close" onClick={onClose} aria-label="Close terminal">
                        ✕
                    </button>
                </div>

                <div className="cyber-quick-chips">
                    {QUICK_COMMANDS.map((cmd) => (
                        <button
                            key={cmd}
                            type="button"
                            className="cyber-chip-btn"
                            onClick={() => executeCommand(cmd)}
                        >
                            {cmd}
                        </button>
                    ))}
                </div>

                <div className="cyber-terminal-output" ref={outputRef}>
                    {logs.map((entry, idx) => (
                        <pre key={idx} className={`term-line term-line--${entry.type}`}>
                            {entry.text}
                        </pre>
                    ))}
                </div>

                <form className="cyber-terminal-input-row" onSubmit={handleSubmit}>
                    <span className="term-prompt">karan@sec-ops:~$</span>
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder='Enter command (e.g. "help", "ipcalc 10.0.0.5/24", "goto gallery")'
                        aria-label="Terminal command input"
                    />
                    <button type="submit" className="cyber-exec-btn">RUN</button>
                </form>
            </div>
        </div>
    );
};

export default CyberTerminal;
