// Pure client-side cybersecurity calculation & header-forensics helpers.

function intToIpv4(num) {
    return [
        (num >>> 24) & 255,
        (num >>> 16) & 255,
        (num >>> 8) & 255,
        num & 255,
    ].join('.');
}

function intToBinaryOctets(num) {
    return [
        ((num >>> 24) & 255).toString(2).padStart(8, '0'),
        ((num >>> 16) & 255).toString(2).padStart(8, '0'),
        ((num >>> 8) & 255).toString(2).padStart(8, '0'),
        (num & 255).toString(2).padStart(8, '0'),
    ].join('.');
}

function classifyIpv4(octets) {
    const [a, b] = octets;
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) {
        return 'RFC 1918 Private';
    }
    if (a === 127) return 'Loopback (RFC 1122)';
    if (a === 169 && b === 254) return 'Link-Local (APIPA)';
    if (a >= 224 && a <= 239) return 'Multicast (Class D)';
    if (a >= 240) return 'Reserved (Class E)';
    return 'Public Routable';
}

export function calculateSubnet(input) {
    const match = String(input || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
    if (!match) {
        return { error: 'Enter IPv4 CIDR in format A.B.C.D/prefix (e.g. 192.168.10.42/24)' };
    }

    const octets = match.slice(1, 5).map(Number);
    const prefix = Number(match[5]);

    if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) {
        return { error: 'Octets must be 0-255 and CIDR prefix must be 0-32.' };
    }

    const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
    const maskInt = prefix === 0 ? 0 : (~((1 << (32 - prefix)) - 1)) >>> 0;
    const wildcardInt = (~maskInt) >>> 0;
    const networkInt = (ipInt & maskInt) >>> 0;
    const broadcastInt = (networkInt | wildcardInt) >>> 0;

    const totalAddresses = 2 ** (32 - prefix);
    const usableHosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, totalAddresses - 2);
    const firstUsableInt = prefix >= 31 ? networkInt : (networkInt + 1) >>> 0;
    const lastUsableInt = prefix >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;

    return {
        cidr: `${intToIpv4(ipInt)}/${prefix}`,
        network: `${intToIpv4(networkInt)}/${prefix}`,
        broadcast: intToIpv4(broadcastInt),
        subnetMask: intToIpv4(maskInt),
        wildcardMask: intToIpv4(wildcardInt),
        firstUsable: intToIpv4(firstUsableInt),
        lastUsable: intToIpv4(lastUsableInt),
        usableHosts,
        totalAddresses,
        scope: classifyIpv4(octets),
        ipBinary: intToBinaryOctets(ipInt),
        maskBinary: intToBinaryOctets(maskInt),
    };
}

function extractDomain(addressField) {
    const emailMatch = String(addressField || '').match(/@([a-z0-9.-]+\.[a-z]{2,})/i);
    return emailMatch ? emailMatch[1].toLowerCase() : '';
}

function parseAuthResult(raw, protocol) {
    const regex = new RegExp(`${protocol}\\s*=\\s*([a-z]+)`, 'i');
    const match = raw.match(regex);
    return match ? match[1].toLowerCase() : 'missing';
}

