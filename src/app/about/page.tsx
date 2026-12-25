import { SiteHeader, SiteFooter } from "../components/SiteNav";

export default function AboutPage() {
  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "#020205", color: "#f4f4f5", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <SiteHeader active="/about" />
      <main style={{ maxWidth: "780px", margin: "0 auto", padding: "36px 18px", lineHeight: 1.75 }}>
        <p style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#fbbf24", margin: 0 }}>
          About The Creator
        </p>
        <h1 style={{ fontSize: "34px", fontWeight: 800, margin: "10px 0 14px" }}>
          About Faizal Unplugged &amp; Black Hole Lab
        </h1>
        <p style={{ color: "#d4d4d8", fontSize: "16px" }}>
          <strong>Black Hole Lab</strong> was created by <strong>Faizal</strong>, the producer behind the astronomy YouTube channel <strong>Faizal Unplugged</strong>. The goal is simple: make complex astrophysics—event horizons, gravitational lensing, time dilation, and spaghettification—interactive and easy to explore right from your phone or laptop browser.
        </p>
        <p style={{ color: "#d4d4d8", fontSize: "16px" }}>
          Built with Next.js, TypeScript, Three.js, and custom GLSL shaders, this project runs 100% client-side with zero heavy downloads so anyone watching a short video can immediately jump in and bend light around Sagittarius A*, Gargantua, or M87*.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}