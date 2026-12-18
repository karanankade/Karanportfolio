import { useState, useEffect, useMemo } from 'react';
import { SAMPLE_EMAIL_HEADERS, SUBNET_PRESETS } from '../../data/cyberPortfolioData';
import {
    calculateSubnet,
    analyzeEmailHeaders,
    evaluatePasswordStrength,
    computeWebCryptoDigests,
} from '../../utils/cyberTools';
import { useAchievements } from '../../context/AchievementsContext';

const LAB_TABS = [
    { id: 'ip', label: 'IP NAVIGATOR // CIDR' },
    { id: 'header', label: 'EMAIL HEADER FORENSICS' },
    { id: 'crypto', label: 'HASH & ENTROPY AUDIT' },
];

const SecurityLabModal = ({ isOpen, onClose }) => {
    const [activeTab, setActiveTab] = useState('ip');
    const [cidrInput, setCidrInput] = useState('192.168.10.42/24');
    const [headerInput, setHeaderInput] = useState(SAMPLE_EMAIL_HEADERS.phishing);
    const [pwdInput, setPwdInput] = useState('SecOps#2026!Pune');
    const [digests, setDigests] = useState({ sha256: '', sha1: '' });

    const { unlockAchievement } = useAchievements();

    const subnetResult = useMemo(() => calculateSubnet(cidrInput), [cidrInput]);
    const headerResult = useMemo(() => analyzeEmailHeaders(headerInput), [headerInput]);
    const strengthResult = useMemo(() => evaluatePasswordStrength(pwdInput), [pwdInput]);

    useEffect(() => {
        if (isOpen) {
            unlockAchievement('cyber_lab');
        }
    }, [isOpen, unlockAchievement]);

    useEffect(() => {
        let active = true;
        computeWebCryptoDigests(pwdInput).then((res) => {
            if (active) setDigests(res);
        });
        return () => {
            active = false;
        };
    }, [pwdInput]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="cyber-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Cybersecurity Workbench">
            <div className="cyber-modal cyber-lab-modal" onClick={(e) => e.stopPropagation()}>
                <div className="cyber-modal-header">
                    <div className="cyber-modal-title-group">
                        <span className="cyber-pulse-dot" />
                        <span>SEC_LAB // CLIENT-SIDE DIAGNOSTIC WORKBENCH</span>
                    </div>
                    <button type="button" className="cyber-modal-close" onClick={onClose} aria-label="Close security lab">
                        ✕
                    </button>
                </div>

                <div className="cyber-lab-tabs" role="tablist">
                    {LAB_TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            className={`cyber-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="cyber-lab-body">
                    {activeTab === 'ip' && (
                        <div className="cyber-lab-section">
                            <p className="lab-caption">
                                Built after Karan&apos;s IP Navigator &amp; Cisco Subnetting Labs: compute IPv4 masks, wildcard bits, host bounds, and binary structure offline.
                            </p>

                            <div className="cyber-quick-chips">
                                {SUBNET_PRESETS.map((preset) => (
                                    <button
                                        key={preset.value}
                                        type="button"
                                        className="cyber-chip-btn"
                                        onClick={() => setCidrInput(preset.value)}
                                    >
                                        {preset.label}
                                    </button>
                                ))}
                            </div>

                            <label className="cyber-field-label" htmlFor="cidr-input">IPv4 / CIDR INPUT</label>
                            <input
                                id="cidr-input"
                                type="text"
                                className="cyber-input"
                                value={cidrInput}
                                onChange={(e) => setCidrInput(e.target.value)}
                                placeholder="e.g. 192.168.10.42/24"
                            />

                            {subnetResult.error ? (
                                <div className="cyber-alert cyber-alert--red">{subnetResult.error}</div>
                            ) : (
                                <div className="cyber-metrics-grid">
                                    <div className="metric-box">
                                        <span>NETWORK ID</span>
                                        <strong>{subnetResult.network}</strong>
                                    </div>
                                    <div className="metric-box">
                                        <span>BROADCAST</span>
                                        <strong>{subnetResult.broadcast}</strong>
                                    </div>
                                    <div className="metric-box">
                                        <span>SUBNET MASK</span>
                                        <strong>{subnetResult.subnetMask}</strong>
                                    </div>
                                    <div className="metric-box">
                                        <span>WILDCARD MASK</span>
                                        <strong>{subnetResult.wildcardMask}</strong>
                                    </div>
                                    <div className="metric-box">
                                        <span>FIRST USABLE HOST</span>
                                        <strong>{subnetResult.firstUsable}</strong>
                                    </div>
                                    <div className="metric-box">
                                        <span>LAST USABLE HOST</span>
                                        <strong>{subnetResult.lastUsable}</strong>
                                    </div>
                                    <div className="metric-box">
                                        <span>USABLE HOSTS</span>
                                        <strong>{subnetResult.usableHosts.toLocaleString()}</strong>
                                    </div>
                                    <div className="metric-box">
                                        <span>ADDRESS SCOPE</span>
                                        <strong>{subnetResult.scope}</strong>
                                    </div>
                                    <div className="metric-box metric-box--wide">
                                        <span>BINARY IP / MASK</span>
                                        <code>{subnetResult.ipBinary}</code>
                                        <code>{subnetResult.maskBinary}</code>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'header' && (
                        <div className="cyber-lab-section">
                            <p className="lab-caption">
                                Built after Karan&apos;s Email Header Analyzer: inspect raw SMTP traces for SPF, DKIM, DMARC alignment, hop chains, and Reply-To spoofing.
                            </p>

                            <div className="cyber-quick-chips">
                                <button
                                    type="button"
                                    className="cyber-chip-btn"
                                    onClick={() => setHeaderInput(SAMPLE_EMAIL_HEADERS.phishing)}
                                >
                                    Load Phishing Sample
                                </button>
                                <button
                                    type="button"
                                    className="cyber-chip-btn"
                                    onClick={() => setHeaderInput(SAMPLE_EMAIL_HEADERS.legitimate)}
                                >
                                    Load Clean Sample
                                </button>
                                <button
                                    type="button"
                                    className="cyber-chip-btn"
                                    onClick={() => setHeaderInput('')}
                                >
                                    Clear
                                </button>
                            </div>

                            <label className="cyber-field-label" htmlFor="header-textarea">RAW SMTP HEADERS</label>
                            <textarea
                                id="header-textarea"
                                className="cyber-textarea"
                                rows={6}
                                value={headerInput}
                                onChange={(e) => setHeaderInput(e.target.value)}
                                placeholder="Paste raw email headers here..."
                            />

                            {headerResult && (
                                <div className="header-analysis-panel">
                                    <div className={`cyber-verdict-banner ${headerResult.riskScore >= 50 ? 'red' : headerResult.riskScore >= 20 ? 'amber' : 'green'}`}>
                                        <span>VERDICT: {headerResult.verdict}</span>
                                        <span>RISK SCORE: {headerResult.riskScore}/100</span>
                                    </div>

                                    <div className="auth-badges-row">
                                        <span className={`auth-pill ${headerResult.spf === 'pass' ? 'green' : 'red'}`}>
                                            SPF: {headerResult.spf.toUpperCase()}
                                        </span>
                                        <span className={`auth-pill ${headerResult.dkim === 'pass' ? 'green' : 'red'}`}>
                                            DKIM: {headerResult.dkim.toUpperCase()}
                                        </span>
                                        <span className={`auth-pill ${headerResult.dmarc === 'pass' ? 'green' : 'red'}`}>
                                            DMARC: {headerResult.dmarc.toUpperCase()}
                                        </span>
                                        <span className="auth-pill cyan">
                                            HOPS: {headerResult.hops.length}
                                        </span>
                                    </div>

                                    {headerResult.findings.length > 0 && (
                                        <ul className="forensics-list">
                                            {headerResult.findings.map((finding, idx) => (
                                                <li key={idx}>[!] {finding}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'crypto' && (
                        <div className="cyber-lab-section">
                            <p className="lab-caption">
                                Client-side Web Crypto SHA-256 / SHA-1 digest generator and passphrase entropy evaluator (zero bytes leave your browser).
                            </p>

                            <label className="cyber-field-label" htmlFor="crypto-input">PASSPHRASE / PAYLOAD INPUT</label>
                            <input
                                id="crypto-input"
                                type="text"
                                className="cyber-input"
                                value={pwdInput}
                                onChange={(e) => setPwdInput(e.target.value)}
                                placeholder="Enter text or passphrase to audit..."
                            />

                            <div className={`cyber-verdict-banner ${strengthResult.tone}`}>
                                <span>STRENGTH: {strengthResult.rating}</span>
                                <span>ENTROPY: {strengthResult.entropyBits} BITS</span>
                            </div>

                            <div className="auth-badges-row">
                                <span className={`auth-pill ${strengthResult.checks.length12 ? 'green' : 'muted'}`}>12+ Chars</span>
                                <span className={`auth-pill ${strengthResult.checks.upper ? 'green' : 'muted'}`}>Uppercase</span>
                                <span className={`auth-pill ${strengthResult.checks.lower ? 'green' : 'muted'}`}>Lowercase</span>
                                <span className={`auth-pill ${strengthResult.checks.digit ? 'green' : 'muted'}`}>Digits</span>
                                <span className={`auth-pill ${strengthResult.checks.symbol ? 'green' : 'muted'}`}>Symbols</span>
                            </div>

                            <div className="cyber-metrics-grid">
                                <div className="metric-box metric-box--wide">
                                    <span>SHA-256 DIGEST</span>
                                    <code>{digests.sha256 || '—'}</code>
                                </div>
                                <div className="metric-box metric-box--wide">
                                    <span>SHA-1 DIGEST</span>
                                    <code>{digests.sha1 || '—'}</code>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SecurityLabModal;
