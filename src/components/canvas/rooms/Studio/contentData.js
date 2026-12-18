/**
 * Studio Content Data — Karan Kishan Ankade
 *
 * Displays practical training, work experience, cybersecurity toolkits,
 * networking labs, projects, and credentials across the 3D monitor tower.
 */

export const PLATFORM_CONFIG = {
    experience: {
        color: '#1a1a1a',
        accentColor: '#2d6cb5',
        icon: '💼',
        label: 'Experience',
        shape: 'monitor',
    },
    education: {
        color: '#1a1a1a',
        accentColor: '#5c4d9a',
        icon: '🎓',
        label: 'Education',
        shape: 'monitor',
    },
    security: {
        color: '#1a1a1a',
        accentColor: '#1f7a8c',
        icon: '🛡️',
        label: 'Security Toolkit',
        shape: 'tv',
    },
    linux: {
        color: '#1a1a1a',
        accentColor: '#2e7d32',
        icon: '🐧',
        label: 'Linux & Networking',
        shape: 'tv',
    },
    project: {
        color: '#1a1a1a',
        accentColor: '#b5542d',
        icon: '🔍',
        label: 'Project',
        shape: 'phone',
    },
    achievement: {
        color: '#1a1a1a',
        accentColor: '#c98a1c',
        icon: '🏆',
        label: 'Achievement',
        shape: 'phone',
    },
};

