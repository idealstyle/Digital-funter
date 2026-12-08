import Link from "next/link";
import Image from "next/image";

export default function AccessibilityPage() {
  return <main className="shell legal-page">
    <Link className="brand legal-brand" href="/" aria-label="Digital Funter home"><Image className="brand-mark" src="/icon.svg" alt="Digital Funter logo" width={40} height={40} priority /><span><strong>DIGITAL FUNTER</strong></span></Link><p className="eyebrow">INCLUSIVE DESIGN</p><h1>Accessibility</h1>
    <p>Digital Funter aims to make its interface usable across phones, tablets, and computers, including people using assistive technologies.</p>
    <h2>Current design practices</h2><ul><li>Semantic page structure and descriptive labels for interactive controls.</li><li>Responsive layouts and touch-friendly targets.</li><li>Keyboard submission and live announcements for chat updates.</li><li>Light and dark appearance options.</li></ul>
    <p>This is an evolving project and accessibility is not yet formally certified. If you encounter a barrier, please open an issue in the repository and describe the issue without including sensitive information.</p>
    <p><a href="https://github.com/idealstyle/Digital-funter/issues">Report an accessibility issue ↗</a></p>
  </main>;
}
