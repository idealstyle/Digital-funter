import Link from "next/link";
import Image from "next/image";

export default function PrivacyPage() {
  return <main className="shell legal-page">
    <Link className="brand legal-brand" href="/" aria-label="Digital Funter home"><Image className="brand-mark" src="/icon.svg" alt="Digital Funter logo" width={40} height={40} priority /><span><strong>DIGITAL FUNTER</strong></span></Link><p className="eyebrow">YOUR DATA</p><h1>Privacy</h1>
    <p>Digital Funter is an open-source AI assistant MVP. When you submit a message, the text is sent to the configured Digital Funter API and the selected AI provider to generate a reply. Do not submit passwords, payment details, government identifiers, confidential business data, or other sensitive personal information.</p>
    <h2>Data processing and usage limits</h2><p>The API may process a network address to apply the prototype usage limit of four questions followed by a six-hour cooldown. Quota data is currently held in process memory by the API and a limited quota record is stored in your browser. This mechanism is not durable or guaranteed to be consistent across serverless instances.</p>
    <h2>Third-party providers</h2><p>Hosting and AI inference may be provided by third-party services. When configured, your prompt may be transmitted to that provider. The provider&apos;s privacy terms and data handling policies apply to its processing.</p>
    <h2>Retention and control</h2><p>The MVP does not provide account-based conversation history. Browser quota and theme preferences are stored locally in your browser. Clearing site data removes those local preferences but does not affect records that may be held by infrastructure or AI providers.</p>
    <h2>Contact</h2><p>For privacy-related project concerns, use the repository&apos;s issue tracker without including personal or confidential information.</p>
  </main>;
}