const RAW_CONTENT_DATA = [
    // ============ Monitors (Experience & Education) ============
    {
        id: 'exp-sevenmentor',
        platform: 'experience',
        device: 'monitor',
        title: 'Cyber Security & Network Admin Trainee — SevenMentor Pvt. Ltd.',
        description:
            'Dec 2025 – Sep 2026 | Pune, India\n\n• Practised network reconnaissance, vulnerability identification fundamentals, and network analysis using Nmap and Wireshark.\n• Analysed network traffic and packet captures to understand communication patterns and identify unusual activity.\n• Studied TCP/IP, DNS, DHCP, HTTP/HTTPS, routing, VLANs, ACLs, NAT, and firewall fundamentals.\n• Performed Linux administration tasks including user/group management, file permissions, service management, and system logging.\n• Practised cybersecurity troubleshooting and documented technical observations and findings.',
        frontTexture: '/textures/studio/monitor_sevenmentor.webp',
        paintedFrontTexture: '/textures/studio/monitor_sevenmentor_painted.webp',
        thumbnail: null,
        url: null,
        date: 'Dec 2025 – Sep 2026',
    },
    {
        id: 'exp-techgeek',
        platform: 'experience',
        device: 'monitor',
        title: 'MERN Stack Developer Intern — TechGeekConnect Technologies LLP',
        description:
            'Jan 2025 – Mar 2025 | Pune, India\n\n• Developed web application features using JavaScript, React, Node.js, and MongoDB.\n• Tested API requests and responses using Postman and performed application debugging.\n• Used Git and GitHub for version control and collaborative development.',
        frontTexture: '/textures/studio/monitor_techgeek.webp',
        paintedFrontTexture: '/textures/studio/monitor_techgeek_painted.webp',
        thumbnail: null,
        url: null,
        date: 'Jan 2025 – Mar 2025',
    },
    {
        id: 'edu-sppu',
        platform: 'education',
        device: 'monitor',
        title: 'B.E. Computer Engineering (Honours: Cyber Security)',
        description:
            'Sep 2022 – Jul 2026 | Parvatibai Genba Moze College of Engineering, Pune\n\n• University: Savitribai Phule Pune University (SPPU)\n• Honours Specialization: Cyber Security\n• Academic Standing: CGPA 6.97/10 (First Class)\n• Core Focus: Networking, Linux Administration, Security Analysis, and Software Development.',
        frontTexture: '/textures/studio/monitor_education.webp',
        paintedFrontTexture: '/textures/studio/monitor_education_painted.webp',
        thumbnail: null,
        url: null,
        date: 'Sep 2022 – Jul 2026',
    },

    // ============ TVs (Security Tools, OSINT & Linux/Networking) ============
    {
        id: 'sec-recon',
        platform: 'security',
        device: 'tv',
        title: 'Network Reconnaissance & Packet Analysis (Nmap & Wireshark)',
        description:
            'Trained in vulnerability assessment fundamentals, network security, security analysis, network reconnaissance, risk identification, security reporting, and ethical hacking fundamentals.\n\nHands-on packet capture inspection and traffic troubleshooting using Wireshark and Nmap.',
        frontTexture: '/textures/studio/tv_recon.webp',
        paintedFrontTexture: '/textures/studio/tv_recon_painted.webp',
        thumbnail: null,
        url: null,
        date: 'Security Toolkit',
    },
    {
        id: 'sec-osint',
        platform: 'security',
        device: 'tv',
        title: 'Web Security & OSINT Suite (Burp Suite, Metasploit, Shodan)',
        description:
            'Practical familiarity with security and OSINT tools: Burp Suite, Metasploit (Basic), VirusTotal, Maltego, Shodan, SpiderFoot, and Recon-ng.\n\nCurrently advancing Web Application Penetration Testing (WAPT) skills alongside Certified Ethical Hacker (CEH) training.',
        frontTexture: '/textures/studio/tv_osint.webp',
        paintedFrontTexture: '/textures/studio/tv_osint_painted.webp',
        thumbnail: null,
        url: null,
        date: 'OSINT & AppSec',
    },
    {
        id: 'sys-linux-net',
        platform: 'linux',
        device: 'tv',
        title: 'Linux Administration & Enterprise Networking',
        description:
            '• Linux & OS: Kali Linux, Parrot OS, Ubuntu, RHEL 10, Windows 7/10/11, Linux CLI, User & Group Management, File Permissions, System Logging, Service Management.\n• Networking: TCP/IP, OSI Model, DNS, DHCP, HTTP/HTTPS, IP Addressing, Subnetting, VLANs, Routing, NAT, ACLs, VPN Concepts, Firewall Fundamentals, Network Troubleshooting.\n• Scripting & Docs: Python, Bash Fundamentals, Technical Documentation, Report Writing.',
        frontTexture: '/textures/studio/tv_linux.webp',
        paintedFrontTexture: '/textures/studio/tv_linux_painted.webp',
        thumbnail: null,
        url: null,
        date: 'Systems & Networks',
    },

    // ============ Phones (Projects & Hackathon Achievement) ============
    {
        id: 'proj-email-analyzer',
        platform: 'project',
        device: 'phone',
        title: 'Email Header Analyzer — Phishing Investigation Tool',
        description:
            'Built with Python.\n\n• Developed a utility to analyse email headers, identify originating IP addresses, and examine sender routing information.\n• Implemented SPF, DKIM, and DMARC checks to review email authentication indicators and potential spoofing.',
        frontTexture: '/textures/studio/phone_phishing.webp',
        paintedFrontTexture: '/textures/studio/phone_phishing_painted.webp',
        thumbnail: null,
        url: null,
        date: 'Python Project',
    },
    {
        id: 'proj-ip-navigator',
        platform: 'project',
        device: 'phone',
        title: 'IP Navigator — Network Intelligence Platform',
        description:
            'Built with the MERN Stack (MongoDB, Express, React, Node.js).\n\n• Developed a platform for IP geolocation, ISP identification, ASN information, and CIDR analysis using external intelligence APIs.',
        frontTexture: '/textures/studio/phone_ipnav.webp',
        paintedFrontTexture: '/textures/studio/phone_ipnav_painted.webp',
        thumbnail: null,
        url: null,
        date: 'MERN Stack Project',
    },
    {
        id: 'ach-hackathon',
        platform: 'achievement',
        device: 'phone',
        title: '1st Place — SevenMentor Cybersecurity Hackathon',
        description:
            'Winner – 1st Place, SevenMentor Cybersecurity Hackathon (SevenMentor Pvt. Ltd., 18 Nov 2026).\n\nCredentials & Training:\n• Certified Ethical Hacker (CEH) – Nov 2026\n• Web Application Penetration Testing (WAPT) – In Progress\n• Linux Administration Training – Aug 2026\n• CCNA Training – Apr 2026\n• Python 3.4.3 – IIT Bombay Spoken Tutorial (Oct 2023)',
        frontTexture: '/textures/studio/phone_hackathon.webp',
        paintedFrontTexture: '/textures/studio/phone_hackathon_painted.webp',
        thumbnail: null,
        url: null,
        date: '18 Nov 2026',
    },
];

export const CONTENT_DATA = RAW_CONTENT_DATA;

export const getContentByPlatform = (platform) => {
    if (platform === 'all') return CONTENT_DATA;
    return CONTENT_DATA.filter((item) => item.platform === platform);
};

export const getLatestContent = () => CONTENT_DATA[0];
