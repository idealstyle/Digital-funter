import Link from "next/link";
import Image from "next/image";

export default function OpenDevelopmentPage() {
  return <main className="shell legal-page">
    <Link className="brand legal-brand" href="/" aria-label="Digital Funter home"><Image className="brand-mark" src="/icon.svg" alt="Digital Funter logo" width={40} height={40} priority /><span><strong>DIGITAL FUNTER</strong></span></Link><p className="eyebrow">COMMUNITY</p><h1>Open Development</h1>
    <p>Digital Funter is developed in the open. We welcome thoughtful contributions, reproducible bug reports, documentation improvements, accessibility feedback, and ideas that advance responsible digital knowledge.</p>
    <h2>How to participate</h2><ul><li>Review the source code and roadmap on GitHub.</li><li>Report bugs or suggest improvements through repository Issues.</li><li>Read the contribution guide and code of conduct before participating.</li><li>Never include credentials, private data, or sensitive information in public reports.</li></ul>
    <p><a href="https://github.com/idealstyle/Digital-funter">Explore the Digital Funter repository ↗</a></p>
  </main>;
}
