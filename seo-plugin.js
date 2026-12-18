import process from 'node:process';
import { createClient } from '@sanity/client';

const SANITY_PROJECT_ID = process.env.VITE_SANITY_PROJECT_ID || '';
const sanityClient = SANITY_PROJECT_ID
    ? createClient({
          projectId: SANITY_PROJECT_ID,
          dataset: process.env.VITE_SANITY_DATASET || 'production',
          useCdn: true,
          apiVersion: '2024-03-01',
      })
    : null;

// Resume fallback data for Karan Kishan Ankade used whenever Sanity CMS is not configured
const KARAN_GLOBAL_INFO = {
    siteTitle: 'Karan Kishan Ankade | Cybersecurity & 3D Portfolio',
    siteDescription:
        'Entry-level Cybersecurity professional and 2026 Computer Engineering graduate (Honours in Cyber Security) trained in networking, Linux administration, reconnaissance, and security analysis.',
    aboutMe:
        'Entry-level Cybersecurity professional and 2026 Computer Engineering graduate with an Honours in Cyber Security from Savitribai Phule Pune University (CGPA: 6.97/10, First Class). Trained in networking, Linux administration, network reconnaissance, vulnerability assessment fundamentals, and security analysis using Nmap, Wireshark, Burp Suite, Metasploit (Basic), Python, and the MERN stack.',
    email: 'karanankade12@gmail.com',
    phone: '+91-7821002613',
    location: 'Pune, Maharashtra, India',
};

const KARAN_PROJECTS = [
    {
        title: 'Email Header Analyzer – Phishing Investigation Tool',
        description:
            'Python utility to analyse email headers, identify originating IP addresses, examine sender routing information, and run SPF, DKIM, and DMARC checks for spoofing indicators.',
        keywords: ['Python', 'Email Forensics', 'SPF', 'DKIM', 'DMARC'],
    },
    {
        title: 'IP Navigator – Network Intelligence Platform',
        description:
            'MERN Stack platform for IP geolocation, ISP identification, ASN information, and CIDR analysis using external intelligence APIs.',
        keywords: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'CIDR', 'ASN'],
    },
    {
        title: 'Linux Web Book',
        description:
            'Linux administration reference covering user and group management, file permissions, service management, and system logging.',
        keywords: ['Linux', 'Bash', 'Kali Linux', 'Ubuntu', 'RHEL 10'],
    },
    {
        title: 'Cisco Routing Labs',
        description:
            'Cisco Packet Tracer network labs covering VLAN segmentation, routing protocols, NAT, and ACL configurations.',
        keywords: ['Cisco Packet Tracer', 'VLANs', 'Routing', 'NAT', 'ACLs'],
    },
];

const KARAN_EXPERIENCE_AND_TRAINING = [
    {
        title: 'Cyber Security and Network Administration Trainee — SevenMentor Pvt. Ltd.',
        platform: 'experience',
        date: '2025-12',
        description:
            'Dec 2025 – Sep 2026 | Pune, India. Practised network reconnaissance, packet capture analysis (Nmap, Wireshark), TCP/IP, DNS, DHCP, HTTP/HTTPS, routing, VLANs, ACLs, NAT, firewalls, and Linux administration.',
    },
    {
        title: 'MERN Stack Developer Intern — TechGeekConnect Technologies LLP',
        platform: 'experience',
        date: '2025-01',
        description:
            'Jan 2025 – Mar 2025 | Pune, India. Developed web application features with JavaScript, React, Node.js, and MongoDB; tested APIs with Postman; collaborated via Git and GitHub.',
    },
];

const KARAN_AWARDS = [
    {
        title: 'Winner – 1st Place, SevenMentor Cybersecurity Hackathon (SevenMentor Pvt. Ltd.)',
        category: 'other',
        date: '2026-11-18',
    },
    {
        title: 'Certified Ethical Hacker (CEH) – SevenMentor Pvt. Ltd.',
        category: 'cert',
        date: '2026-11',
    },
    {
        title: 'Web Application Penetration Testing (WAPT) – Training / In Progress',
        category: 'training',
        date: 'In Progress',
    },
    {
        title: 'Linux Administration Training – SevenMentor Pvt. Ltd.',
        category: 'training',
        date: '2026-08',
    },
    {
        title: 'CCNA Training – SevenMentor Pvt. Ltd.',
        category: 'training',
        date: '2026-04',
    },
    {
        title: 'Python 3.4.3 – Spoken Tutorial Project, IIT Bombay',
        category: 'cert',
        date: '2023-10',
    },
];

const KARAN_SKILLS = [
    'Vulnerability Assessment Fundamentals',
    'Network Security',
    'Security Analysis',
    'Network Reconnaissance',
    'Nmap',
    'Wireshark',
    'Burp Suite',
    'Metasploit (Basic)',
    'VirusTotal',
    'Maltego',
    'Shodan',
    'SpiderFoot',
    'Recon-ng',
    'TCP/IP',
    'DNS',
    'DHCP',
    'VLANs',
    'NAT',
    'ACLs',
    'Kali Linux',
    'Parrot OS',
    'Ubuntu',
    'RHEL 10',
    'Python',
    'Bash Fundamentals',
    'React',
    'Node.js',
    'MongoDB',
];

