import { SiteHeader, SiteFooter } from "../components/SiteNav";

export default function PrivacyPage() {
  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "#020205", color: "#f4f4f5", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <SiteHeader active="/privacy" />
      <main style={{ maxWidth: "780px", margin: "0 auto", padding: "36px 18px", lineHeight: 1.75, color: "#d4d4d8" }}>
        <p style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#fbbf24", margin: 0 }}>
          Policies &amp; Data
        </p>
        <h1 style={{ fontSize: "34px", fontWeight: 800, color: "#ffffff", margin: "10px 0 14px" }}>
          Privacy Policy
        </h1>
        <p>Last updated: December 2026.</p>

        <h2 style={{ color: "#ffffff", fontSize: "20px" }}>1. Information We Collect</h2>
        <p>
          Black Hole Lab is a static educational website hosted on Render. We do not require accounts, logins, or personal information to run the simulator or read our articles.
        </p>

        <h2 style={{ color: "#ffffff", fontSize: "20px" }}>2. Cookies &amp; Advertising</h2>
        <p>
          If third-party analytics or advertising services (such as Google AdSense) are enabled on this site in the future, those providers may use cookies to serve relevant ads and measure traffic. You can manage or disable cookies through your browser settings at any time.
        </p>

        <h2 style={{ color: "#ffffff", fontSize: "20px" }}>3. External Links</h2>
        <p>
          Our References and Contact pages link to external scientific resources and GitHub. We are not responsible for the privacy practices of those third-party websites.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}