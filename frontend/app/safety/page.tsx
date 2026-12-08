import Link from "next/link";
import Image from "next/image";

export default function SafetyPage() {
  return <main className="shell legal-page">
    <Link className="brand legal-brand" href="/" aria-label="Digital Funter home"><Image className="brand-mark" src="/icon.svg" alt="Digital Funter logo" width={40} height={40} priority /><span><strong>DIGITAL FUNTER</strong></span></Link><p className="eyebrow">RESPONSIBLE AI</p><h1>Safety</h1>
    <p>Digital Funter is designed to support responsible learning, research, and digital exploration. This MVP uses basic phrase-based safeguards and credential-like text redaction. These controls are limited and are not a comprehensive safety system.</p>
    <h2>Responsible use</h2><ul><li>Do not use the assistant to facilitate harm, cyber abuse, illegal activity, or privacy invasion.</li><li>Verify consequential medical, legal, financial, and safety-related information with qualified professionals or authoritative sources.</li><li>AI-generated answers may be inaccurate, incomplete, outdated, or biased; do not treat them as guaranteed facts.</li><li>Never share passwords, API keys, confidential records, or sensitive personal information.</li><li>Respect applicable laws, rights, and the privacy of others.</li></ul>
    <h2>Ongoing improvement</h2><p>Safety evaluation, stronger classifiers, privacy controls, and abuse prevention are planned improvements. The project is an experimental MVP and should not be relied on as a production-grade safety-critical service.</p>
  </main>;
}
