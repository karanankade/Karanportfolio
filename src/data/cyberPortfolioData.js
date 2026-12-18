// Shared structured portfolio dossier & cybersecurity lab presets for Karan Kishan Ankade.

export const CYBER_PROFILE = {
    name: 'Karan Kishan Ankade',
    handle: 'karan.ankade',
    role: 'Cybersecurity & Network Administration Trainee | B.E. Computer Engineering (Honours in Cyber Security)',
    location: 'Pune, Maharashtra, India',
    email: 'karanankade12@gmail.com',
    phone: '+91-7821002613',
    summary:
        'Entry-level Cybersecurity professional and 2026 Computer Engineering graduate (Honours in Cyber Security, CGPA 6.97/10, First Class) trained in networking, Linux administration, reconnaissance, packet analysis, vulnerability assessment fundamentals, and MERN development.',
    sectors: [
        { id: null, code: 'SEC-00', name: 'CORRIDOR', desc: 'Main encrypted corridor & 3D portal doors' },
        { id: 'about', code: 'SEC-03', name: 'ABOUT', desc: 'Education, certifications, training & skills sky' },
        { id: 'gallery', code: 'SEC-01', name: 'GALLERY', desc: 'Cybersecurity & networking project artifacts' },
        { id: 'studio', code: 'SEC-02', name: 'STUDIO', desc: 'Interactive workstation, experience & toolkit monitors' },
        { id: 'contact', code: 'SEC-04', name: 'CONTACT', desc: 'Direct email, phone, location & encrypted message paper' },
    ],
    education: [
        {
            degree: 'B.E. Computer Engineering (Honours in Cyber Security)',
            institution: 'Savitribai Phule Pune University (SPPU), Pune',
            period: '2022 - 2026',
            detail: 'CGPA: 6.97 / 10 (First Class)',
        },
    ],
    experience: [
        {
            role: 'Cyber Security & Network Administration Trainee',
            org: 'SevenMentor, Pune',
            period: 'Training Program',
            highlights: [
                'TCP/IP subnetting, routing & switching labs (Cisco IOS / Packet Tracer)',
                'Network reconnaissance & packet capture analysis using Nmap and Wireshark',
                'Linux user/permission hardening, systemd services, and firewall fundamentals',
            ],
        },
        {
            role: 'MERN Stack Developer Intern',
            org: 'TechGeekConnect',
            period: 'Internship',
            highlights: [
                'Built full-stack MongoDB, Express, React, and Node.js modules',
                'Applied secure input validation, REST API integration, and Git workflows',
            ],
        },
    ],
    certifications: [
        { name: 'Certified Ethical Hacker (CEH)', issuer: 'SevenMentor / Security Track', status: 'Completed' },
        { name: '1st Place — SevenMentor Hackathon', issuer: 'SevenMentor, Pune', status: 'Winner' },
        { name: 'Web Application Penetration Testing (WAPT)', issuer: 'Practical Security Track', status: 'In Progress' },
        { name: 'CCNA Networking & Cisco Routing Labs', issuer: 'SevenMentor Training', status: 'Completed' },
        { name: 'Linux System Administration', issuer: 'SevenMentor Training', status: 'Completed' },
        { name: 'Python 3.4.3 Programming', issuer: 'Spoken Tutorial, IIT Bombay', status: 'Certified' },
    ],
    projects: [
        {
            name: 'Email Header Analyzer',
            stack: 'Python • SMTP Forensics • SPF/DKIM/DMARC',
            summary: 'Inspects raw SMTP headers, Received hop chains, Reply-To spoofing mismatches, and authentication verdicts.',
        },
        {
            name: 'IP Navigator',
            stack: 'Networking • CIDR • IPv4 Subnetting',
            summary: 'Calculates network ranges, broadcast addresses, usable hosts, wildcard masks, and binary IPv4 bitmasks.',
        },
        {
            name: 'Linux Web Book',
            stack: 'Linux • Documentation • Shell Commands',
            summary: 'Structured interactive reference covering permissions, process monitoring, networking utilities, and system administration.',
        },
        {
            name: 'Cisco Routing Labs',
            stack: 'Cisco IOS • OSPF • RIP • VLANs',
            summary: 'Hands-on enterprise topology labs implementing static/dynamic routing, NAT, ACLs, and switch segmentation.',
        },
    ],
    skillGroups: [
        { group: 'Security & Recon', items: ['Nmap', 'Wireshark', 'Burp Suite', 'Metasploit (Fundamentals)', 'WAPT', 'OSINT'] },
        { group: 'Networking', items: ['TCP/IP', 'DNS', 'HTTP/HTTPS', 'CIDR Subnetting', 'Firewalls / ACLs', 'Cisco CCNA'] },
        { group: 'Systems & Code', items: ['Linux Administration', 'Bash Scripting', 'Python', 'React / Node.js', 'MongoDB', 'Git'] },
    ],
};

export const SAMPLE_EMAIL_HEADERS = {
    phishing: `Delivered-To: karanankade12@gmail.com
Return-Path: <bounce-841@promo-relay-mailer.top>
Received: from unknown-host.promo-relay-mailer.top (185.220.101.44) by mx.mailguard.local with ESMTP id x91a2; Thu, 17 Dec 2026 04:12:09 +0000
Received: from internal-corp (10.88.12.5) by edge-smtp.promo-relay-mailer.top with SMTP; Thu, 17 Dec 2026 04:11:58 +0000
From: "Security Support" <admin@trusted-bank-alert.com>
Reply-To: verify-urgent@credential-drop.xyz
Subject: URGENT: Verify your corporate VPN credentials within 2 hours
Authentication-Results: mx.mailguard.local; spf=fail (sender IP 185.220.101.44 not permitted) smtp.mailfrom=promo-relay-mailer.top; dkim=none; dmarc=fail (p=REJECT) header.from=trusted-bank-alert.com`,
    legitimate: `Delivered-To: karanankade12@gmail.com
Return-Path: <notifications@github.com>
Received: from out-23.smtp.github.com (192.30.252.206) by mx.google.com with ESMTPS id k19si9412; Thu, 17 Dec 2026 04:00:12 +0000
From: "GitHub Security" <notifications@github.com>
Reply-To: notifications@github.com
Subject: [Security Advisory] Dependency alert resolved
Authentication-Results: mx.google.com; spf=pass (google.com: domain of notifications@github.com designates 192.30.252.206 as permitted sender); dkim=pass header.d=github.com; dmarc=pass (p=REJECT) header.from=github.com`,
};

export const SUBNET_PRESETS = [
    { label: 'Corporate LAN (/24)', value: '192.168.10.42/24' },
    { label: 'DMZ Segment (/27)', value: '172.16.40.15/27' },
    { label: 'P2P Link (/30)', value: '10.254.0.5/30' },
    { label: 'Lab Supernet (/16)', value: '10.42.19.8/16' },
];