export function analyzeEmailHeaders(rawHeaders) {
    const text = String(rawHeaders || '').trim();
    if (!text) {
        return null;
    }

    const unfolded = text.replace(/\r?\n[ \t]+/g, ' ');
    const lines = unfolded.split(/\r?\n/);

    const getHeader = (name) => {
        const prefix = `${name.toLowerCase()}:`;
        const line = lines.find((l) => l.toLowerCase().startsWith(prefix));
        return line ? line.slice(prefix.length).trim() : '';
    };

    const from = getHeader('From');
    const returnPath = getHeader('Return-Path');
    const replyTo = getHeader('Reply-To');
    const subject = getHeader('Subject');
    const receivedHops = lines
        .filter((l) => l.toLowerCase().startsWith('received:'))
        .map((l) => l.slice('received:'.length).trim());

    const spf = parseAuthResult(unfolded, 'spf');
    const dkim = parseAuthResult(unfolded, 'dkim');
    const dmarc = parseAuthResult(unfolded, 'dmarc');

    const fromDomain = extractDomain(from);
    const returnDomain = extractDomain(returnPath);
    const replyDomain = extractDomain(replyTo);

    const findings = [];
    let riskScore = 0;

    if (spf === 'fail' || spf === 'softfail') {
        findings.push(`SPF check failed (${spf}): sending relay is unauthorized.`);
        riskScore += 35;
    } else if (spf === 'missing') {
        findings.push('No explicit SPF verdict found in Authentication-Results.');
        riskScore += 10;
    }

    if (dkim === 'fail' || dkim === 'none' || dkim === 'missing') {
        findings.push(`DKIM signature status is "${dkim}": message integrity unverified.`);
        riskScore += dkim === 'fail' ? 30 : 20;
    }

    if (dmarc === 'fail') {
        findings.push('DMARC alignment failed against From header domain.');
        riskScore += 35;
    } else if (dmarc === 'missing') {
        findings.push('DMARC result missing.');
        riskScore += 10;
    }

    if (fromDomain && returnDomain && fromDomain !== returnDomain) {
        findings.push(`Domain mismatch: From (@${fromDomain}) differs from Return-Path (@${returnDomain}).`);
        riskScore += 25;
    }

    if (fromDomain && replyDomain && fromDomain !== replyDomain) {
        findings.push(`Reply-To redirect detected: replies route to @${replyDomain} instead of @${fromDomain}.`);
        riskScore += 25;
    }

    const boundedScore = Math.min(100, riskScore);
    const verdict = boundedScore >= 50 ? 'HIGH SPOOF / PHISH RISK' : boundedScore >= 20 ? 'SUSPICIOUS' : 'AUTHENTICATED PASS';

    return {
        from,
        returnPath,
        replyTo,
        subject,
        spf,
        dkim,
        dmarc,
        hops: receivedHops,
        findings,
        riskScore: boundedScore,
        verdict,
    };
}

export function evaluatePasswordStrength(password) {
    const pwd = String(password || '');
    const checks = {
        length12: pwd.length >= 12,
        upper: /[A-Z]/.test(pwd),
        lower: /[a-z]/.test(pwd),
        digit: /\d/.test(pwd),
        symbol: /[^A-Za-z0-9]/.test(pwd),
    };

    let pool = 0;
    if (checks.lower) pool += 26;
    if (checks.upper) pool += 26;
    if (checks.digit) pool += 10;
    if (checks.symbol) pool += 32;

    const entropyBits = pwd.length && pool ? Math.round(pwd.length * Math.log2(pool)) : 0;

    let rating = 'EMPTY';
    let tone = 'muted';
    if (pwd.length > 0) {
        if (entropyBits < 40) {
            rating = 'WEAK';
            tone = 'red';
        } else if (entropyBits < 64) {
            rating = 'MODERATE';
            tone = 'amber';
        } else if (entropyBits < 85) {
            rating = 'STRONG';
            tone = 'cyan';
        } else {
            rating = 'RESILIENT';
            tone = 'green';
        }
    }

    return { checks, entropyBits, rating, tone };
}

export async function computeWebCryptoDigests(input) {
    const text = String(input || '');
    if (!text || typeof crypto === 'undefined' || !crypto.subtle) {
        return { sha256: '', sha1: '' };
    }

    const bytes = new TextEncoder().encode(text);
    const [buf256, buf1] = await Promise.all([
        crypto.subtle.digest('SHA-256', bytes),
        crypto.subtle.digest('SHA-1', bytes),
    ]);

    const toHex = (buf) => Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');

    return {
        sha256: toHex(buf256),
        sha1: toHex(buf1),
    };
}
