import { useState, useEffect } from 'react';
import { CYBER_PROFILE } from '../../data/cyberPortfolioData';
import { useScene } from '../../context/SceneContext';

const ResumeDossierModal = ({ isOpen, onClose }) => {
    const [copiedField, setCopiedField] = useState(null);
    const { teleportTo, currentRoom, isTeleporting } = useScene();

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    const handleCopy = async (label, value) => {
        try {
            await navigator.clipboard?.writeText(value);
            setCopiedField(label);
            setTimeout(() => setCopiedField((prev) => (prev === label ? null : prev)), 1800);
        } catch {
            // Clipboard permission denied in sandboxed frame; fall back gracefully
        }
    };

    const handleDownloadBrief = () => {
        const text = [
            `${CYBER_PROFILE.name.toUpperCase()} — CYBERSECURITY DOSSIER`,
            `Role: ${CYBER_PROFILE.role}`,
            `Location: ${CYBER_PROFILE.location}`,
            `Email: ${CYBER_PROFILE.email}`,
            `Phone: ${CYBER_PROFILE.phone}`,
            '',
            'SUMMARY',
            CYBER_PROFILE.summary,
            '',
            'EDUCATION',
            ...CYBER_PROFILE.education.map((e) => `- ${e.degree} | ${e.institution} | ${e.detail}`),
            '',
            'TRAINING & EXPERIENCE',
            ...CYBER_PROFILE.experience.map((x) => `- ${x.role} (${x.org})\n  * ${x.highlights.join('\n  * ')}`),
            '',
            'CERTIFICATIONS & RECOGNITION',
            ...CYBER_PROFILE.certifications.map((c) => `- ${c.name} (${c.issuer}) [${c.status}]`),
            '',
            'KEY PROJECTS',
            ...CYBER_PROFILE.projects.map((p) => `- ${p.name} [${p.stack}]: ${p.summary}`),
            '',
            'TECHNICAL SKILLS',
            ...CYBER_PROFILE.skillGroups.map((s) => `- ${s.group}: ${s.items.join(', ')}`),
        ].join('\n');

        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Karan_Kishan_Ankade_Cybersecurity_Dossier.txt';
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleJumpRoom = (roomId) => {
        if (!roomId || roomId === currentRoom || isTeleporting) return;
        onClose();
        teleportTo(roomId);
    };

    if (!isOpen) return null;

    return (
        <div className="cyber-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Candidate Cybersecurity Dossier">
            <div className="cyber-modal cyber-dossier-modal" onClick={(e) => e.stopPropagation()}>
                <div className="cyber-modal-header">
                    <div className="cyber-modal-title-group">
                        <span className="cyber-pulse-dot" />
                        <span>PERSONNEL_DOSSIER // {CYBER_PROFILE.name.toUpperCase()}</span>
                    </div>
                    <button type="button" className="cyber-modal-close" onClick={onClose} aria-label="Close dossier">
                        ✕
                    </button>
                </div>

                <div className="cyber-dossier-body">
                    <div className="dossier-hero-card">
                        <div className="dossier-hero-top">
                            <img src="/images/cyber-emblem.webp" alt="Cybersecurity Shield Emblem" className="dossier-crest-img" />
                            <div>
                                <div className="dossier-clearance">[ CLEARANCE: CYBERSECURITY &amp; NETWORKING ]</div>
                                <h2>{CYBER_PROFILE.name}</h2>
                                <p className="dossier-subtitle">{CYBER_PROFILE.role}</p>
                                <p className="dossier-summary">{CYBER_PROFILE.summary}</p>
                            </div>
                        </div>
                        <div className="dossier-actions">
                            <button
                                type="button"
                                className="cyber-chip-btn"
                                onClick={() => handleCopy('email', CYBER_PROFILE.email)}
                            >
                                {copiedField === 'email' ? 'COPIED EMAIL ✓' : `COPY: ${CYBER_PROFILE.email}`}
                            </button>
                            <button
                                type="button"
                                className="cyber-chip-btn"
                                onClick={() => handleCopy('phone', CYBER_PROFILE.phone)}
                            >
                                {copiedField === 'phone' ? 'COPIED PHONE ✓' : `COPY: ${CYBER_PROFILE.phone}`}
                            </button>
                            <button
                                type="button"
                                className="cyber-chip-btn cyber-chip-btn--accent"
                                onClick={handleDownloadBrief}
                            >
                                EXPORT DOSSIER (.TXT) ↓
                            </button>
                        </div>
                    </div>

                    <div className="dossier-two-col">
                        <section className="dossier-block">
                            <h3>EDUCATION &amp; EXPERIENCE</h3>
                            {CYBER_PROFILE.education.map((edu) => (
                                <div key={edu.degree} className="dossier-entry">
                                    <strong>{edu.degree}</strong>
                                    <span>{edu.institution} • {edu.period}</span>
                                    <em>{edu.detail}</em>
                                </div>
                            ))}
                            {CYBER_PROFILE.experience.map((exp) => (
                                <div key={exp.role} className="dossier-entry">
                                    <strong>{exp.role}</strong>
                                    <span>{exp.org} • {exp.period}</span>
                                    <ul>
                                        {exp.highlights.map((h) => <li key={h}>{h}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </section>

                        <section className="dossier-block">
                            <h3>CERTIFICATIONS &amp; SKILLS</h3>
                            <div className="dossier-tags">
                                {CYBER_PROFILE.certifications.map((cert) => (
                                    <div key={cert.name} className="cert-row">
                                        <span>{cert.name}</span>
                                        <small>{cert.status}</small>
                                    </div>
                                ))}
                            </div>
                            <div className="skills-stack">
                                {CYBER_PROFILE.skillGroups.map((group) => (
                                    <div key={group.group} className="skill-group-line">
                                        <strong>{group.group}:</strong> {group.items.join(' • ')}
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    <section className="dossier-block">
                        <div className="dossier-block-header">
                            <h3>FEATURED PROJECTS</h3>
                            <button type="button" className="cyber-chip-btn" onClick={() => handleJumpRoom('gallery')}>
                                OPEN 3D GALLERY →
                            </button>
                        </div>
                        <div className="dossier-projects-grid">
                            {CYBER_PROFILE.projects.map((proj) => (
                                <div key={proj.name} className="project-mini-card">
                                    <strong>{proj.name}</strong>
                                    <span>{proj.stack}</span>
                                    <p>{proj.summary}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default ResumeDossierModal;