function buildJsonLd(globalInfo, projects, awards) {
    const graph = [
        {
            '@type': 'Person',
            '@id': '#person',
            name: 'Karan Kishan Ankade',
            jobTitle: 'Cybersecurity & Network Security Professional',
            email: 'karanankade12@gmail.com',
            telephone: '+91-7821002613',
            address: {
                '@type': 'PostalAddress',
                addressLocality: 'Pune',
                addressRegion: 'Maharashtra',
                addressCountry: 'IN',
            },
            alumniOf: {
                '@type': 'CollegeOrUniversity',
                name: 'Parvatibai Genba Moze College of Engineering, Pune (Savitribai Phule Pune University)',
            },
            description: globalInfo.aboutMe,
            knowsAbout: KARAN_SKILLS,
        },
        {
            '@type': 'WebSite',
            '@id': '#website',
            name: globalInfo.siteTitle,
            description: globalInfo.siteDescription,
            publisher: { '@id': '#person' },
        },
        {
            '@type': 'ProfilePage',
            '@id': '#profilepage',
            mainEntity: { '@id': '#person' },
            about: { '@id': '#person' },
        },
        {
            '@type': 'ItemList',
            '@id': '#projectslist',
            name: 'Cybersecurity and Technical Projects by Karan Kishan Ankade',
            numberOfItems: projects.length,
            itemListElement: projects.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                    '@type': 'CreativeWork',
                    name: p.title,
                    description: p.description || '',
                    creator: { '@id': '#person' },
                    ...(p.keywords ? { keywords: p.keywords.join(', ') } : {}),
                },
            })),
        },
        {
            '@type': 'ItemList',
            '@id': '#certificationslist',
            name: 'Certifications, Achievements and Training — Karan Kishan Ankade',
            numberOfItems: awards.length,
            itemListElement: awards.map((a, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                    '@type': 'CreativeWork',
                    name: a.title,
                    description: `${a.category} — ${a.date}`,
                    creator: { '@id': '#person' },
                },
            })),
        },
    ];

    return {
        '@context': 'https://schema.org',
        '@graph': graph,
    };
}

function buildLlmsTxt(globalInfo, projects, studio, awards) {
    let content = `# ${globalInfo.siteTitle}\n`;
    content += `> ${globalInfo.siteDescription}\n\n`;
    content += `## Contact & Location\n`;
    content += `- Name: Karan Kishan Ankade\n`;
    content += `- Location: ${globalInfo.location}\n`;
    content += `- Phone: ${globalInfo.phone}\n`;
    content += `- Email: ${globalInfo.email}\n\n`;
    content += `## Professional Summary\n${globalInfo.aboutMe}\n\n`;
    content += `## Technical Skills\n- ${KARAN_SKILLS.join(', ')}\n\n`;

    content += `## Practical Training & Experience\n`;
    studio.forEach((s) => {
        content += `- **${s.title}**: ${s.description}\n`;
    });
    content += `\n## Cybersecurity & Technical Projects\n`;
    projects.forEach((p) => {
        const kw = p.keywords ? ` (Tech: ${p.keywords.join(', ')})` : '';
        content += `- **${p.title}**: ${p.description}${kw}\n`;
    });
    content += `\n## Certifications, Achievements & Training\n`;
    awards.forEach((a) => {
        content += `- **${a.title}** (${a.date})\n`;
    });
    content += `\n## Education\n`;
    content += `- Bachelor of Engineering (B.E.) in Computer Engineering (Sep 2022 – Jul 2026) — Parvatibai Genba Moze College of Engineering, Pune (Savitribai Phule Pune University) | Honours: Cyber Security | CGPA: 6.97/10 (First Class)\n`;

    return content;
}

export function generateSeoHtml() {
    let cachedLlmsContent = '';

    async function loadData() {
        if (sanityClient) {
            try {
                const [globalInfo, projects, studio, awards] = await Promise.all([
                    sanityClient.fetch(`*[_id == "globalInfo"][0]`),
                    sanityClient.fetch(`*[_type == "galleryProject"]`),
                    sanityClient.fetch(`*[_type == "studioItem"]`),
                    sanityClient.fetch(`*[_type == "awardCertificate"]`),
                ]);
                if (globalInfo || (projects && projects.length > 0)) {
                    return {
                        globalInfo: { ...KARAN_GLOBAL_INFO, ...globalInfo },
                        projects: projects?.length ? projects : KARAN_PROJECTS,
                        studio: studio?.length ? studio : KARAN_EXPERIENCE_AND_TRAINING,
                        awards: awards?.length ? awards : KARAN_AWARDS,
                    };
                }
            } catch (e) {
                console.warn('SEO Plugin: Falling back to resume data', e);
            }
        }
        return {
            globalInfo: KARAN_GLOBAL_INFO,
            projects: KARAN_PROJECTS,
            studio: KARAN_EXPERIENCE_AND_TRAINING,
            awards: KARAN_AWARDS,
        };
    }

    async function getLlmsContent() {
        if (!cachedLlmsContent) {
            const { globalInfo, projects, studio, awards } = await loadData();
            cachedLlmsContent = buildLlmsTxt(globalInfo, projects, studio, awards);
        }
        return cachedLlmsContent;
    }

    return {
        name: 'resume-seo-plugin',

        configureServer(server) {
            server.middlewares.use(async (req, res, next) => {
                if (req.url === '/llms.txt') {
                    const content = await getLlmsContent();
                    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                    res.end(content);
                } else {
                    next();
                }
            });
        },

        async transformIndexHtml(html) {
            try {
                const { globalInfo, projects, awards } = await loadData();
                cachedLlmsContent = await getLlmsContent();

                const jsonLdSchemas = buildJsonLd(globalInfo, projects, awards);
                const jsonLdScript = `\n  <!-- Structured Data (JSON-LD) -->\n  <script type="application/ld+json">\n${JSON.stringify(jsonLdSchemas, null, 2)}\n  </script>\n`;

                return html.replace('</head>', `${jsonLdScript}</head>`);
            } catch (error) {
                console.error('SEO Plugin Error:', error);
                return html;
            }
        },

        async generateBundle() {
            const content = await getLlmsContent();
            this.emitFile({
                type: 'asset',
                fileName: 'llms.txt',
                source: content,
            });
        },
    };
}
